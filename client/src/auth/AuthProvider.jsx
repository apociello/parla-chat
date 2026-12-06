import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AuthContext } from './useAuth.js';
import { getSession, saveSession, clearSession } from '../lib/session.js';
import { onUnauthorized } from '../lib/api.js';

export default function AuthProvider({ children }) {
  // Starts with the session saved in localStorage, if there is one
  const [session, setSession] = useState(getSession);
  const queryClient = useQueryClient();

  const login = useCallback((newSession) => {
    saveSession(newSession);
    setSession(newSession);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
    // Forget the cached chats, so the next user never sees them
    queryClient.clear();
  }, [queryClient]);

  // If the API rejects the token (it expired), log out
  useEffect(() => {
    onUnauthorized(logout);
  }, [logout]);

  return <AuthContext value={{ session, login, logout }}>{children}</AuthContext>;
}
