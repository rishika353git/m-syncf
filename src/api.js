/**
 * API helper: all requests add Bearer token from localStorage.
 * Set VITE_API_BASE in .env (dev: http://localhost:4000, prod: http://localhost:4000).
 */

import { getToken } from './App';

const raw = import.meta.env.VITE_API_BASE || '';
const API_BASE = (!raw || raw.includes('mydomain.com')) ? 'http://localhost:4000' : raw;

export async function api(path, options = {}) {
  const token = getToken();
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (API_BASE.includes('ngrok')) headers['ngrok-skip-browser-warning'] = '1';
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}
