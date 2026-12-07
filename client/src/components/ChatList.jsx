import { useMatch } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Center, Flex, Group, Loader, ScrollArea, Text, Title } from '@mantine/core';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../auth/useAuth.js';
import ChatListItem from './ChatListItem.jsx';

export default function ChatList() {
  const { session, logout } = useAuth();
  const openChat = useMatch('/chats/:id');

  // queryKey names this data in the cache: other parts of the app can update it later
  const {
    data: chats,
    isPending,
    error,
  } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => apiFetch('/conversations'),
  });

  return (
    <Flex direction="column" h="100%">
      <Group justify="space-between" p="md">
        <Title order={3}>Chats</Title>
        <Button size="xs" onClick={logout}>
          Log out
        </Button>
      </Group>

      <ScrollArea flex={1} mih={0}>
        {isPending && (
          <Center p="xl">
            <Loader size="sm" />
          </Center>
        )}

        {error && (
          <Alert color="red" m="md">
            {error.message}
          </Alert>
        )}

        {chats?.length === 0 && (
          <Text c="dimmed" ta="center" p="xl">
            No chats yet
          </Text>
        )}

        {chats?.map((chat) => (
          <ChatListItem
            key={chat.id}
            chat={chat}
            myId={session.user.id}
            active={openChat?.params.id === String(chat.id)}
          />
        ))}
      </ScrollArea>
    </Flex>
  );
}
