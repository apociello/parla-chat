import { Link } from 'react-router';
import { ActionIcon, Avatar, Group, Text } from '@mantine/core';

// Who you are talking to. The back arrow only shows on mobile, where the list is hidden.
export default function ChatHeader({ chat, myId }) {
  const other = chat?.members.find((member) => member.id !== myId);

  return (
    <Group
      p="md"
      gap="sm"
      wrap="nowrap"
      style={{ borderBottom: '1px solid var(--mantine-color-default-border)' }}
    >
      <ActionIcon component={Link} to="/" variant="subtle" hiddenFrom="sm" aria-label="Back to chats">
        ←
      </ActionIcon>

      {other && (
        <>
          <Avatar name={other.username} color="initials" size="sm" />
          <Text fw={500} truncate="end">
            {other.username}
          </Text>
        </>
      )}
    </Group>
  );
}
