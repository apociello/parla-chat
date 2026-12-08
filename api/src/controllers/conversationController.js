import { prisma } from '../lib/prisma.js';
import { isValidId } from '../lib/ids.js';
import { messageFields } from '../lib/messages.js';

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

// The Chats tab: your chats with messages, the one with the newest message first,
// each with its last message and how many messages from others you haven't read
export const listConversations = async (req, res) => {
  const myId = req.user.id;

  const conversations = await prisma.conversation.findMany({
    // lastMessageAt is null until the first message: empty private chats don't show up
    where: { members: { some: { userId: myId } }, lastMessageAt: { not: null } },
    include: {
      members: { select: { lastReadAt: true, user: { select: { id: true, username: true } } } },
      messages: { orderBy: { id: 'desc' }, take: 1, select: messageFields },
    },
    orderBy: { lastMessageAt: 'desc' },
  });

  // Each chat has its own lastReadAt, so one count per chat, all of them at the same time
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

// One chat with its members, for the header of the chat screen.
// requireMember already checked that it exists and that you are in it.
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
