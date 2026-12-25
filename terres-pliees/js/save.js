// Terres Pliées — sauvegardes : IndexedDB, repli en mémoire, code d'échange.
const NAME = 'terres-pliees', VER = 1; let dbp = null; const mem = { worlds: new Map(), data: new Map() }; let broken = false;
/* La connexion peut mourir en arrière-plan (iPhone) : on l'oublie et on la rouvre au besoin suivant. */
const forget = () => { dbp = null; };
const open = () => dbp || (dbp = new Promise((ok) => { let done = false; const end = (d) => { if (done) { if (d) d.close(); return; } done = true; broken = !d; if (!d) forget(); ok(d); }; setTimeout(() => end(null), 3000); try { const r = indexedDB.open(NAME, VER); r.onupgradeneeded = () => { r.result.createObjectStore('worlds', { keyPath: 'id' }); r.result.createObjectStore('data', { keyPath: 'id' }); }; r.onsuccess = () => { const d = r.result; d.onclose = forget; d.onversionchange = () => { d.close(); forget(); }; end(d); }; r.onerror = () => end(null); } catch (e) { end(null); } }));
const once = async (stores, mode, f) => { const db = await open(); if (!db) throw new Error('stockage indisponible'); return new Promise((ok, ko) => { const t = db.transaction(stores, mode), out = f((n) => t.objectStore(n)); t.oncomplete = () => ok(out && 'result' in out ? out.result : undefined); t.onerror = () => ko(t.error); t.onabort = () => ko(t.error || new Error('annulé')); }); };
const run = async (stores, mode, f) => { try { return await once(stores, mode, f); } catch (e) { if (e && e.name === 'QuotaExceededError') throw e; forget(); return once(stores, mode, f); } };
export const Save = {
  get volatile() { return broken; },
  /* mondes du disque, complétés par ceux que le stockage a refusés pendant cette visite */
  async list() { let a = []; try { a = await run('worlds', 'readonly', s => s('worlds').getAll()); } catch (e) { broken = true; } const m = new Map(a.map(w => [w.id, w])); for (const w of mem.worlds.values()) if (!m.has(w.id) || m.get(w.id).last < w.last) m.set(w.id, w); return [...m.values()].sort((p, q) => q.last - p.last); },
  async load(id) { let d = null, w = null; try { d = await run('data', 'readonly', s => s('data').get(id)); w = await run('worlds', 'readonly', s => s('worlds').get(id)); } catch (e) { broken = true; } const m = mem.worlds.get(id); return m && (!d || !w || m.last > w.last) ? mem.data.get(id) : d; },
  /* renvoie vrai si la partie est bien sur le disque */
  async put(meta, data) { try { await run(['worlds', 'data'], 'readwrite', s => { s('worlds').put(meta); return s('data').put(data); }); broken = false; mem.worlds.delete(meta.id); mem.data.delete(meta.id); return true; } catch (e) { console.warn('sauvegarde', e && e.name); broken = true; mem.worlds.set(meta.id, meta); mem.data.set(meta.id, data); return false; } },
  async del(id) { mem.worlds.delete(id); mem.data.delete(id); try { await run(['worlds', 'data'], 'readwrite', s => { s('worlds').delete(id); s('data').delete(id); }); } catch (e) { broken = true; } },
  async sync(id, stamp) { const m = mem.worlds.get(id); if (m) m.sync = stamp; try { await run('worlds', 'readwrite', s => { const o = s('worlds'), q = o.get(id); q.onsuccess = () => { if (q.result) { q.result.sync = stamp; o.put(q.result); } }; }); } catch (e) { broken = true; } },
  /* code d'échange : JSON compressé en texte */
  async encode(meta, data) { const j = JSON.stringify({ v: 1, meta, data }, (k, v) => v instanceof Uint16Array ? { __u16: b64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) } : v instanceof Uint8Array ? { __u8: b64(v) } : v); const z = await pipe(new TextEncoder().encode(j), new CompressionStream('gzip')); return 'TP1:' + b64(z); },
  async decode(txt) { txt = txt.replace(/\s+/g, ''); if (!txt.startsWith('TP1:')) throw new Error('Ce code ne vient pas de Terres Pliées.'); const j = new TextDecoder().decode(await pipe(unb64(txt.slice(4)), new DecompressionStream('gzip'))); const o = JSON.parse(j, (k, v) => v && v.__u16 ? new Uint16Array(unb64(v.__u16).buffer) : v && v.__u8 ? unb64(v.__u8) : v); if (!o.meta || !o.data || typeof o.data.seed !== 'number') throw new Error('Code incomplet.'); return o; },
};
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
const unb64 = (t) => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const pipe = async (u, st) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(st)).arrayBuffer());
