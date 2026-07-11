// In-memory filesystem polyfill for Go's js/wasm runtime.
//
// Go's wasm_exec.js ships a stub `globalThis.fs` whose every call returns
// ENOSYS, so any os.* operation (Getwd, MkdirAll, OpenFile, ReadDir...) fails in
// the browser. FastSchema touches the filesystem during boot - it creates data
// dirs, reads an optional .env, and the atlas migrator opens a migration dir -
// so we back those paths with a RAM filesystem instead of patching the Go core.
// Everything lives in one tab and is discarded on reload, which matches the
// demo's "fresh database per session" model.
//
// This file MUST be loaded before wasm_exec.js so the runtime picks up our `fs`
// and `process` instead of installing its enosys stub.
(function (global) {
  'use strict';

  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8');

  // Unix mode bits Go reads from stat results to classify entries.
  const S_IFDIR = 0x4000;
  const S_IFREG = 0x8000;

  const constants = {
    O_RDONLY: 0,
    O_WRONLY: 1,
    O_RDWR: 2,
    O_CREAT: 0o100,
    O_EXCL: 0o200,
    O_TRUNC: 0o1000,
    O_APPEND: 0o2000,
    O_DIRECTORY: 0o200000,
  };

  function fsError(code, message) {
    const err = new Error(message || code);
    err.code = code;
    return err;
  }

  // A node is either a directory (children Set of names) or a file (Uint8Array).
  class Node {
    constructor(isDir) {
      this.isDir = isDir;
      this.mtimeMs = 0;
      if (isDir) {
        this.children = new Set();
      } else {
        this.data = new Uint8Array(0);
      }
    }
  }

  // Flat path -> Node map. The root always exists.
  const nodes = new Map();
  nodes.set('/', new Node(true));

  function normalize(p) {
    if (p === '' || p === '.') return cwd;
    let path = p;
    if (path[0] !== '/') path = cwd + '/' + path;
    const parts = path.split('/');
    const out = [];
    for (const part of parts) {
      if (part === '' || part === '.') continue;
      if (part === '..') {
        out.pop();
        continue;
      }
      out.push(part);
    }
    return '/' + out.join('/');
  }

  function parentOf(path) {
    const i = path.lastIndexOf('/');
    return i <= 0 ? '/' : path.slice(0, i);
  }

  function baseOf(path) {
    return path.slice(path.lastIndexOf('/') + 1);
  }

  let cwd = '/';

  function statOf(node) {
    const mode = node.isDir ? S_IFDIR | 0o755 : S_IFREG | 0o644;
    const size = node.isDir ? 0 : node.data.length;
    return {
      dev: 0,
      ino: 0,
      mode: mode,
      nlink: 1,
      uid: 0,
      gid: 0,
      rdev: 0,
      size: size,
      blksize: 4096,
      blocks: Math.ceil(size / 512),
      atimeMs: node.mtimeMs,
      mtimeMs: node.mtimeMs,
      ctimeMs: node.mtimeMs,
      birthtimeMs: node.mtimeMs,
      isDirectory: () => node.isDir,
      isFile: () => !node.isDir,
    };
  }

  // Open file descriptors. 0/1/2 are reserved for stdio.
  const fds = new Map();
  let nextFd = 1000;

  function streamStdio(fd, buf) {
    const text = decoder.decode(buf);
    if (fd === 2) {
      console.error(text);
    } else {
      console.log(text);
    }
    return buf.length;
  }

  const fs = {
    constants: constants,

    writeSync(fd, buf) {
      if (fd === 1 || fd === 2) return streamStdio(fd, buf);
      const f = fds.get(fd);
      if (!f) throw fsError('EBADF');
      writeInto(f, buf, buf.length, null);
      return buf.length;
    },

    write(fd, buf, offset, length, position, callback) {
      if (fd === 1 || fd === 2) {
        const n = streamStdio(fd, buf.subarray(offset, offset + length));
        callback(null, n, buf);
        return;
      }
      const f = fds.get(fd);
      if (!f) return callback(fsError('EBADF'));
      const n = writeInto(f, buf.subarray(offset, offset + length), length, position);
      callback(null, n, buf);
    },

    read(fd, buffer, offset, length, position, callback) {
      const f = fds.get(fd);
      if (!f) return callback(fsError('EBADF'));
      const data = f.node.data;
      const pos = position === null || position === undefined || position < 0 ? f.pos : position;
      const n = Math.max(0, Math.min(length, data.length - pos));
      if (n > 0) buffer.set(data.subarray(pos, pos + n), offset);
      if (position === null || position === undefined || position < 0) f.pos += n;
      callback(null, n, buffer);
    },

    open(path, flags, mode, callback) {
      const p = normalize(path);
      let node = nodes.get(p);
      const create = (flags & constants.O_CREAT) !== 0;
      const excl = (flags & constants.O_EXCL) !== 0;
      const trunc = (flags & constants.O_TRUNC) !== 0;
      const append = (flags & constants.O_APPEND) !== 0;

      if (node && excl && create) return callback(fsError('EEXIST'));
      if (!node) {
        if (!create) return callback(fsError('ENOENT'));
        const parent = nodes.get(parentOf(p));
        if (!parent || !parent.isDir) return callback(fsError('ENOENT'));
        node = new Node(false);
        nodes.set(p, node);
        parent.children.add(baseOf(p));
      }
      if (node.isDir) {
        // Directories are opened (e.g. for readdir) with a no-op fd.
        const fd = nextFd++;
        fds.set(fd, { node: node, path: p, pos: 0 });
        return callback(null, fd);
      }
      if (trunc) node.data = new Uint8Array(0);
      const fd = nextFd++;
      fds.set(fd, { node: node, path: p, pos: append ? node.data.length : 0, append: append });
      callback(null, fd);
    },

    close(fd, callback) {
      fds.delete(fd);
      callback(null);
    },

    fsync(fd, callback) {
      callback(null);
    },

    fstat(fd, callback) {
      const f = fds.get(fd);
      if (!f) return callback(fsError('EBADF'));
      callback(null, statOf(f.node));
    },

    stat(path, callback) {
      const node = nodes.get(normalize(path));
      if (!node) return callback(fsError('ENOENT'));
      callback(null, statOf(node));
    },

    lstat(path, callback) {
      fs.stat(path, callback);
    },

    mkdir(path, perm, callback) {
      const p = normalize(path);
      if (nodes.get(p)) return callback(fsError('EEXIST'));
      const parent = nodes.get(parentOf(p));
      if (!parent || !parent.isDir) return callback(fsError('ENOENT'));
      const node = new Node(true);
      nodes.set(p, node);
      parent.children.add(baseOf(p));
      notify(p);
      callback(null);
    },

    rmdir(path, callback) {
      const p = normalize(path);
      const node = nodes.get(p);
      if (!node) return callback(fsError('ENOENT'));
      if (!node.isDir) return callback(fsError('ENOTDIR'));
      removePath(p);
      notify(p);
      callback(null);
    },

    unlink(path, callback) {
      const p = normalize(path);
      const node = nodes.get(p);
      if (!node) return callback(fsError('ENOENT'));
      if (node.isDir) return callback(fsError('EISDIR'));
      removePath(p);
      notify(p);
      callback(null);
    },

    rename(from, to, callback) {
      const a = normalize(from);
      const node = nodes.get(a);
      if (!node) return callback(fsError('ENOENT'));
      const b = normalize(to);
      const destParent = nodes.get(parentOf(b));
      if (!destParent || !destParent.isDir) return callback(fsError('ENOENT'));

      // Remove whatever currently occupies the destination, then re-key the
      // source and - for a directory - its entire subtree from prefix a to b.
      // Nodes are stored in one flat path-keyed map, so a dir move must rewrite
      // every descendant key or the children would be orphaned.
      removePath(b);
      const moved = [];
      for (const p of nodes.keys()) {
        if (p === a || p.startsWith(a + '/')) moved.push(p);
      }
      for (const p of moved) nodes.set(b + p.slice(a.length), nodes.get(p));
      for (const p of moved) nodes.delete(p);

      const oldParent = nodes.get(parentOf(a));
      if (oldParent && oldParent.isDir) oldParent.children.delete(baseOf(a));
      destParent.children.add(baseOf(b));
      notify(a);
      notify(b);
      callback(null);
    },

    readdir(path, callback) {
      const node = nodes.get(normalize(path));
      if (!node) return callback(fsError('ENOENT'));
      if (!node.isDir) return callback(fsError('ENOTDIR'));
      callback(null, Array.from(node.children));
    },

    truncate(path, length, callback) {
      const p = normalize(path);
      const node = nodes.get(p);
      if (!node || node.isDir) return callback(fsError('ENOENT'));
      resize(node, length);
      notify(p);
      callback(null);
    },

    ftruncate(fd, length, callback) {
      const f = fds.get(fd);
      if (!f) return callback(fsError('EBADF'));
      resize(f.node, length);
      notify(f.path);
      callback(null);
    },

    utimes(path, atime, mtime, callback) {
      const node = nodes.get(normalize(path));
      if (!node) return callback(fsError('ENOENT'));
      node.mtimeMs = mtime * 1000;
      callback(null);
    },

    // Permission/ownership and link calls are not meaningful in RAM; accept them
    // so os.Chmod-style cleanup paths do not abort, and reject the link family
    // which FastSchema never relies on.
    chmod(path, mode, callback) { callback(null); },
    fchmod(fd, mode, callback) { callback(null); },
    chown(path, uid, gid, callback) { callback(null); },
    fchown(fd, uid, gid, callback) { callback(null); },
    lchown(path, uid, gid, callback) { callback(null); },
    readlink(path, callback) { callback(fsError('EINVAL')); },
    symlink(target, path, callback) { callback(fsError('ENOSYS')); },
    link(path, link, callback) { callback(fsError('ENOSYS')); },
  };

  function writeInto(f, src, length, position) {
    const node = f.node;
    let pos;
    if (f.append) {
      pos = node.data.length;
    } else if (position === null || position === undefined || position < 0) {
      pos = f.pos;
    } else {
      pos = position;
    }
    const end = pos + length;
    if (end > node.data.length) {
      const grown = new Uint8Array(end);
      grown.set(node.data);
      node.data = grown;
    }
    node.data.set(src.subarray(0, length), pos);
    if (position === null || position === undefined || position < 0 || f.append) f.pos = pos + length;
    node.mtimeMs = Date.now();
    notify(f.path);
    return length;
  }

  function resize(node, length) {
    const next = new Uint8Array(length);
    next.set(node.data.subarray(0, Math.min(length, node.data.length)));
    node.data = next;
  }

  function removePath(p) {
    const node = nodes.get(p);
    if (!node) return;
    if (node.isDir) {
      for (const child of Array.from(node.children)) removePath(p === '/' ? '/' + child : p + '/' + child);
    }
    nodes.delete(p);
    const parent = nodes.get(parentOf(p));
    if (parent && parent.isDir) parent.children.delete(baseOf(p));
  }

  // Minimal process shim: Go's os.Getwd calls process.cwd(); the wasm_exec stub
  // throws ENOSYS for it. Preserve any stdout/stderr handling already present.
  const baseProcess = global.process || {};
  global.process = Object.assign({}, baseProcess, {
    getuid() { return -1; },
    getgid() { return -1; },
    geteuid() { return -1; },
    getegid() { return -1; },
    getgroups() { return []; },
    pid: 1,
    ppid: 0,
    umask() { return 0; },
    cwd() { return cwd; },
    chdir(dir) { cwd = normalize(dir); },
  });

  global.fs = fs;

  // Internal API consumed by the optional persistence layer (memfs-persist.js).
  // It is kept tiny on purpose: snapshot/restore the tree and observe mutations.
  let mutationListener = null;
  global.MEMFS = {
    // Recreate a directory and all missing ancestors.
    ensureDir(path) {
      const p = normalize(path);
      const parts = p === '/' ? [] : p.slice(1).split('/');
      let cur = '';
      for (const part of parts) {
        cur += '/' + part;
        let node = nodes.get(cur);
        if (!node) {
          node = new Node(true);
          nodes.set(cur, node);
          const parent = nodes.get(parentOf(cur));
          if (parent && parent.isDir) parent.children.add(part);
        }
      }
    },
    // Write a file (and its parent dirs) with the given bytes.
    setFile(path, data) {
      const p = normalize(path);
      this.ensureDir(parentOf(p));
      let node = nodes.get(p);
      if (!node || node.isDir) {
        node = new Node(false);
        nodes.set(p, node);
        nodes.get(parentOf(p)).children.add(baseOf(p));
      }
      node.data = new Uint8Array(data);
      node.mtimeMs = Date.now();
    },
    // Snapshot every file/dir under a prefix, skipping excluded prefixes.
    snapshot(rootPath, excludes) {
      const root = normalize(rootPath);
      const ex = (excludes || []).map(normalize);
      const dirs = [];
      const files = {};
      for (const [p, node] of nodes) {
        if (p !== root && !p.startsWith(root + '/')) continue;
        if (ex.some((e) => p === e || p.startsWith(e + '/'))) continue;
        if (node.isDir) dirs.push(p);
        else files[p] = node.data;
      }
      return { dirs, files };
    },
    // Register a single mutation observer (path of the changed node).
    onMutate(cb) { mutationListener = cb; },
    normalize,
  };

  function notify(path) {
    if (mutationListener) mutationListener(path);
  }
  global.MEMFS._notify = notify;
})(typeof self !== 'undefined' ? self : globalThis);
