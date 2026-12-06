import { Button, Center, Stack, Title } from '@mantine/core';
import { useAuth } from '../auth/useAuth.js';

// For now only shows who is logged in; the next step adds the chat list
export default function ChatsPage() {
  const { session, logout } = useAuth();

  return (
    <Center h="100dvh">
      <Stack align="center">
        <Title order={2}>Hi, {session.user.username}</Title>
        <Button variant="filled" onClick={logout}>
          Log out
        </Button>
      </Stack>
    </Center>
  );
}
