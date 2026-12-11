import { prisma } from '../lib/prisma.js';
import { isValidId } from '../lib/ids.js';
import { messageFields } from '../lib/messages.js';

const PAGE_SIZE = 50;
const MAX_LENGTH = 2000;

export const listMessages = async (req, res) => {
  const { before } = req.query;
  const beforeId = Number(before);

  if (before !== undefined && !isValidId(beforeId)) {
    return res.status(400).json({ error: 'before must be a message id' });
  }

  const messages = await prisma.message.findMany({
    where: {
      conversationId: req.conversationId,
      // Prisma ignores undefined filters
      id: before === undefined ? undefined : { lt: beforeId },
    },
    orderBy: { id: 'desc' },
    take: PAGE_SIZE,
    select: messageFields,
  });

  res.json(messages.reverse());
};

export const sendMessage = async (req, res) => {
  const { content } = req.body ?? {};
  const text = typeof content === 'string' ? content.trim() : '';

  if (!text) {
    return res.status(400).json({ error: 'Message content is required' });
  }
  if (text.length > MAX_LENGTH) {
    return res.status(400).json({ error: `Message must be at most ${MAX_LENGTH} characters` });
  }

  const message = await prisma.$transaction(async (tx) => {
    const newMessage = await tx.message.create({
      data: { conversationId: req.conversationId, senderId: req.user.id, content: text },
      select: messageFields,
    });

    await tx.conversation.update({
      where: { id: req.conversationId },
      data: { lastMessageAt: newMessage.createdAt },
    });

    return newMessage;
  });

  res.status(201).json(message);
};
