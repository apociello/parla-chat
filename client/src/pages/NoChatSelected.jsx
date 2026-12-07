import { Center, Text } from '@mantine/core';

// Right side on desktop when no chat is open (on mobile the list takes the whole screen)
export default function NoChatSelected() {
  return (
    <Center h="100%">
      <Text c="dimmed">Select a chat to start messaging</Text>
    </Center>
  );
}
