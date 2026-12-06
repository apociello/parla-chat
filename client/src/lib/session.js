// The session ({ token, user }) is kept in localStorage, so it survives a page reload
const KEY = 'parla-session';

export const getSession = () => JSON.parse(localStorage.getItem(KEY));

export const saveSession = (session) => localStorage.setItem(KEY, JSON.stringify(session));

export const clearSession = () => localStorage.removeItem(KEY);
