import { Link } from 'react-router';
import { Avatar, Badge, Group, NavLink, Text } from '@mantine/core';
import { formatChatTime } from '../lib/formatTime.js';

// One row of the Chats tab: who, their last message, when, and how many are unread
export default function ChatListItem({ chat, myId, active }) {
  const { members, lastMessage, unreadCount } = chat;
  // A private chat has two members: the one that isn't you
  const other = members.find((member) => member.id !== myId);
  const preview = lastMessage.senderId === myId ? `You: ${lastMessage.content}` : lastMessage.content;

  return (
    <NavLink
      component={Link}
      to={`/chats/${chat.id}`}
      active={active}
      leftSection={<Avatar name={other.username} color="initials" />}
      label={
        <Group justify="space-between" wrap="nowrap">
          <Text fw={500} truncate="end">
            {other.username}
          </Text>
          <Text size="xs" c="dimmed">
            {formatChatTime(lastMessage.createdAt)}
          </Text>
        </Group>
      }
      description={
        <Group justify="space-between" wrap="nowrap">
          <Text size="sm" c="dimmed" truncate="end">
            {preview}
          </Text>
          {unreadCount > 0 && (
            <Badge size="sm" circle>
              {unreadCount}
            </Badge>
          )}
        </Group>
      }
    />
  );
}
