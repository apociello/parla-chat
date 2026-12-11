import { Navigate, Outlet } from 'react-router';
import { useAuth } from './useAuth.js';

export default function GuestOnly() {
  const { session } = useAuth();

  return session ? <Navigate to="/" replace /> : <Outlet />;
}
