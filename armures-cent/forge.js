// forge.js — briques communes aux 100 armures (torses, épaules, bras, jambes, jupes, coiffes, dos, emblèmes, effets).
// S'appuie sur le skill armures-roblox (variable SKILL_ARMURES = son dossier scripts).
// Niveaux posés à la main : 1 cuir · 2 fer brut · 3 couleurs et motifs · 4 or, emblème, cape · 5 lumières et effets.
// Rôles recolorés par le jeu : p plaque, a acier, l liseré, t tissu (voir forge.teinte) ; n lumière et o ornement ne le sont pas.
const path = require('path');
const S = process.env.SKILL_ARMURES || path.join(__dirname, '../.claude/skills/armures-roblox/scripts');
const K = require(S + '/kit.js'), C = require(S + '/communs.js'), Z = require(S + '/formes.js'), Q = require(S + '/chaines.js');
const { F, compose, M, alea, Armure } = K;
const { add, sub, mul, nrm, crs, cadreY, cadreZ } = Z;
const { gauss, clamp } = C;
const sin = d => Math.sin(d * Math.PI / 180), cos = d => Math.cos(d * Math.PI / 180);
const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const suite = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

function forger(c) {
  const A = new Armure(c.nom), P = c.P, mt = c.mat || {};
  A.brut = { cuir: [100, 70, 48], fer: [120, 118, 124], tissu: [116, 104, 90], ...(c.brut || {}) };
  const p2 = P.p2 || mix(P.p, [255, 255, 255], 0.14), a = P.a || mix(P.p, [20, 20, 26], 0.45);
  const st = {
    s: { col: P.s || mix(a, [18, 18, 22], 0.6), mat: M.Smooth, role: 's' },
    p: { col: P.p, mat: mt.p ?? M.Metal, role: 'p' }, p2: { col: p2, mat: mt.p2 ?? mt.p ?? M.Metal, role: 'p' },
    a: { col: a, mat: mt.a ?? M.Metal, role: 'a' }, l: { col: P.l, mat: mt.l ?? M.Metal, role: 'l' },
    t: { col: P.t || P.p, mat: M.Smooth, role: 't' }, t2: { col: P.t2 || mix(P.t || P.p, [10, 10, 14], 0.35), mat: M.Smooth, role: 't' },
    n: { col: P.n, mat: M.Neon, role: 'n' }, // lumière
    o: { col: P.o || P.l, mat: mt.o ?? M.Metal, role: 'o' }, // ornement précieux
    x: { col: P.x || [240, 232, 214], mat: mt.x ?? M.Smooth, role: 'o' }, // matière propre au thème (os, bois, corail…)
    x2: { col: P.x2 || mix(P.x || [240, 232, 214], [20, 16, 14], 0.3), mat: mt.x ?? M.Smooth, role: 'o' },
    v: { col: P.v || P.n, mat: M.Glass, role: 'o', tr: 0.25 }, // verre
    noir: { col: [22, 20, 24], mat: M.Smooth, role: 'o' },
  };
  // styles attendus par communs.js
  Object.assign(st, { sous: st.s, acier: st.a, plaque: st.p, lis: st.l, sombre: st.a, cuir: st.a, tissu: st.t, neon: st.n, gemme: st.n });
  const g = { A, st, F, M, C, Z, Q, K, add, sub, mul, nrm, crs, sin, cos, mix, suite, compose, cadreY, cadreZ, rnd: alea((c.graine || 7) + c.nom.length * 31) };
  const sty = s => (typeof s === 'string' ? st[s] : s);
  g.col = (col, mat = M.Smooth, role = 'o', tr) => ({ col, mat, role, tr });
  g.niv = (n, f) => { const o = A.nivForce; A.nivForce = n; f(); A.nivForce = o; return g; };
  g.fx = (e, f) => { const o = A.fx; A.effets(o + e); f(); A.effets(o); };
  g.cotes = f => { for (const s of [-1, 1]) f(s); };
  // construit côté droit puis recopie à gauche ; cote 'D' ou 'G' = un seul côté
  g.paire = (f, cote) => {
    const d = A.n; f();
    if (cote === 'D') return;
    A.miroir(d, true);
    if (cote === 'G') { const m = A.pieces.splice(d); A.pieces.push(...m.filter(p => p.os.startsWith('Left'))); }
  };

  // ---------- formes ----------
  // pic : triangle plat posé sur `b`, pointé vers `d`
  g.pic = (nom, b, d, l, h, e, s, z = [0, 0, -1]) => { const y = nrm(d); C.pointe(A, nom, cadreY(add(b, mul(y, h / 2)), y, z), l, h, e, sty(s)); };
  // clou : pointe à section en croix, visible de partout
  g.clou = (nom, b, d, l, h, s) => { const y = nrm(d), z = Math.abs(y[2]) > 0.8 ? [0, 1, 0] : [0, 0, -1], q = crs(y, z); g.pic(nom, b, d, l, h, l * 0.35, s, z); g.pic(nom, b, d, l, h, l * 0.35, s, q); };
  // corne : courbe effilée, de `b` vers `d`, qui se plie vers `v`
  g.corne = (nom, b, d, v, L, w, s, o = {}) => {
    const n = o.n || 6, pts = Q.chemin(b, d, Array(n).fill(L / n), v, o.pli ?? 0.35);
    for (let k = 0; k < n - 1; k++) {
      const e = w * (1 - 0.8 * k / n), e2 = w * (1 - 0.8 * (k + 1) / n);
      A.segment(nom, pts[k], pts[k + 1], e, e, sty(o.bague && k % 2 ? o.bague : s), [0, 0, 1], 'cyl');
      A.boule(nom + 'Joint', e2 * 1.04, pts[k + 1], sty(s));
    }
    g.clou(nom + 'Bout', pts[n - 1], sub(pts[n], pts[n - 1]), w * 0.36, L / n * 1.5, o.bout || s);
    return pts;
  };
  g.boule = (nom, d, p, s) => A.boule(nom, d, p, sty(s));
  g.bloc = (nom, t, p, r, s) => A.bloc(nom, t, p, r, sty(s));
  g.coin = (nom, t, p, r, s) => A.coin(nom, t, p, r, sty(s));
  g.cyl = (nom, L, d, p, r, s) => A.cyl(nom, L, d, p, r, sty(s));
  g.seg = (nom, a1, b1, w, e, s, h, fo) => A.segment(nom, a1, b1, w, e, sty(s), h, fo);
  g.ligne = (nom, pts, w, e, s, h) => A.polyligne(nom, pts, w, e, sty(s), h ? () => h : undefined);
  g.cercle = (nom, f, R, n, w, e, s) => Z.cercle(A, nom, f, R, n, w, e, sty(s));
  g.plume = (nom, b, d, L, w, s, o = {}) => { for (const k of ['pointe', 'rachis', 'bord']) if (typeof o[k] === 'string') o[k] = st[o[k]]; Q.plume(A, nom, b, nrm(d), L, w, sty(s), o); };
  // gemme taillée : losange en relief dans le plan XY
  g.gemme = (nom, p, l, h, s, monture) => {
    if (monture) { g.pic(nom + 'Monture', [p[0], p[1], p[2] + 0.03], [0, 1, 0], l * 1.45, h * 0.72, 0.07, monture); g.pic(nom + 'Monture', [p[0], p[1], p[2] + 0.03], [0, -1, 0], l * 1.45, h * 0.72, 0.07, monture); }
    g.pic(nom, p, [0, 1, 0], l, h / 2, 0.12, s); g.pic(nom, p, [0, -1, 0], l, h / 2, 0.12, s);
  };
  // crâne tourné vers -Z, largeur w
  g.crane = (p, w, s = 'x', yeux = 'noir') => {
    const [x, y, z] = p;
    g.boule('Crane', w, [x, y + w * 0.1, z], s);
    g.bloc('CranePommettes', [w * 0.78, w * 0.3, w * 0.5], [x, y - w * 0.18, z - w * 0.22], [0, 0, 0], s);
    g.bloc('CraneMachoire', [w * 0.5, w * 0.26, w * 0.4], [x, y - w * 0.42, z - w * 0.24], [0, 0, 0], s);
    g.cotes(k => { g.bloc('CraneOrbite', [w * 0.24, w * 0.2, w * 0.1], [x + k * w * 0.19, y - w * 0.02, z - w * 0.46], [0, 0, k * -12], yeux); });
    for (let k = -1; k <= 1; k++) g.bloc('CraneDent', [w * 0.05, w * 0.18, 0.05], [x + k * w * 0.13, y - w * 0.42, z - w * 0.44], [0, 0, 0], 'noir');
  };
  // tête de bête (loup, lion, tigre…) tournée vers -Z
  g.bete = (p, w, s, o = {}) => {
    const [x, y, z] = p, s2 = o.museau || s;
    g.bloc('BeteCrane', [w * 0.9, w * 0.72, w * 0.8], [x, y, z], [10, 0, 0], s);
    g.coin('BeteFront', [w * 0.86, w * 0.3, w * 0.66], [x, y + w * 0.38, z - w * 0.08], [0, 0, 0], s);
    g.bloc('BeteMuseau', [w * 0.46, w * 0.34, w * 0.62], [x, y - w * 0.12, z - w * 0.6], [6, 0, 0], s2);
    g.bloc('BeteNez', [w * 0.24, w * 0.14, w * 0.12], [x, y + w * 0.03, z - w * 0.92], [0, 0, 0], 'noir');
    g.bloc('BeteMachoire', [w * 0.38, w * 0.12, w * 0.5], [x, y - w * 0.42, z - w * 0.48], [18, 0, 0], s2);
    g.cotes(k => {
      g.pic('BeteOreille', [x + k * w * 0.32, y + w * 0.36, z + w * 0.12], [k * 0.35, 1, 0.1], w * 0.32, w * (o.oreille ?? 0.42), w * 0.12, s);
      g.bloc('BeteOeil', [w * 0.17, w * 0.09, w * 0.06], [x + k * w * 0.27, y + w * 0.12, z - w * 0.43], [0, 0, k * 18], o.yeux || 'noir');
      g.pic('BeteCroc', [x + k * w * 0.16, y - w * 0.24, z - w * 0.84], [0, -1, 0], w * 0.1, w * 0.24, w * 0.08, 'x');
      g.pic('BeteJoue', [x + k * w * 0.42, y - w * 0.1, z + w * 0.02], [k * 0.8, -0.6, 0.3], w * 0.36, w * 0.42, w * 0.12, s2);
    });
  };
  // touffes de fourrure sur un anneau (centre c, rayons rx/rz)
  g.fourrure = (c0, rx, rz, n, L, s, o = {}) => {
    for (let k = 0; k < n; k++) {
      const an = (o.a0 ?? 0) + ((o.a1 ?? 360) - (o.a0 ?? 0)) * (k + 0.5) / n, r = 0.85 + g.rnd() * 0.3;
      const d = [cos(an) * (o.ev ?? 0.7), -(o.bas ?? 1) + g.rnd() * 0.3, sin(an) * (o.ev ?? 0.7)];
      g.pic('Fourrure', [c0[0] + rx * cos(an), c0[1], c0[2] + rz * sin(an)], d, L * 0.62, L * r, 0.12, k % 3 === 1 && o.s2 ? o.s2 : s, [cos(an), 0.2, sin(an)]);
    }
  };
  // aile courte de plumes (ornement de casque ou de dos) : base b, côté k, n plumes
  g.ailette = (b, k, n, L, w, s, o = {}) => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1 || 1), e = (o.e0 ?? 80) + ((o.e1 ?? 10) - (o.e0 ?? 80)) * t;
      const d = [k * cos(e), sin(e), o.arr ?? 0.35];
      g.plume('Plume', add(b, [k * 0.03 * i, -(o.pas ?? 0.06) * i, 0.03 * i]), d, L * (1 - 0.45 * t), w, i % 2 && o.s2 ? o.s2 : s, { rachis: o.rachis ?? false, dos: o.dos || [0, 0, 1], pointe: o.pointe, courbe: o.courbe ? -k * o.courbe : undefined });
    }
  };
  // cape ou bannière : surface plissée, w0 → w1 de large, L de long ; déchiree = pointes ; balance légèrement
  g.cape = (o = {}) => {
    const w0 = o.w0 ?? 1.0, w1 = o.w1 ?? 1.35, L = o.L ?? (o.dechiree ? 3.1 : 3.5), y0 = o.y ?? 0.84, z0 = o.z ?? 0.76, rec = o.recul ?? 0.55, x0 = o.x ?? 0;
    const f = () => {
      const S2 = (u, v) => [x0 - u * (w0 + (w1 - w0) * v), y0 - L * v, z0 + rec * Math.pow(v, 1.3) + 0.07 * Math.cos(u * 9) * (0.3 + v) - 0.16 * u * u * (1 - v)];
      const nu = o.nu || 9, nv = o.nv || 6;
      A.coque('Cape', F(), S2, suite(-1, 1, nu), suite(0, 1, nv), 0.06, (i, j) => (o.motif ? sty(o.motif(i, j, nu, nv)) : (o.bord !== false && (j === nv - 1 || i === 0 || i === nu - 1)) ? sty(o.bord || 'l') : i % 2 ? st.t : st.t2), { finesse: 1, recouvre: 1.1 });
      if (o.dechiree) for (let i = 0; i < nu; i++) { const u = -1 + (2 * i + 1) / nu, q = S2(u, 1); g.pic('CapeLambeau', add(q, [0, 0.08, 0]), [0.1 * (g.rnd() - 0.5), -1, 0.12], 2 * w1 / nu, 0.35 + g.rnd() * 0.6, 0.06, i % 2 ? 't' : 't2'); }
      if (o.plus) o.plus(S2);
    };
    A.sur('UpperTorso').pivot('Cape' + (o.id || ''), cadreZ([x0, y0, z0], [1, 0, 0]));
    g.fx(`~oCape${o.id || ''}:0.045:${o.freq || 1.1}`, f);
  };

  // ---------- emblèmes (plan XY du repère f, taille r) ----------
  g.embleme = (type, p, r, s = 'o', s2 = 'n') => {
    const f = F(p), pt = (a1, R) => [p[0] + R * cos(a1), p[1] + R * sin(a1), p[2]];
    const rayon = (a1, R0, l, h, sy) => g.pic('Embleme', pt(a1, R0), [cos(a1), sin(a1), 0], l, h, 0.07, sy);
    const T = {
      soleil() { g.cyl('Embleme', 0.1, r, p, [0, 90, 0], s); for (let k = 0; k < 12; k++) rayon(k * 30, r * 0.52, r * 0.24, r * (k % 2 ? 0.34 : 0.6), s); },
      lune() { A.arc('Embleme', f, r, 60, 300, 9, r * 0.32, 0.08, sty(s), {}); rayon(62, r * 0.84, r * 0.3, r * 0.3, s); rayon(298, r * 0.84, r * 0.3, r * 0.3, s); },
      etoile() { for (let k = 0; k < 5; k++) rayon(90 + k * 72, r * 0.26, r * 0.5, r * 0.78, s); g.cyl('Embleme', 0.08, r * 0.66, p, [0, 90, 0], s); },
      rose() { for (let k = 0; k < 8; k++) rayon(k * 45, r * 0.2, r * (k % 2 ? 0.3 : 0.42), r * (k % 2 ? 0.5 : 0.8), s); },
      croix() { g.bloc('Embleme', [r * 0.36, r * 2, 0.08], p, [0, 0, 0], s); g.bloc('Embleme', [r * 1.4, r * 0.36, 0.08], [p[0], p[1] + r * 0.25, p[2]], [0, 0, 0], s); for (const [x, y] of [[0, 1], [0, -1], [0.7, 0.25], [-0.7, 0.25]]) g.boule('Embleme', r * 0.42, [p[0] + x * r, p[1] + y * r, p[2]], s); },
      lys() {
        g.pic('Embleme', p, [0, 1, 0], r * 0.5, r * 1.1, 0.08, s); g.pic('Embleme', p, [0, -1, 0], r * 0.4, r * 0.8, 0.08, s);
        g.cotes(k => g.ligne('Embleme', [[p[0] + k * r * 0.12, p[1] - r * 0.3, p[2]], [p[0] + k * r * 0.4, p[1] + r * 0.2, p[2]], [p[0] + k * r * 0.72, p[1] + r * 0.4, p[2]], [p[0] + k * r * 0.86, p[1] + r * 0.1, p[2]]], r * 0.22, 0.08, s));
        g.bloc('Embleme', [r * 1.0, r * 0.18, 0.11], [p[0], p[1] - r * 0.22, p[2]], [0, 0, 0], s);
      },
      fleur() { const n = 8; for (let k = 0; k < n; k++) { const a1 = k * 360 / n; g.pic('Embleme', pt(a1, r * 0.62), [cos(a1), sin(a1), 0], r * 0.5, r * 0.4, 0.07, s); g.pic('Embleme', pt(a1, r * 0.64), [-cos(a1), -sin(a1), 0], r * 0.5, r * 0.5, 0.07, s); } g.boule('EmblemeCoeur', r * 0.55, p, s2); },
      eclair() { g.ligne('Embleme', [[0.35, 1], [-0.25, 0.1], [0.22, 0.1], [-0.35, -1]].map(q => [p[0] + q[0] * r, p[1] + q[1] * r, p[2]]), r * 0.24, 0.09, s); },
      flocon() { for (let k = 0; k < 6; k++) { const a1 = 90 + k * 60; g.seg('Embleme', p, pt(a1, r), r * 0.13, 0.07, s); for (const d of [-1, 1]) g.seg('Embleme', pt(a1, r * 0.55), add(pt(a1, r * 0.55), [r * 0.32 * cos(a1 + d * 55), r * 0.32 * sin(a1 + d * 55), 0]), r * 0.1, 0.06, s); } },
      oeil() { g.cotes(k => { g.pic('Embleme', p, [k, 0, 0], r * 0.85, r * 1.1, 0.07, s); }); g.boule('EmblemeIris', r * 0.62, add(p, [0, 0, -0.02]), s2); g.bloc('EmblemePupille', [r * 0.12, r * 0.44, 0.06], add(p, [0, 0, -r * 0.31]), [0, 0, 0], 'noir'); },
      crane() { g.crane(p, r * 1.25, s); },
      feuille() { g.pic('Embleme', p, [0, 1, 0], r * 0.9, r, 0.07, s); g.pic('Embleme', p, [0, -1, 0], r * 0.9, r * 0.7, 0.07, s); g.seg('EmblemeNervure', add(p, [0, -r, -0.05]), add(p, [0, r * 0.7, -0.05]), 0.05, 0.05, s2); g.cotes(k => { for (const y of [-0.2, 0.15]) g.seg('EmblemeNervure', add(p, [0, y * r, -0.05]), add(p, [k * r * 0.3, (y + 0.25) * r, -0.05]), 0.05, 0.05, s2); }); },
      goutte() { g.boule('Embleme', r * 1.1, add(p, [0, -r * 0.25, 0]), s); g.clou('Embleme', add(p, [0, r * 0.05, 0]), [0, 1, 0], r * 0.85, r * 0.95, s); },
      engrenage() { C.engrenage(A, 'Embleme', f, r * 0.75, 9, 0.09, sty(s), sty(s2)); },
      ancre() { g.seg('Embleme', add(p, [0, -r, 0]), add(p, [0, r * 0.7, 0]), r * 0.18, 0.08, s); g.seg('Embleme', add(p, [-r * 0.4, r * 0.42, 0]), add(p, [r * 0.4, r * 0.42, 0]), r * 0.16, 0.08, s); A.arc('Embleme', F(add(p, [0, -r * 0.2, 0])), r * 0.85, 200, 340, 6, r * 0.18, 0.08, sty(s)); A.arc('Embleme', F(add(p, [0, r * 0.86, 0])), r * 0.24, 0, 360, 6, r * 0.12, 0.07, sty(s)); g.cotes(k => g.pic('Embleme', add(p, [k * r * 0.74, -r * 0.46, 0]), [k * 0.4, 1, 0], r * 0.4, r * 0.42, 0.08, s)); },
      spirale() { const pts = suite(0, 1, 14).map(t => pt(90 + t * 760, r * (0.1 + 0.9 * t))); g.ligne('Embleme', pts, r * 0.15, 0.07, s); },
      losange() { g.gemme('Embleme', p, r * 0.8, r * 1.7, s2, s); },
      hexagone() { A.arc('Embleme', f, r, 0, 360, 6, r * 0.2, 0.09, sty(s)); g.cyl('EmblemeCoeur', 0.07, r * 1.1, p, [0, 90, 0], s2); },
      sablier() { g.pic('Embleme', add(p, [0, -r, 0]), [0, 1, 0], r * 1.2, r, 0.07, s2); g.pic('Embleme', add(p, [0, r, 0]), [0, -1, 0], r * 1.2, r, 0.07, s2); for (const k of [-1, 1]) g.bloc('Embleme', [r * 1.5, r * 0.2, 0.12], add(p, [0, k * r, 0]), [0, 0, 0], s); },
      griffes() { for (let k = -1; k <= 1; k++) g.ligne('Embleme', [[0.25, 1], [0.05, 0.2], [-0.05, -0.4], [-0.3, -1]].map(q => [p[0] + (q[0] + k * 0.5) * r, p[1] + q[1] * r, p[2]]), r * 0.17, 0.06, s); },
      bouclier() { g.bloc('Embleme', [r * 1.5, r, 0.08], add(p, [0, r * 0.35, 0]), [0, 0, 0], s); g.pic('Embleme', add(p, [0, -r * 0.13, 0]), [0, -1, 0], r * 1.5, r * 0.9, 0.08, s); g.pic('EmblemeCoeur', add(p, [0, r * 0.1, -0.05]), [0, 1, 0], r * 0.7, r * 0.5, 0.06, s2); g.pic('EmblemeCoeur', add(p, [0, r * 0.1, -0.05]), [0, -1, 0], r * 0.7, r * 0.6, 0.06, s2); },
      triangle() { for (let k = 0; k < 3; k++) g.seg('Embleme', pt(90 + k * 120, r), pt(210 + k * 120, r), r * 0.16, 0.07, s); g.boule('EmblemeCoeur', r * 0.45, p, s2); },
      vague() { for (let k = 0; k < 2; k++) g.ligne('Embleme', suite(-1, 1, 8).map(t => [p[0] + t * r, p[1] + (0.25 - k * 0.55) * r + r * 0.22 * Math.sin(t * 6), p[2]]), r * 0.18, 0.07, k ? s2 : s); },
    };
    T[type]();
  };

  // ---------- torses ----------
  const torseNu = C.torse; const C2 = { ...C, torse: (A1, st1, o1) => torseNu(A1, st1, { dossiere: (i, j) => (i === 0 ? st.a : (i + j) % 2 ? st.p : st.p2), ...o1 }) };
  g.dos = () => { A.sur('UpperTorso');
    g.niv(2, () => g.cotes(s => { g.bloc('Omoplate', [0.72, 0.62, 0.12], [s * 0.5, 0.42, 0.68], [-6, s * 10, s * 8], 'p'); g.pic('OmoplatePointe', [s * 0.5, 0.16, 0.68], [s * -0.25, -1, 0], 0.7, 0.5, 0.1, 'p'); }));
    g.niv(3, () => { for (let k = 0; k < 6; k++) g.bloc('Colonne', [0.26 - k * 0.015, 0.22, 0.16], [0, 0.72 - k * 0.28, 0.7], [k * -2, 0, 0], k % 2 ? 'a' : 'l'); g.cotes(s => g.ligne('OmoplateLisere', [[s * 0.16, 0.74, 0.76], [s * 0.86, 0.68, 0.7], [s * 0.82, 0.16, 0.72], [s * 0.38, -0.32, 0.74]], 0.06, 0.06, 'l', [0, 0, 1])); });
  };
  const avant0 = (x, y) => [x * (1 + 0.06 * C.smooth(clamp((y + 0.85) / 1.3, 0, 1))), y, -(0.6 + 0.12 * gauss(y, 0.3, 0.6) - Math.pow(Math.min(1, x / 1.1), 4) * 0.3)];
  g.av = (x, y, d = 0) => { const q = avant0(Math.abs(x), y); return [Math.sign(x) * q[0], y, q[2] - 0.05 - d]; }; // point sur le plastron
  g.torses = {
    plein(o) {
      C2.torse(A, st, { plastron: (i, j, ni, nj) => (o.pv ? (j % 2 ? st.p : st.p2) : i === 0 ? st.p2 : st.p), front: avant0 });
      g.niv(3, () => { for (const s of [-1, 1]) g.ligne('PlastronLisere', suite(0, 1, 5).map(t => g.av(s * (0.08 + 0.92 * t), -0.55 + 1.2 * t * t, 0.02)), 0.07, 0.05, 'l'); g.ligne('PlastronCol', suite(-0.9, 0.9, 6).map(x => g.av(x, 0.8, 0.02)), 0.1, 0.06, 'l'); });
    },
    arete(o) {
      const fr = (x, y) => { const q = avant0(x, y); return [q[0], y, q[2] - 0.14 * Math.max(0, 1 - x / 0.6) * gauss(y, 0.05, 0.75)]; };
      C2.torse(A, st, { front: fr, plastron: (i, j, ni, nj) => (j === nj - 1 ? st.l : j < 2 ? st.a : i % 2 ? st.p : st.p2) });
      g.niv(3, () => {
        g.ligne('Arete', suite(-0.8, 0.75, 6).map(y => { const q = fr(0, y); return [0, y, q[2] - 0.06]; }), 0.09, 0.07, 'l');
        g.cotes(s => { for (const e of [0, 0.22]) g.ligne('Gravure', suite(0, 1, 5).map(t => g.av(s * (0.2 + e + 0.55 * t), -0.3 + e + 0.75 * t, 0.05)), 0.05, 0.05, 'l'); });
      });
    },
    muscle(o) {
      const fr = (x, y) => { const q = avant0(x, y); return [q[0], y, q[2] - 0.1 * gauss(x, 0.48, 0.32) * gauss(y, 0.38, 0.26) - 0.04 * gauss(x, 0.24, 0.14) * (0.5 + 0.5 * Math.cos(y * 17)) * (y < 0.05 ? 1 : 0)]; };
      C2.torse(A, st, { front: fr, plastron: (i, j) => (j < 2 && i > 1 ? st.a : i === 1 ? st.p2 : st.p), ys: [-0.84, -0.6, -0.36, -0.1, 0.12, 0.36, 0.6, 0.78, 0.9] });
      g.niv(2, () => { g.cotes(s => g.ligne('Pectoral', [[0.06, 0.1], [0.3, 0.06], [0.62, 0.12], [0.85, 0.36]].map(q => g.av(s * q[0], q[1], 0.07)), 0.06, 0.05, 'a')); g.ligne('Sternum', [[0, 0.7], [0, 0.1], [0, -0.7]].map(q => g.av(q[0], q[1], 0.02)), 0.06, 0.05, 'a'); for (const y of [-0.12, -0.4]) g.ligne('Abdos', suite(-0.42, 0.42, 4).map(x => g.av(x, y, 0.04)), 0.05, 0.05, 'a'); });
      g.niv(3, () => g.ligne('PlastronCol', suite(-0.9, 0.9, 6).map(x => g.av(x, 0.74, 0.03)), 0.12, 0.07, 'l'));
    },
    bandes(o) {
      C2.torse(A, st, { front: avant0, plastron: st.a, dossiere: (i, j) => (j % 2 ? st.p : st.p2) });
      const nb = o.n || 6;
      for (let k = 0; k < nb; k++) {
        const y0 = -0.84 + 1.66 * k / nb, h = 1.66 / nb;
        A.coque('Bande', F(), (x, t) => { const q = g.av(x, y0 + h * t + (o.v ? 0.16 * Math.abs(x) : 0), 0.03 + 0.07 * (1 - t)); return q; }, o.v ? [-1.06, -0.8, -0.45, 0, 0.45, 0.8, 1.06] : [-1.06, -0.86, -0.45, 0.45, 0.86, 1.06], [0, 1], 0.07, k % 2 ? st.p : st.p2, { finesse: 1, recouvre: 1.04 });
        g.niv(3, () => { if (k % 2 === 0) g.ligne('BandeLisere', (o.v ? [-1.0, -0.8, -0.45, 0, 0.45, 0.8, 1.0] : [-1.0, -0.86, -0.45, 0.45, 0.86, 1.0]).map(x => g.av(x, y0 + 0.03 + (o.v ? 0.16 * Math.abs(x) : 0), 0.14)), 0.045, 0.045, 'l'); });
      }
    },
    ecailles(o) {
      C2.torse(A, st, { front: avant0, plastron: st.a });
      g.niv(2, () => { for (let r = 0; r < 7; r++) { const y = 0.72 - r * 0.22, n = 7; for (let k = 0; k < n - (r % 2); k++) { const x = (k - (n - 1 - (r % 2)) / 2) * 0.29; const b = g.av(x, y, 0.02); g.pic('Ecaille', b, [0, -1, -0.14], 0.32, 0.36, 0.06, (k + r) % (o.pas || 3) ? 'p' : 'p2', [x * 0.4, 0, -1]); } } });
      g.niv(3, () => g.ligne('PlastronCol', suite(-0.95, 0.95, 6).map(x => g.av(x, 0.78, 0.05)), 0.14, 0.08, 'l'));
    },
    lamelles(o) {
      C2.torse(A, st, { front: avant0, plastron: st.a });
      for (let r = 0; r < 6; r++) { const y = -0.7 + r * 0.27; for (let k = 0; k < 8; k++) { const x = (k - 3.5) * 0.25; const q = g.av(x, y, 0.04); g.bloc('Lamelle', [0.22, 0.25, 0.06], q, [6, x * -14, 0], (k + (o.damier ? r : 0)) % 2 ? 'p' : 'p2'); } g.niv(3, () => g.ligne('Lacet', suite(-0.95, 0.95, 5).map(x => g.av(x, y + 0.1, 0.1)), 0.06, 0.045, 't')); }
      g.niv(3, () => { g.ligne('PlastronCol', suite(-0.95, 0.95, 6).map(x => g.av(x, 0.82, 0.05)), 0.12, 0.09, 'l'); g.cotes(s => g.ligne('Bretelle', [g.av(s * 0.62, 0.35, 0.12), g.av(s * 0.66, 0.6, 0.12), [s * 0.7, 0.93, -0.5]], 0.2, 0.06, 'l')); });
    },
    robe(o) {
      C2.torse(A, { ...st, acier: st.t2 }, { front: avant0, plastron: (i, j) => (i === 3 ? st.t2 : st.t), flanc: st.t2, spalliere: st.t, dossiere: (i, j) => (i % 2 ? st.t : st.t2) });
      const pan = (s, d) => suite(0, 1, 5).map(t => g.av(s * (0.62 - 1.12 * t), 0.84 - 1.5 * t, d));
      g.niv(2, () => { g.ligne('Revers', pan(1, 0.02), 0.34, 0.06, 't2'); g.ligne('Revers', pan(-1, 0.06), 0.34, 0.06, 't'); });
      g.niv(3, () => { g.ligne('ReversLisere', pan(-1, 0.1).map(q => add(q, [-0.12, -0.1, 0])), 0.07, 0.06, 'l'); g.ligne('ReversLisere', pan(1, 0.07).slice(0, 3).map(q => add(q, [0.12, -0.1, 0])), 0.07, 0.06, 'l'); });
    },
    cotes(o) {
      C2.torse(A, st, { front: avant0, plastron: st.a });
      g.niv(2, () => { for (let k = 0; k < 6; k++) { const y = 0.62 - k * 0.24; g.cotes(s => g.ligne('Cote', suite(0, 1, 5).map(t => g.av(s * (0.12 + 0.94 * t), y + 0.12 * Math.sin(t * 3) - 0.16 * t, 0.1 * Math.sin(Math.PI * Math.min(1, t + 0.25)))), 0.15 - k * 0.008, 0.12, k % 2 ? 'p' : 'p2')); g.bloc('Sternum', [0.2, 0.2, 0.14], g.av(0, y, 0.05), [0, 0, 0], 'p2'); } });
      g.niv(3, () => { for (let k = 0; k < 6; k++) g.pic('Vertebre', [0, 0.7 - k * 0.27, 0.66], [0, 0.4, 1], 0.24, 0.34, 0.14, 'p', [1, 0, 0]); });
    },
    mecha(o) {
      C2.torse(A, st, { front: avant0, plastron: (i, j) => (j < 3 ? st.a : st.p) });
      g.cotes(s => { g.bloc('Panneau', [0.78, 0.56, 0.2], [s * 0.52, 0.42, -0.76], [-8, s * -8, s * 4], 'p'); g.bloc('Hanche', [0.34, 0.6, 0.18], [s * 0.76, -0.42, -0.62], [6, s * -14, s * -6], 'p2'); });
      g.niv(2, () => { for (let k = 0; k < 3; k++) g.bloc('Abdomen', [0.78 - k * 0.08, 0.18, 0.16], [0, -0.12 - k * 0.24, -0.72], [0, 0, 0], k % 2 ? 'p2' : 'a'); g.cotes(s => { g.bloc('Prise', [0.44, 0.07, 0.08], [s * 0.55, 0.56, -0.87], [0, s * -8, 0], 'a'); g.bloc('Prise', [0.44, 0.07, 0.08], [s * 0.55, 0.42, -0.88], [0, s * -8, 0], 'a'); }); });
      g.niv(3, () => { g.cotes(s => { g.bloc('Filet', [0.8, 0.06, 0.1], [s * 0.52, 0.17, -0.82], [-8, s * -8, s * 4], 'l'); g.bloc('Col', [0.5, 0.2, 0.3], [s * 0.48, 0.86, -0.46], [-20, 0, s * -14], 'l'); }); g.bloc('Dorsal', [1.2, 1.1, 0.24], [0, 0.1, 0.76], [0, 0, 0], 'p2'); });
    },
    cristal(o) {
      C2.torse(A, st, { front: avant0, plastron: (i, j) => ((i + j) % 2 ? st.p : st.p2) });
      g.niv(2, () => { for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const x = (k - 2) * 0.42 + (r % 2 ? 0.12 : -0.1), y = -0.55 + r * 0.38; g.pic('Facette', g.av(clamp(x, -1, 1), y, -0.02), [x * 0.5 + (g.rnd() - 0.5) * 0.5, 1, -0.45 - g.rnd() * 0.3], 0.3 + g.rnd() * 0.12, 0.42 + g.rnd() * 0.22, 0.16, (r + k) % 2 ? 'p' : 'p2', [0, 0.3, -1]); } });
      g.niv(3, () => g.ligne('PlastronCol', suite(-0.9, 0.9, 6).map(x => g.av(x, 0.8, 0.03)), 0.1, 0.08, 'l'));
    },
    ecorce(o) {
      C2.torse(A, st, { front: avant0, plastron: st.a });
      for (let k = 0; k < 11; k++) { const x = (k - 5) * 0.2, b = -0.82 + g.rnd() * 0.25, h = 0.72 + g.rnd() * 0.2; g.ligne('Ecorce', [g.av(x * 0.9, b, 0.02), g.av(x + (g.rnd() - 0.5) * 0.08, 0, 0.05 + g.rnd() * 0.06), g.av(x, h, 0.02)], 0.2, 0.1, k % 2 ? 'p' : 'p2'); }
      g.niv(3, () => { g.ligne('Liane', suite(0, 1, 8).map(t => g.av(-0.95 + 1.9 * t, -0.55 + 1.15 * t + 0.1 * Math.sin(t * 9), 0.14)), 0.09, 0.08, 'l'); for (let k = 0; k < 5; k++) { const q = g.av(-0.8 + k * 0.38, -0.42 + k * 0.24, 0.2); g.pic('LianeFeuille', q, [k % 2 ? 0.8 : -0.8, 0.7, -0.2], 0.2, 0.3, 0.05, 't'); } });
    },
    manteau(o) {
      C2.torse(A, { ...st, acier: st.t2 }, { front: avant0, plastron: (i, j) => (i === 0 ? st.a : st.t), flanc: st.t, spalliere: st.t, dossiere: st.t });
      g.niv(2, () => g.cotes(s => { g.ligne('Revers', [[0.52, 0.86], [0.5, 0.5], [0.34, 0.05]].map(q => g.av(s * q[0], q[1], 0.05)), 0.3, 0.06, 't2'); g.ligne('Bordure', [[0.32, 0.05], [0.34, -0.4], [0.38, -0.84]].map(q => g.av(s * q[0], q[1], 0.04)), 0.1, 0.06, 't2'); }));
      g.niv(3, () => { g.cotes(s => { g.ligne('Passepoil', [[0.68, 0.84], [0.66, 0.48], [0.42, -0.02], [0.4, -0.84]].map(q => g.av(s * q[0], q[1], 0.09)), 0.05, 0.05, 'l'); g.bloc('ColHaut', [0.62, 0.42, 0.07], [s * 0.48, 1.02, 0.28], [-12, s * 30, s * -8], 't'); }); });
      g.niv(4, () => g.cotes(s => { for (let k = 0; k < 4; k++) g.boule('Bouton', 0.11, g.av(s * 0.5, 0.0 - k * 0.22, 0.08), 'o'); }));
    },
    maille(o) {
      C2.torse(A, st, { front: avant0, plastron: (i, j) => ((i + j) % 2 ? st.a : st.p2), xs: [0, 0.22, 0.44, 0.66, 0.88, 1.1], ys: suite(-0.84, 0.9, 8) });
      g.niv(2, () => A.coque('Tabard', F(), (x, y) => g.av(x, y, 0.05), [-0.62, -0.3, 0, 0.3, 0.62], [-0.86, -0.4, 0.05, 0.45, 0.86], 0.06, (i, j) => (o.mi && i > 1 ? st.t2 : st.t), { finesse: 1 }));
      g.niv(3, () => g.cotes(s => g.ligne('TabardLisere', suite(-0.85, 0.86, 4).map(y => g.av(s * 0.64, y, 0.09)), 0.08, 0.06, 'l')));
    },
    harnais(o) { // torse de cuir barré de sangles, une seule plaque de cœur
      C2.torse(A, st, { front: avant0, plastron: (i, j) => ((i + j) % 3 ? st.t : st.t2), dossiere: st.t2, flanc: st.t2, spalliere: st.t });
      g.niv(2, () => { g.ligne('Sangle', suite(-0.9, 0.9, 6).map(x => g.av(x, x * 0.8, 0.05)), 0.22, 0.07, 'a'); g.ligne('Sangle', suite(-0.9, 0.9, 6).map(x => g.av(x, -x * 0.8, 0.02)), 0.22, 0.07, 'a'); g.cyl('PlaqueCoeur', 0.12, 0.85, g.av(0, 0, 0.1), [0, 90, 0], 'p'); });
      g.niv(3, () => { A.arc('PlaqueCoeurLisere', F(g.av(0, 0, 0.17)), 0.44, 0, 360, 12, 0.08, 0.06, st.l); for (const q of [[-0.6, -0.48], [0.6, 0.48], [-0.6, 0.48], [0.6, -0.48]]) g.boule('Rivet', 0.12, g.av(q[0], q[1], 0.09), 'l'); });
    },
  };

  // ---------- épaules (côté droit, os RightUpperArm ; +X = extérieur) ----------
  g.epaules = {
    dome(o) {
      C.dome(A, 'Epauliere', [0.05, 0.36, 0], o.r ?? 0.8, (o.r ?? 0.8) * 0.82, o.r ?? 0.8, [-110, -60, -10, 40, 90, 110], [-20, 15, 50, 89], (i, j) => (j === 0 ? st.l : i % 2 ? st.p : st.p2), { finesse: 2 });
      g.niv(3, () => { A.arc('EpauliereCrete', F([0.05, 0.36, 0], [0, 90, 0]), (o.r ?? 0.8) + 0.06, 20, 160, 7, 0.1, 0.1, st.l); });
    },
    lames(o) { // sode : lames superposées, larges et plates
      const n = o.n || 5; for (let k = 0; k < n; k++) { g.bloc('Sode', [0.09, 0.3, 1.28 - k * 0.02], [0.66 + k * 0.05, 0.62 - k * 0.23, 0], [0, 0, 12], k % 2 ? 'p' : 'p2'); g.niv(3, () => { g.bloc('SodeLacet', [0.05, 0.06, 1.2], [0.75 + k * 0.05, 0.56 - k * 0.23, 0], [0, 0, 12], 't'); }); }
      g.bloc('SodeHaut', [0.8, 0.09, 1.2], [0.3, 0.76, 0], [0, 0, -10], 'p');
      g.niv(3, () => { g.bloc('SodeBord', [0.12, 0.1, 1.34], [0.63, 0.76, 0], [0, 0, 12], 'l'); });
    },
    etages(o) { // trois plaques bombées qui s'emboîtent
      for (let k = 0; k < 3; k++) { C.dome(A, 'EpauliereEtage', [0.05 + k * 0.05, 0.42 - k * 0.24, 0], 0.76 + k * 0.02, 0.4, 0.74, [-95, -45, 0, 45, 95], [0, 40, 80], (i, j) => (j === 0 && k < 3 ? st.a : k % 2 ? st.p2 : st.p), { finesse: 2 }); g.niv(3, () => A.tube('EtageLisere', F([0.05 + k * 0.05, 0.42 - k * 0.24, 0]), 0.8 + k * 0.02, 0.78, -0.05, 0.03, 8, 1, 0.06, st.l, { e: 2, a0: -95, a1: 95, finesse: 1 })); }
    },
    pointes(o) {
      g.epaules.dome({ r: 0.72 });
      const n = o.n || 3; for (let k = 0; k < n; k++) { const a1 = -50 + 100 * k / (n - 1 || 1); g.clou('EpaulierePointe', [0.05 + 0.6 * cos(35) * cos(a1), 0.36 + 0.5 * sin(48), 0.6 * cos(35) * sin(a1)], [0.75 * cos(a1), 0.95, 0.75 * sin(a1)], 0.3, (o.h || 0.75) * (k === (n - 1) / 2 ? 1.25 : 1), o.s || 'a'); }
    },
    ailee(o) { // plumes en éventail vers l'extérieur
      g.epaules.dome({ r: 0.7 });
      g.niv(o.nv || 3, () => { for (let r = 0; r < 2; r++) for (let k = 0; k < 6 - r; k++) { const e = 62 - k * 21 - r * 8; g.plume('EpaulePlume', [0.42 + 0.03 * k, 0.6 - k * 0.1 - r * 0.02, 0.12 - r * 0.2], [cos(e), sin(e), 0.25], (o.L || 1.15) - 0.07 * k - r * 0.3, 0.26, r ? o.s2 || 'p2' : o.s || 'p', { rachis: false, dos: [0, 0, 1], pointe: o.pointe }); } });
    },
    boite(o) { // caisson mécanique
      g.bloc('Caisson', [0.82, 0.78, 1.12], [0.34, 0.44, 0], [0, 0, -8], 'p'); g.coin('CaissonPente', [1.08, 0.4, 0.5], [0.22, 0.96, 0], [0, -90, 0], 'p2');
      g.bloc('CaissonBas', [0.3, 0.36, 0.9], [0.68, -0.04, 0], [0, 0, 10], 'a');
      g.niv(3, () => { for (const z of [-0.57, 0.57]) g.bloc('CaissonFilet', [0.6, 0.08, 0.05], [0.36, 0.34, z], [0, 0, -8], 'l'); g.bloc('CaissonFlanc', [0.06, 0.12, 0.9], [0.79, 0.32, 0], [0, 0, -8], 'l'); });
    },
    cristaux(o) {
      g.epaules.dome({ r: 0.68 });
      const n = o.n || 7; for (let k = 0; k < n; k++) { const a1 = -90 + 180 * k / (n - 1), e = 30 + g.rnd() * 45; g.niv(k % 2 ? 2 : 3, () => g.clou('Cristal', [0.05 + 0.5 * cos(e) * cos(a1), 0.36 + 0.45 * sin(e), 0.5 * cos(e) * sin(a1)], [cos(e) * cos(a1) + 0.25, sin(e), cos(e) * sin(a1)], 0.26 + g.rnd() * 0.14, 0.6 + g.rnd() * (o.h || 0.6), o.s || (k % 2 ? 'p' : 'p2'))); }
    },
    fourrure(o) {
      C.dome(A, 'Epauliere', [0.03, 0.32, 0], 0.7, 0.56, 0.7, [-110, -40, 40, 110], [-10, 40, 89], (i, j) => (i % 2 ? st.p : st.p2), { finesse: 2 });
      for (let r = 0; r < 3; r++) g.fourrure([0.05, 0.72 - r * 0.2, 0], 0.3 + r * 0.22, 0.3 + r * 0.2, 7 + r * 2, 0.46, o.s || 't', { s2: o.s2 || 't2', a0: -125, a1: 125, ev: 0.9, bas: 0.55 });
    },
    disque(o) { // rondelle, comme un petit bouclier
      const f = F([0.62, 0.32, 0], [0, 0, 14]); A.piece('Rondelle', 'cyl', [0.12, 1.36, 1.36], f, st.p); A.piece('Rondelle', 'cyl', [0.2, 0.92, 0.92], f, st.p2); A.piece('RondelleUmbo', 'ball', [0.42, 0.42, 0.42], compose(f, F([0.1, 0, 0])), st.a);
      g.bloc('RondelleHaut', [0.7, 0.1, 0.9], [0.25, 0.74, 0], [0, 0, -12], 'a');
      g.niv(3, () => { A.arc('RondelleLisere', compose(f, F([0.05, 0, 0], [0, 90, 0])), 0.72, 0, 360, 14, 0.1, 0.12, st.l); for (let k = 0; k < 8; k++) A.piece('Rivet', 'ball', [0.1, 0.1, 0.1], compose(f, F([0.08, 0.57 * sin(k * 45), 0.57 * cos(k * 45)])), st.l); });
    },
    feuilles(o) {
      const sA = o.s || 'p', sB = o.s2 || 'p2';
      for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const a1 = -80 + k * 40 + r * 12; g.niv(r === 0 ? 1 : 2, () => g.pic('EpauleFeuille', [0.05 + (0.18 + r * 0.02) * cos(a1), 0.78 - r * 0.22, (0.2) * sin(a1)], [cos(a1), 0.15 - r * 0.42, sin(a1)], o.l || 0.5, (o.L || 0.75) - r * 0.02, 0.08, (k + r) % 2 ? sA : sB, [0, 1, 0])); }
      C.dome(A, 'Epauliere', [0.03, 0.3, 0], 0.62, 0.5, 0.62, [-110, -40, 40, 110], [-10, 40, 89], st.a, { finesse: 1 });
    },
    crane(o) { g.epaules.dome({ r: 0.7 }); g.niv(o.nv || 3, () => { const d = A.n; g.crane([0, 0, 0], o.w || 0.72, o.s || 'x', o.yeux || 'noir'); const f = F([0.62, 0.62, 0], [0, -90, -18]); for (const p of A.pieces.slice(d)) { const q = compose(f, { p: p.p, r: p.r }); p.p = q.p.map(v => +v.toFixed(4)); p.r = q.r.map(v => +v.toFixed(6)); } }); },
    bete(o) { g.epaules.dome({ r: 0.7 }); g.niv(o.nv || 3, () => { const d = A.n; g.bete([0, 0, 0], o.w || 0.8, o.s || 'p', { yeux: o.yeux, museau: o.museau, oreille: o.oreille }); const f = F([0.55, 0.7, 0], [0, o.lac ?? -70, 0]); for (const p of A.pieces.slice(d)) { const q = compose(f, { p: p.p, r: p.r }); p.p = q.p.map(v => +v.toFixed(4)); p.r = q.r.map(v => +v.toFixed(6)); } }); },
    coquille(o) { // spirale de coquillage : boules décroissantes et stries
      C.dome(A, 'Epauliere', [0.03, 0.32, 0], 0.66, 0.54, 0.66, [-110, -40, 40, 110], [-10, 40, 89], st.a, { finesse: 1 });
      for (let k = 0; k < 8; k++) { const a1 = -77 + k * 22, L = 0.98; const d = nrm([cos(a1), 0.5, sin(a1)]); g.pic('Coquille', add([0.08, 0.3, 0], mul(d, L)), mul(d, -1), 0.46, 0.9, 0.12, k % 2 ? 'p' : 'p2', [0, 1, 0]); g.niv(3, () => g.boule('CoquilleBord', 0.17, add([0.08, 0.3, 0], mul(d, L)), 'l')); }
    },
    flammes(o) {
      g.epaules.dome({ r: 0.7 });
      for (let k = 0; k < 7; k++) { const a1 = -75 + k * 25; g.niv(o.nv || 3, () => { const b = [0.05 + 0.52 * cos(a1), 0.62, 0.52 * sin(a1)]; const h = 0.6 + 0.5 * Math.abs(Math.cos(k * 1.7)); g.pic('Flamme', b, [cos(a1) * 0.5, 1, sin(a1) * 0.5 + 0.2], 0.34, h, 0.12, o.s || 'x', [cos(a1), 0, sin(a1)]); g.pic('FlammeCoeur', add(b, [cos(a1) * 0.08, 0, sin(a1) * 0.08]), [cos(a1) * 0.5, 1, sin(a1) * 0.5 + 0.2], 0.17, h * 0.6, 0.12, o.s2 || 'x2', [cos(a1), 0, sin(a1)]); }); }
    },
    corne(o) { g.epaules.dome({ r: 0.72 }); g.niv(o.nv || 3, () => g.corne('EpauleCorne', [0.4, 0.75, 0], o.d || [1, 0.5, 0], o.v || [0, 1, 0], o.L || 1.3, o.w || 0.32, o.s || 'x', { pli: 0.4, bague: o.bague })); },
    manche(o) { // simple rabat de tissu
      C.dome(A, 'EpauleTissu', [0.03, 0.3, 0], 0.68, 0.5, 0.68, [-110, -60, -10, 40, 90, 110], [-30, 10, 50, 89], (i) => (i % 2 ? st.t : st.t2), { finesse: 1 });
      g.niv(3, () => A.tube('EpauleTissuLisere', F([0.03, 0.08, 0]), 0.66, 0.66, -0.06, 0.05, 10, 1, 0.06, st.l, { e: 2, a0: -110, a1: 110, finesse: 1 }));
    },
    epaulettes(o) { // épaulettes à franges
      g.bloc('Epaulette', [0.95, 0.12, 0.86], [0.2, 0.74, 0], [0, 0, -8], 't2'); g.epaules.manche({});
      g.niv(4, () => { g.cyl('EpauletteTour', 0.14, 0.95, [0.42, 0.72, 0], [0, 0, 82], 'o'); for (let k = 0; k < 11; k++) { const a1 = -100 + k * 20; g.bloc('Frange', [0.09, 0.36, 0.09], [0.42 + 0.44 * cos(a1), 0.5, 0.44 * sin(a1)], [0, 0, 0], 'o'); } });
    },
    vagues(o) { for (let k = 0; k < 4; k++) { const s = k % 2 ? 'p' : 'p2'; g.ligne('EpauleVague', suite(-75, 75, 5).map(a1 => [0.05 + (0.62 + 0.09 * k) * cos(a1), 0.8 - 0.26 * k, (0.66 + 0.05 * k) * sin(a1)]), 0.32, 0.14, s, [1, 0.6, 0]); g.niv(3, () => g.pic('EpauleEcume', [0.72 + 0.09 * k, 0.8 - 0.26 * k, 0], [1, 0.75, 0], 0.5, 0.42, 0.14, 'x', [0, 1, 0])); } C.dome(A, 'Epauliere', [0.03, 0.36, 0], 0.62, 0.54, 0.62, [-110, -40, 40, 110], [-10, 40, 89], st.a, { finesse: 1 }); },
  };

  // ---------- bras et mains ----------
  g.brasTypes = {
    plates(o) {
      g.niv(1, () => { A.sur('RightLowerArm'); A.tube('Canon', F(), 0.57, 0.57, -0.42, 0.22, 8, 1, 0.07, (i) => (i % 2 ? st.p : st.p2), { e: 3.4, finesse: 1 }); A.sur('RightHand'); g.bloc('Gant', [1.04, 0.36, 1.08], [0, 0, 0], [0, 0, 0], 'a'); });
      g.niv(2, () => { A.sur('RightUpperArm'); A.tube('Brassard', F(), 0.58, 0.58, -0.62, -0.2, 8, 1, 0.07, st.p, { e: 3.4, finesse: 1 }); A.sur('RightLowerArm'); A.tube('Cubitiere', F([0, 0.42, 0]), 0.62, 0.66, -0.18, 0.18, 6, 1, 0.08, st.p2, { e: 2.6, a0: -40, a1: 220, finesse: 1 }); A.tube('Manchette', F([0, -0.45, 0]), v => 0.6 - v * 0.5, v => 0.6 - v * 0.5, -0.16, 0, 8, 1, 0.06, st.p, { e: 3.2, finesse: 1 }); A.sur('RightHand'); g.bloc('DosMain', [0.08, 0.3, 0.9], [0.55, 0.03, 0], [0, 0, 0], 'p'); for (let k = 0; k < 4; k++) g.bloc('Phalange', [0.09, 0.09, 0.2], [0.55, -0.15, -0.36 + k * 0.24], [0, 0, -12], 'a'); });
      g.niv(3, () => { A.sur('RightLowerArm'); A.tube('ManchetteLisere', F([0, -0.45, 0]), 0.69, 0.69, -0.2, -0.14, 8, 1, 0.07, st.l, { e: 3.2, finesse: 1 }); A.sur('RightUpperArm'); A.tube('BrassardLisere', F(), 0.61, 0.61, -0.3, -0.22, 8, 1, 0.06, st.l, { e: 3.4, finesse: 1 }); });
    },
    bandes(o) {
      g.niv(1, () => { A.sur('RightHand'); g.bloc('Gant', [1.03, 0.35, 1.07], [0, 0, 0], [0, 0, 0], 't2'); A.sur('RightLowerArm'); for (let k = 0; k < 5; k++) A.tube('Bandage', F([0, -0.44 + k * 0.19, 0], [k % 2 ? 7 : -7, 0, k % 2 ? 5 : -5]), 0.56, 0.56, -0.09, 0.09, 8, 1, 0.06, st[k % 2 ? 't' : 't2'], { e: 3.4, finesse: 1 }); });
      g.niv(2, () => { A.sur('RightUpperArm'); A.tube('Manche', F(), 0.56, 0.56, -0.62, 0.3, 8, 1, 0.06, (i) => (i % 2 ? st.t2 : st.s), { e: 3.4, finesse: 1 }); A.sur('RightLowerArm'); g.bloc('Garde', [0.1, 0.72, 0.62], [0.62, -0.06, 0], [0, 0, 0], 'p'); });
      g.niv(3, () => { A.sur('RightLowerArm'); for (const y of [-0.36, 0.24]) g.bloc('GardeLisere', [0.12, 0.08, 0.68], [0.63, y, 0], [0, 0, 0], 'l'); });
    },
    bracelets(o) {
      g.niv(1, () => { A.sur('RightHand'); g.bloc('Gant', [1.03, 0.35, 1.07], [0, 0, 0], [0, 0, 0], 't2'); A.sur('RightLowerArm'); A.tube('Manche', F(), 0.55, 0.55, -0.5, 0.5, 8, 1, 0.06, st.t, { e: 3.4, finesse: 1 }); });
      g.niv(2, () => { A.sur('RightUpperArm'); A.tube('Manche', F(), 0.55, 0.55, -0.62, 0.3, 8, 1, 0.06, st.t, { e: 3.4, finesse: 1 }); A.sur('RightLowerArm'); A.tube('Bracelet', F(), 0.62, 0.62, -0.46, -0.12, 8, 1, 0.07, st.p, { e: 3.2, finesse: 1 }); });
      g.niv(3, () => { A.sur('RightLowerArm'); for (const y of [-0.5, -0.12]) A.tube('BraceletLisere', F([0, y, 0]), 0.66, 0.66, -0.04, 0.04, 8, 1, 0.06, st.l, { e: 3.2, finesse: 1 }); A.sur('RightUpperArm'); A.tube('Armille', F([0, -0.34, 0]), 0.62, 0.62, -0.08, 0.08, 8, 1, 0.07, st.l, { e: 3.2, finesse: 1 }); });
    },
    manches(o) { // manches larges évasées
      g.niv(1, () => { A.sur('RightHand'); g.bloc('Gant', [1.0, 0.34, 1.04], [0, 0, 0], [0, 0, 0], 'a'); A.sur('RightLowerArm'); A.tube('Manche', F(), v => 0.6 + 0.24 * clamp(-v + 0.1, 0, 1), v => 0.6 + 0.24 * clamp(-v + 0.1, 0, 1), -0.62, 0.5, 10, 2, 0.06, (i) => (i % 2 ? st.t : st.t2), { e: 2.8, finesse: 1 }); });
      g.niv(2, () => { A.sur('RightUpperArm'); A.tube('Manche', F(), 0.58, 0.58, -0.62, 0.36, 8, 1, 0.06, (i) => (i % 2 ? st.t : st.t2), { e: 3, finesse: 1 }); });
      g.niv(3, () => { A.sur('RightLowerArm'); A.tube('MancheLisere', F([0, -0.6, 0]), 0.79, 0.79, -0.06, 0.06, 10, 1, 0.07, st.l, { e: 2.8, finesse: 1 }); A.sur('RightHand'); g.bloc('Bague', [1.08, 0.08, 1.1], [0, -0.02, 0], [0, 0, 0], 'l'); });
    },
    griffes(o) {
      g.brasTypes.plates(o);
      g.niv(o.nv || 2, () => { A.sur('RightHand'); for (let k = 0; k < 4; k++) g.pic('Griffe', [0.36, -0.12, -0.39 + k * 0.26], [0.25, -1, 0], 0.16, o.L || 0.5, 0.12, o.s || 'a', [0, 0, 1]); });
    },
    poings(o) { // gantelets massifs
      g.niv(1, () => { A.sur('RightHand'); g.bloc('Gant', [1.04, 0.36, 1.08], [0, 0, 0], [0, 0, 0], 'a'); A.sur('RightLowerArm'); A.tube('Canon', F(), v => 0.6 - v * 0.22, v => 0.62 - v * 0.22, -0.5, 0.4, 8, 2, 0.1, (i, j) => (j ? st.p : st.p2), { e: 3.6, finesse: 1 }); });
      g.niv(2, () => { A.sur('RightHand'); g.bloc('Poing', [1.3, 0.5, 1.34], [0.04, -0.02, 0], [0, 0, 0], 'p'); for (let k = 0; k < 4; k++) g.bloc('Phalange', [0.3, 0.26, 0.28], [0.6, -0.18, -0.48 + k * 0.32], [0, 0, 0], 'p2'); A.sur('RightUpperArm'); A.tube('Brassard', F(), 0.6, 0.6, -0.62, -0.1, 8, 1, 0.08, st.a, { e: 3.4, finesse: 1 }); });
      g.niv(3, () => { A.sur('RightLowerArm'); for (const y of [-0.46, 0.36]) A.tube('CanonLisere', F([0, y, 0]), 0.66 - y * 0.22, 0.68 - y * 0.22, -0.05, 0.05, 8, 1, 0.08, st.l, { e: 3.6, finesse: 1 }); });
    },
    ailerons(o) {
      g.brasTypes.plates(o);
      g.niv(o.nv || 2, () => { A.sur('RightLowerArm'); const n = o.n || 3; for (let k = 0; k < n; k++) g.pic('Aileron', [0.55, -0.3 + k * 0.28, 0], [1, 0.75 + (o.haut || 0), 0.15], 0.3, (o.L || 0.6) + k * 0.12, 0.09, o.s || 'p2', [0, 0, 1]); });
    },
  };

  // ---------- jambes et pieds ----------
  const solerets = (s1 = 'p', s2 = 'a') => { A.sur('RightFoot'); g.niv(1, () => { g.bloc('Semelle', [1.06, 0.1, 1.12], [0, -0.13, -0.03], [0, 0, 0], 'a'); g.bloc('Botte', [1.05, 0.28, 1.06], [0, 0.03, 0.0], [0, 0, 0], s2); }); g.niv(2, () => { for (let k = 0; k < 3; k++) g.bloc('LameSoleret', [1.08 - k * 0.04, 0.09, 0.24], [0, 0.17 - k * 0.05, -0.12 - k * 0.17], [-14, 0, 0], k % 2 ? s2 : s1); g.coin('Pointe', [0.92, 0.22, 0.3], [0, -0.02, -0.66], [0, 0, 0], s1); }); };
  g.jambesTypes = {
    plates(o) {
      g.niv(1, () => { A.sur('RightUpperLeg'); A.tube('Cuissard', F(), 0.55, 0.55, -0.62, 0.1, 8, 1, 0.07, (i) => (i % 2 ? st.p : st.p2), { e: 3.4, finesse: 1 }); A.sur('RightLowerLeg'); A.tube('Greve', F(), 0.55, 0.57, -0.62, 0.36, 8, 1, 0.07, (i) => (i % 2 ? st.p2 : st.p), { e: 3.2, finesse: 1 }); });
      g.niv(2, () => { A.sur('RightLowerLeg'); A.tube('Genouillere', F([0, 0.56, 0]), 0.6, 0.63, -0.18, 0.2, 5, 1, 0.08, st.p2, { e: 2.4, a0: 190, a1: 350, finesse: 1 }); if (o.genou !== false) g.pic('GenouPointe', [0, 0.56, -0.7], [0, 1, -0.35], 0.42, 0.42, 0.12, 'p'); });
      g.niv(3, () => { A.sur('RightLowerLeg'); g.seg('GreveArete', [0, -0.55, -0.62], [0, 0.32, -0.62], 0.09, 0.07, 'l'); A.tube('GreveLisere', F(), 0.59, 0.61, -0.62, -0.54, 8, 1, 0.06, st.l, { e: 3.2, finesse: 1 }); A.sur('RightUpperLeg'); A.tube('CuissardLisere', F(), 0.58, 0.58, -0.6, -0.53, 8, 1, 0.06, st.l, { e: 3.4, finesse: 1 }); });
      solerets();
    },
    bandes(o) {
      g.niv(1, () => { A.sur('RightUpperLeg'); A.tube('Pantalon', F(), 0.56, 0.55, -0.66, 0.3, 8, 1, 0.06, (i) => (i % 2 ? st.t2 : st.s), { e: 3, finesse: 1 }); A.sur('RightLowerLeg'); for (let k = 0; k < 5; k++) A.tube('Bandage', F([0, -0.5 + k * 0.22, 0], [k % 2 ? 6 : -6, 0, k % 2 ? -5 : 5]), 0.54, 0.54, -0.1, 0.1, 8, 1, 0.06, st[k % 2 ? 't' : 't2'], { e: 3.2, finesse: 1 }); });
      g.niv(2, () => { A.sur('RightLowerLeg'); g.bloc('Tibia', [0.5, 0.78, 0.1], [0, -0.1, -0.62], [0, 0, 0], 'p'); });
      g.niv(3, () => { for (const y of [-0.42, 0.24]) g.bloc('TibiaLisere', [0.56, 0.08, 0.12], [0, y, -0.63], [0, 0, 0], 'l'); });
      solerets('t2', 't2');
    },
    bottes(o) {
      g.niv(1, () => { A.sur('RightUpperLeg'); A.tube('Pantalon', F(), 0.55, 0.55, -0.66, 0.3, 8, 1, 0.06, (i) => (i % 2 ? st.t : st.t2), { e: 3, finesse: 1 }); A.sur('RightLowerLeg'); A.tube('Botte', F(), v => 0.55 + 0.05 * v, v => 0.55 + 0.05 * v, -0.64, 0.44, 8, 2, 0.07, st.a, { e: 3, finesse: 1 }); });
      g.niv(2, () => { A.sur('RightLowerLeg'); A.tube('BotteRevers', F([0, 0.44, 0]), v => 0.62 + v * 0.4, v => 0.62 + v * 0.4, -0.14, 0.12, 8, 1, 0.08, st.p, { e: 3, finesse: 1 }); g.bloc('BotteSangle', [1.18, 0.12, 1.18], [0, -0.2, 0], [0, 0, 0], 's'); });
      g.niv(3, () => { A.tube('BotteLisere', F([0, 0.56, 0]), 0.68, 0.68, -0.04, 0.05, 8, 1, 0.07, st.l, { e: 3, finesse: 1 }); g.bloc('BotteBoucle', [0.26, 0.2, 0.08], [0, -0.2, -0.61], [0, 0, 0], 'l'); });
      solerets('a', 'a');
    },
    fourrure(o) {
      g.jambesTypes.bottes(o); g.niv(2, () => { A.sur('RightLowerLeg'); g.fourrure([0, 0.52, 0], 0.55, 0.55, 12, 0.42, o.s || 't', { s2: o.s2 || 't2', ev: 0.5 }); g.fourrure([0, 0.36, 0], 0.55, 0.55, 12, 0.4, o.s2 || 't2', { ev: 0.4 }); });
    },
    mecha(o) {
      g.niv(1, () => { A.sur('RightUpperLeg'); g.bloc('Cuisse', [1.06, 0.8, 1.06], [0, -0.16, 0], [0, 0, 0], 'p'); A.sur('RightLowerLeg'); g.bloc('Mollet', [1.08, 0.9, 1.1], [0, -0.14, 0.02], [0, 0, 0], 'p2'); });
      g.niv(2, () => { A.sur('RightLowerLeg'); g.bloc('Genou', [0.72, 0.46, 0.26], [0, 0.52, -0.58], [-10, 0, 0], 'p'); g.coin('Tibia', [0.7, 0.7, 0.24], [0, -0.12, -0.64], [0, 0, 0], 'p'); g.bloc('Verin', [0.12, 0.8, 0.14], [0.58, 0.1, 0.2], [0, 0, 0], 'a'); });
      g.niv(3, () => { A.sur('RightLowerLeg'); g.bloc('Filet', [1.12, 0.07, 1.14], [0, 0.22, 0.02], [0, 0, 0], 'l'); g.bloc('Filet', [0.74, 0.07, 0.06], [0, 0.52, -0.72], [-10, 0, 0], 'l'); A.sur('RightUpperLeg'); g.bloc('Filet', [1.1, 0.07, 1.1], [0, -0.45, 0], [0, 0, 0], 'l'); });
      A.sur('RightFoot'); g.niv(1, () => g.bloc('Botte', [1.14, 0.34, 1.2], [0, 0.0, -0.05], [0, 0, 0], 'a')); g.niv(2, () => g.coin('Pointe', [1.0, 0.34, 0.36], [0, 0.0, -0.8], [0, 0, 0], 'p'));
    },
    pattes(o) { g.jambesTypes.plates({ genou: false }); g.niv(2, () => { A.sur('RightFoot'); for (let k = -1; k <= 1; k++) g.pic('GriffePied', [k * 0.33, -0.04, -0.55], [k * 0.12, -0.12, -1], 0.24, 0.5, 0.18, o.s || 'x', [0, 1, 0]); }); },
    hakama(o) {
      g.niv(1, () => { A.sur('RightUpperLeg'); A.tube('Hakama', F(), v => 0.56 - v * 0.08, v => 0.56 - v * 0.08, -0.72, 0.4, 10, 1, 0.06, (i) => (i % 2 ? st.t : st.t2), { e: 2.8, finesse: 1 }); A.sur('RightLowerLeg'); A.tube('Hakama', F(), v => 0.64 - v * 0.08, v => 0.64 - v * 0.08, -0.36, 0.55, 10, 1, 0.06, (i) => (i % 2 ? st.t2 : st.t), { e: 2.8, finesse: 1 }); });
      g.niv(2, () => { for (let k = 0; k < 5; k++) { const a1 = 210 + k * 30; g.bloc('Suneate', [0.22, 0.8, 0.07], [0.68 * cos(a1), -0.12, 0.7 * sin(a1)], [0, 90 - a1 + 180, 0], k % 2 ? 'p' : 'p2'); } });
      g.niv(3, () => { A.tube('SuneateLacet', F([0, 0.12, 0]), 0.72, 0.74, -0.05, 0.05, 6, 1, 0.06, st.l, { e: 2.2, a0: 195, a1: 345, finesse: 1 }); });
      solerets('t2', 'a');
    },
  };

  // ---------- ceinture et jupe (LowerTorso ; genoux vers y = -1.4, sol à -2.2) ----------
  g.ceinture = (o = {}) => { A.sur('LowerTorso'); g.niv(1, () => { A.tube('Bassin', F(), 1.06, 0.6, -0.24, 0.2, 12, 1, 0.08, st.a, { e: 3.2, finesse: 1 }); A.tube('Ceinture', F(), 1.12, 0.68, 0.0, 0.2, 12, 1, 0.09, o.t ? st.t2 : st.a, { e: 3.2, finesse: 1 }); }); g.niv(3, () => { A.tube('CeintureLisere', F(), 1.15, 0.72, 0.16, 0.23, 12, 1, 0.07, st.l, { e: 3.2, finesse: 1 }); }); g.niv(4, () => { if (o.boucle !== false) { g.cyl('Boucle', 0.12, 0.42, [0, 0.1, -0.78], [0, 90, 0], 'o'); } }); };
  g.jupes = {
    tassettes(o) { g.niv(2, () => { const n = o.n || 8; for (let k = 0; k < n; k++) { const a1 = 90 + (k + 0.5) * 360 / n; for (let r = 0; r < (o.r || 2); r++) g.bloc('Tassette', [2 * Math.PI * 0.95 / n * 1.0, 0.44, 0.08], [(1.12 + 0.07 * r) * cos(a1), -0.3 - r * 0.34, (0.7 + 0.07 * r) * sin(a1)], [0, 90 - a1, 0], (k + r) % 2 ? 'p' : 'p2'); } }); g.niv(3, () => { const n = o.n || 8, r = (o.r || 2) - 1; for (let k = 0; k < n; k++) { const a1 = 90 + (k + 0.5) * 360 / n; g.bloc('TassetteLisere', [2 * Math.PI * 0.95 / n, 0.07, 0.1], [(1.13 + 0.07 * r) * cos(a1), -0.5 - r * 0.34, (0.71 + 0.07 * r) * sin(a1)], [0, 90 - a1, 0], 'l'); } }); },
    pteruges(o) { g.niv(1, () => { const n = o.n || 16; for (let k = 0; k < n; k++) { const a1 = (k + 0.5) * 360 / n, b = [1.1 * cos(a1), -0.12, 0.68 * sin(a1)], d = nrm([0.14 * cos(a1), -1, 0.14 * sin(a1)]); C.lame(A, 'Pteruge', cadreY(b, d, [cos(a1), 0, sin(a1)]), 0.31, o.L || 0.72, 0.16, 0.07, st[k % 2 ? 't' : 't2']); } }); g.niv(3, () => { const n = o.n || 16; for (let k = 0; k < n; k++) { const a1 = (k + 0.5) * 360 / n; g.boule('PterugeClou', 0.13, [1.24 * cos(a1), -0.12 - (o.L || 0.72) * 0.85, 0.82 * sin(a1)], 'l'); } }); },
    longue(o) { // jupe de robe, ouverte devant si o.ouvert
      const L = o.L || 1.75, ev = o.ev ?? 0.32, a0 = o.ouvert ? -90 + (o.ouvert) : -90, a1 = o.ouvert ? 270 - o.ouvert : 270;
      g.niv(1, () => A.tube('Jupe', F(), v => 1.08 - v * ev * 0.6, v => 0.66 - v * ev, -L, -0.1, o.nu || 16, 3, 0.06, (i, j) => (i % 2 ? st.t : st.t2), { e: 2.5, a0, a1, finesse: 1 }));
      g.niv(3, () => A.tube('JupeLisere', F([0, -L, 0]), 1.1 + L * ev * 0.6, 0.68 + L * ev, -0.02, 0.1, o.nu || 16, 1, 0.07, st.l, { e: 2.5, a0, a1, finesse: 1 }));
    },
    pagne(o) { const w = o.w || 0.62, L = o.L || 1.5; g.niv(2, () => { for (const z of [-1, 1]) for (let k = 0; k < 4; k++) g.bloc('Pagne', [w * (1 + k * 0.05), L / 4 + 0.05, 0.07], [0, -0.1 - L * (k + 0.5) / 4, z * (0.74 + k * 0.05)], [z * 4, 0, 0], k % 2 ? 't' : 't2'); }); g.niv(3, () => { for (const z of [-1, 1]) { g.cotes(s => g.seg('PagneLisere', [s * w * 0.52, -0.1, z * 0.78], [s * w * 0.6, -0.1 - L, z * 0.95], 0.07, 0.06, 'l')); g.pic('PagnePointe', [0, -0.08 - L, z * 0.93], [0, -1, 0], w * 1.2, 0.3, 0.07, 'l'); } }); },
    plaques(o) { // deux grandes plaques de hanche
      g.niv(2, () => g.cotes(s => { for (let k = 0; k < 3; k++) g.bloc('Hanche', [0.1, 0.42, 0.95 - k * 0.08], [s * (1.18 + k * 0.06), -0.2 - k * 0.32, 0], [0, 0, s * 9], k % 2 ? 'p2' : 'p'); })); g.niv(3, () => g.cotes(s => g.bloc('HancheLisere', [0.13, 0.08, 0.82], [s * 1.34, -1.03, 0], [0, 0, s * 9], 'l')));
    },
    basques(o) { // pans de manteau à l'arrière et sur les côtés
      const L = o.L || 1.8; g.niv(1, () => A.tube('Basque', F(), v => 1.12 - v * 0.12, v => 0.68 - v * 0.26, -L, 0.1, 12, 3, 0.07, (i) => (i % 2 ? st.t : st.t2), { e: 2.6, a0: -55, a1: 235, finesse: 1 }));
      g.niv(3, () => { A.tube('BasqueLisere', F([0, -L, 0]), 1.14 + L * 0.12, 0.7 + L * 0.26, -0.03, 0.07, 12, 1, 0.08, st.l, { e: 2.6, a0: -55, a1: 235, finesse: 1 }); });
    },
    feuilles(o) { g.niv(1, () => { for (let r = 0; r < 2; r++) for (let k = 0; k < 10; k++) { const a1 = k * 36 + r * 18; g.pic('JupeFeuille', [1.02 * cos(a1), -0.02 - r * 0.24, 0.62 * sin(a1)], [0.35 * cos(a1), -1, 0.35 * sin(a1)], 0.62, (o.L || 0.95), 0.08, (k + r) % 2 ? o.s || 'p' : o.s2 || 'p2', [cos(a1), 0.2, sin(a1)]); } }); },
    fourrure(o) { g.niv(1, () => { for (let r = 0; r < 3; r++) g.fourrure([0, -0.05 - r * 0.24, 0], 1.06, 0.66, 16, 0.52, r % 2 ? 't2' : 't', { ev: 0.35, s2: r % 2 ? 't' : 't2' }); }); },
    aucune() {},
  };

  // ---------- coiffes (os Head ; le visage reste toujours libre) ----------
  g.casque = (o = {}) => {
    const r = o.r || 0.7, s = o.s || 'p', s2 = o.s2 || 'p2';
    A.sur('Head');
    g.niv(o.nv || 2, () => { C.dome(A, 'Casque', [0, 0.04, 0.02], r, r * 1.02, r, suite(0, 360, 12), [32, 55, 89], (i, j) => sty(j === 0 && i % 2 ? s2 : s), { finesse: 2 }); C.dome(A, 'CasqueNuque', [0, 0.04, 0.02], r, r * 1.02, r, suite(o.ouv ?? -38, 180 - (o.ouv ?? -38), 8), [-38, 0, 32], (i, j) => sty(i % 2 ? s : s2), { finesse: 1 }); });
    g.niv(3, () => { if (o.bandeau !== false) A.tube('CasqueBandeau', F([0, 0.42, 0.02]), r * 0.92, r * 0.92, -0.06, 0.06, 12, 1, 0.08, st.l, { e: 2, finesse: 1 }); if (o.nasal) g.seg('CasqueNasal', [0, 0.42, -0.68], [0, 0.02, -0.72], 0.13, 0.08, 'l'); });
  };
  g.coiffes = {
    casque: o => g.casque(o),
    couronne(o) { A.sur('Head'); g.niv(3, () => A.tube('Couronne', F([0, 0.46, 0]), 0.62, 0.62, -0.1, 0.1, 12, 1, 0.08, st.l, { e: 2, finesse: 1 })); g.niv(4, () => { const n = o.n || 8; for (let k = 0; k < n; k++) { const a1 = 270 + k * 360 / n; g.pic('CouronnePointe', [0.62 * cos(a1), 0.54, 0.62 * sin(a1)], [0.16 * cos(a1), 1, 0.16 * sin(a1)], 0.28, (o.h || 0.5) * (k === 0 ? 1.4 : k % 2 ? 0.7 : 1), 0.08, o.s || 'o', [cos(a1), 0, sin(a1)]); } }); g.niv(5, () => g.gemme('CouronneGemme', [0, 0.5, -0.69], 0.18, 0.3, 'n')); },
    capuche(o) { A.sur('Head'); g.niv(o.nv || 1, () => { C.dome(A, 'Capuche', [0, 0.02, 0.06], 0.75, 0.78, 0.76, suite(0, 360, 12), [38, 60, 89], (i) => (i % 2 ? st.t : st.t2), { finesse: 1 }); C.dome(A, 'Capuche', [0, 0.02, 0.06], 0.75, 0.78, 0.76, suite(-46, 226, 9), [-48, -5, 38], (i) => (i % 2 ? st.t2 : st.t), { finesse: 1 }); g.pic('CapuchePointe', [0, 0.42, 0.6], [0, -0.25, 1], 0.7, 0.55, 0.4, 't2', [0, 1, 0]); }); g.niv(3, () => g.ligne('CapucheLisere', suite(-50, 230, 12).map(a1 => [0.6 * cos(a1), 0.08 + 0.62 * sin(a1), -0.52 - 0.16 * Math.max(0, sin(a1))]), 0.09, 0.09, 'l')); },
    chapeau(o) { A.sur('Head'); g.niv(o.nv || 2, () => { A.tube('ChapeauBord', F([0, 0.5, 0], [o.pench ?? 4, 0, 0]), v => (o.R || 1.25) , v => (o.R || 1.25), -0.03, 0.03, 16, 1, 0.08, st.t2, { e: 2, finesse: 1 }); for (let k = 0; k < 16; k++) { const a1 = (k + 0.5) * 22.5, R = o.R || 1.25; g.pic('ChapeauBord', [R * cos(a1), 0.5, R * sin(a1)], [-cos(a1), 0.12, -sin(a1)], R * 0.44, R * 1.0, 0.06, k % 2 ? 't' : 't2', [0, 1, 0]); } const n = o.n || 6; let q = [0, 0.5, 0]; for (let k = 0; k < n; k++) { const d = 1.18 * (1 - k / n) + 0.08, h = (o.h || 1.5) / n, q2 = add(q, [0, h, (o.pli ?? 0.16) * k * h]); g.seg('Chapeau', q, q2, d, d, k % 2 ? 't2' : 't', [0, 0, 1], 'cyl'); q = q2; } }); g.niv(3, () => A.tube('ChapeauRuban', F([0, 0.62, 0]), 0.62, 0.62, -0.09, 0.09, 12, 1, 0.08, st.l, { e: 2, finesse: 1 })); },
    diademe(o) { A.sur('Head'); g.niv(3, () => { g.ligne('Diademe', suite(-20, 200, 9).map(a1 => [0.62 * cos(a1), 0.36, -0.62 * sin(a1) * 1]), 0.12, 0.08, 'l', [0, 0, -1]); }); g.niv(4, () => { g.gemme('DiademeGemme', [0, 0.42, -0.7], 0.2, 0.42, o.s || 'o'); g.cotes(s => { for (let k = 1; k < 4; k++) g.pic('DiademePointe', [s * 0.17 * k, 0.4, -0.64 + k * k * 0.02], [s * 0.2, 1, -0.1], 0.15, 0.42 - k * 0.08, 0.07, 'o'); }); }); },
    aucune() {},
  };
  g.cornes = (o = {}) => { A.sur('Head'); g.niv(o.nv || 3, () => g.cotes(s => { const T = { taureau: [[s * 0.55, 0.4, 0], [s, 0.1, -0.1], [0, 1, -0.35], 1.3, 0.3], haut: [[s * 0.36, 0.55, 0], [s * 0.55, 1, 0], [-s * 0.3, 1, 0.1], 1.3, 0.24], belier: [[s * 0.46, 0.46, 0.05], [s * 0.7, 0.4, 0.9], [s * 0.15, -0.9, -0.75], 1.9, 0.34], arriere: [[s * 0.4, 0.5, 0.1], [s * 0.3, 0.7, 0.7], [0, 0.35, 1], 1.4, 0.24], petites: [[s * 0.34, 0.55, -0.35], [s * 0.3, 1, -0.4], [0, 1, 0.4], 0.6, 0.18] }[o.type || 'taureau']; g.corne('Corne', T[0], T[1], T[2], (o.L || 1) * T[3], (o.w || 1) * T[4], o.s || 'x', { bague: o.bague, bout: o.bout, pli: o.pli, n: o.type === 'belier' ? 9 : 6 }); })); };
  g.bois = (s = 'x', o = {}) => { A.sur('Head'); g.niv(o.nv || 4, () => g.cotes(k => { const L = o.L || 1, pts = [[0.3, 0.55, 0], [0.62, 0.95, 0.1], [0.95, 1.4, 0.15], [1.0, 1.95, 0.05], [0.85, 2.4, -0.1]].map(q => [k * q[0] * (0.6 + 0.4 * L), 0.55 + (q[1] - 0.55) * L, q[2]]); g.ligne('Bois', pts.slice(0, 4), 0.17, 0.17, s); g.clou('BoisPointe', pts[3], sub(pts[4], pts[3]), 0.17, 0.5 * L, s); for (const [i, d, h] of [[1, [k * 0.1, 0.8, -0.8], 0.6], [2, [k * 1, 0.5, 0], 0.62], [2, [-k * 0.45, 1, -0.3], 0.5], [3, [k * 0.9, 0.7, 0.1], 0.5]]) g.clou('BoisAndouiller', pts[i], d, 0.15, h * L, s); })); };
  g.crete = (o = {}) => { // cimier : lames d'avant en arrière
    A.sur('Head'); const n = o.n || 9; g.niv(o.nv || 4, () => { for (let k = 0; k < n; k++) { const e = (o.e0 ?? 35) + ((o.e1 ?? 175) - (o.e0 ?? 35)) * k / (n - 1), d = o.travers ? [cos(e), sin(e), 0.05] : [0, sin(e), -cos(e)]; const d2 = nrm(o.couche ? add(d, [0, 0, 0.6]) : d); g.pic('Cimier', add([0, 0.05, 0], mul(d, 0.66)), d2, 0.36, (o.h || 0.6) * (0.75 + 0.35 * sin(180 * k / (n - 1))), 0.13, k % 2 && o.s2 ? o.s2 : o.s || 't', o.travers ? [0, 0, 1] : [1, 0, 0]); } });
  };

  // ---------- grands éléments de dos (UpperTorso) ----------
  g.ailes = (o = {}) => { // ailes repliées ou déployées de taille moyenne, articulées à l'épaule
    A.sur('UpperTorso'); g.cotes(k => { const id = (o.id || 'Aile') + (k > 0 ? 'D' : 'G'), B = [k * 0.4, 0.55, 0.75], L = o.L || 2.2; const fx = A.articulation(id, '-', F(B), k * (o.amp || 0.12), o.freq || 1.2, 0); const E = add(B, [k * L * 0.42, L * 0.36, 0.3]), W = add(E, [k * L * 0.5, -L * 0.02, 0.15]);
      g.niv(o.nv || 4, () => g.fx(fx, () => { g.seg('AileOs', B, E, 0.17, 0.17, o.os || 'a', [0, 0, 1], 'cyl'); g.seg('AileOs', E, W, 0.14, 0.14, o.os || 'a', [0, 0, 1], 'cyl'); const n = o.n || 8;
        if (o.type === 'membrane') { for (let i = 0; i < 4; i++) { const t = i / 3, b = add(E, mul(sub(W, E), 0.25 + 0.75 * t)), d = nrm([k * (0.05 + 0.6 * t), -1, 0.05]); const Lg = L * (0.85 - 0.12 * t); g.seg('AileDoigt', E, add(b, mul(d, Lg)), 0.08, 0.08, o.os || 'a', [0, 0, 1]); g.pic('AileMembrane', add(add(E, [0, 0, 0.03]), mul(nrm(sub(add(b, mul(d, Lg)), E)), Lg * 1.12)), sub(E, add(b, mul(d, Lg))), L * 0.4, Lg * 1.1, 0.05, i % 2 ? o.s || 't' : o.s2 || 't2'); } g.clou('AileGriffe', E, [0, 1, 0], 0.16, 0.4, 'x'); }
        else for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, b = t < 0.35 ? add(B, mul(sub(E, B), t / 0.35)) : add(E, mul(sub(W, E), (t - 0.35) / 0.65)); const a1 = -95 + 85 * Math.pow(t, 1.6), d = [k * cos(a1), sin(a1), 0.08]; g.plume('AilePlume', add(b, [0, 0, 0.02 * i]), d, L * (0.5 + 0.45 * t), L * 0.15, i % 2 ? o.s || 'p' : o.s2 || 'p2', { rachis: false, courbe: k * 8, pointe: o.pointe }); if (i % 2 === 0) g.plume('AileCouverture', add(b, [0, 0.04, 0.09]), d, L * 0.36, L * 0.14, o.s3 || o.s2 || 'p2', { rachis: false }); } })); });
  };
  g.banniere = (x, o = {}) => { A.sur('UpperTorso'); g.niv(o.nv || 4, () => { g.seg('BannierePerche', [x, -0.5, 0.82], [x, 3.0, 0.9], 0.09, 0.09, 'a', [0, 0, 1], 'cyl'); g.seg('BanniereTraverse', [x - 0.05, 2.95, 0.9], [x + (o.w || 0.62), 2.95, 0.9], 0.07, 0.07, 'o', [0, 0, 1], 'cyl'); const w = o.w || 0.6; for (let k = 0; k < 5; k++) g.bloc('Banniere', [Math.abs(w) - 0.04, 0.42, 0.05], [x + w / 2, 2.7 - k * 0.4, 0.92 + 0.03 * Math.sin(k * 2)], [k % 2 ? 4 : -4, 0, 0], k === 0 || k === 4 ? 'l' : 't'); if (o.motif) g.embleme(o.motif, [x + w / 2, 1.95, 0.99], 0.22, 'o', 'o'); g.clou('BanniereFer', [x, 3.0, 0.9], [0, 1, 0], 0.16, 0.34, 'o'); }); };
  g.fourreau = (o = {}) => { // épée rangée en diagonale dans le dos
    A.sur('UpperTorso'); const k = o.k || 1; g.niv(o.nv || 2, () => { const a1 = [k * -0.95, -1.0, 0.86], b = [k * 0.75, 0.95, 0.86], d = nrm(sub(b, a1)); g.seg('Fourreau', a1, b, 0.26, 0.12, 't2', [0, 0, 1]); g.seg('Garde', add(b, [-k * 0.3 * d[1], 0.3 * Math.abs(d[0]), 0]), add(b, [k * 0.3 * d[1], -0.3 * Math.abs(d[0]), 0]), 0.12, 0.16, 'l', [0, 0, 1]); g.seg('Poignee', b, add(b, mul(d, 0.72)), 0.13, 0.13, 'a', [0, 0, 1], 'cyl'); g.boule('Pommeau', 0.22, add(b, mul(d, 0.8)), 'l'); g.seg('FourreauBout', a1, add(a1, mul(d, 0.25)), 0.3, 0.16, 'l', [0, 0, 1]); });
  };
  // ---------- effets de niveau 5 ----------
  g.halo = (o = {}) => { // anneau à rayons derrière la tête, qui tourne lentement
    A.sur('UpperTorso'); const c0 = [0, o.y ?? 1.75, o.z ?? 0.72], R = o.R || 0.95, id = o.id || 'Halo'; A.pivot(id, F(c0)); g.niv(o.nv || 5, () => g.fx(`~r${id}:${o.v || 0.5}`, () => { g.cercle('Halo', F(c0, [90, 0, 0]), R, 20, 0.07, 0.07, o.s || 'n'); const n = o.n ?? 12; for (let k = 0; k < n; k++) { const a1 = k * 360 / n; const b = add(c0, [(R + 0.06) * cos(a1), (R + 0.06) * sin(a1), 0]); if (o.forme === 'boule') g.boule('HaloPerle', 0.16, b, o.s2 || 'o'); else g.pic('HaloRayon', b, [cos(a1), sin(a1), 0], o.l || 0.14, (o.h || 0.4) * (k % 2 ? 0.6 : 1), 0.06, o.s2 || 'o'); } })); };
  g.orbite = (o = {}) => { // objets en orbite au large des bras
    A.sur('UpperTorso'); const id = o.id || 'Orbite', y = o.y ?? 0.2, n = o.n || 3, R = o.R || 2.75; A.pivot(id, F([0, y, 0], [-90 + (o.pench || 0), 0, 0])); g.niv(o.nv || 5, () => g.fx(`~r${id}:${o.v || 0.8}`, () => { for (let k = 0; k < n; k++) { const a1 = k * 360 / n, q = [R * cos(a1), y + (o.vague || 0) * sin(a1 * 2) , R * sin(a1)]; if (o.faire) o.faire(q, k, a1); else { g.boule('Orbe', o.d || 0.26, q, o.s || 'n'); if (o.trainee && k === 0) g.fx('~w' + o.trainee, () => g.boule('OrbeTrainee', 0.12, add(q, [0, 0.12, 0]), o.s || 'n')); } } })); };
  g.souffle = (part, lum, p, os = 'UpperTorso', d = 0.12) => { A.sur(os); g.niv(5, () => g.fx((part ? '~p' + part : '') + (lum ? '~l' + lum : ''), () => g.boule('Foyer', d, p, 'n'))); };
  g.veines = (tr = [], w = 0.055, s = 'n') => g.niv(5, () => { A.sur('UpperTorso'); for (const t of tr) g.cotes(k => g.ligne('Veine', t.map(q => g.av(k * q[0], q[1], q[2] ?? 0.13)), w, 0.05, s)); });
  g.liseresNeon = v => g.niv(5, () => g.paire(() => { // lueurs des bras et des jambes : six dessins
    const D = {
      barres() { A.sur('RightLowerArm'); g.bloc('LueurBras', [0.05, 0.5, 0.12], [0.66, -0.05, 0], [0, 0, 0], 'n'); A.sur('RightLowerLeg'); g.bloc('LueurJambe', [0.12, 0.5, 0.05], [0, -0.1, -0.68], [0, 0, 0], 'n'); },
      points() { A.sur('RightLowerArm'); for (let k = 0; k < 3; k++) g.boule('LueurBras', 0.15 - k * 0.025, [0.64, 0.16 - k * 0.2, 0], 'n'); A.sur('RightLowerLeg'); for (let k = 0; k < 3; k++) g.boule('LueurJambe', 0.15 - k * 0.025, [0, 0.18 - k * 0.2, -0.67], 'n'); },
      chevrons() { A.sur('RightLowerArm'); for (let k = 0; k < 2; k++) g.ligne('LueurBras', [[0.66, 0.12 - k * 0.2, -0.26], [0.67, -0.04 - k * 0.2, 0], [0.66, 0.12 - k * 0.2, 0.26]], 0.05, 0.05, 'n', [1, 0, 0]); A.sur('RightLowerLeg'); for (let k = 0; k < 2; k++) g.ligne('LueurJambe', [[-0.26, 0.18 - k * 0.2, -0.65], [0, 0.02 - k * 0.2, -0.68], [0.26, 0.18 - k * 0.2, -0.65]], 0.05, 0.05, 'n'); },
      anneaux() { A.sur('RightLowerArm'); A.tube('LueurBras', F([0, -0.3, 0]), 0.63, 0.63, -0.03, 0.03, 8, 1, 0.05, st.n, { e: 3.2, finesse: 1 }); A.sur('RightLowerLeg'); A.tube('LueurJambe', F([0, -0.42, 0]), 0.62, 0.64, -0.03, 0.03, 8, 1, 0.05, st.n, { e: 3.2, finesse: 1 }); },
      losanges() { A.sur('RightLowerArm'); g.pic('LueurBras', [0.66, -0.05, 0], [0, 1, 0], 0.22, 0.24, 0.06, 'n', [1, 0, 0]); g.pic('LueurBras', [0.66, -0.05, 0], [0, -1, 0], 0.22, 0.24, 0.06, 'n', [1, 0, 0]); A.sur('RightLowerLeg'); g.gemme('LueurJambe', [0, 0, -0.67], 0.22, 0.5, 'n'); },
      eclairs() { A.sur('RightLowerArm'); g.ligne('LueurBras', [[0.65, 0.2, 0.12], [0.67, 0.02, -0.12], [0.67, -0.04, 0.1], [0.65, -0.26, -0.1]], 0.055, 0.05, 'n', [1, 0, 0]); A.sur('RightLowerLeg'); g.ligne('LueurJambe', [[0.14, 0.28, -0.66], [-0.12, 0.02, -0.67], [0.1, -0.04, -0.67], [-0.12, -0.36, -0.66]], 0.055, 0.05, 'n'); },
    };
    const N = Object.keys(D); D[v || N[[...c.id].reduce((q, x) => q + x.charCodeAt(0), 0) % N.length]]();
  }));

  // ---------- assemblage ----------
  const lire = (v, d) => (Array.isArray(v) ? v : [v || d, {}]);
  g.niv(1, () => C.sousCouche(A, { ...st, sous: st.s }));
  const [tT, tO] = lire(c.torse, 'plein'); g.niv(1, () => g.torses[tT](tO || {}));
  g.ceinture(c.ceinture || {});
  const [jT, jO] = lire(c.jupe, 'tassettes'); g.jupes[jT](jO || {});
  const [lT, lO] = lire(c.jambes, 'plates'); g.paire(() => g.jambesTypes[lT](lO || {}));
  const [bT, bO] = lire(c.bras, 'plates'); g.paire(() => g.brasTypes[bT](bO || {}));
  const poseE = (v, cote) => { const [e, eo] = lire(v, 'dome'); if (e !== 'aucune') g.paire(() => { A.sur('RightUpperArm'); g.niv(2, () => g.epaules[e](eo || {})); }, cote); };
  if (c.epauleG) { poseE(c.epaule, 'D'); poseE(c.epauleG, 'G'); } else poseE(c.epaule);
  const [hT, hO] = lire(c.coiffe, 'aucune'); g.coiffes[hT](hO || {});
  if (c.embleme) { const [e, r, y, s, s2] = c.embleme; A.sur('UpperTorso'); g.niv(4, () => g.embleme(e, g.av(0, y ?? 0.32, 0.16), r, s, s2)); }
  if (!c.cape && c.dos !== false && !['robe', 'manteau', 'cotes', 'mecha'].includes(tT)) g.dos();
  if (c.cape) { A.sur('UpperTorso'); g.niv(4, () => g.cape(c.cape === true ? {} : c.cape)); }
  if (c.plus) { A.sur('UpperTorso'); c.plus(g); }
  if (c.neon !== false) g.liseresNeon(c.neon);
  A.effets('');
  for (const p of A.pieces) if (p.role === 'n' && p.niv < 4) p.niv = 5; // pas de lumière avant les emblèmes
  // la forge refuse un niveau vide
  for (let L = 1; L <= 5; L++) if (!A.pieces.some(p => p.niv === L)) throw new Error(`${c.id} : aucune pièce au niveau ${L}`);
  return A;
}

// recoloration par niveau : même table que le module Luau (ArmureVoie.teinte)
function teinte(p, L, b) {
  const f = (c, k) => c.map(x => x * k), BR = [128, 110, 90], r = p.role;
  if (r === 'p') { if (L === 1) return { col: b.cuir, mat: 272 }; if (L === 2) return { col: b.fer, mat: 1088 }; }
  if (r === 'a' && L === 1) return { col: f(b.cuir, 0.72), mat: 272 };
  if (r === 'l') { if (L === 1) return { col: f(b.cuir, 0.6), mat: 272 }; if (L === 2) return { col: f(b.fer, 0.75), mat: 1088 }; if (L === 3) return { col: p.col.map((x, i) => (x + BR[i]) / 2 * 0.78), mat: 1088 }; }
  if (r === 't' && L <= 2) return { col: b.tissu, mat: 272 };
  return { col: p.col, mat: p.mat };
}
module.exports = { forger, teinte, S };
