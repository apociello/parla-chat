import { prisma } from '../lib/prisma.js';
import { isValidId } from '../lib/ids.js';
import { messageFields } from '../lib/messages.js';

const PAGE_SIZE = 50;
const MAX_LENGTH = 2000;

// The 50 newest messages, or with ?before=<messageId> the 50 before that one.
// If fewer than 50 come back, there are no older messages.
export const listMessages = async (req, res) => {
  const { before } = req.query;
  const beforeId = Number(before);

  if (before !== undefined && !isValidId(beforeId)) {
    return res.status(400).json({ error: 'before must be a message id' });
  }

  const messages = await prisma.message.findMany({
    where: {
      conversationId: req.conversationId,
      // Prisma ignores a filter that is undefined: without ?before, no limit
      id: before === undefined ? undefined : { lt: beforeId },
    },
    // Ids grow in the order messages are sent: highest id first = newest first
    orderBy: { id: 'desc' },
    take: PAGE_SIZE,
    select: messageFields,
  });

  // The chat shows them from oldest to newest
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

  // Both writes or none: a message can never be saved without moving its chat to the top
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
