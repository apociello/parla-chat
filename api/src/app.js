import express from 'express';
import authRoutes from './routes/authRoutes.js';
import conversationRoutes from './routes/conversationRoutes.js';
import { notFound, errorHandler } from './middlewares/errors.js';

// Builds the app without starting it, so tests can import it
const app = express();

app.use(express.json());

app.use('/auth', authRoutes);
app.use('/conversations', conversationRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
