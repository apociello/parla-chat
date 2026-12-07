import { Outlet, useMatch } from 'react-router';
import { Box, Flex } from '@mantine/core';
import ChatList from '../components/ChatList.jsx';

// Desktop: chat list on the left, open chat on the right.
// Mobile (below "sm"): one at a time, the list at "/" and the chat at "/chats/:id".
export default function ChatsLayout() {
  const isChatOpen = useMatch('/chats/:id') !== null;

  return (
    <Flex h="100dvh">
      <Box
        component="aside"
        w={{ base: '100%', sm: '360px' }}
        display={{ base: isChatOpen ? 'none' : 'block', sm: 'block' }}
        style={{ borderRight: '1px solid var(--mantine-color-default-border)' }}
      >
        <ChatList />
      </Box>

      <Box component="main" flex={1} display={{ base: isChatOpen ? 'block' : 'none', sm: 'block' }}>
        <Outlet />
      </Box>
    </Flex>
  );
}
