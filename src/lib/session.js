import { useSyncExternalStore } from 'react';
import { sessionKey } from '../data/checkout.js';

let memoryToken = '';
function readToken() {
  try { return sessionStorage.getItem(sessionKey) || memoryToken; }
  catch { return memoryToken; }
}

export function saveToken(value) {
  memoryToken = value;
  try {
    if (value) sessionStorage.setItem(sessionKey, value);
    else sessionStorage.removeItem(sessionKey);
  } catch {}
  window.dispatchEvent(new Event('sborka-session'));
}

function subscribe(listener) {
  window.addEventListener('sborka-session', listener);
  return () => window.removeEventListener('sborka-session', listener);
}

export function useSession() {
  return useSyncExternalStore(subscribe, readToken, () => '');
}
