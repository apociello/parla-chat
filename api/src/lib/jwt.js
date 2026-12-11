import jwt from 'jsonwebtoken';

const EXPIRES_IN = '7d';

// Anyone can decode the payload: nothing secret goes in it
export const signToken = (userId) =>
  jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, { expiresIn: EXPIRES_IN });

export const verifyToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
