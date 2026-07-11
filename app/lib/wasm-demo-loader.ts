// Client-side helpers that drive the in-browser FastSchema demo.
//
// The whole BaaS (dashboard, REST API, ent + atlas, SQLite) runs as WebAssembly
// behind a Service Worker registered at the site root. This module owns the SW
// lifecycle, the real download-progress stream, the seeded auto-login and a full
// reset. It is imported only from the client Launch handler, so nothing here runs
// during prerender.

const IDB_NAME = 'fastschema-wasm-demo';
const SW_URL = '/sw.js';
const LOGIN_URL = '/api/auth/local/login';
const BOOT_TIMEOUT_MS = 60000;

export type DemoProgress = { loaded: number; total: number; ratio: number };

type ProgressHandler = (p: DemoProgress) => void;
type ErrorHandler = (message: string) => void;

export function isDemoSupported(): boolean {
  return typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
}

// Listen for the worker's real byte-progress and error broadcasts. Returns an
// unsubscribe function. Attach this before launching so no early message is lost.
export function subscribeDemoProgress(
  onProgress: ProgressHandler,
  onError: ErrorHandler,
): () => void {
  if (!isDemoSupported()) return () => {};

  const listener = (event: MessageEvent) => {
    const data = event.data || {};
    if (data.type === 'wasm-progress') {
      const total = Number(data.total) || 0;
      const loaded = Number(data.loaded) || 0;
      const ratio = total > 0 ? Math.min(1, loaded / total) : 0;
      onProgress({ loaded, total, ratio });
    } else if (data.type === 'wasm-error') {
      onError(String(data.message || 'unknown error'));
    }
  };

  navigator.serviceWorker.addEventListener('message', listener);
  return () => navigator.serviceWorker.removeEventListener('message', listener);
}

// Register the SW at root scope and wait until it controls the page. The first
// /api call blocks until the wasm app has booted, so the caller then runs
// autoLoginDemo to double as the readiness wait.
export async function launchDemo(): Promise<void> {
  if (!isDemoSupported()) {
    throw new Error('Service Workers are not available in this browser.');
  }
  await navigator.serviceWorker.register(SW_URL, { scope: '/' });
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) {
    await new Promise<void>((resolve) => {
      navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), {
        once: true,
      });
    });
  }
  await autoLoginDemo();
}

// Log in as the seeded demo admin and drop the JWT into the `token` cookie the
// dash reads. Retries while the wasm module finishes booting.
async function autoLoginDemo(): Promise<void> {
  const deadline = Date.now() + BOOT_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(LOGIN_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ login: 'admin', password: 'admin' }),
      });
      if (res.ok) {
        const json = await res.json();
        const data = json && json.data ? json.data : json;
        if (data && data.token) {
          document.cookie = `token=${data.token}; path=/; max-age=86400; samesite=lax`;
          return;
        }
      }
    } catch {
      // Worker still booting; fall through to the retry delay.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('backend did not become ready in time');
}

function tellWorker(message: unknown): Promise<void> {
  return new Promise((resolve) => {
    const sw = navigator.serviceWorker.controller;
    if (!sw) return resolve();
    const channel = new MessageChannel();
    channel.port1.onmessage = () => resolve();
    try {
      sw.postMessage(message, [channel.port2]);
    } catch {
      resolve();
    }
    setTimeout(resolve, 1500);
  });
}

function deleteDemoDatabase(): Promise<void> {
  return new Promise((resolve) => {
    const req = indexedDB.deleteDatabase(IDB_NAME);
    req.onsuccess = req.onerror = req.onblocked = () => resolve();
  });
}

// Stop the worker persisting, wipe the saved DB and auth cookie, unregister every
// worker, then reload so a brand-new empty wasm instance boots. Leaves no trace
// on a shared machine.
export async function resetDemo(): Promise<void> {
  if (!isDemoSupported()) return;
  await tellWorker({ type: 'disable-persist' });
  await deleteDemoDatabase();
  document.cookie = 'token=; path=/; max-age=0';
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(registrations.map((r) => r.unregister()));
  window.location.reload();
}
