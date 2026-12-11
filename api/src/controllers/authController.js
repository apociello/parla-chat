import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { signToken } from '../lib/jwt.js';

export const MIN_PASSWORD_LENGTH = 8;

const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

const publicUser = ({ id, username }) => ({ id, username });

const getCredentials = (body = {}) => ({
  username: typeof body.username === 'string' ? body.username.trim().toLowerCase() : '',
  password: typeof body.password === 'string' ? body.password : '',
});

export const register = async (req, res) => {
  const { username, password } = getCredentials(req.body);

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  if (!USERNAME_REGEX.test(username)) {
    return res.status(400).json({
      error: 'Username must be 3-20 characters: letters, numbers and underscores',
    });
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return res
      .status(400)
      .json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({ data: { username, passwordHash } });

  res.status(201).json({ token: signToken(user.id), user: publicUser(user) });
};

export const login = async (req, res) => {
  const { username, password } = getCredentials(req.body);

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = await prisma.user.findUnique({ where: { username } });
  const isValid = user && (await bcrypt.compare(password, user.passwordHash));

  // Same message for both cases, so nobody can find out which usernames exist
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  res.json({ token: signToken(user.id), user: publicUser(user) });
};
