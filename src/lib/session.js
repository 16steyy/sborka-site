import { useSyncExternalStore } from 'react';
import { sessionKey } from '../data/checkout.js';

let memoryToken;
let sessionMigrated = false;

function readToken() {
  if (memoryToken !== undefined) return memoryToken;
  try { return localStorage.getItem(sessionKey) || ''; }
  catch { return ''; }
}

function migrateSession() {
  if (sessionMigrated) return;
  sessionMigrated = true;
  try {
    const previous = sessionStorage.getItem(sessionKey);
    if (!previous) return;
    if (!readToken()) saveToken(previous);
    else sessionStorage.removeItem(sessionKey);
  } catch {}
}

export function saveToken(value) {
  memoryToken = value;
  try {
    if (value) localStorage.setItem(sessionKey, value);
    else localStorage.removeItem(sessionKey);
    memoryToken = undefined;
  } catch {}
  try {
    if (memoryToken && value) sessionStorage.setItem(sessionKey, value);
    else sessionStorage.removeItem(sessionKey);
  } catch {}
  window.dispatchEvent(new Event('sborka-session'));
}

export function clearToken(token) {
  if (readToken() !== token) return false;
  saveToken('');
  return true;
}

function subscribe(listener) {
  migrateSession();
  function onStorage(event) {
    if (event.key === sessionKey || event.key === null) {
      listener();
    }
  }
  window.addEventListener('sborka-session', listener);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener('sborka-session', listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function useSession() {
  return useSyncExternalStore(subscribe, readToken, () => '');
}
