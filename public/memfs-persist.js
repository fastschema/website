// Persistence layer for the in-memory filesystem (memfs-polyfill.js).
//
// It snapshots the FastSchema data directory - the SQLite database file plus the
// content-schema and migration JSON files - into IndexedDB, and restores it
// before the wasm module boots. That makes the demo survive a page reload while
// keeping the live database fully in RAM (fast). Transient SQLite sidecar files
// (-journal/-wal/-shm) and the log directory are not persisted.
//
// Load order: after memfs-polyfill.js (uses self.MEMFS), before the wasm boots.
// sw.js gates registerWasmHTTPListener on self.memfs.ready so the restore lands
// before Go opens the database file.
(function (global) {
  'use strict';

  const CONFIG = {
    dbName: 'fastschema-wasm-demo',
    store: 'fs',
    key: 'snapshot',
    root: '/fastschema/data',
    excludeDirs: ['/fastschema/data/logs'],
    skipSuffixes: ['-journal', '-wal', '-shm'],
  };
  const DEBOUNCE_MS = 600;

  const MEMFS = global.MEMFS;
  if (!MEMFS || !global.indexedDB) {
    // No persistence available (e.g. polyfill missing or private mode): expose a
    // resolved ready promise so the boot path is unaffected.
    global.memfs = { ready: Promise.resolve(), disable() {}, flushNow() { return Promise.resolve(); } };
    return;
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = global.indexedDB.open(CONFIG.dbName, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(CONFIG.store);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function idbReq(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGet() {
    const db = await openDB();
    try {
      const tx = db.transaction(CONFIG.store, 'readonly');
      return await idbReq(tx.objectStore(CONFIG.store).get(CONFIG.key));
    } finally {
      db.close();
    }
  }

  async function idbPut(value) {
    const db = await openDB();
    try {
      const tx = db.transaction(CONFIG.store, 'readwrite');
      tx.objectStore(CONFIG.store).put(value, CONFIG.key);
      await new Promise((resolve, reject) => {
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }

  const isSkipped = (p) => CONFIG.skipSuffixes.some((s) => p.endsWith(s));

  async function restore() {
    let snap;
    try {
      snap = await idbGet();
    } catch (_) {
      return; // first run or IDB unavailable: start fresh
    }
    if (!snap) return;
    for (const dir of snap.dirs || []) MEMFS.ensureDir(dir);
    for (const path of Object.keys(snap.files || {})) {
      MEMFS.setFile(path, snap.files[path]);
    }
  }

  let disabled = false;
  let timer = null;
  let flushing = null;

  async function flush() {
    if (disabled) return;
    const snap = MEMFS.snapshot(CONFIG.root, CONFIG.excludeDirs);
    const files = {};
    for (const path of Object.keys(snap.files)) {
      if (!isSkipped(path)) files[path] = new Uint8Array(snap.files[path]);
    }
    try {
      await idbPut({ dirs: snap.dirs, files });
    } catch (_) {
      // best-effort: a failed persist must not break the running demo
    }
  }

  function schedule() {
    if (disabled) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      flushing = flush();
    }, DEBOUNCE_MS);
  }

  MEMFS.onMutate((path) => {
    if (disabled) return;
    const p = MEMFS.normalize(path);
    if (p !== CONFIG.root && !p.startsWith(CONFIG.root + '/')) return;
    if (CONFIG.excludeDirs.some((e) => p === e || p.startsWith(e + '/'))) return;
    if (isSkipped(p)) return;
    schedule();
  });

  global.memfs = {
    ready: restore().catch(() => {}),
    // Stop persisting and wait for any in-flight write to finish, so a reset that
    // deletes the store afterwards is not overwritten by a late flush. flush()
    // also re-checks `disabled`, so a scheduled-but-unstarted flush becomes a
    // no-op.
    async disable() {
      disabled = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      try { await flushing; } catch (_) { /* ignore */ }
    },
    flushNow() {
      if (timer) clearTimeout(timer);
      flushing = flush();
      return flushing;
    },
  };
})(typeof self !== 'undefined' ? self : globalThis);
