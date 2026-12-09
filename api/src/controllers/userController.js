import { prisma } from '../lib/prisma.js';

const MAX_RESULTS = 20;

// Users whose username contains the search, to start a chat with them (never yourself)
export const searchUsers = async (req, res) => {
  const { search } = req.query;
  // Usernames are saved in lowercase, so the search is too
  const text = typeof search === 'string' ? search.trim().toLowerCase() : '';

  if (!text) {
    return res.json([]);
  }

  const users = await prisma.user.findMany({
    where: { username: { contains: text }, id: { not: req.user.id } },
    select: { id: true, username: true },
    orderBy: { username: 'asc' },
    take: MAX_RESULTS,
  });

  res.json(users);
};
