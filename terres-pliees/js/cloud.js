// Terres Pliées — mêmes mondes sur tous les appareils d'une personne.
// S'appuie sur l'espace privé que la page Claude offre à chaque visiteur ; absent ailleurs, le jeu s'en passe.
import { Save } from './save.js';
const PART = 180000, MAXP = 60, wait = (n) => new Promise(r => setTimeout(r, n)); let col = null, line = Promise.resolve();
const again = async (f) => { try { return await f(); } catch (e) { if (!e || e.code !== 'unavailable') throw e; await wait(600 + Math.random() * 900); return f(); } };
export const Cloud = {
  on: false, full: false, heads: new Map(), clash: new Set(),
  async init(change) {
    try {
      const C = globalThis.claude; if (!C || !C.use) return; const [db, us] = await Promise.all([C.use('db'), C.use('user')]); if (!db || !us) return; const id = await us.id(); if (!id) return; col = db.collection('data/users/' + id);
      col.onSnapshot((s) => { this.heads.clear(); for (const d of s.docs) { const h = d.data(); if (h && h.n > 0 && typeof h.last === 'number') this.heads.set(d.id, { ...h, id: d.id }); } if (!s.metadata.fromCache) this.on = true; change(); }, () => { this.on = false; col = null; change(); });
    } catch (e) { console.warn('synchronisation indisponible', e && e.code); }
  },
  /* un autre appareil a-t-il une version que celui-ci ne connaît pas ? */
  ahead(m) { const h = this.heads.get(m.id); return !!h && h.last !== m.sync && h.last !== m.last; },
  parts: (id) => col.doc(id).collection('parts'),
  /* les morceaux partent dans l'emplacement libre, l'en-tête ne bascule qu'une fois tout écrit */
  push(meta, data) { return line = line.then(() => this.push_(meta, data)).catch((e) => { if (e && e.code === 'quota_exceeded') this.full = true; console.warn('synchronisation', e && (e.code || e.message)); return false; }); },
  async push_(meta, data) {
    if (!col || !this.on || this.clash.has(meta.id)) return false; const h = this.heads.get(meta.id); if (h && h.last === meta.last) return true; if (this.ahead(meta)) { this.clash.add(meta.id); return false; }
    const m = { ...meta }; delete m.sync; const t = await Save.encode(m, data), n = Math.ceil(t.length / PART); if (n > MAXP) { this.full = true; return false; } const slot = h && h.slot === 'a' ? 'b' : 'a', P = this.parts(meta.id); for (let i = 0; i < n; i++) await again(() => P.doc(slot + i).set({ t: t.slice(i * PART, (i + 1) * PART) }));
    const head = { name: m.name, mode: m.mode, diff: m.diff, day: m.day || 1, act: m.act || 1, last: m.last, made: m.made || m.last, slot, n, len: t.length }; await again(() => col.doc(meta.id).set(head)); this.heads.set(meta.id, { ...head, id: meta.id }); this.full = false; await Save.sync(meta.id, m.last); return m.last;
  },
  async pull(id) {
    await line; const s = await again(() => col.doc(id).get()), h = s.exists && s.data(); if (!h) throw new Error('Cette partie n’est plus dans ton espace.'); const P = this.parts(id), out = []; for (let i = 0; i < h.n; i += 4) out.push(...await Promise.all(Array.from({ length: Math.min(4, h.n - i) }, (_, k) => again(() => P.doc(h.slot + (i + k)).get()))));
    const t = out.map(q => q.exists ? q.data().t : '').join(''); if (t.length !== h.len) throw new Error('La copie de cette partie est incomplète. Réessaie dans un instant.'); const o = await Save.decode(t); o.meta.id = o.data.id = id; o.meta.sync = h.last; await Save.put(o.meta, o.data); this.clash.delete(id); return o.meta;
  },
  async del(id) { const h = this.heads.get(id); if (!col || !h) return; await again(() => col.doc(id).delete()); this.heads.delete(id); const P = this.parts(id); for (const s of ['a', 'b']) for (let i = 0; i < h.n + 1; i++) await P.doc(s + i).delete().catch(() => { }); },
};
