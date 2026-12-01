import { describe, test, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

// Every test starts with no users
beforeEach(async () => {
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

const register = (username, password = 'password123') =>
  request(app).post('/auth/register').send({ username, password });

const login = (username, password = 'password123') =>
  request(app).post('/auth/login').send({ username, password });

describe('POST /auth/register', () => {
  test('creates the user and returns a token without the password hash', async () => {
    const res = await register('pepe');

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(Number), username: 'pepe' });
  });

  test('saves the username in lowercase', async () => {
    const res = await register('  Pepe_99 ');

    expect(res.status).toBe(201);
    expect(res.body.user.username).toBe('pepe_99');
  });

  test('stores a hash, never the plain password', async () => {
    await register('pepe');
    const user = await prisma.user.findUnique({ where: { username: 'pepe' } });

    expect(user.passwordHash).not.toBe('password123');
  });

  test('rejects a username that is already taken, whatever the case', async () => {
    await register('pepe');
    const res = await register('PEPE');

    expect(res.status).toBe(409);
  });

  test('rejects missing fields', async () => {
    const res = await request(app).post('/auth/register').send({});

    expect(res.status).toBe(400);
  });

  test.each(['ab', 'a'.repeat(21), 'pe pe', 'pepe!', 'peéñ'])(
    'rejects the invalid username "%s"',
    async (username) => {
      const res = await register(username);

      expect(res.status).toBe(400);
    },
  );

  test('rejects a password shorter than 8 characters', async () => {
    const res = await register('pepe', '1234567');

    expect(res.status).toBe(400);
  });
});

describe('POST /auth/login', () => {
  beforeEach(async () => {
    await register('pepe');
  });

  test('returns a token and the user', async () => {
    const res = await login('pepe');

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(Number), username: 'pepe' });
  });

  test('accepts the username in any case', async () => {
    const res = await login('PePe');

    expect(res.status).toBe(200);
  });

  test('rejects a wrong password', async () => {
    const res = await login('pepe', 'wrongpassword');

    expect(res.status).toBe(401);
  });

  test('gives the same error for a user that does not exist', async () => {
    const wrongPassword = await login('pepe', 'wrongpassword');
    const noUser = await login('nobody');

    expect(noUser.status).toBe(401);
    expect(noUser.body.error).toBe(wrongPassword.body.error);
  });
});
