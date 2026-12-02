import { prisma } from '../lib/prisma.js';
import { isValidId } from '../lib/ids.js';

// Only lets the request through if you are a member of the conversation in /:id,
// and leaves its id in req.conversationId. Goes after requireAuth.
export const requireMember = async (req, res, next) => {
  const conversationId = Number(req.params.id);

  if (!isValidId(conversationId)) {
    return res.status(404).json({ error: 'Conversation not found' });
  }

  const member = await prisma.member.findUnique({
    where: { userId_conversationId: { userId: req.user.id, conversationId } },
  });

  if (!member) {
    return res.status(404).json({ error: 'Conversation not found' });
  }

  req.conversationId = conversationId;
  next();
};
