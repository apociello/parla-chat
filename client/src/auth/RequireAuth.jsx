import { Navigate, Outlet } from 'react-router';
import { useAuth } from './useAuth.js';

// Pages inside it are only for logged in users: the rest go to the login
export default function RequireAuth() {
  const { session } = useAuth();

  return session ? <Outlet /> : <Navigate to="/login" replace />;
}
