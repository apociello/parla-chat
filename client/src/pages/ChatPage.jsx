import { useParams } from 'react-router';
import { Center, Text } from '@mantine/core';

// Temporary: the next step shows the messages and the box to send them
export default function ChatPage() {
  const { id } = useParams();

  return (
    <Center h="100%">
      <Text c="dimmed">Chat {id}</Text>
    </Center>
  );
}
