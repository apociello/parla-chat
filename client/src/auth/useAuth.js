import { createContext, useContext } from 'react';

// Shares the session with every component: { session, login, logout }
export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);
