import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Group, Text, Textarea } from '@mantine/core';
import { apiFetch } from '../lib/api.js';

const MAX_LENGTH = 2000;

// The box to write and send a message. Enter sends, Shift+Enter adds a new line.
export default function MessageComposer({ chatId }) {
  const [content, setContent] = useState('');
  const queryClient = useQueryClient();

  const sendMutation = useMutation({
    mutationFn: (text) =>
      apiFetch(`/conversations/${chatId}/messages`, { method: 'POST', body: { content: text } }),
    onSuccess: (message) => {
      // Add the new message at the end of the newest page, without asking for all of them again
      queryClient.setQueryData(['messages', chatId], (old) =>
        old ? { ...old, pages: [[...old.pages[0], message], ...old.pages.slice(1)] } : old,
      );
      // The chat list changes: this chat goes to the top with the new last message
      queryClient.invalidateQueries({ queryKey: ['conversations'], exact: true });
      setContent('');
    },
  });

  const send = () => {
    const text = content.trim();
    if (text && !sendMutation.isPending) {
      sendMutation.mutate(text);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    send();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ borderTop: '1px solid var(--mantine-color-default-border)' }}>
      {sendMutation.error && (
        <Text c="red" size="xs" px="md" pt="xs">
          {sendMutation.error.message}
        </Text>
      )}

      <Group p="md" gap="sm" wrap="nowrap" align="flex-end">
        <Textarea
          flex={1}
          placeholder="Write a message…"
          autosize
          minRows={1}
          maxRows={5}
          maxLength={MAX_LENGTH}
          value={content}
          onChange={(event) => setContent(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
        />
        <Button type="submit" loading={sendMutation.isPending}>
          Send
        </Button>
      </Group>
    </form>
  );
}
