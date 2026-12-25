// Terres Pliées — cœur du monde : bruit, terrain, lumière, maillage, plis.
(function (g) {
  'use strict';
  const TP = g.TP, B = TP.B, H = TP.H, SEA = TP.SEA, blocks = TP.blocks, ckey = TP.ckey;
  const AREA = 256, VOL = AREA * H;
  TP.VOL = VOL;

  /* ---------------- hasard et bruit ---------------- */
  TP.rng = (s) => { s |= 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hash = TP.hash = (s, x, z) => { let h = s ^ Math.imul(x, 374761393) ^ Math.imul(z, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 2246822519); return (h ^ h >>> 13) >>> 0; };
  TP.strSeed = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h | 0; };
  const G2 = new Float64Array(16); for (let i = 0; i < 8; i++) { G2[i * 2] = Math.cos(i * Math.PI / 4 + .3); G2[i * 2 + 1] = Math.sin(i * Math.PI / 4 + .3); }
  const G3 = [1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 1, 1, 0, -1, 1, 0, 0, -1, 1, 0, -1, -1];
  class Noise {
    constructor(seed) { const r = TP.rng(seed), p = new Uint8Array(512), a = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) p[i] = a[i & 255]; this.p = p; }
    n2(x, y) {
      const p = this.p, xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
      const a = (p[p[X] + Y] & 7) * 2, b = (p[p[X + 1] + Y] & 7) * 2, c = (p[p[X] + Y + 1] & 7) * 2, d = (p[p[X + 1] + Y + 1] & 7) * 2;
      const A = G2[a] * xf + G2[a + 1] * yf, Bb = G2[b] * (xf - 1) + G2[b + 1] * yf, C = G2[c] * xf + G2[c + 1] * (yf - 1), D = G2[d] * (xf - 1) + G2[d + 1] * (yf - 1);
      return (A + u * (Bb - A) + v * (C - A + u * (D - C - Bb + A))) * 1.45;
    }
    fbm(x, y, o) { let s = 0, a = 1, t = 0; for (let i = 0; i < o; i++) { s += a * this.n2(x, y); t += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; } return s / t; }
    n3(x, y, z) {
      const p = this.p, xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, X = xi & 255, Y = yi & 255, Z = zi & 255;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
      const a = p[X] + Y, b = p[X + 1] + Y, aa = p[a] + Z, ab = p[a + 1] + Z, ba = p[b] + Z, bb = p[b + 1] + Z;
      const G = (h, dx, dy, dz) => { h = (h & 15) * 3; return G3[h] * dx + G3[h + 1] * dy + G3[h + 2] * dz; };
      const l = (t, m, n) => m + t * (n - m);
      return l(w, l(v, l(u, G(p[aa], xf, yf, zf), G(p[ba], xf - 1, yf, zf)), l(u, G(p[ab], xf, yf - 1, zf), G(p[bb], xf - 1, yf - 1, zf))),
        l(v, l(u, G(p[aa + 1], xf, yf, zf - 1), G(p[ba + 1], xf - 1, yf, zf - 1)), l(u, G(p[ab + 1], xf, yf - 1, zf - 1), G(p[bb + 1], xf - 1, yf - 1, zf - 1))));
    }
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

  /* ---------------- plis : D = coordonnées visibles, W = coordonnées de la Feuille (en tronçons) ---------------- */
  class Folds {
    constructor(list = []) { this.set(list); }
    set(list) {
      this.list = list;
      for (const ax of ['x', 'z']) {
        const iv = list.filter(f => f.axis === ax).map(f => [f.a, f.b]).sort((p, q) => p[0] - q[0]), u = [];
        for (const [a, b] of iv) { const l = u[u.length - 1]; if (l && a <= l[1]) l[1] = Math.max(l[1], b); else u.push([a, b]); }
        this[ax] = u;
      }
    }
    toW(ax, d) { for (const [a, b] of this[ax]) if (d >= a) d += b - a; return d; }
    toD(ax, w) { let s = 0; for (const [a, b] of this[ax]) { if (w >= b) s += b - a; else if (w >= a) return null; } return w - s; }
    // positions continues, en blocs
    posW(ax, d) { const c = Math.floor(d / 16); return this.toW(ax, c) * 16 + (d - c * 16); }
    posD(ax, w) { const c = Math.floor(w / 16), D = this.toD(ax, c); return D === null ? null : D * 16 + (w - c * 16); }
    seams(ax) { const o = []; let s = 0; for (const [a, b] of this[ax]) { o.push(a - s); s += b - a; } return o; }   // position D (tronçon) des coutures
  }
  TP.Folds = Folds;

  /* ---------------- terrain ---------------- */
  const BK = TP.biomeKeys, bi = {}; BK.forEach((k, i) => bi[k] = i); TP.biomeIdx = bi;
  const CLIM = [['plains', .0, -.12], ['cherry', .1, .42], ['desert', .75, -.6], ['cliffs', .72, .05], ['bamboo', .62, .68], ['marsh', -.18, .85], ['autumn', -.42, .12], ['peaks', -.7, -.4]];
  class Gen {
    constructor(seed, dim = 'over') {
      this.seed = seed | 0; this.dim = dim; this.nA = new Noise(seed + 11); this.nB = new Noise(seed + 23); this.nC = new Noise(seed + 37); this.nT = new Noise(seed + 41); this.nM = new Noise(seed + 53); this.nK = new Noise(seed + 67); this.nR = new Noise(seed + 71);
      this.cols = new Map(); this.flats = []; this.sites = {}; this.structs = []; this.ruins = new Map(); this.strip = null; this.chasm = null; this.o = { h: 0, b: 0, r: 0, g: 0, bl: 0 };
      if (dim === 'over') this.planOver(); else if (dim === 'draft') this.planDraft(); else if (dim === 'library') this.planLibrary(); else this.planReverse();
    }
    /* climat + hauteur brute du monde principal */
    raw(x, z, o) {
      const { nA, nB, nC, nT, nM, nR } = this;
      const wx = x + 34 * nB.n2(x / 95, z / 95), wz = z + 34 * nC.n2(x / 95, z / 95);
      let T = nT.fbm(wx / 430, wz / 430, 2) * 2.1, M = nM.fbm(wx / 430, wz / 430, 2) * 2.1;
      const d0 = Math.hypot(x, z), near = 1 - ss(90, 230, d0);
      T = lerp(T, .07, near); M = lerp(M, .3, near);
      let C = nA.fbm(x / 760, z / 760, 3) * 1.9 + .22 + .7 * Math.exp(-d0 * d0 / 90000);
      const a = nA.n2(x / 118, z / 118), b = nB.n2(x / 41, z / 41), c = nC.n2(x / 15, z / 15);
      let sw = 0, h = 0, best = 0, bw = 0, r = 0, gr = 0, bl = 0;
      for (let i = 0; i < 8; i++) {
        const k = CLIM[i], dx = T - k[1], dz = M - k[2]; let w = Math.exp(-(dx * dx + dz * dz) * 11);
        if (w < .004) continue;
        let hh;
        switch (i) {
          case 0: hh = 54 + 4 * a + 2.2 * b + .7 * c; break;
          case 1: hh = 58 + 10 * a + 4.5 * b + c; break;
          case 2: { const q = 1 - Math.abs(nC.n2(x / 58 + b * .4, z / 34)); hh = 53 + 4 * a + 11 * q * q; break; }
          case 3: { const v = a * 1.25 + b * .28 + .1; hh = 55 + 2 * b + 12 * ss(-.1, -.04, v) + 12 * ss(.17, .22, v) + 13 * ss(.42, .47, v) + c * .8; break; }
          case 4: { const q = ss(.12, .5, nC.n2(x / 47, z / 47)); hh = 55 + 5 * b + c + 32 * q * q; break; }
          case 5: hh = 48.7 + 2.6 * b + 1.3 * c + a; break;
          case 6: hh = 58 + 11 * a + 4 * b + c; break;
          default: { const q = 1 - Math.abs(nR.n2(x / 150, z / 150)); hh = 66 + 14 * a + 44 * q * q * q + 5 * b + 1.5 * c; }
        }
        h += w * hh; sw += w; const gc = TP.biomes[k[0]].grass; r += w * gc[0]; gr += w * gc[1]; bl += w * gc[2]; if (w > bw) { bw = w; best = i; }
      }
      if (sw < 1e-6) { sw = 1; h = 55; r = 140; gr = 180; bl = 90; }
      h /= sw; o.r = r / sw; o.g = gr / sw; o.bl = bl / sw;
      // rivières
      const rv = Math.abs(nR.fbm(wx / 390, wz / 390, 2)), v = 1 - ss(.03, .13, rv), rw = 1 - ss(.014, .036, rv), nr = ss(40, 120, d0);
      h = lerp(h, Math.min(h, SEA + 4), v * .7 * nr); h = lerp(h, Math.min(h, SEA - 4), rw * nr);
      // océan
      const land = ss(-.13, .05, C); if (land < 1) { const fl = SEA - 7 - 17 * ss(-.05, -.6, C) + 3 * b + c; h = lerp(fl, h, land); if (land < .5) best = 8; }
      h = clamp(h, 8, H - 10); if (h < SEA - 1 && best !== 5) best = 8;
      if (best === 5 && h < SEA - 6) best = 8;
      o.h = h; o.b = best === 8 ? bi.ocean : best; return o;
    }
    find(want, r0, r1, salt, ok) {
      const r = TP.rng(this.seed ^ salt), o = {}; let bestV = -1e9, best = null;
      for (let i = 0; i < 420; i++) {
        const a = r() * 6.2832, d = lerp(r0, r1, Math.sqrt(r())), x = Math.round(Math.cos(a) * d), z = Math.round(Math.sin(a) * d);
        if (this.inStrip(x, 90) || Object.values(this.sites).some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 20) + 75) || this.nearChasm(x, z, 60)) continue;
        this.raw(x, z, o); const v = ok(o, x, z); if (v > bestV) { bestV = v; best = { x, z, h: Math.round(o.h), b: BK[o.b] }; }
        if (v >= 100) break;
      }
      return best || { x: r0, z: r0, h: 60, b: 'plains' };
    }
    inStrip(p, m = 0, z) { const s = this.strip; return s ? (s.axis === 'x' ? (x => x > s.a * 16 - m && x < s.b * 16 + m)(p) : false) : false; }
    nearChasm(x, z, m) { const c = this.chasm; return c ? x > c.x0 - m && x < c.x1 + m && z > c.z0 - m && z < c.z1 + m : false; }
    site(key, x, z, y, r, o = {}) { const s = this.sites[key] = Object.assign({ key, x, z, y, r, seed: hash(this.seed, x, z), dim: this.dim }, o); if (o.flat !== false) this.flats.push({ x, z, y, r: r + 2, e: o.blend || 26, dir: o.sea ? o.dir : null }); if (TP.buildSite[key]) this.structs.push({ x0: x - r - 6 - (o.pad || 0), z0: z - r - 6 - (o.pad || 0), x1: x + r + 6 + (o.pad || 0), z1: z + r + 6 + (o.pad || 0), make: (st) => TP.buildSite[key](st, this, s), site: s }); return s; }
    planOver() {
      const r = TP.rng(this.seed ^ 0x51ab), o = {};
      const sg = r() < .5 ? 1 : -1, off = Math.round((r() * 2 - 1) * 3) * 16;
      // la cité cachée vit dans une bande déjà pliée, du côté opposé à Origa
      const kc = -sg * 27; this.strip = { axis: 'x', a: kc - 9, b: kc + 9 };
      const cc = sg > 0 ? 5 : -6; this.chasm = { x0: cc * 16 + 1, x1: cc * 16 + 15, z0: off - 76, z1: off + 76 };
      this.site('start_shrine', sg * 58, off, 61, 7, { dir: [sg, 0], blend: 34 });
      this.raw(sg * 216, off, o); this.site('origa', sg * 216, off, clamp(Math.round(o.h), SEA + 5, 62), 46, { city: true });
      this.site('kirigami', kc * 16, Math.round((r() * 2 - 1) * 3) * 16, SEA + 8, 56, { city: true, hidden: true });
      const k = this.sites.kirigami; this.sites.arch_draft = { key: 'arch_draft', x: k.x, z: k.z + 35, y: k.y, r: 6, dim: 'over', hidden: true };
      const D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      let vdir = [0, 1];
      const v = this.find('', 330, 760, 0x7e11, (q, x, z) => { if (q.b === bi.ocean || q.h < SEA + 1 || q.h > SEA + 9) return -50; let s = 0; for (const d of D4) { const t = {}; this.raw(x + d[0] * 46, z + d[1] * 46, t); const h1 = t.h; this.raw(x + d[0] * 95, z + d[1] * 95, t); if (h1 < SEA - 4 && t.h < SEA - 7 && !this.inStrip(x + d[0] * 90, 40)) { vdir = d; s = 100; break; } } return s; });
      { const t = {}; let bh = 999; for (const d of D4) { if (this.inStrip(v.x + d[0] * 150, 40)) continue; this.raw(v.x + d[0] * 60, v.z + d[1] * 60, t); if (t.h < bh) { bh = t.h; vdir = d; } } }
      const V = this.site('velin', v.x, v.z, SEA + 2, 46, { city: true, sea: true, dir: vdir, pad: 40, blend: 30 });
      const dx = V.x + vdir[0] * 150, dz = V.z + vdir[1] * 150; this.site('drowned', dx, dz, SEA - 24, 14, { blend: 40 });
      const O = this.sites.origa;
      const w = this.find('', 200, 420, 0x3a1, (q, x, z) => q.b === bi.ocean ? -99 : 60 + (q.h - 50) - Math.hypot(x - (O.x + V.x) / 2, z - (O.z + V.z) / 2) * .25); this.site('watch_tower', w.x, w.z, Math.min(w.h, 88), 7, { blend: 14 });
      const p = this.find('', 380, 980, 0x99d, (q) => q.h > 100 ? 100 : q.h); this.site('arch_reverse', p.x, p.z, clamp(p.h, 60, H - 24), 9, { blend: 16 });
      const m = this.find('', 260, 700, 0x1f7, (q) => q.b === bi.autumn && q.h > SEA + 5 && q.h < 72 ? 100 : q.b === bi.cherry ? 40 : q.b === bi.ocean ? -99 : 0); this.site('midnight_grove', m.x, m.z, m.h, 16, { blend: 18 });
      const n = this.find('', 280, 760, 0x2c9, (q) => (q.b === bi.cliffs || q.b === bi.peaks) && q.h > 58 ? 100 : q.h > 56 && q.b !== bi.ocean ? 30 : -99); this.site('giant_mine', n.x, n.z, clamp(n.h, 54, 90), 15, { blend: 14 });
      const kk = this.find('', 240, 700, 0x6b3, (q) => q.b === bi.bamboo && q.h > SEA + 3 && q.h < 66 ? 100 : q.b === bi.marsh || q.b === bi.plains ? 35 : q.b === bi.ocean ? -99 : 0); this.site('koi_pond', kk.x, kk.z, clamp(kk.h, SEA + 3, 80), 15, { blend: 18 });
      // grues cachées
      const spots = [[70, 160], [120, 260], [180, 340], [240, 420], [300, 520], [360, 620], [420, 680], [120, 700], [200, 640], [90, 220]];
      spots.forEach(([a, b], i) => { const c = this.find('', a, b, 0x400 + i * 77, (q) => q.b === bi.ocean || q.h < SEA + 2 ? -99 : 40 + q.h + (hash(i, q.h | 0, 3) % 30)); const s = this.sites['crane_' + i] = { key: 'crane_' + i, x: c.x, z: c.z, y: c.h, r: 1, dim: 'over', crane: true }; this.structs.push({ x0: c.x - 3, z0: c.z - 3, x1: c.x + 3, z1: c.z + 3, make: st => { const y = this.heightAt(c.x, c.z) + 1; TP.buildCrane(st, this, c.x, y, c.z); s.y = y; } }); });
      this.spawn = { x: 0, z: 0 };
    }
    planDraft() { this.site('draft_landing', 0, 0, 60, 10); const r = TP.rng(this.seed ^ 77), a = r() * 6.28; this.site('draft_workshop', Math.round(Math.cos(a) * 300), Math.round(Math.sin(a) * 300), 62, 26); }
    planReverse() { this.site('rev_landing', 0, 0, 62, 10, { island: 34 }); const r = TP.rng(this.seed ^ 99), a = r() * 6.28; this.site('rev_camp', Math.round(Math.cos(a) * 150), Math.round(Math.sin(a) * 150), 62, 16, { island: 40 }); const b = a + .5; this.site('rev_heart', Math.round(Math.cos(b) * 330), Math.round(Math.sin(b) * 330), 64, 29, { island: 60 }); }

    /* la Grande Bibliothèque : terrasses de rayonnages, murs de livres, fossés d'encre */
    planLibrary() {
      this.site('lib_landing', 0, 0, 57, 11, { blend: 16 }); const r = TP.rng(this.seed ^ 55), a = r() * 6.28, sg = r() < .5 ? 1 : -1, at = (q, d) => [Math.round(Math.cos(a + q * sg) * d), Math.round(Math.sin(a + q * sg) * d)];
      let p = at(0, 150); this.site('lib_hall', p[0], p[1], 57, 27, { blend: 18 }); p = at(.95, 250); this.site('lib_atlas', p[0], p[1], 57, 24, { blend: 18 }); p = at(-.8, 330); this.site('lib_bindery', p[0], p[1], 52, 31, { blend: 20 });
    }
    libColumn(x, z, o) {
      const a = this.nA.fbm(x / 135, z / 135, 2), b = this.nB.n2(x / 38, z / 38), v = clamp((a * 1.7 + .42 + b * .12) * 4, -.9, 5.4), fl = Math.floor(v), fr = v - fl, soft = ss(-.12, .16, this.nC.n2(x / 70, z / 70));
      let h = 48 + 9 * (fl + lerp(ss(.47, .53, fr), ss(.06, .94, fr), soft)), near = 0; const ri = Math.abs(this.nR.fbm(x / 200, z / 200, 2)); if (ri < .034) h = Math.min(h, lerp(37, h, ss(.018, .034, ri)));
      for (const f of this.flats) { const k = 1 - ss(f.r, f.r + f.e, Math.hypot(x - f.x, z - f.z)); if (k > 0) { h = lerp(h, f.y, k); near = Math.max(near, k); } }
      o.lo = h; const m = Math.abs(this.nM.n2(x / 78, z / 78)); if (near < .02 && h > 44 && m < .062 && this.nT.n2(x / 44 + 9, z / 44) > -.2) h += 20 + 5 * Math.round(3 * (this.nT.n2(Math.floor(x / 12) * .31, Math.floor(z / 12) * .31) + .6));
      const q = this.nT.fbm(x / 88 + 31, z / 88, 2); o.zone = near > .4 ? 0 : q > .1 ? 1 : q < -.17 ? 2 : 0; o.h = Math.min(h, H - 14); o.b = bi.library; const G = TP.biomes.library.grass; o.r = G[0]; o.g = G[1]; o.bl = G[2]; o.h2 = o.zone; o.lo2 = 0;
    }
    column(x, z, o) {
      if (this.dim === 'over') {
        this.raw(x, z, o);
        for (const f of this.flats) {
          const dx = x - f.x, dz = z - f.z, R = f.r + f.e; if (dx > R || dx < -R || dz > R || dz < -R) continue;
          const d = Math.hypot(dx, dz), k = 1 - ss(f.r, R, d); if (k <= 0) continue;
          let y = f.y;
          if (f.dir) { const s = dx * f.dir[0] + dz * f.dir[1]; y = lerp(f.y, SEA - 9, ss(14, 32, s)); if (s > 20) o.b = bi.ocean; }
          o.h = lerp(o.h, y, k); if (f.y > SEA && !f.dir && o.b === bi.ocean && k > .5) o.b = bi.plains;
        }
        const c = this.chasm;
        if (c && x >= c.x0 - 1 && x <= c.x1 && z >= c.z0 && z <= c.z1) { const e = Math.min(1, Math.min(z - c.z0, c.z1 - z) / 22), rag = this.nC.n2(x / 5, z / 5) * 1.6; const w = Math.min(x - c.x0 + 1, c.x1 - x) + rag; if (w > 0) o.h = lerp(o.h, SEA - 9, Math.min(1, e * 1.2) * Math.min(1, w)); }
      } else if (this.dim === 'library') { this.libColumn(x, z, o);
      } else if (this.dim === 'draft') {
        const a = this.nA.n2(x / 120, z / 120), b = this.nB.n2(x / 40, z / 40), c = this.nC.n2(x / 13, z / 13);
        o.h = 60 + 10 * a + 5 * b + c + 14 * ss(.25, .32, this.nM.n2(x / 90, z / 90)); o.b = bi.draft; o.r = o.g = o.bl = 255;
        const gap = Math.abs(this.nT.fbm(x / 210, z / 210, 2)); let near = 0; for (const f of this.flats) { const d = Math.hypot(x - f.x, z - f.z); const k = 1 - ss(f.r, f.r + f.e, d); if (k > 0) { o.h = lerp(o.h, f.y, k); near = Math.max(near, k); } }
        if (gap < .035 && near < .2) o.h = -1;
      } else {
        const m = this.nA.fbm(x / 105, z / 105, 3); let th = m - .06; o.b = bi.reverse; o.r = 120; o.g = 90; o.bl = 190;
        let cy = 62 + 12 * this.nB.n2(x / 210, z / 210) + 3 * this.nC.n2(x / 26, z / 26);
        for (const f of this.flats) { const d = Math.hypot(x - f.x, z - f.z), k = 1 - ss(f.r, f.r + f.e, d); if (k > 0) { cy = lerp(cy, f.y, k); th = Math.max(th, k * .35); } }
        if (th > 0) { o.h = cy; o.lo = cy - 2 - Math.min(34, th * 130) - 3 * this.nC.n2(x / 9, z / 9); } else { o.h = -1; o.lo = 0; }
        const m2 = this.nM.fbm(x / 60 + 40, z / 60, 2) - .27; o.h2 = m2 > 0 ? 98 + 6 * this.nB.n2(x / 80, z / 80) : -1; o.lo2 = o.h2 - 1 - m2 * 60;
      }
      return o;
    }
    columns(cx, cz) {
      const k = ckey(cx, cz); let c = this.cols.get(k); if (c) return c;
      if (this.cols.size > 1500) { let n = 0; for (const q of this.cols.keys()) { this.cols.delete(q); if (++n > 500) break; } }
      const rv = this.dim === 'reverse' || this.dim === 'library'; c = { h: new Int16Array(AREA), b: new Uint8Array(AREA), t: new Uint8Array(AREA * 3), trees: null, lo: rv ? new Int16Array(AREA) : null, h2: rv ? new Int16Array(AREA) : null, lo2: rv ? new Int16Array(AREA) : null };
      const o = this.o;
      for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const i = z << 4 | x; this.column(cx * 16 + x, cz * 16 + z, o); c.h[i] = Math.floor(o.h); c.b[i] = o.b; c.t[i * 3] = o.r; c.t[i * 3 + 1] = o.g; c.t[i * 3 + 2] = o.bl; if (rv) { c.lo[i] = Math.floor(o.lo); c.h2[i] = Math.floor(o.h2); c.lo2[i] = Math.floor(o.lo2); } }
      this.cols.set(k, c); return c;
    }
    heightAt(x, z) { return this.columns(x >> 4, z >> 4).h[(z & 15) << 4 | (x & 15)]; }
    biomeAt(x, z) { return BK[this.columns(x >> 4, z >> 4).b[(z & 15) << 4 | (x & 15)]]; }
    clearOf(x, z, m) { for (const f of this.flats) { if (Math.hypot(x - f.x, z - f.z) < f.r + m) return false; } return !this.nearChasm(x, z, 2); }

    trees(cx, cz) {
      const c = this.columns(cx, cz); if (c.trees) return c.trees;
      const r = TP.rng(hash(this.seed ^ 0x7ee, cx, cz)), out = c.trees = []; const mb = BK[c.b[136]];
      const N = { plains: 1.2, cherry: 3.6, desert: 1.4, cliffs: 1, bamboo: 15, marsh: 3.4, autumn: 5, peaks: 3.4, reverse: 3, draft: 2.4, library: 2.6 }[mb] || 0;
      const n = Math.floor(N) + (r() < N % 1 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const x = r() * 16 | 0, z = r() * 16 | 0, j = z << 4 | x, h = c.h[j], b = BK[c.b[j]], q = r(), q2 = r();
        const X = cx * 16 + x, Z = cz * 16 + z; if (h < SEA + (b === 'marsh' ? -1 : 1) || h > H - 26) continue;
        if (!this.clearOf(X, Z, 5)) continue; if (b === 'library' && (h > c.lo[j] + 1 || h < 46)) continue;
        if (b === 'peaks' && h > 92) continue;
        const near = out.some(t => Math.abs(t.x - X) + Math.abs(t.z - Z) < (b === 'bamboo' ? 2 : 5)); if (near) continue;
        let t = { plains: q < .7 ? 'oak' : 'cherry', cherry: q < .85 ? 'cherry' : 'oak', desert: 'cactus', cliffs: q < .5 ? 'cactus' : 'dead', bamboo: q < .9 ? 'bamboo' : 'oak', marsh: 'willow', autumn: q < .85 ? 'maple' : 'pine', peaks: 'pine', reverse: 'env', draft: q < .45 ? 'pencil' : 'scribble', library: q < .42 ? 'cierge' : q < .8 ? 'pile' : 'plume' }[b];
        if (t) out.push({ x: X, z: Z, y: h, t, q: q2, s: r() });
      }
      return out;
    }
    placeTree(t, put) {
      const { x, y, z, q, s } = t; const L = (id, X, Y, Z) => put(X, Y, Z, id, true);
      const blob = (id, cx, cy, cz, rx, ry) => { const R = Math.ceil(rx), Q = Math.ceil(ry); for (let b = -Q; b <= Q; b++) for (let a = -R; a <= R; a++) for (let c = -R; c <= R; c++) { const d = (a * a + c * c) / (rx * rx) + b * b / (ry * ry); if (d < .8 || d < 1.05 && (hash(x + a * 7, z + c * 13, b) & 3)) L(id, cx + a, cy + b, cz + c); } };
      switch (t.t) {
        case 'oak': { const h = 4 + (q * 3 | 0); blob(B.leaves_oak, x, y + h + 1, z, 2.8 + s, 2.1 + s * .6); for (let k = 1; k <= h + 1; k++) put(x, y + k, z, B.log_oak); break; }
        case 'cherry': { const h = 5 + (q * 3 | 0), a = s * 6.28; blob(B.leaves_cherry, x, y + h + 1, z, 4 + q, 1.7); const bx = Math.round(x + Math.cos(a) * 3), bz = Math.round(z + Math.sin(a) * 3); blob(B.leaves_cherry, bx, y + h - 1, bz, 2.6, 1.3); blob(B.leaves_cherry, x, y + h + 2, z, 2.4, 1.6); for (let k = 1; k <= h + 1; k++) put(x, y + k, z, B.log_cherry); put(Math.round(x + Math.cos(a)), y + h - 3, Math.round(z + Math.sin(a)), B.log_cherry); put(Math.round(x + Math.cos(a) * 2), y + h - 2, Math.round(z + Math.sin(a) * 2), B.log_cherry); break; }
        case 'pine': { const h = 8 + (q * 6 | 0); for (let k = 2; k <= h + 1; k++) { const R = k > h ? .6 : ((h + 1 - k) % 3 === 0 ? 1.2 : (h + 1 - k) % 3 === 1 ? 2 : 2.9) * Math.min(1, (h + 3 - k) / 6 + .35); for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) if (Math.hypot(a, c) <= R) L(B.leaves_pine, x + a, y + k, z + c); } L(B.leaves_pine, x, y + h + 2, z); for (let k = 1; k <= h; k++) put(x, y + k, z, B.log_pine); break; }
        case 'maple': { const h = 5 + (q * 4 | 0); blob(B.leaves_maple, x, y + h + 1, z, 3.4 + s, 2.8); blob(B.leaves_maple, x + (s < .5 ? 2 : -2), y + h - 1, z + (q < .5 ? 2 : -2), 2.4, 1.6); for (let k = 1; k <= h + 2; k++) put(x, y + k, z, B.log_maple); break; }
        case 'willow': { const h = 5 + (q * 3 | 0); blob(B.leaves_oak, x, y + h + 1, z, 3.6, 1.8); for (let i = 0; i < 14; i++) { const a = i * .45, X = Math.round(x + Math.cos(a) * 3.4), Z = Math.round(z + Math.sin(a) * 3.4), l = 1 + (hash(x, i, z) % 4); for (let k = 0; k < l; k++) L(B.leaves_oak, X, y + h - k, Z); } for (let k = -1; k <= h + 1; k++) put(x, y + k, z, B.log_oak); for (const [a, c] of TP.DIR) if ((hash(x, a, c) & 1)) put(x + a, y + 1, z + c, B.log_oak); break; }
        case 'bamboo': { const h = 7 + (q * 8 | 0); for (let k = 1; k <= h; k++) put(x, y + k, z, B.bamboo); L(B.leaves_pine, x, y + h + 1, z); if (s < .5) { L(B.leaves_oak, x + 1, y + h, z); L(B.leaves_oak, x, y + h, z + 1); } else { L(B.leaves_oak, x - 1, y + h, z); L(B.leaves_oak, x, y + h, z - 1); } break; }
        case 'cactus': { const h = 2 + (q * 3 | 0); for (let k = 1; k <= h; k++) put(x, y + k, z, B.cactus); if (s < .4 && h > 2) { put(x + 1, y + 2, z, B.cactus); put(x + 1, y + 3, z, B.cactus); } break; }
        case 'dead': { const h = 3 + (q * 3 | 0); for (let k = 1; k <= h; k++) put(x, y + k, z, B.log_maple); put(x + 1, y + h, z, B.log_maple); put(x - 1, y + h - 1, z, B.log_maple); break; }
        case 'env': { const h = 5 + (q * 7 | 0); let X = x, Z = z; for (let k = 1; k <= h; k++) { put(X, y + k, Z, B.env_log); if (k % 3 === 0) { const d = TP.DIR[hash(x, k, z) & 3]; X += d[0]; Z += d[1]; put(X, y + k, Z, B.env_log); } } blob(B.env_leaves, X, y + h + 1, Z, 2.6 + s, 1.6); break; }
        case 'pencil': { const h = 6 + (q * 9 | 0), col = [B.paper_yellow, B.paper_red, B.paper_blue, B.paper_green, B.paper_orange][s * 5 | 0]; for (let k = 0; k <= h; k++) for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) put(x + a, y + k, z + c, col); put(x, y + h + 1, z, B.sk_log); put(x + 1, y + h + 1, z, B.sk_log); put(x, y + h + 1, z + 1, B.sk_log); put(x + 1, y + h + 1, z + 1, B.sk_log); put(x, y + h + 2, z, col); break; }
        case 'cierge': { const h = 4 + (s * 11 | 0), R = q < .2 ? 1 : 0; if (R) { for (let k = 0; k <= h; k++) for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) if (k < h || a * c === 0) put(x + a, y + k, z + c, B.wax); for (const [a, c] of TP.DIR) for (let k = 1 + (hash(x, a, c) & 3); k <= h - 2; k += 1) if (hash(k >> 1, a + x, c) & 1) put(x + a * 2, y + k, z + c * 2, B.wax); put(x, y + h + 1, z, B.wax); put(x, y + h + 2, z, B.flame); } else { const n = 1 + (h >> 2); for (let i = 0; i < n; i++) { const d = i ? TP.DIR[(i + x) & 3] : [0, 0], g = i ? h >> 1 : h - 1; for (let k = 0; k <= g; k++) put(x + d[0], y + k, z + d[1], B.wax); put(x + d[0], y + g + 1, z + d[1], B.flame); } } break; }
        case 'pile': { const n = 2 + (s * 6 | 0), C = [B.book_red, B.book_blue, B.book_green, B.book_gold]; let X = x, Z = z; for (let i = 0; i < n; i++) { const w = hash(x, i, z) & 7, a = w & 1 ? 2 : 1, c = w & 1 ? 1 : 2, id = C[(w >> 1) + i & 3]; for (let u = -a; u <= a; u++) for (let v = -c; v <= c; v++) put(X + u, y + 1 + i, Z + v, id); if (w & 4) { X += (w & 2) - 1; } else Z += (w & 2) - 1; } if (s < .5) put(X, y + 1 + n, Z, B.candle); break; }
        case 'plume': { const h = 11 + (s * 7 | 0), d = TP.DIR[hash(x, 3, z) & 3]; for (let k = 1; k <= h; k++) { const o = k * k / 60 | 0, X = x + d[0] * o, Z = z + d[1] * o; put(X, y + k, Z, k < 3 ? B.gold_block : k < 5 ? B.gold_trim : B.whitewall); if (k > 4) { const w = Math.min(2, Math.round((h - k) / 3 + .4)); for (let u = 1; u <= w; u++) for (const g of [-u, u]) if ((k + u) % 4 || k > h - 3) L(k % 5 === 2 ? B.paper_blue : B.paper_white, X + d[1] * g, y + k - (u > 1 ? 1 : 0), Z + d[0] * g); } } break; }
        case 'scribble': { const h = 4 + (q * 3 | 0); blob(B.sk_leaves, x, y + h + 1, z, 2.5 + s, 2.3); for (let k = 1; k <= h; k++) put(x, y + k, z, B.sk_log); }
      }
    }
    ruinAt(gx, gz) {
      const k = ckey(gx, gz); let r = this.ruins.get(k); if (r !== undefined) return r; r = null;
      const S = 88, h = hash(this.seed ^ 0x2b1, gx, gz), rr = TP.rng(h);
      if (rr() < .62) {
        const x = Math.round(gx * S + 14 + rr() * (S - 28)), z = Math.round(gz * S + 14 + rr() * (S - 28)), y = this.heightAt(x, z), L = TP.buildRuin[this.dim];
        const ok = this.clearOf(x, z, 26) && y > (this.dim === 'over' ? SEA + 1 : 20) && y < H - 24 && !Object.values(this.sites).some(s => s.crane && Math.hypot(s.x - x, s.z - z) < 14) && Math.hypot(x, z) > 90;
        if (ok) { const t = rr() * L.length | 0; r = { x0: x - 9, z0: z - 9, x1: x + 9, z1: z + 9, x, y: y + 1, z, t, make: st => L[t](st, this, x, y + 1, z, TP.rng(h + 1)) }; }
      }
      this.ruins.set(k, r); return r;
    }
    stampOf(s) { if (!s.st) { s.st = new TP.Stamp(); s.make(s.st); if (s.site) { s.site.spots = s.st.spots; s.site.stalls = s.st.stalls; s.site.marks = s.st.marks; } } return s.st; }
    /* plans détaillés, utiles à la page principale (PNJ, relais, arches) */
    detail(key) { const s = this.structs.find(q => q.site && q.site.key === key); if (s) this.stampOf(s); return this.sites[key]; }

    generate(cx, cz) {
      const out = new Uint8Array(VOL), c = this.columns(cx, cz), X0 = cx * 16, Z0 = cz * 16, dim = this.dim, h = c.h;
      const rnd = TP.rng(hash(this.seed ^ 0xabc, cx, cz));
      let top = 0; for (let i = 0; i < AREA; i++) if (h[i] > top) top = h[i];
      if (dim === 'over') {
        for (let i = 0; i < AREA; i++) {
          const y1 = h[i], b = BK[c.b[i]], x = i & 15, z = i >> 4, nz = hash(7, X0 + x, Z0 + z) & 3;
          const slope = Math.max(x ? Math.abs(h[i] - h[i - 1]) : 0, z ? Math.abs(h[i] - h[i - 16]) : 0, x < 15 ? Math.abs(h[i] - h[i + 1]) : 0, z < 15 ? Math.abs(h[i] - h[i + 16]) : 0);
          let t = B.grass, f = B.dirt, base = B.stone, dep = 3;
          if (b === 'desert') { t = f = B.sand; dep = 5; }
          else if (b === 'cliffs') { t = y1 > 58 && slope < 3 ? B.grass : B.redrock; f = B.redrock; dep = 30; }
          else if (b === 'marsh') { t = y1 < SEA ? B.mud : B.grass; f = B.mud; }
          else if (b === 'peaks') { if (y1 > 84 + nz) { t = B.snow; f = slope > 4 ? B.stone : B.snow; } else if (slope > 3) t = f = B.stone; }
          else if (b === 'ocean') { t = f = y1 < SEA - 14 ? B.clay : B.sand; }
          else if (b === 'bamboo' && slope > 4) t = f = B.stone;
          if (b !== 'marsh' && b !== 'cliffs' && y1 <= SEA + 1 && y1 >= SEA - 4) t = f = B.sand;
          if (t === B.grass && y1 < SEA) t = B.dirt;
          for (let y = 0; y <= y1; y++) {
            let id = base; if (y === 0 || y === 1 && nz < 2) id = B.bedrock; else if (y === y1) id = t; else if (y > y1 - dep) id = f === B.redrock ? ((y + (nz & 1)) % 7 < 2 ? B.redband : (y % 11 === 5 ? B.sandstone : B.redrock)) : f; else if (b === 'desert' && y > y1 - 12) id = B.sandstone;
            out[y << 8 | i] = id;
          }
          for (let y = y1 + 1; y <= SEA; y++) out[y << 8 | i] = B.water;
          if (b === 'peaks' && y1 < SEA) out[SEA << 8 | i] = B.ice;
        }
        this.caves(out, cx, cz, h, top); this.ores(out, rnd, cx, cz, top);
      } else if (dim === 'library') {
        const BK4 = [B.book_red, B.book_blue, B.book_green, B.book_gold], TOP = [B.parquet, B.pages, B.carpet], INK = 42;
        for (let i = 0; i < AREA; i++) {
          const y1 = h[i], lo = c.lo[i], x = X0 + (i & 15), z = Z0 + (i >> 4), zn = c.h2[i], wall = y1 > lo + 1; 
          for (let y = 0; y <= y1; y++) {
            let id; const r = ((y - (wall && y > lo ? lo : 3)) % 5 + 5) % 5, sg = hash(Math.floor((x + z) / 6), Math.floor((y - r) / 5), wall ? 3 : 9) & 15;
            if (y === 0) id = B.bedrock; else if (wall && y > lo) id = y === y1 || r === 0 ? B.shelf_wood : sg < 10 ? B.shelf : sg < 14 ? BK4[sg & 3] : (hash(x, y, z) & 3) ? B.shelf : 0;
            else if (y === y1) id = y < INK ? B.pages : TOP[zn]; else if (y > y1 - 12) id = r === 0 ? B.shelf_wood : sg < 12 ? B.shelf : BK4[sg & 3]; else id = y % 9 === 4 ? B.paper_yellow : B.pages; out[y << 8 | i] = id;
          }
          for (let y = y1 + 1; y <= INK; y++) out[y << 8 | i] = B.ink;
        }
        this.caves(out, cx, cz, c.lo, top); for (let n = 0; n < 9; n++) { const x = rnd() * 16 | 0, z = rnd() * 16 | 0, y = 6 + rnd() * 42 | 0; this.vein(out, x, y, z, B.ore_leaf, B.pages, 6, rnd); }
      } else if (dim === 'draft') {
        for (let i = 0; i < AREA; i++) { const y1 = h[i]; if (y1 < 0) continue; for (let y = 0; y <= y1; y++) out[y << 8 | i] = y === 0 ? B.bedrock : y === y1 ? B.sk_grass : y > y1 - 3 ? B.sk_dirt : B.sk_stone; }
        for (let n = 0; n < 9; n++) { const x = rnd() * 16 | 0, z = rnd() * 16 | 0, y = 12 + rnd() * 46 | 0; this.vein(out, x, y, z, B.ore_pigment, B.sk_stone, 6, rnd); }
        this.caves(out, cx, cz, h, top);
      } else {
        for (let i = 0; i < AREA; i++) {
          for (let y = 0; y < 5; y++) out[y << 8 | i] = y ? B.ink : B.bedrock;
          for (const [a, b] of [[c.lo[i], h[i]], [c.lo2[i], c.h2[i]]]) if (b > 0) for (let y = Math.max(6, a); y <= b; y++) out[y << 8 | i] = y === b ? B.env_grass : y > b - 3 ? B.env_dirt : B.env_stone;
        }
        for (let n = 0; n < 5; n++) { const x = rnd() * 16 | 0, z = rnd() * 16 | 0, y = 34 + rnd() * 28 | 0; this.vein(out, x, y, z, rnd() < .4 ? B.ore_jade : B.env_crystal, B.env_stone, 5, rnd); }
      }
      // végétation
      const put = (x, y, z, id, soft) => { x -= X0; z -= Z0; if (x < 0 || z < 0 || x > 15 || z > 15 || y < 1 || y >= H - 1) return; const j = y << 8 | z << 4 | x, o = out[j]; if (soft ? (o === 0 || blocks[o].replace && o !== B.water) : (!blocks[o].opaque)) out[j] = id; };
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const t of this.trees(cx + a, cz + b)) this.placeTree(t, put);
      this.decor(out, c, cx, cz, rnd);
      // constructions
      for (const s of this.structs) if (s.x1 >= X0 && s.x0 <= X0 + 15 && s.z1 >= Z0 && s.z0 <= Z0 + 15) this.apply(out, this.stampOf(s), cx, cz);
      const S = 88; for (let gx = Math.floor((X0 - 9) / S); gx <= Math.floor((X0 + 25) / S); gx++) for (let gz = Math.floor((Z0 - 9) / S); gz <= Math.floor((Z0 + 25) / S); gz++) { const r = this.ruinAt(gx, gz); if (r && r.x1 >= X0 && r.x0 <= X0 + 15 && r.z1 >= Z0 && r.z0 <= Z0 + 15) this.apply(out, this.stampOf(r), cx, cz); }
      return out;
    }
    apply(out, st, cx, cz) { const a = st.map.get(ckey(cx, cz)); if (a) for (let i = 0; i < a.length; i += 2) out[a[i]] = a[i + 1]; }
    caves(out, cx, cz, h, top) {
      const { nK, nA, nC } = this, S = 4, W = 5, HH = Math.ceil((top + 2) / S) + 2, n1 = new Float32Array(W * W * HH), n2 = new Float32Array(W * W * HH), n3 = new Float32Array(W * W * HH);
      for (let y = 0; y < HH; y++) for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) { const X = cx * 16 + x * S, Z = cz * 16 + z * S, Y = y * S, i = (y * W + z) * W + x; n1[i] = nK.n3(X / 42, Y / 26, Z / 42); n2[i] = nA.n3(X / 42 + 70, Y / 26, Z / 42 - 30); n3[i] = nC.n3(X / 58, Y / 30, Z / 58); }
      const at = (n, x, y, z) => { const xi = x >> 2, yi = y >> 2, zi = z >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4, fz = (z & 3) / 4, i = (yi * W + zi) * W + xi; const L = (a, b, t) => a + (b - a) * t, U = W * W; return L(L(L(n[i], n[i + 1], fx), L(n[i + W], n[i + W + 1], fx), fz), L(L(n[i + U], n[i + U + 1], fx), L(n[i + U + W], n[i + U + W + 1], fx), fz), fy); };
      for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
        const y1 = h[z << 4 | x]; if (y1 < 0) continue; const safe = !this.clearOf(cx * 16 + x, cz * 16 + z, 0), lim = y1 <= SEA + 2 ? y1 - 7 : safe ? y1 - 14 : y1;
        for (let y = 3; y <= lim; y++) { const i = y << 8 | z << 4 | x, a = at(n1, x, y, z); if (Math.abs(a) < .075 && Math.abs(at(n2, x, y, z)) < .085 || y < 42 && at(n3, x, y, z) > .46) { if (out[i] === B.water) continue; out[i] = y < 9 ? B.ink : 0; } }
      }
    }
    vein(out, x, y, z, id, host, n, rnd) { for (let i = 0; i < n; i++) { if (x >= 0 && z >= 0 && x < 16 && z < 16 && y > 1 && y < H - 2) { const j = y << 8 | z << 4 | x; if (out[j] === host) out[j] = id; } const a = rnd() * 6 | 0; if (a === 0) x++; else if (a === 1) x--; else if (a === 2) y++; else if (a === 3) y--; else if (a === 4) z++; else z--; } }
    ores(out, rnd, cx, cz, top) {
      const go = (n, id, y0, y1, sz) => { for (let i = 0; i < n; i++) { const x = rnd() * 16 | 0, z = rnd() * 16 | 0, y = y0 + rnd() * (y1 - y0) | 0; this.vein(out, x, y, z, id, B.stone, sz, rnd); if (id !== B.ore_jade) this.vein(out, x, y, z, id, B.redrock, sz, rnd); } };
      go(13, B.ore_graphite, 8, Math.max(60, top), 11); go(10, B.ore_iron, 6, 62, 8); go(4, B.ore_gold, 4, 34, 7); go(2.4 + rnd() * 1.2, B.ore_jade, 3, 22, 5); go(3, B.clay, 34, 54, 12);
    }
    decor(out, c, cx, cz, rnd) {
      const dim = this.dim, N = dim === 'over' ? 70 : dim === 'library' ? 60 : 26;
      for (let n = 0; n < N; n++) {
        const x = rnd() * 16 | 0, z = rnd() * 16 | 0, i = z << 4 | x, y = c.h[i], q = rnd(), q2 = rnd(); if (y < 3 || y > H - 4) continue; const j = y << 8 | i, up = (y + 1) << 8 | i, g = out[j];
        if (dim === 'draft') { if (g === B.sk_grass && !out[up]) out[up] = B.sk_flower; continue; }
        if (dim === 'library') { if (out[up]) continue; if (g === B.pages && y > 42) out[up] = q < .72 ? B.wordgrass : q < .78 ? B.quill : 0; else if (g === B.parquet && q < .06) { out[up] = B.candle; } continue; }
        if (dim === 'reverse') { if (g === B.env_grass && !out[up] && q < .8) out[up] = B.env_plant; continue; }
        const b = BK[c.b[i]];
        if (out[up] === B.water) { if (y < SEA - 1 && (b === 'ocean' || b === 'marsh')) out[up] = q < .55 ? B.seagrass : q < .75 && y > SEA - 14 ? (q2 < .5 ? B.coral_red : B.coral_yellow) : B.water; continue; }
        if (out[up] !== 0) continue;
        if (g === B.sand && y === SEA && q < .3) { out[up] = B.reed; if (!out[(y + 2) << 8 | i] && q2 < .7) out[(y + 2) << 8 | i] = B.reed; continue; }
        if (g !== B.grass) { if (g === B.mud && q < .2) out[up] = B.mushroom; continue; }
        const P = { plains: .62, cherry: .5, bamboo: .7, marsh: .5, autumn: .4, peaks: .25, cliffs: .35, ocean: .3 }[b] || 0;
        if (q < P) out[up] = B.tallgrass; else if (q < P + .07) out[up] = q2 < .34 ? B.flower_red : q2 < .67 ? B.flower_blue : B.flower_white; else if (q < P + .085) out[up] = B.berrybush; else if (q < P + .1 && (b === 'marsh' || b === 'autumn' || b === 'bamboo')) out[up] = B.mushroom;
      }
      // parterres de fleurs
      if (dim === 'over' && rnd() < .16) { const f = [B.flower_red, B.flower_blue, B.flower_white][rnd() * 3 | 0], x0 = rnd() * 16, z0 = rnd() * 16; for (let n = 0; n < 22; n++) { const x = x0 + (rnd() - .5) * 8 | 0, z = z0 + (rnd() - .5) * 8 | 0; if (x < 0 || z < 0 || x > 15 || z > 15) continue; const i = z << 4 | x, y = c.h[i]; if (out[y << 8 | i] === B.grass && blocks[out[(y + 1) << 8 | i]].replace && out[(y + 1) << 8 | i] !== B.water) out[(y + 1) << 8 | i] = f; } }
    }
  }
  TP.Gen = Gen; TP.Noise = Noise;

  /* ---------------- textures : ordre des couches ---------------- */
  const texIdx = TP.texIdx = {}, texList = TP.texList = [];
  const tex = (n) => { if (texIdx[n] === undefined) { texIdx[n] = texList.length; texList.push(n); } return texIdx[n]; };
  for (const b of blocks) if (b) b.ti = b.tex.map(tex);
  const T_LANT = tex('lamp_red'), T_LTOP = tex('lamp_top'), T_GOLD = tex('gold_trim'), T_LAN = tex('lantern'), T_BRICK = tex('stonebricks'); tex('snow_side');

  /* ---------------- formes non cubiques (en 1/16) ---------------- */
  const STAIR = [[8, 8, 0, 16, 16, 16], [0, 8, 8, 16, 16, 16], [0, 8, 0, 8, 16, 16], [0, 8, 0, 16, 16, 8]];
  const DOOR = [[0, 0, 0, 3, 16, 16], [0, 0, 0, 16, 16, 3], [13, 0, 0, 16, 16, 16], [0, 0, 13, 16, 16, 16]];
  const fenceLink = (id) => { const b = blocks[id]; return b.shape === 'fence' || b.opaque; };
  // nb(dx,dy,dz) -> identifiant voisin
  TP.colBoxes = (id, nb) => {
    const b = blocks[id]; if (!b.solid) return null;
    switch (b.shape) {
      case 'slab': return [[0, 0, 0, 16, 8, 16]];
      case 'low': return [[0, 0, 0, 16, 7, 16]];
      case 'stair': return [[0, 0, 0, 16, 8, 16], STAIR[b.dir]];
      case 'door': return [DOOR[b.open ? (b.dir + 1) % 4 : b.dir]];
      case 'fence': { const o = [[6, 0, 6, 10, 24, 10]]; if (nb) { if (fenceLink(nb(1, 0, 0))) o.push([10, 0, 6, 16, 24, 10]); if (fenceLink(nb(-1, 0, 0))) o.push([0, 0, 6, 6, 24, 10]); if (fenceLink(nb(0, 0, 1))) o.push([6, 0, 10, 10, 24, 16]); if (fenceLink(nb(0, 0, -1))) o.push([6, 0, 0, 10, 24, 6]); } return o; }
      case 'lantern': return [[4, 1, 4, 12, 13, 12]];
      case 'slantern': return [[3, 0, 3, 13, 16, 13]];
      case 'model': return [[2, 0, 2, 14, 14, 14]];
      case 'banner': return [[6, 0, 6, 10, 16, 10]];
      default: return [[0, 0, 0, 16, 16, 16]];
    }
  };
  TP.selBoxes = (id, nb) => {
    const b = blocks[id];
    switch (b.shape) {
      case 'cross': return [b.key === 'bamboo' ? [5, 0, 5, 11, 16, 11] : [3, 0, 3, 13, 12, 13]];
      case 'torch': case 'candle': return [[5, 0, 5, 11, 12, 11]];
      case 'banner': return [[1, 0, 5, 15, 16, 11]];
      case 'ladder': return [[[13, 0, 0, 16, 16, 16], [0, 0, 13, 16, 16, 16], [0, 0, 0, 3, 16, 16], [0, 0, 0, 16, 16, 3]][b.dir]];
      case 'liquid': case 'none': return null;
      case 'portal': return [[0, 0, 0, 16, 16, 16]];
      case 'fence': return TP.colBoxes(id, nb).map(q => [q[0], q[1], q[2], q[3], 16, q[5]]);
      default: return TP.colBoxes(id, nb);
    }
  };

  /* ---------------- lumière ---------------- */
  const OP = new Uint8Array(256), EM = new Uint8Array(256), EXTRA = new Uint8Array(256), SOFT = new Uint8Array(256);
  // matières sans sens de lecture : retournées au hasard pour casser la répétition (2 : aussi de haut en bas)
  const MIR = new Uint8Array(256); for (const b of blocks) if (b) MIR[b.id] = /leaves/.test(b.key) ? 2 : /^(grass|dirt|stone|snow|moss|redrock|clay|env_grass|env_dirt|env_stone|ancient|bedrock|ore_.*|env_crystal|sk_dirt|foldstone)$/.test(b.key) ? 1 : 0;
  const LQ = new Uint8Array(256); for (const b of blocks) if (b && (b.shape === 'liquid' || b.aqua)) LQ[b.id] = 1; // eau et plantes qui y baignent
  for (const b of blocks) if (b) { OP[b.id] = b.opaque ? 1 : 0; EM[b.id] = b.light; EXTRA[b.id] = b.extra === 'leaves' || b.key === 'env_leaves' || b.key === 'sk_leaves' ? 1 : LQ[b.id] ? 1 : 0; SOFT[b.id] = b.shape === 'cube' && !b.opaque ? 1 : 0; }
  TP.OP = OP;
  const QN = 1 << 20, QM = QN - 1, qc = new Array(QN), qi = new Int32Array(QN); let qh = 0, qt = 0;
  const push = (c, i) => { qc[qt] = c; qi[qt] = i; qt = (qt + 1) & QM; };
  const mark = (c, i) => { c.dirty = true; const x = i & 15, z = (i >> 4) & 15, n = c.nb, a = x === 0 ? n[2] : x === 15 ? n[0] : null, b = z === 0 ? n[3] : z === 15 ? n[1] : null; if (a) a.dirty = true; if (b) b.dirty = true; if (a && b) { const q = a.nb[z === 0 ? 3 : 1]; if (q) q.dirty = true; } };
  // parcours des 6 voisins : renvoie [tronçon, index] via variables globales
  let nc = null, ni = 0;
  const step = (c, i, d) => {
    switch (d) {
      case 0: if ((i & 15) === 15) { nc = c.nb[0]; ni = i - 15; } else { nc = c; ni = i + 1; } break;
      case 1: if ((i & 240) === 240) { nc = c.nb[1]; ni = i - 240; } else { nc = c; ni = i + 16; } break;
      case 2: if ((i & 15) === 0) { nc = c.nb[2]; ni = i + 15; } else { nc = c; ni = i - 1; } break;
      case 3: if ((i & 240) === 0) { nc = c.nb[3]; ni = i + 240; } else { nc = c; ni = i - 16; } break;
      case 4: ni = i + 256; nc = ni < VOL ? c : null; break;
      default: ni = i - 256; nc = ni >= 0 ? c : null;
    }
    return nc !== null && nc !== undefined;
  };
  function spread(sky) { // propage les files d'attente
    const sh = sky ? 4 : 0;
    while (qh !== qt) {
      const c = qc[qh], i = qi[qh]; qc[qh] = null; qh = (qh + 1) & QM; const l = (c.light[i] >> sh) & 15; if (l < 2) continue;
      for (let d = 0; d < 6; d++) {
        if (!step(c, i, d)) continue; const id = nc.data[ni]; if (OP[id]) continue; const e = EXTRA[id];
        const nl = sky && d === 5 && l === 15 && !e ? 15 : l - 1 - e; if (nl <= 0) continue; const cur = nc.light[ni];
        if (((cur >> sh) & 15) < nl) { nc.light[ni] = sky ? (cur & 15) | nl << 4 : (cur & 240) | nl; mark(nc, ni); push(nc, ni); }
      }
    }
  }
  function initLight(c) { // lumière propre + échanges avec les voisins déjà éclairés
    const { data, light } = c; light.fill(0); const hm = c.hm; qh = qt = 0;
    for (let j = 0; j < AREA; j++) { let y = H - 1; while (y >= 0) { const id = data[y << 8 | j]; if (OP[id] || EXTRA[id]) break; light[y << 8 | j] = 240; y--; } hm[j] = y + 1; }
    for (let j = 0; j < AREA; j++) { const x = j & 15, z = j >> 4, y0 = hm[j]; let m = y0 + 1; if (x) m = Math.max(m, hm[j - 1]); if (x < 15) m = Math.max(m, hm[j + 1]); if (z) m = Math.max(m, hm[j - 16]); if (z < 15) m = Math.max(m, hm[j + 16]); if (x === 0 || z === 0 || x === 15 || z === 15) m = Math.max(m, y0 + 1); for (let y = y0; y < Math.min(H, m); y++) push(c, y << 8 | j); }
    border(c, 4); spread(true);
    for (let i = 0; i < VOL; i++) { const e = EM[data[i]]; if (e) { light[i] = (light[i] & 240) | e; push(c, i); } }
    border(c, 0); spread(false); c.lit = true;
  }
  function border(c, sh) {
    for (let d = 0; d < 4; d++) { const n = c.nb[d]; if (!n || !n.lit) continue;
      for (let y = 0; y < H; y++) for (let k = 0; k < 16; k++) { const mine = y << 8 | (d === 0 ? k << 4 | 15 : d === 2 ? k << 4 : d === 1 ? 240 | k : k), his = y << 8 | (d === 0 ? k << 4 : d === 2 ? k << 4 | 15 : d === 1 ? k : 240 | k); const a = (c.light[mine] >> sh) & 15, b = (n.light[his] >> sh) & 15; if (a > b + 1) push(c, mine); else if (b > a + 1) push(n, his); } }
  }
  function unlight(c, i, sky) {
    const sh = sky ? 4 : 0, l0 = (c.light[i] >> sh) & 15, st = [[c, i, l0]], add = []; c.light[i] &= sky ? 15 : 240; mark(c, i);
    for (let p = 0; p < st.length; p++) { const [cc, ii, l] = st[p]; for (let d = 0; d < 6; d++) { if (!step(cc, ii, d)) continue; const nl = (nc.light[ni] >> sh) & 15; if (!nl) continue; if (nl < l || sky && d === 5 && l === 15 && nl === 15) { nc.light[ni] &= sky ? 15 : 240; mark(nc, ni); st.push([nc, ni, nl]); if (!sky && EM[nc.data[ni]]) add.push([nc, ni, EM[nc.data[ni]]]); } else add.push([nc, ni, 0]); } }
    qh = qt = 0; for (const [a, b, e] of add) { if (e) a.light[b] = (a.light[b] & 240) | e; push(a, b); }
    spread(sky);
  }
  TP.setLight = (c, i, id) => { // après un changement de bloc
    c.data[i] = id; mark(c, i); unlight(c, i, false); unlight(c, i, true);
    qh = qt = 0; if (EM[id]) { c.light[i] = (c.light[i] & 240) | EM[id]; push(c, i); } if (!OP[id]) for (let d = 0; d < 6; d++) if (step(c, i, d)) push(nc, ni); spread(false);
    qh = qt = 0; if (!OP[id]) { if ((i >> 8) === H - 1) { c.light[i] |= 240; push(c, i); } for (let d = 0; d < 6; d++) if (step(c, i, d)) push(nc, ni); } spread(true);
    mark(c, i); const x = i & 15, z = (i >> 4) & 15; for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const ex = a === 0 || b === 0 ? x === 15 : x === 0, ez = a === 1 || b === 1 ? z === 15 : z === 0; if (ex && ez) { const n = c.nb[a] && c.nb[a].nb[b]; if (n) n.dirty = true; } }
  };
  TP.initLight = initLight;

  /* ---------------- maillage ---------------- */
  const P = 18, PA = P * P, PB = new Uint8Array(PA * (H + 2)), PL = new Uint8Array(PA * (H + 2));
  const CAP = 60000;
  class Buf {
    constructor() { this.n = 0; this.cap = CAP; this.pos = new Int16Array(CAP * 4); this.dat = new Uint8Array(CAP * 4); this.lit = new Uint8Array(CAP * 4); this.col = new Uint8Array(CAP * 4); }
    room() { if (this.n + 64 > this.cap) { this.cap *= 2; for (const [k, T] of [['pos', Int16Array], ['dat', Uint8Array], ['lit', Uint8Array], ['col', Uint8Array]]) { const a = new T(this.cap * 4); a.set(this[k]); this[k] = a; } } }
    v(x, y, z, layer, u, v, n, wave, sky, blk, ao, em, r, g, b, a) { const i = this.n++ * 4, p = this.pos, d = this.dat, l = this.lit, c = this.col; p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = layer; d[i] = u; d[i + 1] = v; d[i + 2] = n; d[i + 3] = wave; l[i] = sky; l[i + 1] = blk; l[i + 2] = ao; l[i + 3] = em; c[i] = r; c[i + 1] = g; c[i + 2] = b; c[i + 3] = a; }
    out() { const n = this.n * 4; return n ? { n: this.n, pos: this.pos.slice(0, n), dat: this.dat.slice(0, n), lit: this.lit.slice(0, n), col: this.col.slice(0, n) } : null; }
  }
  const solid = new Buf(), dark = new Buf(), cut = new Buf(), wat = new Buf();
  // faces : normale, 4 coins (ordre antihoraire vu de l'extérieur), uv
  const F = [
    { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
    { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
    { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
    { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
    { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
  ];
  const UV = [[0, 16], [16, 16], [16, 0], [0, 0]];
  for (const f of F) { f.d = f.n[0] + f.n[2] * P + f.n[1] * PA; f.s = f.c.map(c => { const e = []; for (let a = 0; a < 3; a++) if (!f.n[a]) e.push((c[a] ? 1 : -1) * [1, PA, P][a]); return [f.d + e[0], f.d + e[1], f.d + e[0] + e[1]]; }); }
  const AO = [110, 160, 208, 255];
  const V = [0, 0, 0, 0].map(() => ({ s: 0, b: 0, a: 0 }));

  TP.mesh = function (c, bushy) {
    // copie des voisins dans un volume bordé
    PB.fill(0); PL.fill(0); PL.fill(240, PA * (H + 1));
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      let n = c; if (dx) n = n.nb[dx > 0 ? 0 : 2]; if (dz && n) n = n.nb[dz > 0 ? 1 : 3]; if (!n) continue;
      const x0 = dx < 0 ? 15 : 0, x1 = dx > 0 ? 1 : 16, z0 = dz < 0 ? 15 : 0, z1 = dz > 0 ? 1 : 16, ox = dx * 16 + 1, oz = dz * 16 + 1;
      for (let y = 0; y < H; y++) for (let z = z0; z < z1; z++) { const s = y << 8 | z << 4, t = (y + 1) * PA + (z + oz) * P + ox; if (x1 - x0 === 16) { PB.set(n.data.subarray(s, s + 16), t); PL.set(n.light.subarray(s, s + 16), t); } else { PB[t + x0] = n.data[s + x0]; PL[t + x0] = n.light[s + x0]; } }
    }
    PB.fill(B.bedrock, 0, PA);
    solid.n = dark.n = cut.n = wat.n = 0; const { data, tint } = c, X0 = c.cx * 16, Z0 = c.cz * 16;
    for (let i = 0; i < VOL; i++) {
      const id = data[i]; if (!id) continue; const x = i & 15, z = (i >> 4) & 15, y = i >> 8, p = (y + 1) * PA + (z + 1) * P + x + 1, b = blocks[id];
      if (b.shape === 'cube') {
        const soft = !b.opaque; let vis = 0; for (let f = 0; f < 6; f++) { const nid = PB[p + F[f].d]; if (OP[nid] || soft && nid === id) continue; vis |= 1 << f; }
        if (!vis) continue; const h = hash(3, X0 + x, (Z0 + z) * 131 + y), sh = 243 + (h & 11), wv = b.wave;
        for (let f = 0; f < 6; f++) {
          if (!(vis >> f & 1)) continue; const fc = F[f], np = p + fc.d; let maxS = 0;
          for (let k = 0; k < 4; k++) { const s = fc.s[k], o1 = OP[PB[p + s[0]]], o2 = OP[PB[p + s[1]]], o3 = OP[PB[p + s[2]]] || (o1 && o2); let S = PL[np] >> 4, L = PL[np] & 15, n = 1; if (!o1) { S += PL[p + s[0]] >> 4; L += PL[p + s[0]] & 15; n++; } if (!o2) { S += PL[p + s[1]] >> 4; L += PL[p + s[1]] & 15; n++; } if (!o3) { S += PL[p + s[2]] >> 4; L += PL[p + s[2]] & 15; n++; } const v = V[k]; v.s = S * 17 / n; v.b = L * 17 / n; v.a = o1 && o2 ? 0 : 3 - o1 - o2 - o3; if (S > maxS) maxS = S; }
          const layer = b.ti[f === 2 ? 0 : f === 3 ? 2 : 1]; let r = sh, g = sh, bl = sh; if (b.tint) { const t = (z << 4 | x) * 3; if (f === 2) { r = tint[t] * sh / 255; g = tint[t + 1] * sh / 255; bl = tint[t + 2] * sh / 255; } else if (f !== 3) { r = tint[t]; g = tint[t + 1]; bl = tint[t + 2]; } }
          const mr = MIR[id], mu = mr && (h >> 5 + f & 1), mv = (mr === 2 || mr && f === 2) && (h >> 12 + f & 1); const buf = b.cutout || soft ? (b.blend ? wat : cut) : maxS ? solid : dark; buf.room(); const em = b.light ? b.light * 12 : 0, fl = b.tint && f !== 2 ? 200 : 255; const rot = V[0].a + V[2].a < V[1].a + V[3].a ? 1 : 0;
          for (let q = 0; q < 4; q++) { const k = (q + rot) & 3, cc = fc.c[k], v = V[k]; buf.v((x + cc[0]) * 16, (y + cc[1]) * 16, (z + cc[2]) * 16, layer, mu ? 16 - UV[k][0] : UV[k][0], mv ? 16 - UV[k][1] : UV[k][1], f, wv, v.s, v.b, AO[v.a], em, r, g, bl, fl); }
        }
        if (bushy && b.extra === 'leaves') { const l = lightAt(p), m = b.ti[0]; let ex = 0; for (let f = 0; f < 6; f++) if (PB[p + F[f].d] === 0) ex++; if (ex) cross(cut, x, y, z, m, l, 255, 255, 255, 1, 5, 0); }
      } else shape(c, b, x, y, z, p, tint);
    }
    const nS = solid.n; for (const k of ['pos', 'dat', 'lit', 'col']) { while (solid.cap < nS + dark.n) solid.room(solid.n = solid.cap); solid[k].set(dark[k].subarray(0, dark.n * 4), nS * 4); }
    solid.n = nS + dark.n; return { solid: solid.out(), lit: nS, cut: cut.out(), wat: wat.out() };
  };
  function lightAt(p) { let s = PL[p] >> 4, b = PL[p] & 15; for (let f = 0; f < 6; f++) { const l = PL[p + F[f].d]; if ((l >> 4) - 1 > s) s = (l >> 4) - 1; if ((l & 15) - 1 > b) b = (l & 15) - 1; } return [s * 17, b * 17]; }
  function cross(buf, x, y, z, layer, l, r, g, b, wave, grow, jit) {
    buf.room(); const a = 2 - grow, e = 14 + grow, y0 = -grow, y1 = 16 + grow; const j = jit ? hash(9, x, z) : 0, ox = jit ? (j & 7) - 3 : 0, oz = jit ? (j >> 3 & 7) - 3 : 0;
    for (const [xa, za, xb, zb] of [[a, a, e, e], [e, a, a, e]]) for (const back of [0, 1]) for (let q = 0; q < 4; q++) { const k = back ? 3 - q : q, right = k === 1 || k === 2, up = k > 1; buf.v(x * 16 + (right ? xb : xa) + ox, y * 16 + (up ? y1 : y0), z * 16 + (right ? zb : za) + oz, layer, right ? 16 : 0, up ? 0 : 16, 2, wave ? (up ? 2 : grow ? 1 : 0) : 0, l[0], l[1], 255, 0, r, g, b, 254); }
  }
  // boîte quelconque ; mask : faces à garder ; cull : masque les faces collées à un bloc opaque
  function box(buf, x, y, z, p, q, t, l, em, r = 255, g = 255, b = 255) {
    buf.room();
    for (let f = 0; f < 6; f++) {
      const ax = f >> 1, on = f === 0 ? q[3] === 16 : f === 1 ? q[0] === 0 : f === 2 ? q[4] === 16 : f === 3 ? q[1] === 0 : f === 4 ? q[5] === 16 : q[2] === 0; if (on && OP[PB[p + F[f].d]]) continue;
      const L = on ? PL[p + F[f].d] : 0, s = Math.max(l[0], (L >> 4) * 17), bl = Math.max(l[1], (L & 15) * 17), layer = Array.isArray(t) ? t[f === 2 ? 0 : f === 3 ? 2 : 1] : t;
      for (let k = 0; k < 4; k++) { const c = F[f].c[k], X = c[0] ? q[3] : q[0], Y = c[1] ? q[4] : q[1], Z = c[2] ? q[5] : q[2]; let u, v; if (ax === 0) { u = f === 0 ? 16 - Z : Z; v = 16 - Y; } else if (ax === 1) { u = X; v = Z; } else { u = f === 4 ? X : 16 - X; v = 16 - Y; } buf.v(x * 16 + X, y * 16 + Y, z * 16 + Z, layer, Math.max(0, u), Math.max(0, v), f, 0, s, bl, f === 3 ? 170 : 240, em, r, g, b, 255); }
    }
  }
  function shape(c, b, x, y, z, p, tint) {
    const nb = (dx, dy, dz) => PB[p + dx + dz * P + dy * PA], t = b.ti, l = b.shape === 'cross' || b.shape === 'liquid' ? [(PL[p] >> 4) * 17, (PL[p] & 15) * 17] : lightAt(p), em = b.light * 12;
    switch (b.shape) {
      case 'cross': { const T = (z << 4 | x) * 3, on = b.tint; cross(cut, x, y, z, t[0], l, on ? tint[T] : 255, on ? tint[T + 1] : 255, on ? tint[T + 2] : 255, b.wave, 0, b.key !== 'bamboo' && !b.key.startsWith('wheat')); if (b.light) for (let i = cut.n - 16; i < cut.n; i++) cut.lit[i * 4 + 3] = 150; break; }
      case 'liquid': {
        const up = nb(0, 1, 0), full = LQ[up], top = full ? 16 : 14, sea = b.id === B.water;
        for (let f = 0; f < 6; f++) {
          const id = PB[p + F[f].d]; if (LQ[id] || OP[id] && f !== 2) continue; if (f === 2 && full) continue; if (f === 3 && !id) { /* dessous visible */ }
          wat.room(); const L = PL[p + F[f].d], w0 = wat.n; let sum = 0; for (let k = 0; k < 4; k++) { const q = F[f].c[k]; let dp = em, sr = 255; if (sea) { dp = 128; if (f === 2) { let n = 0, e = 0; for (let j = 0; j < 4; j++) { let i = p + q[0] - (j & 1) + (q[2] - (j >> 1)) * P; if (!LQ[PB[i]]) { if (OP[PB[i]]) e++; continue; } let d = 0; while (d < 8 && i >= 0 && LQ[PB[i]]) { d++; i -= PA; } n += d; } dp = Math.min(255, n * 8); sr = e ? 0 : 255; } } sum += sr; wat.v((x + q[0]) * 16, y * 16 + (q[1] ? top : 0), (z + q[2]) * 16, t[0], UV[k][0], UV[k][1], f, q[1] && !full ? 3 : 0, Math.max(l[0], (L >> 4) * 17), Math.max(l[1], (L & 15) * 17), 255, dp, sr, 255, 255, b.id === B.ink ? 100 : 255); } if (sea && !sum) for (let i = w0; i < wat.n; i++) wat.col[i * 4] = 150; /* rigole : pas d'écume partout */
        } break;
      }
      case 'slab': box(solid, x, y, z, p, [0, 0, 0, 16, 8, 16], t, l, 0); break;
      case 'low': box(solid, x, y, z, p, [0, 0, 0, 16, 7, 16], t, l, 0); box(solid, x, y, z, p, [3, 7, 1, 13, 9, 6], TP.texIdx.paper_white, l, 0); break;
      case 'stair': box(solid, x, y, z, p, [0, 0, 0, 16, 8, 16], t, l, 0); box(solid, x, y, z, p, STAIR[b.dir], t, l, 0); break;
      case 'door': box(cut, x, y, z, p, DOOR[b.open ? (b.dir + 1) % 4 : b.dir], t, l, 0); break;
      case 'fence': { box(solid, x, y, z, p, [6, 0, 6, 10, 16, 10], t, l, 0); const R = [[1, 0, [10, 0, 7, 16, 0, 9]], [-1, 0, [0, 0, 7, 6, 0, 9]], [0, 1, [7, 0, 10, 9, 0, 16]], [0, -1, [7, 0, 0, 9, 0, 6]]]; for (const [a, d, q] of R) if (fenceLink(nb(a, 0, d))) for (const h of [5, 11]) box(solid, x, y, z, p, [q[0], h, q[2], q[3], h + 3, q[5]], t, l, 0); break; }
      case 'ladder': { const Q = [[15, 0, 0, 15, 0, 16], [0, 0, 15, 16, 0, 15], [1, 0, 16, 1, 0, 0], [16, 0, 1, 0, 0, 1]][b.dir]; cut.room(); for (const back of [0, 1]) for (let q = 0; q < 4; q++) { const k = back ? 3 - q : q, R = k === 1 || k === 2, U = k > 1; cut.v(x * 16 + (R ? Q[3] : Q[0]), y * 16 + (U ? 16 : 0), z * 16 + (R ? Q[5] : Q[2]), t[0], R ? 16 : 0, U ? 0 : 16, 2, 0, l[0], l[1], 230, 0, 255, 255, 255, 255); } break; }
      case 'torch': { let q = [7, 0, 7, 9, 10, 9]; if (!blocks[nb(0, -1, 0)].solid) { if (OP[nb(1, 0, 0)]) q = [13, 3, 7, 15, 13, 9]; else if (OP[nb(-1, 0, 0)]) q = [1, 3, 7, 3, 13, 9]; else if (OP[nb(0, 0, 1)]) q = [7, 3, 13, 9, 13, 15]; else if (OP[nb(0, 0, -1)]) q = [7, 3, 1, 9, 13, 3]; } box(cut, x, y, z, p, q, t[0], l, 0); box(cut, x, y, z, p, [q[0] - .0, q[4], q[2] - .0, q[3], q[4] + 2, q[5]], T_LAN, l, 255); break; }
      case 'lantern': { box(solid, x, y, z, p, [4, 2, 4, 12, 12, 12], T_LAN, l, 215); box(solid, x, y, z, p, [5, 12, 5, 11, 13, 11], T_LTOP, l, 0); box(solid, x, y, z, p, [5, 1, 5, 11, 2, 11], T_LTOP, l, 0); if (nb(0, 1, 0)) box(solid, x, y, z, p, [7, 13, 7, 9, 16, 9], T_LTOP, l, 0); break; }
      case 'slantern': { box(solid, x, y, z, p, [3, 0, 3, 13, 2, 13], T_BRICK, l, 0); box(solid, x, y, z, p, [6, 2, 6, 10, 7, 10], T_BRICK, l, 0); box(solid, x, y, z, p, [4, 7, 4, 12, 12, 12], T_LAN, l, 215); box(solid, x, y, z, p, [2, 12, 2, 14, 14, 14], T_BRICK, l, 0); box(solid, x, y, z, p, [6, 14, 6, 10, 16, 10], T_BRICK, l, 0); break; }
      case 'portal': { const vp = (a, c) => blocks[nb(a, 0, c)].shape === 'portal', ax = vp(1, 0) || vp(-1, 0) || !vp(0, 1) && !vp(0, -1) && nb(1, 0, 0) === B.foldstone; wat.room(); for (const back of [0, 1]) for (let q = 0; q < 4; q++) { const k = back ? 3 - q : q, R = k === 1 || k === 2, U = k > 1; wat.v(x * 16 + (ax ? (R ? 16 : 0) : 8), y * 16 + (U ? 16 : 0), z * 16 + (ax ? 8 : (R ? 16 : 0)), t[0], R ? 16 : 0, U ? 0 : 16, ax ? 4 : 0, 0, 255, 255, 255, 255, 255, 255, 255, 50); } break; }
      case 'candle': { box(solid, x, y, z, p, [6, 0, 6, 10, 8, 10], t, l, 60); box(solid, x, y, z, p, [7, 8, 7, 9, 11, 9], T_LAN, l, 255); break; }
      case 'banner': { box(solid, x, y, z, p, [5, 0, 5, 11, 2, 11], t[0], l, 0); box(solid, x, y, z, p, [7, 2, 7, 9, 46, 9], t[0], l, 0); box(solid, x, y, z, p, [1, 42, 6, 15, 44, 8], t[0], l, 0); box(solid, x, y, z, p, [6, 46, 6, 10, 49, 10], T_GOLD, l, 60);
        cut.room(); for (const back of [0, 1]) for (let q = 0; q < 4; q++) { const k = back ? 3 - q : q, R = k === 1 || k === 2, U = k > 1; cut.v(x * 16 + (R ? 14 : 2), y * 16 + (U ? 43 : 11), z * 16 + (back ? 6 : 10), t[1], R !== !!back ? 16 : 0, U ? 0 : 16, 2, U ? 0 : 1, l[0], l[1], 255, 40, 255, 255, 255, 255); } break; }
      case 'model': break;
    }
  }
})(typeof self !== 'undefined' ? self : globalThis);
