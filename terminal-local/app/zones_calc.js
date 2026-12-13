/* Calculs purs (sans DOM) des zones de déséquilibre et des motifs de vagues. Chargé par le terminal (window.ZC) et par Node pour les tests.
   Tout est causal : un motif n'existe qu'une fois son dernier pivot ZigZag confirmé ; une zone n'existe qu'à la clôture de sa bougie de formation.

   ZONES  : FVG (écart de 3 bougies) et order blocks (dernière bougie opposée avant un déplacement qui casse la structure), avec leur fin de vie.
   VAGUES : à partir de pivots alternés (haut / bas) :
     ABC       correction : B reprend 38 – 138 % de A, C dépasse (ou frôle) la fin de A, après un mouvement précédent au moins aussi grand (zigzag / flat / étendue)
     ABCD      mouvement mesuré : BC reprend 38 – 89 % de AB, CD ≈ AB (ou 1,13 – 2,62 × BC)
     XABCD     harmoniques Gartley, Bat, Butterfly, Crab (rapports de Fibonacci aux tolérances près)
     WXY       double correction : W = ABC, X reprend 38 – 100 % de W, Y = ABC qui rejoint ou dépasse la fin de W ; WXYXZ : triple
     IMPULSION 1-2-3-4-5 selon les règles d'Elliott : l'onde 2 ne reprend pas tout, l'onde 3 dépasse 1 et n'est pas la plus courte, l'onde 4 ne chevauche pas l'onde 1
     TRIANGLE  ABCDE contractant : hauts descendants, bas ascendants, oscillations de plus en plus petites
   Ce sont des détecteurs géométriques : ils décrivent, ils ne prouvent rien (voir les tests dans study/). */
