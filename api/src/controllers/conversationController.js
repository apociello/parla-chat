import { prisma } from '../lib/prisma.js';

// Only the public fields of each member (never the password hash)
const withMembers = {
  members: { select: { user: { select: { id: true, username: true } } } },
};

// What the API sends back: the conversation id and its members, the client shows the one that isn't you
const formatConversation = ({ id, members }) => ({
  id,
  members: members.map((member) => member.user),
});

// Opens the private chat with another user: the existing one, or a new one
export const openConversation = async (req, res) => {
  const myId = req.user.id;
  const { userId } = req.body ?? {};

  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(400).json({ error: 'userId must be a positive integer' });
  }
  if (userId === myId) {
    return res.status(400).json({ error: "You can't open a chat with yourself" });
  }

  const otherUser = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!otherUser) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Same key whoever opens the chat: Ana (3) → Bob (7) and Bob → Ana are both "3:7"
  const dmKey = `${Math.min(myId, userId)}:${Math.max(myId, userId)}`;

  let conversation;
  try {
    conversation = await prisma.conversation.upsert({
      where: { dmKey },
      update: {},
      create: { dmKey, members: { create: [{ userId: myId }, { userId }] } },
      include: withMembers,
    });
  } catch (err) {
    // Both users opened the chat at the same time and the other request created it first:
    // the @unique on dmKey stopped the duplicate, so return the one that already exists
    if (err.code !== 'P2002') throw err;
    conversation = await prisma.conversation.findUnique({ where: { dmKey }, include: withMembers });
  }

  res.json(formatConversation(conversation));
};

// The conversations you are a member of, newest first
export const listConversations = async (req, res) => {
  const conversations = await prisma.conversation.findMany({
    where: { members: { some: { userId: req.user.id } } },
    include: withMembers,
    orderBy: { createdAt: 'desc' },
  });

  res.json(conversations.map(formatConversation));
};
