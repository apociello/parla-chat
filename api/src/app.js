import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import conversationRoutes from './routes/conversationRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { notFound, errorHandler } from './middlewares/errors.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/conversations', conversationRoutes);
app.use('/users', userRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
