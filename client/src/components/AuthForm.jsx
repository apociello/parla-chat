import { useState } from 'react';
import { Link } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import {
  Alert,
  Anchor,
  Button,
  Center,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../auth/useAuth.js';

const MODES = {
  login: {
    title: 'Log in',
    path: '/auth/login',
    button: 'Log in',
    switchText: "Don't have an account?",
    switchLink: { to: '/register', label: 'Sign up' },
  },
  register: {
    title: 'Create an account',
    path: '/auth/register',
    button: 'Sign up',
    switchText: 'Already have an account?',
    switchLink: { to: '/login', label: 'Log in' },
  },
};

// The login and register forms: same fields, different endpoint and texts
export default function AuthForm({ mode }) {
  const texts = MODES[mode];
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // useMutation: for requests that change something on the server (here, POST)
  const authMutation = useMutation({
    mutationFn: () => apiFetch(texts.path, { method: 'POST', body: { username, password } }),
    // The API returns { token, user }: saving it logs us in, and GuestOnly sends us to the chats
    onSuccess: login,
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    authMutation.mutate();
  };

  return (
    <Center mih="100dvh" p="md">
      <Paper component="form" onSubmit={handleSubmit} withBorder p="xl" radius="md" w="100%" maw={400}>
        <Stack>
          <Title order={2}>{texts.title}</Title>

          {authMutation.error && <Alert color="red">{authMutation.error.message}</Alert>}

          <TextInput
            label="Username"
            value={username}
            onChange={(event) => setUsername(event.currentTarget.value)}
            autoComplete="username"
            required
          />
          <PasswordInput
            label="Password"
            description={mode === 'register' ? 'At least 8 characters' : undefined}
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
          />

          <Button type="submit" loading={authMutation.isPending}>
            {texts.button}
          </Button>

          <Text size="sm" ta="center">
            {texts.switchText}{' '}
            <Anchor component={Link} to={texts.switchLink.to}>
              {texts.switchLink.label}
            </Anchor>
          </Text>
        </Stack>
      </Paper>
    </Center>
  );
}
