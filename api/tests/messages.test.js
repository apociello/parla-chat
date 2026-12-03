import { describe, test, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

let ana;
let bob;
let carol;
let chatId;

const createUser = async (username) => {
  const res = await request(app)
    .post('/auth/register')
    .send({ username, password: 'password123' });
  return { ...res.body.user, token: res.body.token };
};

const sendMessage = (user, conversationId, content) =>
  request(app)
    .post(`/conversations/${conversationId}/messages`)
    .set('Authorization', `Bearer ${user.token}`)
    .send({ content });

const getMessages = (user, conversationId, query = '') =>
  request(app)
    .get(`/conversations/${conversationId}/messages${query}`)
    .set('Authorization', `Bearer ${user.token}`);

// Every test starts with Ana and Bob sharing an empty chat, and Carol outside it
beforeEach(async () => {
  await prisma.conversation.deleteMany();
  await prisma.user.deleteMany();

  ana = await createUser('ana');
  bob = await createUser('bob');
  carol = await createUser('carol');

  const res = await request(app)
    .post('/conversations')
    .set('Authorization', `Bearer ${ana.token}`)
    .send({ userId: bob.id });
  chatId = res.body.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('only members', () => {
  test('someone outside the chat can not read it', async () => {
    const res = await getMessages(carol, chatId);

    expect(res.status).toBe(404);
  });

  test('someone outside the chat can not write in it', async () => {
    const res = await sendMessage(carol, chatId, 'Hi');

    expect(res.status).toBe(404);
    expect(await prisma.message.count()).toBe(0);
  });

  test('a chat that does not exist gives the same 404', async () => {
    const res = await getMessages(ana, 999999);

    expect(res.status).toBe(404);
  });

  test.each(['abc', '0', '-1', '99999999999'])('an invalid chat id "%s" gives 404', async (id) => {
    const res = await getMessages(ana, id);

    expect(res.status).toBe(404);
  });
});

describe('POST /conversations/:id/messages', () => {
  test('sends a message', async () => {
    const res = await sendMessage(ana, chatId, '  Hi Bob!  ');

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(Number),
      senderId: ana.id,
      content: 'Hi Bob!',
      createdAt: expect.any(String),
    });
  });

  test.each([undefined, '', '   ', 123, null])('rejects the empty or invalid content %s', async (content) => {
    const res = await sendMessage(ana, chatId, content);

    expect(res.status).toBe(400);
  });

  test('rejects a message longer than 2000 characters', async () => {
    const ok = await sendMessage(ana, chatId, 'a'.repeat(2000));
    const tooLong = await sendMessage(ana, chatId, 'a'.repeat(2001));

    expect(ok.status).toBe(201);
    expect(tooLong.status).toBe(400);
  });
});

describe('GET /conversations/:id/messages', () => {
  test('both members see the messages, from oldest to newest', async () => {
    await sendMessage(ana, chatId, 'Hi Bob');
    await sendMessage(bob, chatId, 'Hi Ana');

    const fromAna = await getMessages(ana, chatId);
    const fromBob = await getMessages(bob, chatId);

    expect(fromAna.status).toBe(200);
    expect(fromAna.body.map((message) => message.content)).toEqual(['Hi Bob', 'Hi Ana']);
    expect(fromBob.body).toEqual(fromAna.body);
  });

  test('returns an empty list for a chat without messages', async () => {
    const res = await getMessages(ana, chatId);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('loads 50 at a time, and the older ones with ?before', async () => {
    // 55 messages: "1" is the oldest and "55" the newest
    await prisma.message.createMany({
      data: Array.from({ length: 55 }, (_, i) => ({
        conversationId: chatId,
        senderId: ana.id,
        content: String(i + 1),
      })),
    });

    const firstPage = await getMessages(ana, chatId);

    expect(firstPage.body).toHaveLength(50);
    expect(firstPage.body[0].content).toBe('6');
    expect(firstPage.body.at(-1).content).toBe('55');

    const oldestLoaded = firstPage.body[0].id;
    const secondPage = await getMessages(ana, chatId, `?before=${oldestLoaded}`);

    expect(secondPage.body.map((message) => message.content)).toEqual(['1', '2', '3', '4', '5']);
  });

  test.each(['abc', '0', '1.5'])('rejects the invalid cursor ?before=%s', async (before) => {
    const res = await getMessages(ana, chatId, `?before=${before}`);

    expect(res.status).toBe(400);
  });
});
