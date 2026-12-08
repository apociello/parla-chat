import { Paper, Stack, Text } from '@mantine/core';
import { formatMessageTime } from '../lib/formatTime.js';
import classes from '../styles/MessageBubble.module.css';

// Your messages on the right in blue, the other person's on the left in grey
export default function MessageBubble({ message, isMine }) {
  return (
    <Stack gap={2} align={isMine ? 'flex-end' : 'flex-start'}>
      <Paper
        px="sm"
        py="xs"
        radius="lg"
        maw="75%"
        bg={isMine ? 'blue.6' : 'gray.1'}
        c={isMine ? 'white' : undefined}
      >
        {/* pre-wrap keeps the line breaks; anywhere breaks very long words */}
        <Text size="sm" className={classes.content}>
          {message.content}
        </Text>
      </Paper>
      <Text size="xs" c="dimmed">
        {formatMessageTime(message.createdAt)}
      </Text>
    </Stack>
  );
}
