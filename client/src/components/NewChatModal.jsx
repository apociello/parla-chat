import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '@mantine/hooks';
import { Alert, Avatar, Center, Loader, Modal, NavLink, Stack, Text, TextInput } from '@mantine/core';
import { apiFetch } from '../lib/api.js';

// Search a user by username and open the chat with them
export default function NewChatModal({ opened, onClose }) {
  const [search, setSearch] = useState('');
  // Only changes 300 ms after the last key, so we don't ask the API for every letter
  const [debouncedSearch] = useDebouncedValue(search.trim(), 300);
  const navigate = useNavigate();

  const {
    data: users,
    isFetching,
    error,
  } = useQuery({
    queryKey: ['users', debouncedSearch],
    queryFn: () => apiFetch(`/users?search=${encodeURIComponent(debouncedSearch)}`),
    // Don't search with an empty box
    enabled: debouncedSearch !== '',
  });

  const handleClose = () => {
    setSearch('');
    onClose();
  };

  // Opens the chat (the existing one, or a new empty one) and goes to it
  const openChatMutation = useMutation({
    mutationFn: (userId) => apiFetch('/conversations', { method: 'POST', body: { userId } }),
    onSuccess: (chat) => {
      handleClose();
      navigate(`/chats/${chat.id}`);
    },
  });

  return (
    <Modal opened={opened} onClose={handleClose} title="New chat">
      <Stack gap="sm">
        <TextInput
          placeholder="Search by username"
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
          data-autofocus
        />

        {(error || openChatMutation.error) && (
          <Alert color="red">{(error || openChatMutation.error).message}</Alert>
        )}

        {isFetching && (
          <Center>
            <Loader size="sm" />
          </Center>
        )}

        {users?.length === 0 && (
          <Text c="dimmed" ta="center" size="sm">
            No users found
          </Text>
        )}

        {users?.map((user) => (
          <NavLink
            key={user.id}
            label={user.username}
            leftSection={<Avatar name={user.username} color="initials" size="sm" />}
            onClick={() => openChatMutation.mutate(user.id)}
            disabled={openChatMutation.isPending}
          />
        ))}
      </Stack>
    </Modal>
  );
}