(function (root) {
'use strict';
const A_ = Math.abs, sg = Math.sign;
const nn = (v) => v !== null && v !== undefined && !Number.isNaN(v);
const IND = (typeof module !== 'undefined' && module.exports) ? require('./indicators.js') : root.IND;

/* ---------- zones ---------- */
function adapt(cs) { return { o: cs.map(c => c.open !== undefined ? c.open : c.o), h: cs.map(c => c.high !== undefined ? c.high : c.h), l: cs.map(c => c.low !== undefined ? c.low : c.l), c: cs.map(c => c.close !== undefined ? c.close : c.c), t: cs.map(c => c.time !== undefined ? c.time : c.t) }; }
/* Fin de vie d'une zone : retourne l'indice de la bougie qui la termine, ou -1 si elle est encore vivante.
   FVG  : 'fillclose' = comblé par une CLÔTURE au-delà du bord lointain (les mèches ne comptent pas), 'fill' = comblé par une mèche, 'touch' = le prix revient dans l'écart, 'never'.
   OB   : 'touch' = le prix revient dans la zone (mitigation), 'close' = une clôture au-delà du bord lointain, 'never'. */
function endOf(X, z, mode) {
  if (mode === 'never') return -1;
  for (let j = z.f + 1; j < X.c.length; j++) {
    if (z.dir > 0) { if (mode === 'fill' ? X.l[j] <= z.bot : mode === 'fillclose' ? X.c[j] <= z.bot : mode === 'close' ? X.c[j] < z.bot : X.l[j] <= z.top) return j; }
    else { if (mode === 'fill' ? X.h[j] >= z.top : mode === 'fillclose' ? X.c[j] >= z.top : mode === 'close' ? X.c[j] > z.top : X.h[j] >= z.bot) return j; }
  }
  return -1;
}
/* opts : { fvg: {on, gap, max, mode, done}, ob: {on, disp, max, mode, done} } ; retour { zones: [{kind, dir, i0, f, bot, top, end, alive}] } */
function imbalance(cs, opts) {
  const X = adapt(cs), out = [], pick = (list, o) => { const L = list.map(z => Object.assign(z, { end: endOf(X, z, o.mode) })).map(z => Object.assign(z, { alive: z.end < 0 })); const keep = L.filter(z => o.done || z.alive); return keep.slice(-Math.max(1, o.max | 0)); };
  if (cs.length < 40) return { zones: out };
  const C = X.o.map((_, i) => ({ o: X.o[i], h: X.h[i], l: X.l[i], c: X.c[i] }));
  if (opts.fvg && opts.fvg.on) pick(IND.fvgZones(C, opts.fvg.gap).map(z => Object.assign(z, { i0: z.f - 2 })), opts.fvg).forEach(z => out.push(z));
  if (opts.ob && opts.ob.on) pick(IND.orderBlocks(C, opts.ob.disp).map(z => Object.assign(z, { i0: z.k })), opts.ob).forEach(z => out.push(z));
  return { zones: out };
}

/* ---------- vagues ---------- */
const inR = (x, lo, hi, tol) => x >= lo * (1 - tol) && x <= hi * (1 + tol);
/* Correction ABC sur les pivots p[k..k+3] (prix). prior = true : exige un mouvement précédent au moins aussi grand que la correction. */
function abcAt(P, k, tol, prior) {
  if (k + 3 >= P.length) return null; const p0 = P[k].price, p1 = P[k + 1].price, p2 = P[k + 2].price, p3 = P[k + 3].price, a = p1 - p0, b = p2 - p1, c = p3 - p2, sa = sg(a);
  if (!a || sg(b) !== -sa || sg(c) !== sa) return null; const rb = A_(b) / A_(a), rc = A_(c) / A_(a);
  if (!inR(rb, 0.382, 1.382, tol) || !inR(rc, 0.618, 2.618, tol)) return null; if (sa * (p3 - p1) < -tol * A_(a)) return null;
  if (prior) { if (k < 1) return null; const pv = p0 - P[k - 1].price; if (sg(pv) !== -sa || A_(pv) < A_(p3 - p0)) return null; }
  return { sa, rb, rc, kind: rb < 0.9 ? 'zigzag' : rb <= 1.05 ? 'flat' : 'étendue' };
}
function detectABC(P, tol) { const out = []; for (let k = 0; k + 3 < P.length; k++) { const r = abcAt(P, k, tol, true); if (r) out.push({ type: 'ABC', name: `Correction ABC ${r.sa > 0 ? '↑' : '↓'} (${r.kind})`, dir: r.sa, k, n: 4, pts: [[k + 1, 'A'], [k + 2, 'B'], [k + 3, 'C']], start: k }); } return out; }
function detectABCD(P, tol) {
  const out = []; for (let k = 0; k + 3 < P.length; k++) {
    const a = P[k].price, b = P[k + 1].price, c = P[k + 2].price, d = P[k + 3].price, s = sg(b - a), AB = A_(b - a); if (!AB || sg(c - b) !== -s || sg(d - c) !== s) continue;
    const bc = A_(c - b) / AB, cd = A_(d - c) / AB, cdbc = A_(d - c) / A_(c - b); if (s * (c - a) <= 0) continue;
    if (inR(bc, 0.382, 0.886, tol) && (inR(cd, 1, 1, tol * 1.5) || inR(cdbc, 1.272, 1.618, tol) && inR(cd, 0.8, 1.6, tol)))
      out.push({ type: 'ABCD', name: `ABCD ${s > 0 ? 'baissier' : 'haussier'}`, dir: -s, k, n: 4, pts: [[k, 'A'], [k + 1, 'B'], [k + 2, 'C'], [k + 3, 'D']], start: k });
  }
  return out;
}
const HARM = [
  { name: 'Gartley', ab: [0.618, 0.618], bc: [0.382, 0.886], cd: [1.272, 1.618], ad: 0.786 },
  { name: 'Bat', ab: [0.382, 0.5], bc: [0.382, 0.886], cd: [1.618, 2.618], ad: 0.886 },
  { name: 'Butterfly', ab: [0.786, 0.786], bc: [0.382, 0.886], cd: [1.618, 2.24], ad: 1.272 },
  { name: 'Crab', ab: [0.382, 0.618], bc: [0.382, 0.886], cd: [2.24, 3.618], ad: 1.618 }
];
function detectHarmonic(P, tol, names) {
  const out = []; for (let k = 0; k + 4 < P.length; k++) {
    const X = P[k].price, A = P[k + 1].price, B = P[k + 2].price, C = P[k + 3].price, D = P[k + 4].price, s = sg(A - X), XA = A_(A - X); if (!XA) continue;
    if (s * (A - B) <= 0 || s * (B - X) <= 0 || s * (A - C) <= 0 || s * (C - B) <= 0 || s * (C - D) <= 0) continue;
    const ab = A_(A - B) / XA, bc = A_(C - B) / A_(A - B), cd = A_(C - D) / A_(C - B), ad = s * (A - D) / XA;
    for (const h of HARM) { if (names && !names.includes(h.name)) continue;
      if (inR(ab, h.ab[0], h.ab[1], tol) && inR(bc, h.bc[0], h.bc[1], tol) && inR(cd, h.cd[0], h.cd[1], tol) && A_(ad - h.ad) <= tol * h.ad)
        out.push({ type: 'XABCD', name: `${h.name} ${s > 0 ? 'haussier' : 'baissier'}`, dir: s, k, n: 5, pts: [[k, 'X'], [k + 1, 'A'], [k + 2, 'B'], [k + 3, 'C'], [k + 4, 'D']], start: k }); }
  }
  return out;
}
/* Double et triple corrections. W = ABC sur p[k..k+3] (avec mouvement précédent), X = retour de 38 – 100 % de W, Y = ABC qui rejoint ou dépasse la fin de W.
   CAUSAL : la double correction WXY est toujours rendue, dès que Y est confirmé. Avant (corrigé le 13/12/2026), elle n'était rendue que si les 4 pivots SUIVANTS
   ne formaient pas une triple correction : l'étiquette dépendait de l'avenir (motif « WXY » de l'historique faussement bon : +0,94 ATR au lieu de +0,11, docs/M15_OBSERVATION.md).
   La triple correction WXYXZ est rendue EN PLUS, comme un motif à part, quand X2 et Z sont confirmés. Pour l'affichage, recent() garde alors la plus complète. */
function detectWXY(P, tol) {
  const out = []; for (let k = 0; k + 7 < P.length; k++) {
    const w = abcAt(P, k, tol, true); if (!w) continue; const sa = w.sa, p0 = P[k].price, p3 = P[k + 3].price, p4 = P[k + 4].price, W = A_(p3 - p0), x = A_(p4 - p3) / W;
    if (sg(p4 - p3) !== -sa || !inR(x, 0.382, 1.0, tol)) continue; const y = abcAt(P, k + 4, tol, false); if (!y || y.sa !== sa) continue;
    const p7 = P[k + 7].price; if (sa * (p7 - p3) < -tol * W || !inR(A_(p7 - p4) / W, 0.618, 2.618, tol)) continue;
    const base = { dir: sa, k, start: k }, pts = [[k + 1, 'a'], [k + 2, 'b'], [k + 3, 'W'], [k + 4, 'X'], [k + 5, 'a'], [k + 6, 'b'], [k + 7, 'Y']];
    let triple = null; if (k + 11 < P.length) { const p8 = P[k + 8].price, Y = A_(p7 - p0), x2 = A_(p8 - p7) / Y, z = abcAt(P, k + 8, tol, false);
      if (z && z.sa === sa && sg(p8 - p7) === -sa && inR(x2, 0.382, 1.0, tol) && sa * (P[k + 11].price - p7) >= -tol * Y) triple = pts.concat([[k + 9, 'a'], [k + 10, 'b'], [k + 11, 'Z']]).map(q => q); if (triple) triple.splice(7, 0, [k + 8, 'X']); }
    out.push(Object.assign({ type: 'WXY', name: `Correction WXY ${sa > 0 ? '↑' : '↓'}`, n: 8, pts }, base));
    if (triple) out.push(Object.assign({ type: 'WXY', name: `Correction WXYXZ ${sa > 0 ? '↑' : '↓'}`, n: 12, pts: triple }, base));
  }
  return out;
}
function detectImpulse(P, tol) {
  const out = []; for (let k = 0; k + 5 < P.length; k++) {
    const p = P.slice(k, k + 6).map(q => q.price), s = sg(p[1] - p[0]), w1 = A_(p[1] - p[0]); if (!w1) continue; const w2 = s * (p[1] - p[2]), w3 = s * (p[3] - p[2]), w4 = s * (p[3] - p[4]), w5 = s * (p[5] - p[4]);
    if (!(w2 > 0 && w3 > 0 && w4 > 0 && w5 > 0) || s * (p[2] - p[0]) <= 0) continue; if (w2 / w1 > 0.99 || w2 / w1 < 0.236 * (1 - tol)) continue;
    if (s * (p[3] - p[1]) <= 0 || s * (p[4] - p[1]) <= 0) continue; if (w3 < w1 && w3 < w5) continue; const r4 = w4 / w3; if (r4 < 0.146 * (1 - tol) || r4 > 0.786 * (1 + tol)) continue;
    const trunc = s * (p[5] - p[3]) <= 0; out.push({ type: 'IMP', name: `Impulsion 1-5 ${s > 0 ? '↑' : '↓'}${trunc ? ' (5 tronquée)' : ''}`, dir: s, k, n: 6, pts: [[k, '0'], [k + 1, '1'], [k + 2, '2'], [k + 3, '3'], [k + 4, '4'], [k + 5, '5']], start: k });
  }
  return out;
}
function detectTriangle(P, tol) {
  const out = []; for (let k = 0; k + 5 < P.length; k++) {
    const p = P.slice(k, k + 6).map(q => q.price), up = p[0] > p[1];   // p0 est un haut si up
    const hi = up ? [p[0], p[2], p[4]] : [p[1], p[3], p[5]], lo = up ? [p[1], p[3], p[5]] : [p[0], p[2], p[4]];
    if (!(hi[0] > hi[1] && hi[1] > hi[2] && lo[0] < lo[1] && lo[1] < lo[2])) continue; const s0 = A_(p[1] - p[0]), s2 = A_(p[3] - p[2]), s4 = A_(p[5] - p[4]); if (!(s2 < s0 * (1 + tol) && s4 < s2 * (1 + tol) && s4 < s0)) continue;
    out.push({ type: 'TRI', name: 'Triangle ABCDE', dir: 0, k, n: 6, pts: [[k + 1, 'A'], [k + 2, 'B'], [k + 3, 'C'], [k + 4, 'D'], [k + 5, 'E']], start: k });
  }
  return out;
}
/* garde les `count` motifs les plus récents d'un type, sans doublon qui partage la plupart de ses pivots */
function recent(list, count) { const out = []; for (let i = list.length - 1; i >= 0 && out.length < count; i--) { const z = list[i]; if (out.some(o => z.start < o.start + o.n - 1 && o.start < z.start + z.n - 1 && Math.abs(z.start - o.start) < Math.max(2, o.n - 2))) continue; out.push(z); } return out; }
/* opts : { tol, count, types: {abc, abcd, harm, wxy, imp, tri} } ; P = [{i, t, price, hi}] pivots confirmés alternés */
function waves(P, opts) {
  const tol = opts.tol, c = Math.max(1, opts.count | 0), T = opts.types || {}, lim = P.length > 600 ? P.slice(-600) : P, off = P.length - lim.length, res = [];
  const add = (list) => recent(list, c).forEach(w => { w.k += off; w.start += off; w.pts = w.pts.map(([q, l]) => [q + off, l]); res.push(w); });
  if (T.abc) add(detectABC(lim, tol)); if (T.abcd) add(detectABCD(lim, tol)); if (T.harm) add(detectHarmonic(lim, tol));
  if (T.wxy) add(detectWXY(lim, tol)); if (T.imp) add(detectImpulse(lim, tol)); if (T.tri) add(detectTriangle(lim, tol));
  return res;
}
/* Reprise en V (creux en pointe) et V inversé (sommet en pointe). o : { down: durée max de la chute (bougies), drop: chute min. (× ATR), rec: part de la chute à regagner (%), up: durée max de la remontée }.
   Creux k = plus bas des `down` bougies précédentes ; pic p = plus haut de cette fenêtre ; chute = pic − creux ≥ drop × ATR ; le V est CONFIRMÉ à la première clôture j ≤ k + up qui regagne
   `rec` % de la chute sans que le creux soit repris. Rien après j n'est utilisé. Retour : [{ type:'V', name, dir (+1 creux, −1 sommet), p, k, j, pPrice, kPrice, jPrice, drop (× ATR), nDown, nUp }]. */
function detectV(X, o) {
  const n = X.c.length, a = IND.atr(X.h, X.l, X.c, 14), out = [], D = Math.max(2, o.down | 0), U = Math.max(1, o.up | 0), R = o.rec / 100;
  for (const dir of [1, -1]) {
    const lo = dir > 0 ? X.l : X.h.map(v => -v), hi = dir > 0 ? X.h : X.l.map(v => -v), cl = dir > 0 ? X.c : X.c.map(v => -v); let lastEnd = -1;
    for (let k = D; k < n - 1; k++) {
      if (k <= lastEnd || !(a[k] > 0)) continue; let p = k - 1, mn = Infinity; for (let m = k - D; m < k; m++) { if (lo[m] < mn) mn = lo[m]; if (hi[m] > hi[p]) p = m; }
      if (!(lo[k] <= mn)) continue; const drop = hi[p] - lo[k]; if (!(drop >= o.drop * a[k]) || k - p < 2) continue;
      for (let j = k + 1; j <= Math.min(n - 1, k + U); j++) {
        if (lo[j] < lo[k]) break;
        if (cl[j] >= lo[k] + R * drop) { out.push({ type: 'V', name: dir > 0 ? 'Reprise en V' : 'Sommet en V (V inversé)', dir, p, k, j, pPrice: dir * hi[p], kPrice: dir * lo[k], jPrice: X.c[j], drop: drop / a[k], nDown: k - p, nUp: j - k }); lastEnd = j; break; }
      }
    }
  }
  return out.sort((x, y) => x.j - y.j);
}
/* Reprise en U (fond arrondi, « soucoupe ») et U inversé (dôme). Fenêtre de L bougies (min..max, pas de 5) qui se termine à la bougie j ; parabole ajustée aux clôtures (moindres carrés, x de −1 à 1).
   Conditions : parabole ouverte vers le haut, sommet de la parabole dans le milieu de la fenêtre, R² ≥ 0,6, fond LARGE (au moins 35 % des clôtures dans le quart inférieur de la profondeur, ce qui exclut le V),
   profondeur (bord gauche − plus bas) ≥ depth × ATR, et bord droit (3 dernières clôtures) qui a regagné `rec` % de la profondeur (au plus 150 %). Confirmé à la bougie j, rien d'après n'est utilisé.
   o : { depth, min, max, rec }. Retour : [{ type:'U', name, dir, s, j, kv, L, r2, depth (× ATR), curve: prix ajustés de s à j, left, bottom, right }]. */
function detectU(X, o) {
  const n = X.c.length, a = IND.atr(X.h, X.l, X.c, 14), out = [], Lmin = Math.max(8, o.min | 0), Lmax = Math.max(Lmin, o.max | 0), R = o.rec / 100;
  const lens = []; for (let L = Lmin; L <= Lmax; L += 5) lens.push(L); if (lens[lens.length - 1] !== Lmax) lens.push(Lmax);
  for (const dir of [1, -1]) {
    const cl = dir > 0 ? X.c : X.c.map(v => -v); let lastEnd = -1;
    for (let j = Lmin; j < n; j++) {
      if (!(a[j] > 0)) continue; let best = null;
      for (const L of lens) {
        const s = j - L + 1; if (s <= lastEnd || s < 0) continue;
        let S0 = L, S1 = 0, S2 = 0, S3 = 0, S4 = 0, T0 = 0, T1 = 0, T2 = 0, mn = Infinity, kv = s, my = 0;
        for (let m = 0; m < L; m++) { const x = 2 * m / (L - 1) - 1, y = cl[s + m], x2 = x * x; S1 += x; S2 += x2; S3 += x2 * x; S4 += x2 * x2; T0 += y; T1 += x * y; T2 += x2 * y; if (y < mn) { mn = y; kv = s + m; } }
        my = T0 / L; const det = S0 * (S2 * S4 - S3 * S3) - S1 * (S1 * S4 - S3 * S2) + S2 * (S1 * S3 - S2 * S2); if (Math.abs(det) < 1e-12) continue;
        const c0 = (T0 * (S2 * S4 - S3 * S3) - S1 * (T1 * S4 - S3 * T2) + S2 * (T1 * S3 - S2 * T2)) / det, c1 = (S0 * (T1 * S4 - S3 * T2) - T0 * (S1 * S4 - S3 * S2) + S2 * (S1 * T2 - T1 * S2)) / det, c2 = (S0 * (S2 * T2 - T1 * S3) - S1 * (S1 * T2 - T1 * S2) + T0 * (S1 * S3 - S2 * S2)) / det;
        if (!(c2 > 0)) continue; const xv = -c1 / (2 * c2); if (Math.abs(xv) > 0.45) continue;
        let ssr = 0, sst = 0; for (let m = 0; m < L; m++) { const x = 2 * m / (L - 1) - 1, y = cl[s + m], f = c0 + c1 * x + c2 * x * x; ssr += (y - f) * (y - f); sst += (y - my) * (y - my); }
        const r2 = sst > 0 ? 1 - ssr / sst : 0; if (r2 < 0.6) continue;
        const left = (cl[s] + cl[s + 1] + cl[s + 2]) / 3, right = (cl[j] + cl[j - 1] + cl[j - 2]) / 3, depth = left - mn; if (!(depth >= o.depth * a[j])) continue;
        const rec = (right - mn) / depth; if (rec < R || rec > 1.5) continue;
        let low = 0; for (let m = 0; m < L; m++) if (cl[s + m] <= mn + 0.25 * depth) low++; if (low / L < 0.35) continue;
        if (!best || r2 > best.r2) best = { type: 'U', name: dir > 0 ? 'Reprise en U (fond arrondi)' : 'Dôme (U inversé)', dir, s, j, kv, L, r2, depth: depth / a[j], curve: Array.from({ length: L }, (_, m) => { const x = 2 * m / (L - 1) - 1; return dir * (c0 + c1 * x + c2 * x * x); }), left: dir * left, bottom: dir * mn, right: dir * right };
      }
      if (best) { out.push(best); lastEnd = j; }
    }
  }
  return out.sort((x, y) => x.j - y.j);
}
const API = { adapt, endOf, imbalance, detectU, detectV, waves, abcAt, detectABC, detectABCD, detectHarmonic, detectWXY, detectImpulse, detectTriangle, HARM };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.ZC = API;
})(typeof window !== 'undefined' ? window : globalThis);
