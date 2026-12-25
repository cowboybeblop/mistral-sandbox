// Terres Pliées — monde côté page : tronçons reçus du worker, blocs, rayons, collisions, plis.
const TP = globalThis.TP, { ckey, H, blocks, B } = TP;

async function makeWorker(base) {
  // 1) worker classique ; 2) si refusé, copie du code dans un blob
  const test = (w) => new Promise((ok, ko) => { const t = setTimeout(() => ko(new Error('délai')), 9000); w.onmessage = (e) => { if (e.data.t === 'ready') { clearTimeout(t); ok(w); } }; w.onerror = (e) => { clearTimeout(t); ko(e); }; });
  try { return await test(new Worker(new URL('worker.js', base))); } catch (e) { console.warn('worker direct refusé, essai par blob', e && e.message); }
  const src = await Promise.all(['data.js', 'build.js', 'core.js', 'sous-sol.js', 'maille.js', 'worker.js'].map(f => fetch(new URL(f, base)).then(r => r.text())));
  return test(new Worker(URL.createObjectURL(new Blob([src.join('\n;\n')], { type: 'text/javascript' }))));
}

export class World {
  constructor(engine) { this.e = engine; this.chunks = new Map(); this.dmap = new Map(); this.folds = new TP.Folds(); this.epoch = 0; this.dim = 'over'; this.edits = {}; this.fold = null; this.on = {}; this.last = null; this.lastK = -1; this.queue = []; this.ready = false; this.halo = { x: 0, y: 0, z: 0, r: 0 }; this.thru = new Set(); }
  async init() { const w = await makeWorker(import.meta.url); w.onmessage = (e) => this.msg(e.data); w.onerror = (e) => console.error('worker', e.message); this.w = w; this.quiet = 0; this.asked = false; }
  /* Le navigateur peut tuer le worker (mémoire, arrière-plan) sans prévenir : s'il ne répond plus, on en relance un. */
  pulse(dt) {
    if (this.hiring) return; this.quiet += dt; if (this.quiet > 3 && !this.asked) { this.asked = true; this.w.postMessage({ t: 'ping' }); } if (this.quiet > 11 && !this.fold) this.revive();
  }
  async revive() {
    this.hiring = true; try { this.w.terminate(); await this.init(); for (const c of this.chunks.values()) c.old = true; this.hello(); this.emit('revive', true); } catch (e) { console.error(e); this.quiet = -30; this.emit('revive', false); } this.hiring = false;
  }
  hello() { const ed = {}; for (const k in this.edits) { const a = []; for (const [i, id] of this.edits[k]) a.push(i, id); ed[k] = a; } this.idle = false; this.w.postMessage({ t: 'init', seed: this.seed, dim: this.dim, old: this.old, folds: this.foldList, edits: ed, center: this.center, radius: this.radius, bushy: this.bushy, epoch: this.epoch }); }
  genOf(seed, dim, old = this.old) { const k = dim + seed; if (!this.gens || old !== this.gensOld) { this.gens = new Map(); this.gensOld = old; } let g = this.gens.get(k); if (!g) { if (this.gens.size > 3) this.gens.delete(this.gens.keys().next().value); this.gens.set(k, g = new TP.Gen(seed, dim, dim === 'over' ? old : null)); } return g; }
  emit(k, ...a) { if (this.on[k]) this.on[k](...a); }

