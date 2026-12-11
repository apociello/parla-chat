import { Navigate, Outlet } from 'react-router';
import { useAuth } from './useAuth.js';

export default function RequireAuth() {
  const { session } = useAuth();

  return session ? <Outlet /> : <Navigate to="/login" replace />;
}
