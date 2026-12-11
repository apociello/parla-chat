import { getSession } from './session.js';

const API_URL = import.meta.env.VITE_API_URL;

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

  // A wrong password is also a 401, but without a token
  if (res.status === 401 && token) {
    handleUnauthorized();
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error ?? 'Something went wrong');
  }

  return data;
}
