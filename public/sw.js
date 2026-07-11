// FastSchema demo Service Worker.
//
// Load order matters: the in-memory filesystem polyfill must win over the
// wasm_exec.js enosys stub, so it is imported first, then its persistence layer,
// then the Go runtime glue.
importScripts('./memfs-polyfill.js', './memfs-persist.js', './wasm_exec.js');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('message', (e) => {
  // The launcher sends this once the visitor clicks Launch. Booting is gated on
  // it so a returning visitor who only reads the docs never downloads the ~12
  // MiB module or starts the Go backend in the background.
  if (e.data && e.data.type === 'boot') {
    startBoot();
    return;
  }
  // The page asks the worker to stop persisting before it clears IndexedDB for a
  // reset, so the about-to-boot fresh worker is not overwritten with stale data.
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
// worker as having no fetch handler and never routes requests to it. The Go
// handler resolves handlerReady once it has booted; app requests wait on it.
const handlerReady = new Promise((setHandler) => {
  self.wasmhttp = {
    path: '',
    setHandler: (handler) => {
      bootState = 'ready';
      setHandler(handler);
    },
  };
});

// Booting is gated: it happens only on an explicit 'boot' message from the
// launcher, or lazily when an app request (dash/api/files) is intercepted. This
// keeps the worker idle for docs-only visits. A failed boot resolves bootFailed
// so waiting requests get a 503 instead of hanging forever.
let bootState = 'idle';
let signalBootFailed;
const bootFailed = new Promise((resolve) => {
  signalBootFailed = resolve;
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
  e.respondWith(handleAppRequest(e.request));
});

// An app request means the demo is in use, so start the backend if it has not
// begun yet (covers a worker that restarted while the dash iframe is still
// mounted). Wait for the Go handler, but never hang: a failed boot returns 503.
async function handleAppRequest(request) {
  startBoot();
  const handler = await Promise.race([handlerReady, bootFailed.then(() => null)]);
  if (!handler) {
    return new Response('FastSchema demo runtime is unavailable.', {
      status: 503,
      headers: { 'content-type': 'text/plain' },
    });
  }
  return handler(request);
}

// Tell every open demo tab how the wasm download is going, so the shell can show
// a real progress bar (and surface a failure) instead of a faked timer.
function broadcast(message) {
  self.clients.matchAll({ includeUncontrolled: true }).then((clients) => {
    for (const client of clients) client.postMessage(message);
  });
}

// Fetch the wasm module with true byte-level progress. The pre-compressed
// fs.wasm.gz (about 11.7 MiB) is gunzipped in the browser with the native
// DecompressionStream, so any static host can serve a single small opaque file
// and we do not depend on host gzip for a 51 MiB module. Only the compressed
// blob ships, so a browser without DecompressionStream cannot run the demo: it
// gets a clear 'unsupported-browser' error rather than a failed raw fetch.
async function fetchWasmResponse() {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('unsupported-browser');
  }
  const url = './fs.wasm.gz';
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
  const body = res.body
    .pipeThrough(counter)
    .pipeThrough(new DecompressionStream('gzip'));
  // instantiateStreaming validates the wasm magic bytes, so a mangled blob (for
  // example a host that double-gunzipped the .gz) surfaces as a clean boot error.
  return new Response(body, { headers: { 'content-type': 'application/wasm' } });
}

// Boot the backend once, restoring the persisted filesystem first so Go opens
// the existing database file instead of creating an empty one. Idempotent: the
// bootState guard means repeated boot messages or app requests boot only once.
function startBoot() {
  if (bootState !== 'idle') return;
  bootState = 'booting';
  self.memfs.ready.then(async () => {
    const go = new Go();
    go.argv = ['fs.wasm'];
    try {
      const resp = await fetchWasmResponse();
      const { instance } = await WebAssembly.instantiateStreaming(resp, go.importObject);
      go.run(instance);
    } catch (err) {
      bootState = 'failed';
      signalBootFailed();
      console.error('FastSchema wasm boot failed', err);
      broadcast({ type: 'wasm-error', message: String((err && err.message) || err) });
    }
  });
}
