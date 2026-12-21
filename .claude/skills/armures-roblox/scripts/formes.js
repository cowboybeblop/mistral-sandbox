// formes.js — briques de formes organiques et d'effets : cadres orientés, rameaux (branches), spectres, cercles.
// Effets de groupe utilisables : ~o (balancement) et ~h (houle), voir references/effets.md.
const { F, compose, M, alea } = require('./kit.js');
const C = require('./communs.js');

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = a => mul(a, 1 / (Math.hypot(...a) || 1));
const lerp = (a, b, t) => a + (b - a) * t;

// repère dont l'axe Y suit `y` (l'axe Z est choisi perpendiculaire, proche de `zRef`)
function cadreY(p, y, zRef = [0, 0, -1]) {
  const Y = nrm(y);
  let Z = sub(zRef, mul(Y, dot(zRef, Y)));
  if (Math.hypot(...Z) < 1e-3) Z = sub([1, 0, 0], mul(Y, Y[0]));
  Z = nrm(Z);
  const X = crs(Y, Z);
  return { p, r: [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]] };
}
// repère dont l'axe Z suit `z` (pivot de balancement : l'axe Z est l'axe de rotation)
function cadreZ(p, z) {
  const Z = nrm(z);
  let X = Math.abs(Z[1]) < 0.9 ? crs([0, 1, 0], Z) : crs([1, 0, 0], Z);
  X = nrm(X);
  const Y = crs(Z, X);
  return { p, r: [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]] };
}
// perpendiculaire quelconque à d (tirée au hasard)
function perp(d, rnd) {
  const a = nrm(crs(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const b = crs(d, a), t = rnd() * Math.PI * 2;
  return add(mul(a, Math.cos(t)), mul(b, Math.sin(t)));
}

// Rameau ténébreux : suite de cylindres effilés reliés par des nœuds (boules), qui se tord, monte, se ramifie,
// porte des épines et des veines lumineuses. o :
//   p0, dir, long, larg, prof (profondeur de ramification), n (segments), torsion, montee, effile (largeur au bout / départ)
//   style, epine (style ou null), pEpine, veine (style ou null), pVeine, ramif (probabilité d'un rejet latéral par segment)
//   enfants (rameaux au bout), fin(p, d, larg) au bout des derniers rameaux, rnd
function rameau(A, nom, o) {
  const rnd = o.rnd || alea(7);
  const n = o.n ?? 5, L = o.long / n;
  let p = o.p0, d = nrm(o.dir);
  const w0 = o.larg, w1 = o.larg * (o.effile ?? 0.55);
  for (let i = 0; i < n; i++) {
    const tor = o.torsion ?? 0.35;
    d = nrm(add(add(d, mul(perp(d, rnd), tor * rnd())), [0, o.montee ?? 0.1, 0]));
    const q = add(p, mul(d, L));
    const w = lerp(w0, w1, (i + 0.5) / n), wq = lerp(w0, w1, (i + 1) / n);
    A.segment(nom, p, q, w, w, o.style, perp(d, rnd), 'cyl');
    A.boule(nom + 'Noeud', wq * 1.12, q, o.style);
    if (o.epine && rnd() < (o.pEpine ?? 0.5)) {
      const e = nrm(add(perp(d, rnd), mul(d, 0.5)));
      const m = add(p, mul(d, L * (0.3 + rnd() * 0.4)));
      const lg = w * (1.6 + rnd() * 1.6);
      C.pointe(A, nom + 'Epine', cadreY(add(m, mul(e, w * 0.35 + lg / 2)), e), w * 0.55, lg, w * 0.3, o.epine);
    }
    if (o.veine && rnd() < (o.pVeine ?? 0.35) && w > 0.12) {
      const e = perp(d, rnd), m = add(add(p, mul(d, L * 0.5)), mul(e, w * 0.42));
      A.segment(nom + 'Veine', sub(m, mul(d, L * 0.32)), add(m, mul(d, L * 0.32)), w * 0.22, w * 0.18, o.veine, e);
    }
    if ((o.prof ?? 0) > 0 && i > 0 && i < n - 1 && rnd() < (o.ramif ?? 0.3)) {
      rameau(A, nom, { ...o, p0: q, dir: add(mul(d, 0.6), mul(perp(d, rnd), 0.8)), long: o.long * 0.42, larg: wq * 0.62, prof: o.prof - 1, n: Math.max(3, n - 1), rnd });
    }
    p = q;
  }
  if ((o.prof ?? 0) > 0) {
    const k = o.enfants ?? 2;
    for (let j = 0; j < k; j++) {
      const e = perp(d, rnd);
      rameau(A, nom, { ...o, p0: p, dir: add(mul(d, 0.75), mul(e, 0.75)), long: o.long * (0.55 + rnd() * 0.15), larg: w1 * 0.85, prof: o.prof - 1, n: Math.max(3, n - 1), rnd });
    }
  } else if (o.fin) o.fin(p, d, w1);
}

// Fantôme géant dans le repère f (origine = centre de l'ourlet, Y vers le haut, -Z = devant). H = hauteur totale.
// s : { robe, robeFonce, vide, yeux, main } (styles) ; opts : { bras: 'tendus' | 'croises' | 'leves', fxYeux, fxOurlet, rnd }
function spectre(A, nom, f, H, s, opts = {}) {
  const rnd = opts.rnd || alea(17);
  const ra = v => { // rayon de la robe selon la hauteur relative v (0 ourlet → 0.71 épaules)
    if (v < 0.6) return H * lerp(0.15, 0.105, Math.pow(v / 0.6, 1.4)) * (1 + 0.06 * Math.sin(v * 29));
    return H * lerp(0.105, 0.07, (v - 0.6) / 0.11);
  };
  const S = (u, v) => [ra(v / H) * Math.cos(u * Math.PI / 180), v, ra(v / H) * 0.72 * Math.sin(u * Math.PI / 180)];
  const us = Array.from({ length: 17 }, (_, i) => i * 360 / 16);
  const vs = [0, 0.1, 0.22, 0.34, 0.46, 0.56, 0.64, 0.71].map(v => v * H);
  // la robe s'efface vers le bas (lignes du bas plus transparentes)
  const fond = [0.78, 0.62, 0.5];
  A.coque(nom + 'Robe', f, S, us, vs, H * 0.012, (i, j) => (j < 3 ? { ...(i % 3 === 0 ? s.robeFonce : s.robe), tr: fond[j] } : s.robe), { recouvre: 1.04, finesse: 1 });
  // ourlet en lambeaux : pointes vers le bas, longueurs inégales
  for (let k = 0; k < 16; k++) {
    const a = (k + 0.5) * 22.5 * Math.PI / 180, r = ra(0) * 0.98, lg = H * (0.05 + rnd() * 0.09);
    const fp = compose(f, F([r * Math.cos(a), -lg / 2 + H * 0.01, r * 0.8 * Math.sin(a)], [0, -(k + 0.5) * 22.5 + 90, 180]));
    C.pointe(A, nom + 'Lambeau', fp, H * 0.06, lg, H * 0.01, k % 2 ? s.robe : s.robeFonce);
  }
  // capuche : ronde, ouverte devant (secteur 240° → 300° vide), qui retombe vers l'avant
  const ca = v => H * (0.088 * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(1, (v - 0.66) / 0.27 + 0.1)))) + 0.01);
  const SC = (u, v) => [ca(v / H) * Math.cos(u * Math.PI / 180), v, ca(v / H) * 1.1 * Math.sin(u * Math.PI / 180) - Math.pow(Math.max(0, v / H - 0.72), 1.5) * H * 0.9];
  const uc = Array.from({ length: 13 }, (_, i) => 300 + i * 300 / 12);
  A.coque(nom + 'Capuche', f, SC, uc, [0.66, 0.72, 0.78, 0.84, 0.89, 0.93].map(v => v * H), H * 0.012, s.robe, { recouvre: 1.05, finesse: 1 });
  // visage : vide sombre et deux yeux
  const yv = H * 0.79, zv = -H * 0.035;
  A.piece(nom + 'Vide', 'ball', [H * 0.11, H * 0.11, H * 0.11], compose(f, F([0, yv, zv])), s.vide);
  const fxAvant = A.fx;
  for (const sx of [-1, 1]) {
    if (sx > 0 && opts.fxYeux) A.effets(fxAvant + opts.fxYeux);
    A.piece(nom + 'Oeil', 'block', [H * 0.018, H * 0.007, H * 0.01], compose(f, F([sx * H * 0.017, yv + H * 0.005, zv - H * 0.045], [0, 0, sx * -12])), s.yeux);
    A.effets(fxAvant);
  }
  // bras : manches qui s'évasent, mains osseuses aux longs doigts
  const epaule = H * 0.62;
  for (const sx of [-1, 1]) {
    const pose = opts.bras || 'tendus';
    const pts = pose === 'leves'
      ? [[sx * H * 0.07, epaule, 0], [sx * H * 0.16, epaule + H * 0.04, -H * 0.05], [sx * H * 0.22, epaule + H * 0.14, -H * 0.1], [sx * H * 0.22, epaule + H * 0.25, -H * 0.12]]
      : pose === 'croises'
        ? [[sx * H * 0.07, epaule, 0], [sx * H * 0.12, epaule - H * 0.1, -H * 0.06], [sx * H * 0.04, epaule - H * 0.16, -H * 0.13], [-sx * H * 0.03, epaule - H * 0.15, -H * 0.15]]
        : [[sx * H * 0.09, epaule, 0], [sx * H * 0.13, epaule - H * 0.07, -H * 0.07], [sx * H * 0.1, epaule - H * 0.09, -H * 0.2], [sx * H * 0.07, epaule - H * 0.07, -H * 0.32]];
    const P = pts.map(p => compose(f, F(p)).p);
    for (let i = 0; i < P.length - 1; i++) {
      const w = H * lerp(0.042, 0.022, i / (P.length - 2));
      A.segment(nom + 'Manche', P[i], P[i + 1], w, w, s.robe, [0, 1, 0], 'cyl');
      A.boule(nom + 'MancheNoeud', w * 1.05, P[i + 1], s.robe);
    }
    // main : 4 doigts effilés vers l'avant
    const m = P[P.length - 1], dd = nrm(sub(P[P.length - 1], P[P.length - 2]));
    for (let k = 0; k < 4; k++) {
      const e = nrm(add(dd, add(mul(perp(dd, alea(31 + k)), 0.35), [0, -0.15, 0])));
      const a = add(m, mul(e, H * 0.012)), b = add(m, mul(e, H * 0.07)), c = add(b, mul(nrm(add(e, [0, -0.5, 0])), H * 0.04));
      A.segment(nom + 'Doigt', a, b, H * 0.006, H * 0.006, s.main, [0, 1, 0]);
      A.segment(nom + 'Doigt', b, c, H * 0.005, H * 0.005, s.main, [0, 1, 0]);
    }
  }
  if (opts.fxOurlet) {
    A.effets(fxAvant + opts.fxOurlet);
    A.piece(nom + 'Ame', 'ball', [H * 0.03, H * 0.03, H * 0.03], compose(f, F([0, H * 0.05, 0])), s.yeux);
    A.effets(fxAvant);
  }
}

// Anneau plein (polyligne fermée) dans le plan XZ du repère f (axe = Y de f)
function cercle(A, nom, f, R, n, w, th, style) {
  const pts = [];
  for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; pts.push(compose(f, F([R * Math.cos(a), 0, R * Math.sin(a)])).p); }
  const axe = compose(f, F([0, 1, 0])).p.map((v, i) => v - f.p[i]);
  A.polyligne(nom, pts, w, th, style, () => axe);
}

module.exports = { cercle, add, sub, mul, dot, crs, nrm, lerp, cadreY, cadreZ, perp, rameau, spectre };
