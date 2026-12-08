import { useEffect, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Alert, Button, Center, Loader, ScrollArea, Stack, Text } from '@mantine/core';
import { apiFetch } from '../lib/api.js';
import MessageBubble from './MessageBubble.jsx';

// The API sends messages in pages of 50
const PAGE_SIZE = 50;

export default function MessageList({ chatId, myId }) {
  const { data, error, isPending, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['messages', chatId],
      // pageParam is the cursor: null for the newest page, then the id to load messages before
      queryFn: ({ pageParam }) =>
        apiFetch(`/conversations/${chatId}/messages${pageParam ? `?before=${pageParam}` : ''}`),
      initialPageParam: null,
      // Each page comes oldest → newest, so the next (older) page goes before its first message.
      // Fewer than 50 means there is nothing older: undefined = no next page.
      getNextPageParam: (lastPage) => (lastPage.length < PAGE_SIZE ? undefined : lastPage[0].id),
    });

  // data.pages is [newest 50, the 50 before, ...]: reversed and joined, from oldest to newest
  const messages = data ? data.pages.toReversed().flat() : [];

  // Scroll to the bottom when the chat opens and with every new message,
  // but not when older messages are added at the top (the newest one doesn't change)
  const bottomRef = useRef(null);
  const newestId = messages.at(-1)?.id;

  useEffect(() => {
    bottomRef.current?.scrollIntoView();
  }, [newestId]);

  return (
    <ScrollArea flex={1} mih={0}>
      <Stack gap="sm" p="md">
        {isPending && (
          <Center>
            <Loader size="sm" />
          </Center>
        )}

        {error && <Alert color="red">{error.message}</Alert>}

        {hasNextPage && (
          <Center>
            <Button size="xs" loading={isFetchingNextPage} onClick={() => fetchNextPage()}>
              Load older messages
            </Button>
          </Center>
        )}

        {data && messages.length === 0 && (
          <Text c="dimmed" ta="center">
            No messages yet. Say hi!
          </Text>
        )}

        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} isMine={message.senderId === myId} />
        ))}
      </Stack>

      <div ref={bottomRef} />
    </ScrollArea>
  );
}
