export const notFound = (req, res) => {
  res.status(404).json({ error: 'Not found' });
};

export const errorHandler = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' });
  }

  // Prisma: unique value already taken
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Username already taken' });
  }

  // The details stay in the server log, never in the response
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
};
