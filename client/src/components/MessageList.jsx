import { useEffect, useLayoutEffect, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Alert, Center, Loader, ScrollArea, Stack, Text } from '@mantine/core';
import { apiFetch } from '../lib/api.js';
import MessageBubble from './MessageBubble.jsx';

const PAGE_SIZE = 50;

export default function MessageList({ chatId, myId }) {
  const { data, error, isPending, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['messages', chatId],
      queryFn: ({ pageParam }) =>
        apiFetch(`/conversations/${chatId}/messages${pageParam ? `?before=${pageParam}` : ''}`),
      initialPageParam: null,
      getNextPageParam: (lastPage) => (lastPage.length < PAGE_SIZE ? undefined : lastPage[0].id),
    });

  const messages = data ? data.pages.toReversed().flat() : [];

  // Scroll to the bottom when the newest message changes
  const bottomRef = useRef(null);
  const newestId = messages.at(-1)?.id;

  useEffect(() => {
    bottomRef.current?.scrollIntoView();
  }, [newestId]);

  // Keep the same messages in view when older ones are added at the top
  const viewportRef = useRef(null);
  const previous = useRef({ oldestId: undefined, height: 0 });
  const oldestId = messages[0]?.id;

  useLayoutEffect(() => {
    const viewport = viewportRef.current;

    if (previous.current.oldestId && previous.current.oldestId !== oldestId) {
      viewport.scrollTop += viewport.scrollHeight - previous.current.height;
    }

    previous.current = { oldestId, height: viewport.scrollHeight };
  });

  const loadOlder = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <ScrollArea
      flex={1}
      mih={0}
      viewportRef={viewportRef}
      onTopReached={loadOlder}
      // The effect above already corrects the scroll
      viewportProps={{ style: { overflowAnchor: 'none' } }}
    >
      <Stack gap="sm" p="md">
        {(isPending || hasNextPage) && (
          <Center>
            <Loader size="sm" />
          </Center>
        )}

        {error && <Alert color="red">{error.message}</Alert>}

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
