// Terres Pliées — sauvegardes : IndexedDB, repli en mémoire, code d'échange.
const NAME = 'terres-pliees', VER = 1; let dbp = null; const mem = { worlds: new Map(), data: new Map() }; let broken = false;
const open = () => dbp || (dbp = new Promise((ok) => { try { const r = indexedDB.open(NAME, VER); r.onupgradeneeded = () => { r.result.createObjectStore('worlds', { keyPath: 'id' }); r.result.createObjectStore('data', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => { broken = true; ok(null); }; r.onblocked = () => { broken = true; ok(null); }; } catch (e) { broken = true; ok(null); } }));
const tx = async (st, mode, f) => { const db = await open(); if (!db) return f(null); return new Promise((ok, ko) => { const t = db.transaction(st, mode), q = f(t.objectStore(st)); t.oncomplete = () => ok(q && q.result); t.onerror = () => ko(t.error); t.onabort = () => ko(t.error); }); };
export const Save = {
  get volatile() { return broken; },
  async list() { const db = await open(); const a = db ? await tx('worlds', 'readonly', s => s.getAll()) : [...mem.worlds.values()]; return a.sort((p, q) => q.last - p.last); },
  async load(id) { const db = await open(); return db ? tx('data', 'readonly', s => s.get(id)) : mem.data.get(id); },
  async put(meta, data) { const db = await open(); if (!db) { mem.worlds.set(meta.id, meta); mem.data.set(data.id, data); return; } await new Promise((ok, ko) => { const t = db.transaction(['worlds', 'data'], 'readwrite'); t.objectStore('worlds').put(meta); t.objectStore('data').put(data); t.oncomplete = ok; t.onerror = () => ko(t.error); t.onabort = () => ko(t.error || new Error('annulé')); }); },
  async del(id) { const db = await open(); if (!db) { mem.worlds.delete(id); mem.data.delete(id); return; } await tx('worlds', 'readwrite', s => s.delete(id)); await tx('data', 'readwrite', s => s.delete(id)); },
  async sync(id, stamp) { const db = await open(); if (!db) { const m = mem.worlds.get(id); if (m) m.sync = stamp; return; } await new Promise((ok) => { const t = db.transaction('worlds', 'readwrite'), s = t.objectStore('worlds'), q = s.get(id); q.onsuccess = () => { if (q.result) { q.result.sync = stamp; s.put(q.result); } }; t.oncomplete = t.onerror = t.onabort = () => ok(); }); },
  /* code d'échange : JSON compressé en texte */
  async encode(meta, data) { const j = JSON.stringify({ v: 1, meta, data }, (k, v) => v instanceof Uint16Array ? { __u16: b64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) } : v instanceof Uint8Array ? { __u8: b64(v) } : v); const z = await pipe(new TextEncoder().encode(j), new CompressionStream('gzip')); return 'TP1:' + b64(z); },
  async decode(txt) { txt = txt.replace(/\s+/g, ''); if (!txt.startsWith('TP1:')) throw new Error('Ce code ne vient pas de Terres Pliées.'); const j = new TextDecoder().decode(await pipe(unb64(txt.slice(4)), new DecompressionStream('gzip'))); const o = JSON.parse(j, (k, v) => v && v.__u16 ? new Uint16Array(unb64(v.__u16).buffer) : v && v.__u8 ? unb64(v.__u8) : v); if (!o.meta || !o.data || typeof o.data.seed !== 'number') throw new Error('Code incomplet.'); return o; },
};
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
const unb64 = (t) => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const pipe = async (u, st) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(st)).arrayBuffer());
