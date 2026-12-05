import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import HomePage from './pages/HomePage.jsx';
import '@mantine/core/styles.css';
import './index.css';

const router = createBrowserRouter([{ path: '/', element: <HomePage /> }]);

// Keeps the data asked to the API in a cache shared by the whole app
const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </MantineProvider>
  </StrictMode>,
);
