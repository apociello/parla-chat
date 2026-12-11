import { prisma } from '../lib/prisma.js';
import { isValidId } from '../lib/ids.js';
import { messageFields } from '../lib/messages.js';

const withMembers = {
  members: { select: { user: { select: { id: true, username: true } } } },
};

const formatConversation = ({ id, members }) => ({
  id,
  members: members.map((member) => member.user),
});

export const openConversation = async (req, res) => {
  const myId = req.user.id;
  const { userId } = req.body ?? {};

  if (!isValidId(userId)) {
    return res.status(400).json({ error: 'userId must be a positive integer' });
  }
  if (userId === myId) {
    return res.status(400).json({ error: "You can't open a chat with yourself" });
  }

  const otherUser = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!otherUser) {
    return res.status(404).json({ error: 'User not found' });
  }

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
    // Another request created the same chat at the same time
    if (err.code !== 'P2002') throw err;
    conversation = await prisma.conversation.findUnique({ where: { dmKey }, include: withMembers });
  }

  res.json(formatConversation(conversation));
};

export const listConversations = async (req, res) => {
  const myId = req.user.id;

  const conversations = await prisma.conversation.findMany({
    where: { members: { some: { userId: myId } }, lastMessageAt: { not: null } },
    include: {
      members: { select: { lastReadAt: true, user: { select: { id: true, username: true } } } },
      messages: { orderBy: { id: 'desc' }, take: 1, select: messageFields },
    },
    orderBy: { lastMessageAt: 'desc' },
  });

  const unreadCounts = await Promise.all(
    conversations.map((conversation) => {
      const me = conversation.members.find((member) => member.user.id === myId);

      return prisma.message.count({
        where: {
          conversationId: conversation.id,
          senderId: { not: myId },
          createdAt: { gt: me.lastReadAt },
        },
      });
    }),
  );

  res.json(
    conversations.map((conversation, i) => ({
      ...formatConversation(conversation),
      lastMessage: conversation.messages[0],
      unreadCount: unreadCounts[i],
    })),
  );
};

export const getConversation = async (req, res) => {
  const conversation = await prisma.conversation.findUnique({
    where: { id: req.conversationId },
    include: withMembers,
  });

  res.json(formatConversation(conversation));
};

export const markAsRead = async (req, res) => {
  await prisma.member.update({
    where: { userId_conversationId: { userId: req.user.id, conversationId: req.conversationId } },
    data: { lastReadAt: new Date() },
  });

  res.status(204).end();
};