  open({ seed, dim, folds, edits, center, radius, bushy, old = null }) {
    this.old = old;
    this.e.clearChunks(); this.chunks.clear(); this.dmap.clear(); this.last = null; this.lastK = -1; this.fold = null; this.e.U.uFoldT.value = 0; this.queue = [];
    this.seed = seed; this.dim = dim; this.foldList = folds; this.folds = new TP.Folds(folds); this.edits = edits; this.radius = radius; this.bushy = bushy; this.center = center; this.epoch++; this.base = this.epoch; this.ready = false;
    this.gen = this.genOf(seed, dim);
    this.hello(); this.seams();
  }
  msg(m) {
    this.quiet = 0; this.asked = false; if (m.t === 'pong') return;
    if (m.epoch !== undefined && m.epoch < this.base) return;   // reste d'un monde précédent
    if (m.t === 'chunk') { if (m.dim === this.dim) this.chunk(m); } else if (m.t === 'drop') { if (m.dim === this.dim) { if (this.fold) this.queue.push(m); else this.drop(m); } } else if (m.t === 'idle') { if (m.epoch === this.epoch) { this.idle = true; const old = []; for (const c of this.chunks.values()) if (c.old) old.push(c.key); if (old.length) this.drop({ keys: old }); } }
  }
  drop(m) { for (const k of m.keys) { const c = this.chunks.get(k); if (!c) continue; this.chunks.delete(k); this.e.dropChunk(k); if (c.dk !== null && this.dmap.get(c.dk) === c) this.dmap.delete(c.dk); if (this.last === c) { this.last = null; this.lastK = -1; } this.emit('drop', c); } }
  chunk(m) {
    const key = ckey(m.cx, m.cz); let c = this.chunks.get(key); const fresh = !c;
    if (!c) { if (!m.data) return; c = { cx: m.cx, cz: m.cz, key, dk: null }; this.chunks.set(key, c); this.place(c); }
    if (m.data) { c.old = false; c.data = m.data; c.bio = m.bio; c.top = m.top; }
    const f = this.fold; if (f && f.kind === 'fold' && f.phase !== 'done' && m.epoch === f.epoch && !fresh && c.light) { f.pending.set(key, m); return; }
    c.light = m.light; c.lum = m.m.lum || null; const ec = this.e.setChunk(key, m.m); if (c.dx !== null) this.e.placeChunk(ec, c.dx, c.dz); if (fresh) this.emit('load', c); else this.emit('mesh', c);
  }
  place(c) { c.dx = this.folds.toD('x', c.cx); c.dz = this.folds.toD('z', c.cz); if (c.dx === null || c.dz === null) { c.dx = null; c.dk = null; } else { c.dk = ckey(c.dx, c.dz); this.dmap.set(c.dk, c); } }
  replaceAll() { this.dmap.clear(); this.last = null; this.lastK = -1; for (const c of this.chunks.values()) { this.place(c); const ec = this.e.chunks.get(c.key); if (ec) { if (c.dx !== null) this.e.placeChunk(ec, c.dx, c.dz); else this.e.placeChunk(ec, 1e5, 1e5); } } this.seams(); }
  seams() { for (const ax of ['x', 'z']) { const s = this.folds.seams(ax), u = this.e.U[ax === 'x' ? 'uSeamX' : 'uSeamZ'].value; for (let i = 0; i < 8; i++) u[i >> 2].setComponent(i & 3, s[i] === undefined ? 1e6 : s[i] * 16); } }
  view(center, radius = this.radius, bushy = this.bushy) { if (this.fold) return; if (this.center[0] === center[0] && this.center[1] === center[1] && radius === this.radius && bushy === this.bushy) return; this.center = center; this.radius = radius; this.bushy = bushy; this.idle = false; this.w.postMessage({ t: 'view', center, radius, bushy }); }

