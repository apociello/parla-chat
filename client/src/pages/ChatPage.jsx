import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Anchor, Center, Flex, Stack } from '@mantine/core';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../auth/useAuth.js';
import ChatHeader from '../components/ChatHeader.jsx';
import MessageList from '../components/MessageList.jsx';
import MessageComposer from '../components/MessageComposer.jsx';

export default function ChatPage() {
  const { id } = useParams();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const { data: chat, error } = useQuery({
    queryKey: ['conversations', id],
    queryFn: () => apiFetch(`/conversations/${id}`),
  });

  // Opening a chat marks it as read, so its unread badge in the list goes away
  useEffect(() => {
    apiFetch(`/conversations/${id}/read`, { method: 'PATCH' })
      .then(() => queryClient.invalidateQueries({ queryKey: ['conversations'], exact: true }))
      // If the chat doesn't exist, the error above already shows it
      .catch(() => {});
  }, [id, queryClient]);

  if (error) {
    return (
      <Center h="100%" p="md">
        <Stack align="center">
          <Alert color="red">{error.message}</Alert>
          <Anchor component={Link} to="/">
            Back to chats
          </Anchor>
        </Stack>
      </Center>
    );
  }

  return (
    // key: a new chat starts from scratch (scroll at the bottom, empty message box)
    <Flex key={id} direction="column" h="100%">
      <ChatHeader chat={chat} myId={session.user.id} />
      <MessageList chatId={id} myId={session.user.id} />
      <MessageComposer chatId={id} />
    </Flex>
  );
}
