import { describe, test, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

// Registers a user through the API, so we also get a real token
const createUser = async (username) => {
  const res = await request(app)
    .post('/auth/register')
    .send({ username, password: 'password123' });
  return { ...res.body.user, token: res.body.token };
};

beforeEach(async () => {
  await prisma.conversation.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('GET /users', () => {
  test('finds other users, without yourself or any private field', async () => {
    const ana = await createUser('ana');
    const mariana = await createUser('mariana');
    await createUser('bob');

    const res = await request(app)
      .get('/users?search=ana')
      .set('Authorization', `Bearer ${ana.token}`);

    expect(res.status).toBe(200);
    // toEqual checks the exact fields, so passwordHash would make it fail
    expect(res.body).toEqual([{ id: mariana.id, username: 'mariana' }]);
  });

  test('rejects requests without a token', async () => {
    const res = await request(app).get('/users?search=ana');

    expect(res.status).toBe(401);
  });
});