  /* accès aux blocs (coordonnées visibles) */
  at(cx, cz) { const k = ckey(cx, cz); if (k === this.lastK) return this.last; const c = this.dmap.get(k); if (c) { this.last = c; this.lastK = k; } return c; }
  get(x, y, z) { if (y < 0) return B.bedrock; if (y >= H) return 0; const c = this.at(x >> 4, z >> 4); return c && c.data ? c.data[y << 8 | (z & 15) << 4 | x & 15] : 0; }
  loaded(x, z) { const c = this.at(x >> 4, z >> 4); return !!(c && c.data); }
  light(x, y, z) { x = Math.floor(x); y = Math.floor(y); z = Math.floor(z); if (y >= H) return [1, 0]; if (y < 0) return [0, 0]; const c = this.at(x >> 4, z >> 4); if (!c || !c.light) return [1, 0]; const l = c.light[y << 8 | (z & 15) << 4 | x & 15]; return [(l >> 4) / 15, (l & 15) / 15]; }
  set(x, y, z, id, quiet) {
    if (y < 1 || y >= H) return false; const c = this.at(x >> 4, z >> 4); if (!c || !c.data) return false; const i = y << 8 | (z & 15) << 4 | x & 15, old = c.data[i]; if (old === id) return false;
    c.data[i] = id; const k = c.cx + ',' + c.cz; (this.edits[k] || (this.edits[k] = new Map())).set(i, id); this.batch = this.batch || []; this.batch.push(c.cx, c.cz, i, id); if (!quiet) this.emit('block', x, y, z, id, old); return true;
  }
  flush() { if (this.batch && this.batch.length) { this.w.postMessage({ t: 'set', list: this.batch }); this.batch = null; } }
  surface(x, z) { for (let y = H - 1; y > 0; y--) { const b = blocks[this.get(x, y, z)]; if (b.solid && b.extra !== 'leaves') return y; } return 0; }
  biome(x, z) { const c = this.at(Math.floor(x) >> 4, Math.floor(z) >> 4); return c && c.bio ? TP.biomeKeys[c.bio[(Math.floor(z) & 15) << 4 | Math.floor(x) & 15]] : 'plains'; }
  wx(x) { return this.folds.posW('x', x); } wz(z) { return this.folds.posW('z', z); }
  dpos(x, z) { const X = this.folds.posD('x', x), Z = this.folds.posD('z', z); return X === null || Z === null ? null : [X, Z]; }

