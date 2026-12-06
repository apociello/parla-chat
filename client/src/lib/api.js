import { getSession } from './session.js';

const API_URL = import.meta.env.VITE_API_URL;

// What to do when the API rejects our token (expired or invalid). The AuthProvider sets it.
let handleUnauthorized = () => {};

export const onUnauthorized = (handler) => {
  handleUnauthorized = handler;
};

export async function apiFetch(path, { body, ...options } = {}) {
  const token = getSession()?.token;
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error("Can't reach the server. Please try again later.");
  }

  // Only a request that sent a token means the session is over.
  // A wrong password in the login is also a 401, but there is no token yet.
  if (res.status === 401 && token) {
    handleUnauthorized();
  }

  // null if the response has no JSON (a 204, or an error page from the hosting)
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error ?? 'Something went wrong');
  }

  return data;
}
