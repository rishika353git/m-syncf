/**
 * App: routes for Login, Register, Dashboard, Admin.
 * Token stored in localStorage so extension can read it (or we sync to chrome.storage from here).
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Crm from './pages/Crm';
import Admin from './pages/Admin';
import Settings from './pages/Settings';
import Upgrade from './pages/Upgrade';
import Checkout from './pages/Checkout';
import Landing from './pages/Landing';
import Contacts from './pages/Contacts';
import Tasks from './pages/Tasks';

// Use localhost when unset or placeholder (so production build works without changing .env.production)
const rawApiBase = import.meta.env.VITE_API_BASE || '';
const API_BASE = (!rawApiBase || rawApiBase.includes('mydomain.com')) ? 'http://localhost:4000' : rawApiBase;

// Get token from localStorage (dashboard) or we could sync to chrome.storage when in extension context
export function getToken() {
  return localStorage.getItem('msync_token');
}

export function setToken(token) {
  localStorage.setItem('msync_token', token);
  // If we're in extension popup, also write to chrome.storage (optional)
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    chrome.storage.local.set({ msync_token: token });
  }
}

export function clearToken() {
  localStorage.removeItem('msync_token');
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    chrome.storage.local.remove(['msync_token']);
  }
}

// Protected route wrapper
function Protected({ children, adminOnly }) {
  const token = getToken();
  if (!token) return <Navigate to="/login" replace />;
  // For admin route we could decode JWT and check role; for now Admin page will check on load
  return children;
}

// When OAuth redirects to this app's origin at /api/auth/callback (e.g. ngrok pointing at frontend),
// send the browser to the backend so the callback is handled there.
// When backend is ngrok, use fetch with ngrok-skip header to avoid the "Visit Site" interstitial.
function OAuthCallbackRedirect() {
  const target = `${API_BASE}/api/auth/callback${window.location.search}`;
  if (API_BASE.includes('ngrok')) {
    fetch(target, {
      redirect: 'manual',
      credentials: 'include',
      headers: { 'ngrok-skip-browser-warning': '1' },
    })
      .then((r) => {
        const loc = r.headers.get('Location');
        if (loc && (r.status === 301 || r.status === 302 || r.status === 303)) {
          window.location.replace(loc);
          return;
        }
        window.location.replace(target);
      })
      .catch(() => window.location.replace(target));
    return null;
  }
  window.location.replace(target);
  return null;
}

// When Google OAuth redirects to /dashboard?token=JWT, set token before Protected runs
if (typeof window !== 'undefined') {
  const p = new URLSearchParams(window.location.search);
  const t = p.get('token');
  if (t) {
    setToken(t);
    window.history.replaceState({}, '', window.location.pathname);
  }
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/dashboard/crm" element={<Protected><Crm /></Protected>} />
      <Route path="/dashboard/settings" element={<Protected><Settings /></Protected>} />
      <Route path="/dashboard/upgrade" element={<Protected><Upgrade /></Protected>} />
      <Route path="/dashboard/checkout" element={<Protected><Checkout /></Protected>} />
      <Route path="/dashboard/contacts" element={<Protected><Contacts /></Protected>} />
      <Route path="/dashboard/tasks" element={<Protected><Tasks /></Protected>} />
      <Route path="/admin" element={<Protected><Admin /></Protected>} />
      <Route path="/api/auth/callback" element={<OAuthCallbackRedirect />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export { API_BASE };
