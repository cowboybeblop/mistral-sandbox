// Terres Pliées — « Sous la Feuille » : tout ce qui est sous le sol du monde principal.
// Trois étages : les racines (y > 38), les grandes salles (y 14 à 44, une région tous les cent pas environ), les forges de cire (y < 18).
// La surface n'est jamais touchée : hauteurs, arbres, rivières et villes restent ceux d'avant.
(function (g) {
  'use strict';
  const TP = g.TP, { B, H, SEA, blocks, hash, ckey, Gen } = TP, AREA = 256, BK = TP.biomeKeys;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const R01 = (h, k) => (Math.imul(h ^ Math.imul(k + 1, 0x9E3779B1), 0x85EBCA6B) >>> 8 & 0xffff) / 65535;

  /* ---------------- les régions ---------------- */
  // sol, roche, lac : matières · cone : force des pics · min : lumière ambiante · fog : brume · a1, a2 : poussières · fall : leur chute
  const U = TP.under = {
    racines: { name: 'Sous-bois de racines', line: 'La terre tient par les racines. Les racines tiennent par habitude.', cone: 0, min: [.030, .026, .020], fog: [.050, .040, .028], a1: [.9, .72, .42], a2: [.6, .5, .3], amt: .25 },
    craie: { name: 'Galeries de craie', line: 'Des étages de craie, des lacs sans une ride. Le moindre pas revient trois fois.', cone: 1, min: [.034, .042, .058], fog: [.040, .062, .088], a1: [.75, .9, 1], a2: [.5, .7, .9], amt: .3, lac: 1 },
    champi: { name: 'Bois d’ombrelles', line: 'Des ombrelles plus hautes que des maisons. Elles poussent quand personne ne regarde.', cone: .3, min: [.040, .030, .072], fog: [.060, .034, .120], a1: [.3, 1.5, 1.3], a2: [1.5, .5, 1.1], amt: .9, lac: 1 },
    cristal: { name: 'Géodes chantantes', line: 'Chaque aiguille a sa note. Marche doucement, tu feras un accord.', cone: .5, min: [.040, .030, .080], fog: [.070, .040, .150], a1: [1.2, .7, 1.8], a2: [.5, .9, 1.8], amt: .55 },
    jungle: { name: 'Jardin englouti', line: 'Un jardin est tombé ici, un jour. Il n’a pas remarqué.', cone: .45, min: [.026, .046, .030], fog: [.034, .084, .052], a1: [1.4, 1.5, .5], a2: [.6, 1.3, .5], amt: .85, lac: 1 },
    givre: { name: 'Crypte de givre', line: 'Il fait si froid que les échos tombent par terre.', cone: .8, min: [.034, .050, .078], fog: [.070, .120, .180], a1: [1, 1.15, 1.3], a2: [.7, .9, 1.2], amt: .9, fall: .5, lac: 1 },
    sable: { name: 'Nécropole de kraft', line: 'Le sable garde tout. Il ne dit pas où.', cone: .15, min: [.056, .040, .022], fog: [.120, .076, .030], a1: [1.3, .9, .4], a2: [1, .7, .35], amt: .55, fall: .35 },
    forge: { name: 'Forges de cire', line: 'La cire des sceaux coule d’ici. Ne mets pas les pieds dedans.', cone: .7, min: [.062, .024, .014], fog: [.170, .042, .012], a1: [2.4, .9, .2], a2: [2, .4, .1], amt: 1, fall: -.8 },
  };
  TP.underKeys = Object.keys(U); TP.underKeys.forEach((k, i) => { U[k].key = k; U[k].i = i; });
  const PICK = { // tirage selon le pays du dessus
    desert: ['sable', 'sable', 'sable', 'cristal'], cliffs: ['sable', 'sable', 'craie', 'cristal'], peaks: ['givre', 'givre', 'givre', 'cristal'], ocean: ['craie', 'cristal', 'champi', 'craie'], marsh: ['champi', 'jungle', 'champi', 'craie'], bamboo: ['jungle', 'jungle', 'champi', 'craie'],
    plains: ['champi', 'craie', 'jungle', 'cristal'], cherry: ['champi', 'jungle', 'cristal', 'craie'], autumn: ['craie', 'champi', 'jungle', 'cristal'],
  };
  const CELL = 112, MELT = 6, DEEP = 17;
  const P = Gen.prototype;

  // une cellule de région : centre, type, altitude du sol des salles
  P.uCell = function (gx, gz) {
    const M = this.uC || (this.uC = new Map()), k = ckey(gx, gz); let c = M.get(k); if (c) return c; if (M.size > 900) M.clear();
    const h = hash(this.seed ^ 0x5170, gx, gz), x = (gx + .18 + .64 * R01(h, 1)) * CELL, z = (gz + .18 + .64 * R01(h, 2)) * CELL, o = {}; this.raw(Math.round(x), Math.round(z), o);
    let t = (PICK[BK[o.b]] || PICK.plains)[h >>> 5 & 3]; if (gx === 0 && gz === 0) t = 'champi'; else if (Math.hypot(x, z) < 190 && t === 'craie') t = 'jungle';
    c = { gx, gz, h, x, z, r: U[t], y: 20 + (h >>> 9) % 5, hs: o.h }; M.set(k, c); return c;
  };
  const near = { c: null, e: 0 };
  P.uNear = function (x, z) {
    const X = x + 15 * this.nB.n2(x / 41 + 5, z / 41), Z = z + 15 * this.nC.n2(x / 41, z / 41 - 5), gx = Math.floor(X / CELL), gz = Math.floor(Z / CELL); let a = 1e9, b = 1e9, c = null;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = this.uCell(gx + i, gz + j), d = Math.hypot(q.x - X, q.z - Z); if (d < a) { b = a; a = d; c = q; } else if (d < b) b = d; }
    near.c = c; near.e = (b - a) / 2; return near;
  };
  // pics : un cône par case de sept, vers le haut, vers le bas, ou les deux
  const pic = (seed, x, z, S) => { let up = 0, dn = 0; const gx = Math.floor(x / S), gz = Math.floor(z / S); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const h = hash(seed, gx + i, gz + j); if (h & 1) continue; const r = 1.5 + R01(h, 3) * 2.3, d = Math.hypot((gx + i + .15 + .7 * R01(h, 1)) * S - x, (gz + j + .15 + .7 * R01(h, 2)) * S - z); if (d >= r) continue; const k = Math.pow(1 - d / r, 1.25) * (3.5 + R01(h, 4) * 8), t = h >>> 1 & 7; if (t < 6) dn = Math.max(dn, k); if (t > 3) up = Math.max(up, k * .8); } pic.up = up; pic.dn = dn; };

  /* une colonne du sous-sol : salle (sol f, plafond c, eau w) et forge (sol F, plafond C) ; 0 quand c'est plein */
  P.uColumn = function (x, z, h, safe, o) {
    const n = this.uNear(x, z), c = n.c, r = c.r, cap = safe ? h - 14 : h - 8; o.r = r; o.cell = c; o.e = n.e; o.f = o.c = o.w = o.F = o.C = 0; o.base = c.y;
    const a = this.nM.n2(x / 58 + 7.3, z / 58 - 3.1), b = this.nC.n2(x / 23 - 11, z / 23 + 5); let m = a * .85 + b * .27 + .36 * ss(5, 36, n.e) - .17; const G = this.sites && this.sites.giant_mine; if (G && Math.hypot(x - G.x, z - G.z) < G.r + 12) m = -1; o.m = m;
    if (m > 0) {
      const t = this.nB.n2(x / 33 + 3, z / 33) * 2.3 + .15, q = Math.floor(t), s = ss(.36, .62, t - q); let f = c.y + 2.4 * (q + s) + 2.2 * (1 - ss(0, .16, m)), ce = f + 3 + Math.min(20, m * 40) * (.85 + .3 * this.nA.n2(x / 19, z / 19 + 40)); const w = r.lac ? c.y - 2 : 0;
      if (r.cone) { pic(this.seed ^ 0x3e1, x, z, 8); const k = r.cone * ss(.05, .2, m); if (f > w) f += pic.up * k; ce -= pic.dn * k; } f = Math.round(clamp(f, 14, 40)); ce = Math.round(Math.min(ce, cap)); if (ce - f >= 3 || ce >= f && r.cone && ce - f >= 1) { o.f = f; o.c = ce; if (f < w) o.w = w; } else if (ce < f && ce > f - 4) o.join = 1;
    }
    const m2 = this.nA.n2(x / 47 + 31, z / 47 + 17) * .85 + this.nC.n2(x / 19 + 3, z / 19) * .28 + .06; o.m2 = m2;
    if (m2 > 0 && cap > 16) { let f = 5.6 + 3.4 * this.nB.n2(x / 27 + 9, z / 27) * 1.3 + 2.5 * (1 - ss(0, .15, m2)), ce = f + 3 + Math.min(10, m2 * 34); pic(this.seed ^ 0x9b7, x, z, 9); ce -= pic.dn * .6 * ss(.05, .2, m2); if (f > MELT + 1) f += pic.up * .4; f = Math.round(clamp(f, 2, 12)); ce = Math.round(Math.min(ce, DEEP - 1, (o.f || 99) - 4)); if (ce - f >= 2) { o.F = f; o.C = ce; } }
    return o;
  };

  /* ---------------- gouffres (surface vers salle) et puits (salle vers forge) ---------------- */
  P.uPit = function (gx, gz) {
    const M = this.uP || (this.uP = new Map()), k = ckey(gx, gz); let p = M.get(k); if (p !== undefined) return p; if (M.size > 900) M.clear(); p = null;
    const S = 84, h = hash(this.seed ^ 0x60f, gx, gz); if (R01(h, 1) < .62) for (let i = 0; i < 5 && !p; i++) {
      const x = Math.round((gx + .1 + .8 * R01(h, 2 + i * 3)) * S), z = Math.round((gz + .1 + .8 * R01(h, 3 + i * 3)) * S), R = 3.4 + 2.6 * R01(h, 4 + i * 3), o = {}; if (!this.clearOf(x, z, 20) || this.inStrip(x, 14) || this.nearChasm(x, z, 16) || Math.hypot(x, z) < 34) continue;
      let lo = 999, hi = 0; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { this.raw(x + a * (R + 4), z + b * (R + 4), o); lo = Math.min(lo, o.h); hi = Math.max(hi, o.h); } if (lo < SEA + 3 || hi > 96 || hi - lo > 9) continue; if (Object.values(this.sites).some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 8) + 16)) continue;
      const q = this.uColumn(x, z, lo, false, {}); if (!q.f || q.m < .16 || q.c - q.f < 7) continue; p = { x, z, R, f: q.f, h, r: q.r, lo };
    } M.set(k, p); return p;
  };
  P.uWell = function (gx, gz) {
    const M = this.uW || (this.uW = new Map()), k = ckey(gx, gz); let p = M.get(k); if (p !== undefined) return p; if (M.size > 1500) M.clear(); p = null;
    const S = 52, h = hash(this.seed ^ 0x7c3, gx, gz); if (R01(h, 1) < .66) for (let i = 0; i < 4 && !p; i++) { const x = Math.round((gx + .1 + .8 * R01(h, 2 + i * 2)) * S), z = Math.round((gz + .1 + .8 * R01(h, 3 + i * 2)) * S), o = {}; if (!this.clearOf(x, z, 6)) continue; this.raw(x, z, o); const q = this.uColumn(x, z, o.h, false, {}); if (!q.f || !q.F || q.w || q.F <= MELT || q.C - q.F < 3) continue; p = { x, z, R: 1.9 + R01(h, 20) * 1.1, f: q.f, F: q.F, h }; } M.set(k, p); return p;
  };
  P.uAround = function (fn, S, cx, cz, m) { const L = [], X = cx * 16, Z = cz * 16; for (let gx = Math.floor((X - m) / S); gx <= Math.floor((X + 15 + m) / S); gx++) for (let gz = Math.floor((Z - m) / S); gz <= Math.floor((Z + 15 + m) / S); gz++) { const p = this[fn](gx, gz); if (p) L.push(p); } return L; };

  /* ---------------- creusement ---------------- */
  const W = 5, NN = W * W * 34, n1 = new Float32Array(NN), n2 = new Float32Array(NN), n3 = new Float32Array(NN);
  const at = (n, x, y, z) => { const xi = x >> 2, yi = y >> 2, zi = z >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4, fz = (z & 3) / 4, i = (yi * W + zi) * W + xi, V = W * W, L = (a, b, t) => a + (b - a) * t; return L(L(L(n[i], n[i + 1], fx), L(n[i + W], n[i + W + 1], fx), fz), L(L(n[i + V], n[i + V + 1], fx), L(n[i + V + W], n[i + V + W + 1], fx), fz), fy); };
  const HOST = new Uint8Array(256); for (const k of ['stone', 'chalk', 'geode', 'rime', 'sandstone', 'redrock', 'redband', 'carbon', 'moss', 'crust']) HOST[B[k]] = 1;
  const roche = (r, y, n, x, z, seed) => { // la roche d'une région, en couches
    const s = (y + Math.round(n * 5) + 60) % 11;
    switch (r.key) {
      case 'craie': return s < 2 ? B.stone : B.chalk; case 'cristal': return s === 0 ? B.stone : B.geode; case 'givre': return s < 3 ? B.stone : B.rime; case 'sable': return s < 2 ? B.redband : s === 6 ? B.redrock : B.sandstone;
      case 'jungle': return n > .12 && (hash(seed, x + y * 31, z) & 7) ? B.moss : B.stone; case 'champi': return s < 2 ? B.mycel : s === 7 ? B.clay : B.stone; default: return B.stone;
    }
  };
  P.under2 = function (out, cx, cz, h, top) {
    const { nK, nA, nC } = this, X0 = cx * 16, Z0 = cz * 16, HH = Math.min(33, Math.ceil((top + 2) / 4) + 2), T = this.uT || (this.uT = Array.from({ length: AREA }, () => ({}))), sd = this.seed ^ 0x2f1;
    for (let y = 0; y < HH; y++) for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) { const X = X0 + x * 4, Z = Z0 + z * 4, Y = y * 4, i = (y * W + z) * W + x; n1[i] = nK.n3(X / 42, Y / 26, Z / 42); n2[i] = nA.n3(X / 42 + 70, Y / 26, Z / 42 - 30); n3[i] = nC.n3(X / 58, Y / 30, Z / 58); }
    const pits = this.uAround('uPit', 84, cx, cz, 9), wells = this.uAround('uWell', 52, cx, cz, 5);
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const i = z << 4 | x, y1 = h[i], X = X0 + x, Z = Z0 + z, safe = !this.clearOf(X, Z, 0), sea = y1 <= SEA + 2, lim = sea ? y1 - 7 : safe ? y1 - 14 : y1, o = this.uColumn(X, Z, y1, safe, T[i]), r = o.r, hh = hash(sd, X, Z), dit = (hh >> 4 & 3) - 1;
      // 1. la roche
      const y0 = Math.min(DEEP + dit, y1 - 8), yb = Math.min((o.c || o.base + 13) + 6 + dit, y1 - 7); for (let y = 2; y < y0; y++) if (out[y << 8 | i] !== B.bedrock) out[y << 8 | i] = B.carbon; const nr = at(n3, x, 32, z); for (let y = Math.max(2, y0); y <= yb; y++) out[y << 8 | i] = roche(r, y, r.key === 'jungle' ? at(n3, x, y, z) * 1.6 : nr, X, Z, sd);
      // 2. les boyaux, puis les petites chambres sous les montagnes
      for (let y = 3; y <= lim; y++) { const j = y << 8 | i; if (out[j] === B.water) continue; if (o.f && y > o.f - 2 && y <= Math.max(o.w, o.f)) continue; if (Math.abs(at(n1, x, y, z)) < .082 && Math.abs(at(n2, x, y, z)) < .094 || y > 46 && y < y1 - 9 && at(n3, x, y, z) > .4) out[j] = y <= MELT ? B.melt : 0; }
      // 3. la salle, la forge
      if (o.f) { for (let y = o.f + 1; y <= o.c; y++) out[y << 8 | i] = y <= o.w ? B.water : 0; this.uFloor(out, i, o, hh); }
      if (o.F) { for (let y = o.F + 1; y <= o.C; y++) out[y << 8 | i] = y <= MELT ? B.melt : 0; const j = o.F << 8 | i; if (o.F > 1) out[j] = o.F <= MELT + 1 ? B.crust : (hh & 15) === 0 ? B.crust : B.carbon; }
      // 4. gouffres et puits
      for (const p of pits) { const d = Math.hypot(X - p.x, Z - p.z); if (d > p.R + 2.6 || !o.f) continue; const wob = 1.1 * this.nC.n2(X / 5, Z / 5); for (let y = o.f + 1; y <= y1; y++) { const t = (y - p.f) / Math.max(1, y1 - p.f); if (d + wob < p.R * (t > .82 ? 1 + (t - .82) * 2.2 : .82 + .25 * Math.sin(y * .7 + p.x))) out[y << 8 | i] = 0; }
        if (d + wob * .5 < p.R * .85) { const a = p.f - 3; for (let y = a; y <= p.f; y++) out[y << 8 | i] = y === a ? B.clay : B.water; for (let y = p.f + 1; y <= o.f; y++) out[y << 8 | i] = 0; } }
      for (const p of wells) { const d = Math.hypot(X - p.x, Z - p.z); if (d > p.R + .8) continue; const bas = o.F || p.F; if (d < p.R) for (let y = bas + 1; y <= Math.max(p.f, o.f); y++) { const j = y << 8 | i; if (out[j] !== B.water) out[j] = y <= MELT ? B.melt : 0; } if (X === p.x + Math.round(p.R - .6) && Z === p.z) for (let y = bas + 1; y <= p.f; y++) if (!out[y << 8 | i]) out[y << 8 | i] = B.vine; }
    }
    this.uDecor(out, cx, cz, h, T, sd); this.uOres(out, cx, cz, top);
  };
  P.uFloor = function (out, i, o, hh) {
    const f = o.f, set = (y, id) => { if (y > 1) out[y << 8 | i] = id; }, wet = o.w && f >= o.w - 1 && f <= o.w + 1;
    switch (o.r.key) {
      case 'craie': set(f, f < (o.w || 0) ? B.clay : B.chalk); break; case 'champi': set(f, f < o.w ? B.mud : B.mycel); set(f - 1, B.mycel); break; case 'cristal': set(f, B.geode); break;
      case 'jungle': set(f, f < o.w ? B.clay : wet ? B.mud : (hh >> 8 & 7) < 2 ? B.glowmoss : B.moss); set(f - 1, B.dirt); set(f - 2, B.dirt); break; case 'givre': set(f, f < o.w ? B.rime : (hh >> 8 & 7) < 5 ? B.snow : B.rime); if (o.w && f < o.w) set(o.w, B.ice); break; case 'sable': set(f, B.sand); set(f - 1, B.sand); break;
    }
  };

  /* ---------------- ce qui pousse, pend et brille ---------------- */
  P.uDecor = function (out, cx, cz, h, T, sd) {
    const X0 = cx * 16, Z0 = cz * 16;
    for (let i = 0; i < AREA; i++) {
      const o = T[i], X = X0 + (i & 15), Z = Z0 + (i >> 4), q = hash(sd ^ 0x71, X, Z), a = R01(q, 1), b = R01(q, 2), k = o.r.key, L = (y) => y << 8 | i;
      if (o.f) {
        const f = o.f, c = o.c, up = L(f + 1), dn = L(c), gap = c - f, dry = !out[up], roof = blocks[out[L(c + 1)]].opaque;
        if (dry && blocks[out[L(f)]].opaque) { let id = 0; switch (k) {
          case 'craie': id = a < .045 ? B.stalag : a < .055 ? B.shard_b : a < .063 ? B.pot : 0; break; case 'champi': id = a < .05 ? B.glowcap : a < .10 ? B.mushroom : a < .22 ? B.shadefern : a < .225 ? B.pot : 0; break;
          case 'cristal': id = a < .06 ? B.shard : a < .10 ? B.shard_b : 0; break; case 'jungle': id = a < .30 ? B.shadefern : a < .325 ? B.glowcap : a < .335 ? B.berrybush : 0; break;
          case 'givre': id = a < .016 ? B.shard_b : a < .03 ? B.stalag : 0; break; case 'sable': id = a < .012 ? B.pot : a < .02 ? B.bone : a < .024 ? B.amber_block : 0; break; } if (id) out[up] = id; }
        if (roof && !out[dn] && gap > 3) { const len = Math.min(gap - 3, 2 + (q >>> 6) % 9), hang = (id, n, end) => { for (let y = 0; y < n; y++) { if (out[L(c - y)]) return; out[L(c - y)] = y === n - 1 && end ? end : id; } }; switch (k) {
          case 'craie': if (b < .09) out[dn] = B.stalac; else if (b < .094) for (let y = c; y > Math.max(f, o.w - 1); y--) out[L(y)] = B.water; break; case 'champi': if (b < .05) hang(B.root, 1 + (q & 1)); else if (b < .058) hang(B.vine, len, B.fruit_lamp); break;
          case 'cristal': if (b < .03) out[dn] = B.stalac; break; case 'jungle': if (b < .07) hang(B.vine, len); else if (b < .095) hang(B.vine, Math.max(1, len - 1), B.fruit_lamp); else if (b < .13) out[dn] = B.root; else if (b < .134) for (let y = c; y > Math.max(f, o.w - 1); y--) out[L(y)] = B.water; break;
          case 'givre': if (b < .13) out[dn] = B.icicle; break; case 'sable': if (b < .03) out[dn] = B.root; break; } }
      }
      if (o.F) { const up = L(o.F + 1), dn = L(o.C); if (!out[up]) { if (a < .012) out[L(o.F)] = B.vent; else if (a < .02) out[up] = B.pot; } if (!out[dn] && b < .010 && o.C - Math.max(MELT, o.F) > 2) for (let y = o.C; y > Math.max(o.F, MELT); y--) out[L(y)] = B.melt; else if (!out[dn] && b < .06 && blocks[out[L(o.C + 1)]].opaque) out[dn] = B.stalac; }
      // l'étage des racines : ce qui dépasse dans les boyaux, juste sous la terre
      const y1 = h[i]; for (let y = Math.max(38, y1 - 14); y < y1 - 1; y++) if (!out[L(y)]) { const t = R01(q, y); if (t < .10 && blocks[out[L(y + 1)]].opaque) out[L(y)] = B.root; else if (t > .965 && blocks[out[L(y - 1)]].opaque) out[L(y)] = t > .985 ? B.mushroom : B.glowcap; }
    }
    // grands sujets, à cheval sur les tronçons voisins
    const put = (x, y, z, id, soft) => { x -= X0; z -= Z0; if (x < 0 || z < 0 || x > 15 || z > 15 || y < 2 || y >= H - 1) return; const j = y << 8 | z << 4 | x, p = out[j]; if (soft ? !p || blocks[p].shape === 'cross' : !blocks[p].opaque || HOST[p]) out[j] = id; };
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const t of this.uBig(cx + a, cz + b)) this.uPlace(t, put);
  };
  P.uBig = function (cx, cz) {
    const M = this.uB || (this.uB = new Map()), k = ckey(cx, cz); let L = M.get(k); if (L) return L; if (M.size > 700) M.clear(); L = []; const r = TP.rng(hash(this.seed ^ 0xb16, cx, cz)), c = this.columns(cx, cz), o = {};
    const N = { champi: 4.2, cristal: 3.4, jungle: 1.6, givre: 1.5, sable: 1.1, craie: .5 };
    for (let n = 0; n < 6; n++) { const x = r() * 16 | 0, z = r() * 16 | 0, q = r(), s = r(), u = r(), y = c.h[z << 4 | x], X = cx * 16 + x, Z = cz * 16 + z; this.uColumn(X, Z, y, !this.clearOf(X, Z, 0), o); if (!o.f || o.f < o.w || o.c - o.f < 6 || n >= N[o.r.key] && q > (N[o.r.key] % 1)) continue; if (L.some(t => Math.hypot(t.x - X, t.z - Z) < 5)) continue; L.push({ x: X, z: Z, f: o.f, c: o.c, t: o.r.key, q, s, u }); } M.set(k, L); return L;
  };
  P.uPlace = function (t, put) {
    const { x, z, f, c, q, s, u } = t, gap = c - f; switch (t.t) {
      case 'champi': { // une ombrelle : pied fin, chapeau bombé à bord tombant
        const spring = u > .86, hg = spring ? 1 + (s * 2 | 0) : Math.min(gap - 3, 4 + (s * 10 | 0)), R = spring ? 1.6 : Math.min(5.2, 1.8 + hg * .34 + q * .8), id = spring ? B.cap_spring : u < .5 ? B.cap_teal : B.cap_rose, D = Math.max(1, Math.round(R * .55));
        for (let y = 1; y <= hg; y++) put(x, f + y, z, B.cap_stem); const Q = Math.ceil(R); for (let a = -Q; a <= Q; a++) for (let b = -Q; b <= Q; b++) { const d = Math.hypot(a, b); if (d > R) continue; const y = Math.round(D * Math.sqrt(Math.max(0, 1 - d * d / (R * R + .6)))); for (let v = Math.max(0, y - 1); v <= y; v++) put(x + a, f + hg + v, z + b, id, true); if (d > R - 1 && !spring && R > 2.6) put(x + a, f + hg - 1, z + b, id, true); } break;
      }
      case 'cristal': { // une aiguille penchée, du sol ou du plafond
        const dn = u > .62, len = Math.min(gap - 1, 4 + (s * 8 | 0)), R = 1.1 + q * 1.5, id = u * 7 % 1 < .55 ? B.crystal : B.crystal_b, ax = (q * 97 % 1 - .5) * .9, az = (s * 83 % 1 - .5) * .9, y0 = dn ? c + 1 : f, sg = dn ? -1 : 1;
        for (let k = -2; k < len; k++) { const w = R * (1 - Math.max(0, k) / len * .86), X = x + ax * k, Z = z + az * k; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const px = Math.round(X) + a, pz = Math.round(Z) + b; if (Math.abs(px - X) + Math.abs(pz - Z) * .8 <= w + .25) put(px, y0 + sg * k, pz, id); } } break;
      }
      case 'jungle': { const hg = Math.min(gap - 3, 4 + (s * 5 | 0)); for (let y = 1; y <= hg; y++) put(x, f + y, z, B.log_oak); const R = 2.4 + q * 1.4; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) for (let v = -2; v <= 2; v++) { const d = (a * a + b * b) / (R * R) + v * v / 3; if (d < 1) put(x + a, f + hg + v, z + b, B.leaves_oak, true); } for (const [a, b] of TP.DIR) put(x + a * 2, f + hg - 2, z + b * 2, B.fruit_lamp, true); break; }
      case 'givre': { const len = Math.min(gap - 1, 4 + (s * 7 | 0)), R = 1.2 + q * 1.3; for (let k = -1; k < len; k++) { const w = R * (1 - Math.max(0, k) / len * .9); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) <= w) put(x + a, u > .6 ? c + 1 - k : f + k, z + b, k > len * .45 ? B.ice : B.rime); } break; }
      case 'sable': { const hg = u < .4 ? gap : 2 + (s * (gap - 3) | 0); for (let k = 0; k <= hg; k++) { const w = k < 1 || k >= gap - 1 ? 1 : 0; for (let a = -w; a <= w; a++) for (let b = -w; b <= w; b++) put(x + a, f + k, z + b, k % 4 === 3 && !w ? B.redband : B.sandstone); } if (hg < gap - 1) put(x, f + hg + 1, z, q < .5 ? B.amber_block : B.lantern, true); break; }
      case 'craie': for (let k = 0; k <= gap; k++) { const w = 1 + 1.4 * Math.pow(Math.abs(k / gap * 2 - 1), 2.2); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) <= w) put(x + a, f + k, z + b, B.chalk); } break;
    }
  };

  /* ---------------- filons : des rubans qui affleurent aux parois ---------------- */
  P.uOres = function (out, cx, cz, top) {
    const r = TP.rng(hash(this.seed ^ 0x0e5, cx, cz)), X0 = cx * 16, Z0 = cz * 16;
    const ruban = (x, y, z, id, n) => { const a = r() * 6.283, e = (r() - .5) * 1.1; let dx = Math.cos(a) * Math.cos(e), dy = Math.sin(e), dz = Math.sin(a) * Math.cos(e); for (let i = 0; i < n; i++) { for (let k = 0; k < 2; k++) { const px = Math.round(x + (k ? r() * 2 - 1 : 0)), py = Math.round(y + (k ? r() * 2 - 1 : 0)), pz = Math.round(z + (k ? r() * 2 - 1 : 0)); if (px < 0 || pz < 0 || px > 15 || pz > 15 || py < 2 || py > H - 3) continue; const j = py << 8 | pz << 4 | px; if (HOST[out[j]]) out[j] = id; } x += dx; y += dy; z += dz; dx += (r() - .5) * .5; dy += (r() - .5) * .4; dz += (r() - .5) * .5; } };
    const go = (n, id, y0, y1, sz) => { n = Math.floor(n) + (r() < n % 1 ? 1 : 0); for (let i = 0; i < n; i++) ruban(r() * 16, y0 + r() * (y1 - y0), r() * 16, id, sz * (.7 + r() * .6)); };
    const k = this.uNear(X0 + 8, Z0 + 8).c.r.key; go(8, B.ore_graphite, 10, Math.max(60, top), 7); go(8.5, B.ore_iron, 8, 60, 6); go(k === 'sable' ? 4.4 : 2.4, B.ore_gold, 5, 36, 4.5); go(k === 'cristal' ? 3 : 1.7, B.ore_jade, 3, 26, 3.6); go(2, B.clay, 34, 54, 8);
    go(k === 'sable' ? 3.4 : k === 'jungle' ? 2.2 : k === 'champi' || k === 'craie' ? 1.5 : .6, B.ore_amber, 14, 46, 4); go(1.7, B.ore_cinnabar, 3, 15, 3.4);
    // affleurements : une chance de plus pour ce qui se voit depuis une salle
    for (let n = 0; n < 90; n++) { const x = 1 + r() * 14 | 0, z = 1 + r() * 14 | 0, y = 3 + r() * 44 | 0, j = y << 8 | z << 4 | x, t = r(), sz = 2 + r() * 2.5; if (!HOST[out[j]] || out[j + 1] && out[j - 1] && out[j + 16] && out[j - 16] && out[j - 256]) continue; if (t > .16) continue; ruban(x, y, z, y < 15 ? (t < .06 ? B.ore_cinnabar : t < .09 ? B.ore_jade : B.ore_gold) : k === 'sable' && t < .07 ? B.ore_amber : t < .075 ? B.ore_iron : t < .125 ? B.ore_graphite : t < .145 ? B.ore_gold : k === 'jungle' ? B.ore_amber : B.ore_jade, sz); }
  };

  /* ====================================================================== */
  /* LIEUX : camps, temples, tombes, mines                                    */
  /* ====================================================================== */
  // une clairière souterraine : sol plein, voûte dégagée
  const voute = (st, x, y, z, r, hh, sol, dessous) => { const Q = Math.ceil(r); for (let a = -Q; a <= Q; a++) for (let b = -Q; b <= Q; b++) { const d = Math.hypot(a, b); if (d > r + .3) continue; st.set(x + a, y - 1, z + b, typeof sol === 'function' ? sol(a, b, d) : sol); st.fill(x + a, y - 4, z + b, x + a, y - 2, z + b, dessous); const h = Math.max(1, Math.round(hh * Math.sqrt(Math.max(0, 1 - d * d / (r * r + 1))))); st.fill(x + a, y, z + b, x + a, y + h, z + b, 0); } };
  const cercle = (n, r, f, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832; f(Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r), i, a); } };
  const jarres = (st, r, x, y, z, R, n) => { for (let i = 0; i < n; i++) { const a = r() * 6.28; st.set(Math.round(x + Math.cos(a) * R), y, Math.round(z + Math.sin(a) * R), B.pot); } };
  const poteau = (st, x, y, z, h = 2) => { st.fill(x, y, z, x, y + h - 1, z, B.fence); st.set(x, y + h, z, B.lamp_miner); };
  const tente = (st, x, y, z, col, col2) => { for (let k = 0; k < 3; k++) for (let q = -1; q <= 2; q++) { st.set(x - 2 + k, y + k, z + q, col); st.set(x + 2 - k, y + k, z + q, col2); } st.set(x, y, z - 1, 0); st.set(x, y, z + 1, B.bed); };
  const LIEU = {
    craie(st, x, y, z, r) { // camp de mineurs abandonné
      voute(st, x, y, z, 8, 7, (a, b, d) => d > 6.6 ? B.chalk : (a + b & 3) ? B.chalk_bricks : B.planks_pine, B.chalk); tente(st, x - 3, y, z - 3, B.paper_orange, B.paper_white); poteau(st, x + 4, y, z - 4); poteau(st, x - 5, y, z + 4); st.set(x + 4, y, z + 2, B.chest); st.set(x + 5, y, z + 1, B.crate); st.set(x + 5, y + 1, z + 1, B.crate); st.set(x + 4, y, z + 1, B.crate); st.set(x + 1, y, z + 4, B.table); st.set(x + 2, y, z + 5, B.furnace); for (let b = -7; b <= 7; b++) if (r() < .8) st.set(x + 1, y, z + b, B.rail); st.set(x + 1, y, z + 4, B.table); jarres(st, r, x, y, z, 6, 4); for (const [a, b] of [[-6, 0], [-6, 1], [-5, 0]]) st.fill(x + a, y, z + b, x + a, y + (a + b & 1), z + b, r() < .5 ? B.ore_iron : B.ore_graphite);
    },
    champi(st, x, y, z, r) { // le salon des ombrelles
      voute(st, x, y, z, 8, 9, (a, b, d) => d < 3 ? B.cap_stem : B.mycel, B.mycel); cercle(7, 5, (a, b, i) => { if (i === 2) return; st.set(x + a, y, z + b, B.cap_stem); st.set(x + a, y + 1, z + b, i & 1 ? B.cap_teal : B.cap_rose); }); st.fill(x, y, z, x, y + 4, z, B.cap_stem); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a, b); if (d <= 4.2) st.set(x + a, y + (d > 3 ? 5 : d > 1.6 ? 6 : 7), z + b, B.cap_rose); if (d > 3.3 && d <= 4.2) st.set(x + a, y + 4, z + b, B.cap_rose); } st.set(x + 1, y, z + 1, B.chest); jarres(st, r, x, y, z, 7, 7);
    },
    cristal(st, x, y, z, r) { // la chambre du diapason
      voute(st, x, y, z, 8, 9, (a, b, d) => d < 2.4 ? B.prism_lamp : d > 6.6 ? B.geode : (Math.floor(d) & 1) ? B.crystal : B.geode, B.geode); cercle(6, 6, (a, b, i) => { const h = 3 + (i * 5 % 4); for (let k = 0; k < h; k++) st.set(x + a, y + k, z + b, i & 1 ? B.crystal : B.crystal_b); st.set(x + a, y + h, z + b, i & 1 ? B.shard : B.shard_b); }); st.fill(x - 1, y, z - 1, x + 1, y, z + 1, B.geode); st.set(x, y + 1, z, B.chest); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) st.set(x + a, y + 1, z + b, B.shard);
    },
    jungle(st, x, y, z, r) { // le temple englouti
      voute(st, x, y, z, 9, 9, (a, b, d) => d < 2.5 ? B.ancient : d < 4.5 ? B.clay : (a * 7 + b * 3 & 3) ? B.moss : B.ancient, B.dirt); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a, b); if (d >= 2.5 && d < 4.5) { st.set(x + a, y - 2, z + b, B.clay); st.set(x + a, y - 1, z + b, a === 0 ? B.ancient : B.water); } } cercle(6, 7, (a, b, i) => { const h = [6, 3, 6, 5, 2, 6][i]; for (let k = 0; k < h; k++) st.set(x + a, y + k, z + b, k === 2 ? B.ancient_rune : r() < .25 ? B.moss : B.ancient); if (h === 6) { st.set(x + a, y + 6, z + b, B.ancient); st.set(x + a + (a > 0 ? -1 : 1), y + 5, z + b, B.fruit_lamp); st.set(x + a + (a > 0 ? -1 : 1), y + 6, z + b, B.ancient); } }); st.set(x, y, z, B.ancient_rune); st.set(x, y + 1, z, B.chest); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 5 + r() * 3; st.set(Math.round(x + Math.cos(a) * d), y, Math.round(z + Math.sin(a) * d), r() < .7 ? B.shadefern : B.glowcap); } jarres(st, r, x, y, z, 6, 3);
    },
    givre(st, x, y, z, r) { // la tombe gelée
      voute(st, x, y, z, 8, 8, (a, b, d) => d < 5.4 && (Math.abs(a) < 1.5 || Math.abs(b) < 1.5) ? B.ice : B.rime, B.rime); st.fill(x - 1, y, z - 2, x + 1, y, z + 2, B.rime); st.fill(x, y + 1, z - 1, x, y + 1, z + 1, B.ice); st.set(x, y + 1, z + 2, B.bone); for (const [a, b] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { st.fill(x + a, y, z + b, x + a, y + 4, z + b, B.ice); st.set(x + a, y + 5, z + b, B.prism_lamp); } st.set(x, y, z - 4, B.chest); cercle(10, 7, (a, b) => { if (r() < .7) st.set(x + a, y, z + b, r() < .5 ? B.shard_b : B.stalag); }); jarres(st, r, x, y, z, 5, 3);
    },
    sable(st, x, y, z, r) { // le mausolée
      voute(st, x, y, z, 9, 9, (a, b, d) => d > 7 ? B.sand : (a + b & 1) ? B.sandstone : B.redband, B.sandstone); for (let k = 0; k < 4; k++) { const w = 5 - k; for (let a = -w; a <= w; a++) for (let b = -w; b <= w; b++) if (Math.max(Math.abs(a), Math.abs(b)) === w || k === 3) st.set(x + a, y + k, z + b, k === 3 && Math.abs(a) < 2 && Math.abs(b) < 2 ? B.amber_block : B.sandstone); } st.fill(x - 3, y, z - 3, x + 3, y + 2, z + 3, 0); st.fill(x, y, z + 3, x, y + 1, z + 5, 0); st.fill(x - 1, y, z - 1, x + 1, y, z + 1, B.redband); st.set(x, y + 1, z, B.chest); st.set(x - 3, y, z - 3, B.amber_block); st.set(x + 3, y, z - 3, B.amber_block); jarres(st, r, x, y, z, 7, 6); for (const q of [-1, 1]) { st.fill(x + q * 3, y, z + 7, x + q * 3, y + 3, z + 7, B.sandstone); st.set(x + q * 3, y + 4, z + 7, B.amber_block); } st.set(x - 2, y, z + 2, B.pot); st.set(x + 2, y, z + 2, B.pot);
    },
    fossile(st, x, y, z, r, sol) { // une bête de papier mâché, couchée là depuis le premier jour
      voute(st, x, y, z, 9, 8, sol, sol); for (let b = -8; b <= 7; b++) { const w = Math.sin((b + 9) / 17 * 3.14) * 4.4; st.set(x, y + Math.round(w * .9), z + b, B.bone); if (b & 1 && w > 1.6) for (let t = 0; t <= 1.001; t += .09) { const a = t * 1.7, px = Math.sin(a) * w, py = Math.max(0, w * .9 * Math.cos(a * .92)); for (const q of [-1, 1]) st.set(Math.round(x + q * px), y + Math.round(py), z + b, B.bone); } } st.fill(x - 1, y, z + 7, x + 1, y + 2, z + 9, B.bone); st.set(x - 1, y + 1, z + 9, B.amber_block); st.set(x + 1, y + 1, z + 9, B.amber_block); st.set(x, y, z, B.chest); jarres(st, r, x, y, z, 6, 2);
    },
    forge(st, x, y, z, r) { // la fonderie
      const Q = 8; for (let a = -Q; a <= Q; a++) for (let b = -Q; b <= Q; b++) { const d = Math.hypot(a, b); if (d > Q + .3) continue; st.fill(x + a, y - 4, z + b, x + a, y - 2, z + b, B.carbon); const can = Math.abs(d - 5.6) < .8 && Math.abs(a) > 1 && Math.abs(b) > 1; st.set(x + a, y - 1, z + b, can ? B.melt : (a + b & 1) ? B.carbon_bricks : B.carbon); st.fill(x + a, y, z + b, x + a, y + Math.round(6 - d * .35), z + b, 0); } for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { st.fill(x + a, y, z + b, x + a, y + 3, z + b, B.carbon_bricks); st.set(x + a, y + 4, z + b, B.cinnabar_block); } st.set(x, y, z - 2, B.furnace); st.set(x - 1, y, z - 2, B.furnace); st.set(x + 1, y, z - 2, B.table); st.set(x, y, z + 1, B.chest); st.set(x + 2, y, z, B.crate); jarres(st, r, x, y, z, 7, 4);
    },
  };
  // un lieu par région, un par forge ; cherché là où la salle est assez haute
  P.uLieu = function (gx, gz, deep) {
    const M = this.uL || (this.uL = new Map()), k = ckey(gx, gz) + (deep ? .5 : 0); let p = M.get(k); if (p !== undefined) return p; if (M.size > 600) M.clear(); p = null;
    const c = this.uCell(gx, gz), r = TP.rng(c.h ^ (deep ? 0x55 : 0x99)), o = {}, m = {};
    if (r() < (deep ? .55 : .85)) for (let i = 0; i < 26 && !p; i++) {
      const a = r() * 6.283, d = (deep ? 46 : 34) * Math.sqrt(r()), x = Math.round(c.x + Math.cos(a) * d), z = Math.round(c.z + Math.sin(a) * d); if (!this.clearOf(x, z, 14)) continue; this.raw(x, z, m); this.uColumn(x, z, m.h, false, o); let y, t;
      if (deep) { if (!o.F || o.F <= MELT || o.C - o.F < 4) continue; y = Math.max(8, o.F + 1); t = 'forge'; } else { if (!o.f || o.cell !== c || o.f < o.w || o.c - o.f < 7 || m.h < o.c + 10) continue; y = o.f + 1; t = r() < .16 && o.r.key !== 'champi' ? 'fossile' : o.r.key; if (o.r.lac && y <= o.base - 1) continue; }
      const sol = { craie: B.chalk, cristal: B.geode, jungle: B.moss, givre: B.rime, sable: B.sand }[o.r.key] || B.stone, sd = c.h + 7; p = { x, y, z, t, x0: x - 11, z0: z - 11, x1: x + 11, z1: z + 11, make: (st) => LIEU[t](st, x, y, z, TP.rng(sd), sol) };
    } M.set(k, p); return p;
  };
  /* mines abandonnées : galeries étayées, rails, lampes encore allumées */
  P.uMine = function (gx, gz) {
    const M = this.uM || (this.uM = new Map()), k = ckey(gx, gz); let p = M.get(k); if (p !== undefined) return p; if (M.size > 300) M.clear(); p = null; const S = 170, h = hash(this.seed ^ 0x41e, gx, gz), r = TP.rng(h);
    if (r() < .66) for (let i = 0; i < 6 && !p; i++) {
      const x = Math.round((gx + .28 + .44 * r()) * S), z = Math.round((gz + .28 + .44 * r()) * S), o = {}; let lo = 999; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { this.raw(x + a * 20, z + b * 20, o); lo = Math.min(lo, o.h); } if (lo < 44 || !this.clearOf(x, z, 44)) continue; const y = clamp(Math.round(24 + r() * 10), 20, Math.floor(lo) - 14);
      p = { x, y, z, x0: x - 44, z0: z - 44, x1: x + 44, z1: z + 44, make: (st) => this.uGalerie(st, x, y, z, TP.rng(h + 5)) };
    } M.set(k, p); return p;
  };
  P.uGalerie = function (st, x, y, z, r) {
    const seg = [], bout = []; const creuse = (x0, z0, d, n, yy) => { const [dx, dz] = TP.DIR[d], px = dz ? 1 : 0, pz = dx ? 1 : 0; for (let i = 0; i <= n; i++) { const X = x0 + dx * i, Z = z0 + dz * i; for (let s = -1; s <= 1; s++) { st.fill(X + px * s, yy, Z + pz * s, X + px * s, yy + 2, Z + pz * s, 0); st.set(X + px * s, yy - 1, Z + pz * s, s === 0 || i % 5 === 0 ? B.planks_pine : B.cobble); } seg.push([X, yy, Z, i, d, px, pz]); } return [x0 + dx * n, z0 + dz * n]; };
    let L = [[x, z, r() * 4 | 0]]; for (let k = 0; k < 8 && L.length; k++) { const [a, b, d] = L.splice(r() * L.length | 0, 1)[0], n = 9 + (r() * 11 | 0), [ex, ez] = creuse(a, b, d, n, y); if (Math.abs(ex - x) > 30 || Math.abs(ez - z) > 30) { bout.push([ex, ez]); continue; } let f = 0; for (const q of [d, (d + 1) & 3, (d + 3) & 3]) if (r() < .58) { L.push([ex, ez, q]); f = 1; } if (!f) bout.push([ex, ez]); } for (const [a, b] of L) bout.push([a, b]);
    for (const [X, yy, Z, i, , px, pz] of seg) { if (i % 5 === 2) { for (const s of [-1, 1]) st.fill(X + px * s, yy, Z + pz * s, X + px * s, yy + 1, Z + pz * s, B.fence); st.fill(X - px, yy + 2, Z - pz, X + px, yy + 2, Z + pz, B.log_pine); } }
    for (const [X, yy, Z, i] of seg) { if (r() < .86) st.set(X, yy, Z, B.rail); if (i % 10 === 2) st.set(X, yy + 1, Z, 0); } for (const [X, yy, Z, i, , px, pz] of seg) { if (i % 10 === 5 && r() < .8) st.set(X + px, yy + 2, Z + pz, B.lamp_miner); else if (r() < .035) st.set(X - px, yy, Z - pz, r() < .6 ? B.pot : B.crate); }
    bout.slice(0, 5).forEach(([X, Z], i) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { st.set(X + a, y - 1, Z + b, B.planks_pine); st.fill(X + a, y, Z + b, X + a, y + 2, Z + b, 0); } if (i < 2) st.set(X + 1, y, Z + 1, B.chest); else st.fill(X + 1, y, Z + 1, X + 2, y + 1, Z + 1, [B.ore_gold, B.ore_jade, B.ore_iron][i % 3]); st.set(X - 2, y, Z - 2, B.pot); st.set(X - 1, y, Z - 2, B.crate); st.set(X + 2, y + 2, Z - 2, B.lamp_miner); });
  };
  P.uStructs = function (out, cx, cz) {
    const X0 = cx * 16, Z0 = cz * 16, touche = (r) => r && r.x1 >= X0 && r.x0 <= X0 + 15 && r.z1 >= Z0 && r.z0 <= Z0 + 15, S = 170;
    for (let gx = Math.floor((X0 - 44) / S); gx <= Math.floor((X0 + 60) / S); gx++) for (let gz = Math.floor((Z0 - 44) / S); gz <= Math.floor((Z0 + 60) / S); gz++) { const r = this.uMine(gx, gz); if (touche(r)) this.apply(out, this.stampOf(r), cx, cz); }
    for (let gx = Math.floor((X0 - 60) / CELL); gx <= Math.floor((X0 + 76) / CELL); gx++) for (let gz = Math.floor((Z0 - 60) / CELL); gz <= Math.floor((Z0 + 76) / CELL); gz++) for (const d of [0, 1]) { const r = this.uLieu(gx, gz, d); if (touche(r)) this.apply(out, this.stampOf(r), cx, cz); }
  };
  P.inPit = function (x, z) { const c = this.sites && this.sites.mine_camp, h = this.sites && this.sites.wax_heart, S = 84; if (c && Math.hypot(c.x - x, c.z - z) < 10 || h && Math.hypot(h.x + 16 - x, h.z - z) < 8) return true; for (let gx = Math.floor((x - 9) / S); gx <= Math.floor((x + 9) / S); gx++) for (let gz = Math.floor((z - 9) / S); gz <= Math.floor((z + 9) / S); gz++) { const p = this.uPit(gx, gz); if (p && Math.hypot(p.x - x, p.z - z) < p.R * 1.4 + 1.6) return true; } return false; };

  /* ---------------- deux lieux de l'histoire : le camp du fond et le Cœur de Cire ---------------- */
  P.planUnder = function () {
    const O = this.sites.origa, r = TP.rng(this.seed ^ 0x3a11), m = {}, o = {}, vieux = (x, z, R) => { if (!this.old) return false; for (let a = -R; a <= R; a += 8) for (let b = -R; b <= R; b += 8) if (this.old.has(Math.floor((x + a) / 16) + ',' + Math.floor((z + b) / 16))) return true; return false; };
    const libre = (x, z, R) => !this.inStrip(x, 30) && !this.nearChasm(x, z, 30) && !Object.values(this.sites).some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 8) + R);
    const pose = (key, cx, cz, r0, r1, R, ok, opt) => { let best = null, bv = -1e9; for (let i = 0; i < 700 && bv < 100; i++) { const a = r() * 6.283, d = r0 + (r1 - r0) * Math.sqrt(r()) * (1 + (i / 500 | 0)), x = Math.round(cx + Math.cos(a) * d), z = Math.round(cz + Math.sin(a) * d); if (!libre(x, z, R + 18) || vieux(x, z, R + 6)) continue; this.raw(x, z, m); if (m.h < SEA + 4 || m.h > 88 || BK[m.b] === 'ocean') continue; this.uColumn(x, z, m.h, false, o); const v = ok(); if (v > bv) { bv = v; best = { x, z, h: Math.floor(m.h), f: o.f, m: o.m }; } } if (!best) return null; return this.site(key, best.x, best.z, best.h, R, Object.assign({ flat: false, sous: true, f: best.f }, opt)); };
    this.sites.mine_camp || pose('mine_camp', O.x, O.z, 70, 170, 12, () => o.f && o.f > (o.w || 0) && o.c - o.f > 6 ? 60 + 200 * Math.min(.2, o.m) : -1e6 + o.m);
    const c = this.sites.mine_camp || O; pose('wax_heart', c.x, c.z, 160, 380, 18, () => o.f ? 20 - 100 * o.m : 100);
  };
  TP.buildSite.mine_camp = (st, gen, s) => {
    const { x, z } = s, ys = s.y + 1, y = (s.f || 24) + 1; s.fy = y; const r = TP.rng(s.seed);
    // en bas : le camp de Gaspard
    voute(st, x, y, z, 11, 9, (a, b, d) => d > 9 ? B.stone : (a & 3) === 0 ? B.planks_pine : B.cobble, B.stone);
    tente(st, x - 6, y, z - 4, B.paper_yellow, B.paper_orange); tente(st, x + 6, y, z - 4, B.paper_blue, B.paper_white); for (const [a, b] of [[-8, 3], [8, 3], [-3, 8], [4, -8]]) poteau(st, x + a, y, z + b, 3); st.set(x - 3, y, z + 5, B.table); st.set(x - 4, y, z + 5, B.furnace); st.set(x - 5, y, z + 5, B.furnace); st.set(x + 6, y, z + 5, B.chest); st.fill(x + 7, y, z + 4, x + 7, y + 1, z + 5, B.crate); st.set(x + 8, y, z + 6, B.crate); st.set(x - 8, y, z + 6, B.pot); st.set(x - 9, y, z + 5, B.pot);
    for (let a = -11; a <= 11; a++) st.set(x + a, y, z + 2, B.rail); st.set(x + 4, y, z + 6, B.press);
    // le puits : échelle sur toute la hauteur, corde au milieu
    for (let yy = y; yy <= ys + 2; yy++) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const e = Math.max(Math.abs(a), Math.abs(b)); if (e < 2) st.set(x + a, yy, z + b, 0); else if (yy > y + 6 && yy < ys) st.set(x + a, yy, z + b, yy % 5 === 0 ? B.log_pine : B.planks_pine); } st.fill(x + 2, y, z, x + 2, ys - 1, z, B.log_pine); st.fill(x + 1, y, z, x + 1, ys, z, B.ladder); for (let yy = y + 9; yy < ys - 2; yy += 9) st.set(x - 1, yy, z - 1, B.lamp_miner); st.fill(x, y + 1, z, x, ys + 5, z, B.rope);
    // en haut : le chevalement, visible de loin
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const e = Math.max(Math.abs(a), Math.abs(b)); if (e < 2) continue; for (let yy = ys - 2; yy > ys - 12; yy--) { if (gen.heightAt(x + a, z + b) >= yy) break; st.set(x + a, yy, z + b, B.stonebricks); } st.set(x + a, ys - 1, z + b, e === 4 ? B.stonebricks : B.planks_pine); st.fill(x + a, ys, z + b, x + a, ys + 7, z + b, 0); }
    for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { st.fill(x + a, ys, z + b, x + a, ys + 3, z + b, B.log_pine); st.fill(x + a - Math.sign(a), ys + 4, z + b - Math.sign(b), x + a - Math.sign(a), ys + 6, z + b - Math.sign(b), B.log_pine); st.set(x + a, ys + 4, z + b, B.log_pine); } st.fill(x - 2, ys + 6, z - 2, x + 2, ys + 6, z + 2, B.planks_oak); st.set(x, ys + 6, z, B.log_pine); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const d = Math.hypot(a, b); if (d <= 3.2 && (d > 2.2 || a === 0 || b === 0)) st.set(x + a, ys + 10 + b, z, B.planks_maple); } st.fill(x, ys + 7, z, x, ys + 9, z, B.log_pine);
    st.set(x + 1, ys, z, 0); st.set(x + 1, ys - 1, z, B.ladder); st.set(x - 4, ys, z + 2, B.crate); st.set(x - 4, ys + 1, z + 2, B.crate); st.set(x + 4, ys, z - 2, B.lamp_miner); st.set(x - 4, ys, z - 2, B.lamp_miner); st.set(x - 4, ys, z + 4, B.relay); st.marks.relay = { x: x - 4, y: ys, z: z + 4 };
    st.spots.push({ x: x - 1.5, y, z: z + 5.5 });
  };
  TP.buildSite.wax_heart = (st, gen, s) => {
    const { x, z } = s, ys = s.y + 1, y = 8; s.fy = y; // l'île, le lac de cire, la voûte de carbone
    for (let a = -18; a <= 18; a++) for (let b = -18; b <= 18; b++) { const d = Math.hypot(a, b); if (d > 18.4) continue; const hh = Math.round(11 * Math.sqrt(Math.max(0, 1 - d * d / 350))); st.fill(x + a, 2, z + b, x + a, 3, z + b, B.carbon); for (let yy = 4; yy <= y + hh + 2; yy++) st.set(x + a, yy, z + b, d > 17 ? B.carbon : yy > y + hh ? B.carbon : yy >= y ? 0 : yy === y - 1 ? (d < 10.4 || Math.abs(a) < 2 || Math.abs(b) < 2 ? (d < 3.4 ? B.cinnabar_block : d < 10.4 && d > 9.2 ? B.crust : (a + b & 1) ? B.carbon_bricks : B.carbon) : 0) : yy <= 5 ? B.melt : d < 9.6 ? B.carbon : (Math.abs(a) < 2 || Math.abs(b) < 2) && yy === 6 ? B.carbon : 0); }
    cercle(8, 13.4, (a, b, i) => { if (Math.abs(a) < 3 || Math.abs(b) < 3) return; st.fill(x + a, 4, z + b, x + a, y + 5, z + b, B.carbon_bricks); st.set(x + a, y + 6, z + b, B.cinnabar_block); }, .39);
    for (const [a, b] of [[11, 11], [-11, 11], [11, -11], [-11, -11]]) for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) st.fill(x + a + i * Math.sign(a), 6, z + b + j * Math.sign(b), x + a + i * Math.sign(a), y + 8, z + b + j * Math.sign(b), B.melt);
    altar(st, x, y, z); st.marks.altar = { x, y: y + 1, z };
    // l'entrée : un puits de pierre noire, de la surface à la rive
    const px = x + 16; for (let yy = y - 1; yy <= ys + 3; yy++) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const e = Math.max(Math.abs(a), Math.abs(b)); if (yy === y - 1) st.set(px + a, yy, z + b, B.carbon_bricks); else if (e < 2) st.set(px + a, yy, z + b, 0); else if (yy < ys + (Math.abs(a * b) === 4 ? 4 : 1) && !(a === -2 && yy < y + 4 && Math.abs(b) < 2) && !(b === 2 && a === 0 && yy >= ys)) st.set(px + a, yy, z + b, yy % 6 === 0 ? B.cinnabar_block : B.carbon_bricks); }
    st.fill(px, y, z, px, ys + 4, z, B.rope); st.fill(px - 2, ys + 5, z - 2, px + 2, ys + 5, z + 2, B.carbon_bricks); st.fill(px - 1, ys + 5, z - 1, px + 1, ys + 5, z + 1, B.cinnabar_block); st.fill(px + 1, y, z, px + 1, ys, z, B.ladder); for (let yy = ys; yy < ys + 2; yy++) { st.set(px, yy, z + 2, 0); }
    for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) st.set(px + a, ys + 6, z + b, B.stone_lantern);
  };
  const altar = (st, x, y, z) => { st.fill(x - 1, y, z - 1, x + 1, y, z + 1, B.carbon_bricks); st.set(x, y, z, B.cinnabar_block); st.set(x, y + 1, z, B.altar); };

  /* ---------------- les anciennes parties gardent leurs grottes là où l'on a creusé ou bâti ---------------- */
  TP.oldChunks = (edits, more = []) => { const S = new Set(), add = (x, z, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) S.add((x + a) + ',' + (z + b)); }; for (const k in edits) { const i = k.indexOf(','); add(+k.slice(0, i), +k.slice(i + 1), 1); } for (const [x, z] of more) add(Math.floor(x / 16), Math.floor(z / 16), 2); return [...S]; };
  // la région où l'on se trouve ; y au-dessus de 38 : les racines
  P.underAt = function (x, y, z) { return y < DEEP ? U.forge : y > 40 ? U.racines : this.uNear(x, z).c.r; };
})(typeof self !== 'undefined' ? self : globalThis);
