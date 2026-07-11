// FastSchema demo Service Worker.
//
// Load order matters: the in-memory filesystem polyfill must win over the
// wasm_exec.js enosys stub, so it is imported first, then its persistence layer,
// then the Go runtime glue.
importScripts('./memfs-polyfill.js', './memfs-persist.js', './wasm_exec.js');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// The page asks the worker to stop persisting before it clears IndexedDB for a
// reset, so the about-to-boot fresh worker is not overwritten with stale data.
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'disable-persist') {
    // Ack only after persistence has fully stopped (any in-flight write settled),
    // so the page can safely delete the IndexedDB store next.
    Promise.resolve(self.memfs.disable()).then(() => {
      if (e.ports && e.ports[0]) e.ports[0].postMessage({ ok: true });
    });
  }
});

// Inlined go-wasm-http-server wiring. The fetch listener MUST be registered
// synchronously during the initial worker evaluation - otherwise Chrome flags the
// worker as having no fetch handler and never routes requests to it. Booting the
// wasm is deferred until the persisted filesystem has been restored, but early
// requests simply wait on handlerPromise until the Go handler is ready.
const handlerPromise = new Promise((setHandler) => {
  self.wasmhttp = { path: '', setHandler };
});

// Only the FastSchema app routes (dash SPA, REST API, served files) go to the Go
// handler. Everything else - this demo's own shell page and its assets (index
// .html, the polyfills, fs.wasm) - must fall through to the static host, or the
// worker would hijack its own loader page. '/docs' is intentionally NOT routed:
// when the demo is embedded on the same-origin documentation site, '/docs/...'
// are the docs pages and must reach the static host, not the wasm backend.
const APP_PREFIXES = ['/dash', '/api', '/files'];
self.addEventListener('fetch', (e) => {
  const { pathname } = new URL(e.request.url);
  if (!APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/'))) return;
  e.respondWith(handlerPromise.then((handler) => handler(e.request)));
});

// Tell every open demo tab how the wasm download is going, so the shell can show
// a real progress bar (and surface a failure) instead of a faked timer.
function broadcast(message) {
  self.clients.matchAll({ includeUncontrolled: true }).then((clients) => {
    for (const client of clients) client.postMessage(message);
  });
}

// Fetch the wasm module with true byte-level progress. Prefer the pre-compressed
// fs.wasm.gz (about 11.7 MiB) and gunzip it in the browser with the native
// DecompressionStream, so any static host can serve a single small opaque file
// and we do not depend on host gzip for a 51 MiB module. Where DecompressionStream
// is missing (very old browsers) fall back to the raw fs.wasm.
async function fetchWasmResponse() {
  const canGunzip = typeof DecompressionStream === 'function';
  const url = canGunzip ? './fs.wasm.gz' : './fs.wasm';
  const res = await fetch(url);
  if (!res.ok) throw new Error('fetch ' + url + ' failed: ' + res.status);
  const total = Number(res.headers.get('content-length')) || 0;
  let loaded = 0;
  // Count the compressed bytes as they arrive: that is the real network transfer.
  const counter = new TransformStream({
    transform(chunk, controller) {
      loaded += chunk.byteLength;
      broadcast({ type: 'wasm-progress', loaded, total });
      controller.enqueue(chunk);
    },
  });
  let body = res.body.pipeThrough(counter);
  if (canGunzip) body = body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(body, { headers: { 'content-type': 'application/wasm' } });
}

// Restore the persisted filesystem before booting, so Go opens the existing
// database file instead of creating an empty one.
self.memfs.ready.then(async () => {
  const go = new Go();
  go.argv = ['fs.wasm'];
  try {
    const resp = await fetchWasmResponse();
    const { instance } = await WebAssembly.instantiateStreaming(resp, go.importObject);
    go.run(instance);
  } catch (err) {
    console.error('FastSchema wasm boot failed', err);
    broadcast({ type: 'wasm-error', message: String((err && err.message) || err) });
  }
});