  /* blocs à phase : l'ombre n'existe que dans le noir, la lueur qu'à la lumière (lampe voisine, ou lanterne du montreur) */
  lit(x, y, z) { const h = this.halo; if (h.r > 0) { const a = x + .5 - h.x, b = y + .5 - h.y, c = z + .5 - h.z; if (a * a + b * b + c * c < h.r * h.r) return true; } const c = this.at(x >> 4, z >> 4); return !!(c && c.light) && (c.light[y << 8 | (z & 15) << 4 | x & 15] & 15) >= TP.LIT; }
  here(ph, x, y, z) { return this.lit(x, y, z) === (ph === 2); }
  /* un corps pris dans un bloc qui revient peut en sortir : la case reste ouverte tant qu'il y est */
  slip(b) {
    const r = b.w / 2 + .02, T = this.thru, keep = new Set(); for (let y = Math.floor(b.y + .02); y <= Math.floor(b.y + b.h); y++) for (let z = Math.floor(b.z - r); z <= Math.floor(b.z + r); z++) for (let x = Math.floor(b.x - r); x <= Math.floor(b.x + r); x++) { const q = blocks[this.get(x, y, z)]; if (!q.phase) continue; const k = x + ',' + y + ',' + z; if (T.has(k) || !this.here(q.phase, x, y, z)) keep.add(k); } this.thru = keep;
  }
  boxes(x, y, z) { const id = this.get(x, y, z); if (!id) return null; const b = blocks[id]; if (!b.solid) return null; if (b.phase && (!this.here(b.phase, x, y, z) || this.thru.size && this.thru.has(x + ',' + y + ',' + z))) return null; return TP.colBoxes(id, b.shape === 'fence' ? (a, c, d) => this.get(x + a, y + c, z + d) : null); }
  /* rayon : premier bloc touché, avec sa face */
  ray(o, d, max, liquids) {
    let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z); const sx = Math.sign(d.x) || 1, sy = Math.sign(d.y) || 1, sz = Math.sign(d.z) || 1; const ix = Math.abs(1 / d.x), iy = Math.abs(1 / d.y), iz = Math.abs(1 / d.z);
    let tx = (sx > 0 ? x + 1 - o.x : o.x - x) * ix, ty = (sy > 0 ? y + 1 - o.y : o.y - y) * iy, tz = (sz > 0 ? z + 1 - o.z : o.z - z) * iz, t = 0;
    for (let n = 0; n < 400 && t <= max; n++) {
      const id = this.get(x, y, z);
      if (id && !(blocks[id].phase && !this.here(blocks[id].phase, x, y, z))) { const b = blocks[id]; let bx = null; if (b.shape === 'liquid') { if (liquids) bx = [[0, 0, 0, 16, 14, 16]]; } else bx = TP.selBoxes(id, (p, q, r) => this.get(x + p, y + q, z + r)); if (bx) { let best = null; for (const q of bx) { const h = rayBox(o, d, x + q[0] / 16, y + q[1] / 16, z + q[2] / 16, x + q[3] / 16, y + q[4] / 16, z + q[5] / 16); if (h && h.t <= max && (!best || h.t < best.t)) best = h; } if (best) { let lo = [16, 16, 16], hi = [0, 0, 0]; for (const q of bx) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q[k]); hi[k] = Math.max(hi[k], q[k + 3]); } return { x, y, z, id, n: best.n, t: best.t, px: o.x + d.x * best.t, py: o.y + d.y * best.t, pz: o.z + d.z * best.t, lo, hi }; } } }
      if (tx < ty && tx < tz) { x += sx; t = tx; tx += ix; } else if (ty < tz) { y += sy; t = ty; ty += iy; } else { z += sz; t = tz; tz += iz; }
    } return null;
  }
  /* déplacement d'une boîte avec collisions ; body : {x,y,z,vx,vy,vz,w,h} */
  hits(x, y, z, w, h, out) {
    const r = w / 2, x0 = Math.floor(x - r), x1 = Math.floor(x + r - 1e-7), y0 = Math.floor(y) - 1, y1 = Math.floor(y + h - 1e-7), z0 = Math.floor(z - r), z1 = Math.floor(z + r - 1e-7); let any = false;
    for (let Y = y0; Y <= y1; Y++) for (let Z = z0; Z <= z1; Z++) for (let X = x0; X <= x1; X++) { const bs = this.boxes(X, Y, Z); if (!bs) continue; for (const q of bs) { const a = X + q[0] / 16, b = Y + q[1] / 16, c = Z + q[2] / 16, d = X + q[3] / 16, e = Y + q[4] / 16, f = Z + q[5] / 16; if (x + r > a + 1e-6 && x - r < d - 1e-6 && y + h > b + 1e-6 && y < e - 1e-6 && z + r > c + 1e-6 && z - r < f - 1e-6) { any = true; if (out) out.push([a, b, c, d, e, f]); else return true; } } } return any;
  }
  move(b, dt, step = 0) {
    const r = b.w / 2, tmp = []; const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy), Math.abs(b.vz)) * dt / .4)), h = dt / n; b.hitX = b.hitZ = b.hitY = false; const wasG = b.ground; b.ground = false; b.stepped = 0;
    for (let i = 0; i < n; i++) {
      const y0 = b.y; b.y += b.vy * h; tmp.length = 0;
      if (this.hits(b.x, b.y, b.z, b.w, b.h, tmp)) { if (b.vy <= 0) { let m = -1e9; for (const q of tmp) if (q[4] <= y0 + .3) m = Math.max(m, q[4]); if (m > -1e9) { b.y = m; b.ground = true; } else if (tmp.every(q => q[4] - b.y > 1.01)) { b.hitY = false; continue; } else { let u = -1e9; for (const q of tmp) if (q[4] - b.y < 1.01) u = Math.max(u, q[4]); b.y = u; b.ground = true; } } else { let m = 1e9; for (const q of tmp) if (q[1] >= y0 + b.h - .3) m = Math.min(m, q[1]); b.y = m < 1e9 ? m - b.h - 1e-4 : y0; } b.hitY = true; b.vy = 0; }
      for (const ax of ['x', 'z']) {
        const v = ax === 'x' ? b.vx : b.vz; if (!v) continue; const o = b[ax]; b[ax] += v * h; tmp.length = 0;
        if (this.hits(b.x, b.y, b.z, b.w, b.h, tmp)) {
          if (step && (b.ground || wasG && b.vy <= 0)) { let top = -1e9; for (const q of tmp) top = Math.max(top, q[4]); const up = top - b.y; if (up > 0 && up <= step && !this.hits(b.x, top + 1e-4, b.z, b.w, b.h)) { b.y = top + 1e-4; b.stepped += up; b.ground = true; continue; } b.wall = up; }
          const k = ax === 'x' ? 0 : 2; if (v > 0) { let m = 1e9; for (const q of tmp) m = Math.min(m, q[k]); b[ax] = Math.max(o - .001, Math.min(b[ax], m - r - 1e-5)); } else { let m = -1e9; for (const q of tmp) m = Math.max(m, q[k + 3]); b[ax] = Math.min(o + .001, Math.max(b[ax], m + r + 1e-5)); }
          if (this.hits(b.x, b.y, b.z, b.w, b.h)) b[ax] = o; if (ax === 'x') { b.hitX = true; b.vx = 0; } else { b.hitZ = true; b.vz = 0; }
        }
      }
    }
  }
  liquidAt(x, y, z) { x = Math.floor(x); y = Math.floor(y); z = Math.floor(z); const id = this.get(x, y, z); if (id && blocks[id].aqua) { let k = y; while (k < y + 4 && blocks[this.get(x, k, z)].aqua) k++; return this.get(x, k, z) === B.water ? 1 : 0; } return id === B.water ? 1 : id === B.ink ? 2 : id === B.melt ? 3 : 0; }
  /* teinte de la lumière des lampes à cet endroit (grille du tronçon, un nœud tous les quatre blocs) */
  tint(x, y, z, v) { const c = this.at(Math.floor(x) >> 4, Math.floor(z) >> 4), L = c && c.lum; if (!L || y < 0 || y >= H) return v.set(1, .592, .288); const i = ((Math.round(y / 4) * 5 + Math.round((z - Math.floor(z / 16) * 16) / 4)) * 5 + Math.round((x - Math.floor(x / 16) * 16) / 4)) * 3; return v.set(L[i] / 128, L[i + 1] / 128, L[i + 2] / 128); }

  /* ---------------- le Pli ---------------- */
  // Prépare un pli sur l'axe ax entre les lignes a et b (en tronçons visibles)
  startFold(ax, a, b, extra, playerPos) {
    if (this.fold) return false; const wa = this.folds.toW(ax, a), wb = this.folds.toW(ax, b - 1) + 1; const f = Object.assign({ axis: ax, a: wa, b: wb }, extra); const list = this.foldList.concat([f]), nf = new TP.Folds(list); const right = playerPos[ax] >= b * 16;
    this.begin({ kind: 'fold', f, list, nf, ax, da: a * 16, db: b * 16, right, len: (b - a) * 16, playerPos }); return true;
  }
  startUnfold(f, playerPos) {
    if (this.fold) return false; const list = this.foldList.filter(q => q !== f), nf = new TP.Folds(list); const seam = this.seamOf(f); const wide = nf.toD(f.axis, f.b - 1), lo = nf.toD(f.axis, f.a); let len = 0; for (const [a, b] of this.folds[f.axis]) len += b - a; for (const [a, b] of nf[f.axis]) len -= b - a; void wide; const a = lo === null ? seam : lo;
    if (len <= 0) { this.foldList = list; this.folds = nf; this.emit('foldList'); return true; }
    this.begin({ kind: 'unfold', f, list, nf, ax: f.axis, da: a * 16, db: (a + len) * 16, right: playerPos[f.axis] >= seam * 16, len: len * 16, playerPos }); return true;
  }
  seamOf(f) { let s = 0; for (const [a, b] of this.folds[f.axis]) { if (f.a >= a && f.b <= b) return a - s; s += b - a; } return 0; }
  begin(o) {
    const p = o.playerPos, sh = o.right ? (o.kind === 'fold' ? -o.len : o.len) : 0; const np = { x: p.x + (o.ax === 'x' ? sh : 0), z: p.z + (o.ax === 'z' ? sh : 0) }; o.center = [Math.floor(np.x / 16), Math.floor(np.z / 16)]; o.shift = sh; o.phase = 'prep'; o.t = 0; o.pending = new Map(); o.epoch = ++this.epoch; this.fold = o; this.w.postMessage({ t: 'fold', folds: o.list, epoch: o.epoch, center: o.center }); this.emit('foldPrep', o);
  }
  foldReady(o) { const R = Math.min(this.radius, 4); for (let z = -R; z <= R; z++) for (let x = -R; x <= R; x++) { if (Math.hypot(x, z) > R) continue; const c = this.chunks.get(ckey(o.nf.toW('x', o.center[0] + x), o.nf.toW('z', o.center[1] + z))); if (!c || !c.light) return false; } return true; }
  /* renvoie le décalage de caméra à appliquer (en blocs) */
  tickFold(dt) {
    const o = this.fold, U = this.e.U; if (!o) return 0; o.t += dt;
    if (o.phase === 'prep') { if (o.t > .55 && (this.foldReady(o) || o.t > 5)) { o.phase = 'anim'; o.t = 0; U.uFold.value.set(o.ax === 'x' ? 0 : 1, o.da, o.db, 0); if (o.kind === 'unfold') this.commit(o); this.emit('foldAnim', o); } else return 0; }
    const D = 1.9, k = Math.min(1, o.t / D), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    if (o.kind === 'fold') { U.uFoldT.value = Math.max(.0001, e); if (k >= 1) { this.commit(o); U.uFoldT.value = 0; this.finish(o); return 0; } return o.right ? -o.len * e : 0; }
    U.uFoldT.value = Math.max(.0001, 1 - e); if (k >= 1) { U.uFoldT.value = 0; this.finish(o); return 0; } return o.right ? -o.len * (1 - e) : 0;
  }
  commit(o) { this.foldList = o.list; this.folds = o.nf; this.center = o.center; for (const [k, m] of o.pending) { const c = this.chunks.get(k); if (c) { c.light = m.light; this.e.setChunk(k, m.m); } } o.pending.clear(); this.replaceAll(); this.emit('foldCommit', o); }
  finish(o) { o.phase = 'done'; this.fold = null; for (const m of this.queue) this.drop(m); this.queue = []; this.emit('foldEnd', o); }
}

export function rayBox(o, d, x0, y0, z0, x1, y1, z1) {
  // sans allocation tant que rien n'est touché : appelée des milliers de fois par seconde
  let t0 = -1e9, t1 = 1e9, ax = 0, sg = 0;
  for (let i = 0; i < 3; i++) {
    const p = i ? i > 1 ? o.z : o.y : o.x, q = i ? i > 1 ? d.z : d.y : d.x, a = i ? i > 1 ? z0 : y0 : x0, b = i ? i > 1 ? z1 : y1 : x1;
    if (Math.abs(q) < 1e-9) { if (p < a || p > b) return null; continue; } let u = (a - p) / q, v = (b - p) / q, s = -1; if (u > v) { const t = u; u = v; v = t; s = 1; } if (u > t0) { t0 = u; ax = i; sg = s; } if (v < t1) t1 = v; if (t0 > t1) return null;
  }
  return t1 < 0 ? null : { t: Math.max(0, t0), n: [ax === 0 ? sg : 0, ax === 1 ? sg : 0, ax === 2 ? sg : 0] };
}
