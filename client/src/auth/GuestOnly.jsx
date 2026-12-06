import { Navigate, Outlet } from 'react-router';
import { useAuth } from './useAuth.js';

// Login and register: if you are already logged in, go straight to the chats
export default function GuestOnly() {
  const { session } = useAuth();

  return session ? <Navigate to="/" replace /> : <Outlet />;
}
