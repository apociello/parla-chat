import { prisma } from '../lib/prisma.js';

const MAX_RESULTS = 20;

export const searchUsers = async (req, res) => {
  const { search } = req.query;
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
