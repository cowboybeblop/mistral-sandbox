// Terres Pliées — le lointain : au-delà des tronçons chargés, le relief continue en papier plié.
// Une grille de 8 m suit les plis : replier le monde rapproche vraiment les montagnes.
import * as T from '../lib/three.bundle.js';
const TP = globalThis.TP, { blocks, B, SEA } = TP;
const S = 8, HALF = 48, N = HALF * 2 + 1, MAXT = 2200, BARK = [.10, .045, .04];
const DENS = { plains: .10, cherry: .34, bamboo: .55, marsh: .3, autumn: .42, peaks: .3, cliffs: 0, desert: 0 };
const LEAF = { plains: 'leaves_oak', cherry: 'leaves_cherry', bamboo: 'leaves_pine', marsh: 'leaves_oak', autumn: 'leaves_maple', peaks: 'leaves_pine' };

export class Far {
  constructor(engine) {
    this.e = engine; this.cache = new Map(); this.job = null; this.center = null; this.reach = HALF * S - 10;
    const nv = N * N + MAXT * 22, g = this.g = new T.BufferGeometry(); this.pos = new Float32Array(nv * 3); this.col = new Uint8Array(nv * 4); this.idx = new Uint32Array((N - 1) * (N - 1) * 6 + MAXT * 93);
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('aCol', new T.BufferAttribute(this.col, 4, true)); g.setIndex(new T.BufferAttribute(this.idx, 1)); g.setDrawRange(0, 0);
    this.mesh = new T.Mesh(g, engine.mFar); this.mesh.frustumCulled = false; this.mesh.visible = false; engine.scFar.add(this.mesh);
    const c = (k, face = 0) => engine.avg[blocks[B[k]].ti[face]]; this.pal = { grass: c('grass'), sand: c('sand'), red: c('redrock'), stone: c('stone'), snow: c('snow'), mud: c('mud'), dirt: c('dirt') }; this.leaf = {}; for (const k in LEAF) this.leaf[k] = c(LEAF[k]);
  }
  reset(world) { this.w = world; this.cache.clear(); this.job = null; this.center = null; this.g.setDrawRange(0, 0); this.mesh.visible = false; this.on = world.dim === 'over'; this.o = { h: 0, b: 0, r: 0, g: 0, bl: 0 }; }
  /* hauteur et couleur d'un point de la Feuille (coordonnées de stockage) */
  sample(x, z) {
    const k = TP.ckey(x >> 3, z >> 3); let q = this.cache.get(k); if (q) return q; const o = this.w.gen.column(x, z, this.o), b = TP.biomeKeys[o.b], h = Math.floor(o.h), P = this.pal; let c, kind = 1;
    if (h < SEA) { kind = 0; c = [0, 0, 0]; } else if (b === 'desert' || h <= SEA + 1 && b !== 'marsh' && b !== 'cliffs') c = P.sand; else if (b === 'cliffs' && h <= 58) c = P.red; else if (b === 'peaks' && h > 86) c = P.snow; else { const t = [o.r / 255, o.g / 255, o.bl / 255]; c = P.grass.map((v, i) => v * t[i] * t[i]); }
    q = { h: Math.max(h, SEA - .1) + 1, c, kind, b, r: (TP.hash(x, z, 5) >>> 0) % 1000 / 1000 }; if (this.cache.size > 60000) this.cache.clear(); this.cache.set(k, q); return q;
  }
  /* appelée à chaque image : ne travaille que par petites tranches */
  update(px, pz, ms) {
    if (!this.on || !this.w || this.w.fold) return; const C = this.center;
    if (!this.job && (!C || this.stale || Math.hypot(px - C[0], pz - C[1]) > 28)) { this.stale = false; this.job = { x: Math.round(px / 16) * 16, z: Math.round(pz / 16) * 16, i: 0, q: new Array(N * N) }; }
    const J = this.job; if (!J) return; const t0 = performance.now(), F = this.w.folds;
    while (J.i < N * N) { const X = J.x + (J.i % N - HALF) * S, Z = J.z + ((J.i / N | 0) - HALF) * S; J.q[J.i] = Math.hypot(X - J.x, Z - J.z) > (HALF + 1.5) * S ? null : this.sample(Math.floor(F.posW('x', X)), Math.floor(F.posW('z', Z))); J.i++; if ((J.i & 15) === 0 && performance.now() - t0 > ms) return; }
    this.build(J); this.job = null;
  }
  build(J) {
    const { pos, col, idx } = this, q = J.q, inner = Math.max(0, this.e.quality.radius * 16 - 76); let ni = 0, nv = N * N, nt = 0; const put = (v, x, y, z, c, a) => { pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; col[v * 4] = Math.min(255, Math.sqrt(c[0]) * 255); col[v * 4 + 1] = Math.min(255, Math.sqrt(c[1]) * 255); col[v * 4 + 2] = Math.min(255, Math.sqrt(c[2]) * 255); col[v * 4 + 3] = a * 255; };
    for (let i = 0; i < N * N; i++) {
      const s = q[i]; if (!s) continue; const ix = i % N, iz = i / N | 0, x = J.x + (ix - HALF) * S, z = J.z + (iz - HALF) * S, d = Math.hypot(x - J.x, z - J.z); let c = s.c;
      // pentes raides : la roche apparaît
      if (s.kind && ix && iz) { const a = q[i - 1], b = q[i - N]; if (a && b) { const sl = Math.max(Math.abs(a.h - s.h), Math.abs(b.h - s.h)); if (s.b === 'peaks' && sl > 11 && s.h < 100) c = this.pal.stone; else if (s.b === 'cliffs' && sl > 6) c = this.pal.red; else if (s.b === 'bamboo' && sl > 14) c = this.pal.stone; } }
      const v = .93 + s.r * .14; put(i, x, s.h, z, s.kind ? [c[0] * v, c[1] * v, c[2] * v] : c, s.kind);
      if (d < inner) continue;
      // arbres : petites pyramides pliées
      const p = s.kind && s.h > SEA + 2 && !(s.b === 'peaks' && s.h > 90) ? DENS[s.b] || 0 : 0; if (s.r < p && nt < MAXT) {
        const u = s.r / p, l = this.leaf[s.b], ox = ((u * 7919) % 1 - .5) * 6, oz = ((u * 5381) % 1 - .5) * 6, nx = q[i + (ox < 0 ? -1 : 1)], nz = q[i + (oz < 0 ? -N : N)], X = x + ox, Z = z + oz, y = s.h - .6 + Math.min(0, nx ? (nx.h - s.h) * Math.abs(ox) / S : 0) + Math.min(0, nz ? (nz.h - s.h) * Math.abs(oz) / S : 0);
        const ring = (n, r, h, a0, c, m) => { const v = nv; for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.2832, sh = m + (k & 1) * .1 + k * .04; put(nv++, X + Math.cos(a) * r, y + h, Z + Math.sin(a) * r, [c[0] * sh, c[1] * sh, c[2] * sh], 1); } return v; }, band = (a, b, n) => { for (let k = 0; k < n; k++) { const k1 = (k + 1) % n; idx[ni++] = b + k; idx[ni++] = b + k1; idx[ni++] = a + k; idx[ni++] = b + k1; idx[ni++] = a + k1; idx[ni++] = a + k; } };
        if (s.b === 'peaks' || s.b === 'bamboo') { const w = s.b === 'bamboo' ? 2.4 : 2.5 + u * 1.6, r = ring(4, w, .5, u * 6, l, .78); put(nv, X, y + 10.5 + u * 6, Z, l, 1); for (let k = 0; k < 4; k++) { idx[ni++] = nv; idx[ni++] = r + (k + 1) % 4; idx[ni++] = r + k; } nv++; }
        else { const w = 2.7 + u * 1.5, h = 3.1 + u * 1.4, t0 = ring(3, .55, 0, u * 6, BARK, .9), t1 = ring(3, .45, h + 1, u * 6, BARK, .9); band(t0, t1, 3); const a = ring(5, w * .72, h, u * 6, l, .62), b = ring(5, w, h + 1.5, u * 6 + .3, l, .8), d = ring(5, w * .62, h + 3.1, u * 6 + .5, l, .92); band(a, b, 5); band(b, d, 5); put(nv, X, y + h + 3.7, Z, l, 1); for (let k = 0; k < 5; k++) { idx[ni++] = nv; idx[ni++] = d + (k + 1) % 5; idx[ni++] = d + k; } nv++; }
        nt++;
      }
      if (ix === N - 1 || iz === N - 1) continue; const a = i + 1, b = i + N, e = i + N + 1; if (!q[a] || !q[b] || !q[e]) continue;
      if ((ix + iz) & 1) { idx[ni++] = i; idx[ni++] = b; idx[ni++] = a; idx[ni++] = a; idx[ni++] = b; idx[ni++] = e; } else { idx[ni++] = i; idx[ni++] = b; idx[ni++] = e; idx[ni++] = a; idx[ni++] = i; idx[ni++] = e; }
    }
    this.nv = nv; this.center = [J.x, J.z]; this.push(ni); this.mesh.visible = true;
  }
  push(ni) { const g = this.g; g.attributes.position.needsUpdate = g.attributes.aCol.needsUpdate = true; if (ni !== undefined) { g.index.needsUpdate = true; g.setDrawRange(0, ni); } }
  /* un pli vient d'être validé : on déplace le lointain tout de suite, puis on le recalcule */
  folded(o) { if (!this.on || !this.nv) return; const k = o.ax === 'x' ? 0 : 2, p = this.pos; for (let i = k; i < this.nv * 3; i += 3) { const c = p[i]; if (o.kind === 'fold') { if (c >= o.db) p[i] = c - o.len; else if (c > o.da) p[i] = o.da; } else if (c >= o.da) p[i] = c + o.len; } if (this.center && o.shift) this.center[k ? 1 : 0] += o.shift; this.job = null; this.push(); this.stale = true; }
}
