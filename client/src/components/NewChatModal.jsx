import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '@mantine/hooks';
import { Alert, Avatar, Center, Loader, Modal, NavLink, Stack, Text, TextInput } from '@mantine/core';
import { apiFetch } from '../lib/api.js';

export default function NewChatModal({ opened, onClose }) {
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search.trim(), 300);
  const navigate = useNavigate();

  const {
    data: users,
    isFetching,
    error,
  } = useQuery({
    queryKey: ['users', debouncedSearch],
    queryFn: () => apiFetch(`/users?search=${encodeURIComponent(debouncedSearch)}`),
    enabled: debouncedSearch !== '',
  });

  const handleClose = () => {
    setSearch('');
    onClose();
  };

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
