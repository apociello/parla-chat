import { describe, test, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

let ana;
let bob;
let carol;

// Registers a user through the API, so we also get a real token
const createUser = async (username) => {
  const res = await request(app)
    .post('/auth/register')
    .send({ username, password: 'password123' });
  return { ...res.body.user, token: res.body.token };
};

const openChat = (user, userId) =>
  request(app)
    .post('/conversations')
    .set('Authorization', `Bearer ${user.token}`)
    .send({ userId });

const sendMessage = (user, conversationId, content = 'Hi') =>
  request(app)
    .post(`/conversations/${conversationId}/messages`)
    .set('Authorization', `Bearer ${user.token}`)
    .send({ content });

const listChats = (user) =>
  request(app).get('/conversations').set('Authorization', `Bearer ${user.token}`);

// Every test starts with three users and no conversations
beforeEach(async () => {
  await prisma.conversation.deleteMany();
  await prisma.user.deleteMany();

  ana = await createUser('ana');
  bob = await createUser('bob');
  carol = await createUser('carol');
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('authentication', () => {
  test('rejects requests without a token', async () => {
    const res = await request(app).get('/conversations');

    expect(res.status).toBe(401);
  });

  test('rejects an invalid token', async () => {
    const res = await request(app)
      .get('/conversations')
      .set('Authorization', 'Bearer not-a-real-token');

    expect(res.status).toBe(401);
  });
});

describe('POST /conversations', () => {
  test('opens a private chat with both members', async () => {
    const res = await openChat(ana, bob.id);

    expect(res.status).toBe(200);
    expect(res.body.id).toEqual(expect.any(Number));
    expect(res.body.members).toHaveLength(2);
    expect(res.body.members).toEqual(
      expect.arrayContaining([
        { id: ana.id, username: 'ana' },
        { id: bob.id, username: 'bob' },
      ]),
    );
  });

  test('returns the same chat again, whoever opens it', async () => {
    const first = await openChat(ana, bob.id);
    const again = await openChat(ana, bob.id);
    const fromBob = await openChat(bob, ana.id);

    expect(again.body.id).toBe(first.body.id);
    expect(fromBob.body.id).toBe(first.body.id);
    expect(await prisma.conversation.count()).toBe(1);
  });

  test('creates only one chat when both users open it at the same time', async () => {
    const [fromAna, fromBob] = await Promise.all([openChat(ana, bob.id), openChat(bob, ana.id)]);

    expect(fromAna.status).toBe(200);
    expect(fromBob.status).toBe(200);
    expect(fromBob.body.id).toBe(fromAna.body.id);
    expect(await prisma.conversation.count()).toBe(1);
  });

  test('rejects a chat with yourself', async () => {
    const res = await openChat(ana, ana.id);

    expect(res.status).toBe(400);
  });

  test.each([undefined, '2', 0, -1, 1.5, null])('rejects the invalid userId %s', async (userId) => {
    const res = await openChat(ana, userId);

    expect(res.status).toBe(400);
  });

  test('returns 404 when the other user does not exist', async () => {
    const res = await openChat(ana, 999999);

    expect(res.status).toBe(404);
  });
});

describe('GET /conversations', () => {
  test('only returns the chats you are a member of', async () => {
    const anaBob = await openChat(ana, bob.id);
    const bobCarol = await openChat(bob, carol.id);
    await sendMessage(ana, anaBob.body.id);
    await sendMessage(bob, bobCarol.body.id);

    const anaChats = await listChats(ana);
    const bobChats = await listChats(bob);

    expect(anaChats.status).toBe(200);
    expect(anaChats.body).toHaveLength(1);
    expect(anaChats.body[0].members.map((member) => member.username).sort()).toEqual([
      'ana',
      'bob',
    ]);
    expect(bobChats.body).toHaveLength(2);
  });

  test('hides private chats without messages', async () => {
    await openChat(ana, bob.id);

    const res = await listChats(ana);

    expect(res.body).toEqual([]);
  });

  test('returns an empty list when you have no chats', async () => {
    const res = await listChats(carol);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
