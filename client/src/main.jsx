import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AuthProvider from './auth/AuthProvider.jsx';
import RequireAuth from './auth/RequireAuth.jsx';
import GuestOnly from './auth/GuestOnly.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ChatsPage from './pages/ChatsPage.jsx';
import '@mantine/core/styles.css';
import './index.css';

const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [{ path: '/', element: <ChatsPage /> }],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

// Keeps the data asked to the API in a cache shared by the whole app
const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </QueryClientProvider>
    </MantineProvider>
  </StrictMode>,
);
