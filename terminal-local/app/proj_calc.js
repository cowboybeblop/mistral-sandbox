/* Calculs purs du « mode projection » (sans DOM ; chargé par le terminal sous window.PC et par Node pour les tests).
   Tout n'utilise que les bougies d'indice ≤ cut (le point choisi) : aucune information du futur.

   1. SCÉNARIOS PAR ANALOGUES : les indicateurs choisis donnent un vecteur de caractéristiques à chaque bougie. On cherche, dans le passé du MÊME actif (bougies j avec j + H ≤ cut),
      les K bougies dont le vecteur ressemble le plus à celui du point choisi (distance euclidienne sur valeurs standardisées), puis on regarde ce qu'il s'est passé sur les H bougies suivantes
      (bougies réelles, exprimées en ATR). Un k-means (k = 3) regroupe ces K trajectoires en 3 scénarios ; chaque scénario est la trajectoire réelle la plus centrale de son groupe,
      sa probabilité est la part du groupe. Le témoin (« base ») est la même statistique sur TOUTES les bougies passées, sans tenir compte des indicateurs :
      l'écart entre les deux mesure ce que les indicateurs choisis apportent réellement (dans mes tests, presque rien).
   2. PROJECTIONS GÉOMÉTRIQUES depuis les derniers pivots ZigZag confirmés : zone de retournement probable (PRZ) des harmoniques avant D, B puis C d'une correction ABC, ondes 3, 4, 5 d'une impulsion,
      D d'un ABCD, X puis Y d'un WXY. Ce sont des niveaux, pas des prévisions. */
(function (root) {
'use strict';
const A_ = Math.abs, sg = Math.sign, nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
const ZCm = (typeof module !== 'undefined' && module.exports) ? require('./zones_calc.js') : root.ZC;
const IND = (typeof module !== 'undefined' && module.exports) ? require('./indicators.js') : root.IND;

/* ---------- 1. caractéristiques et analogues ---------- */
function trailZ(arr, w) {
  const n = arr.length, S1 = [0], S2 = [0], SC = [0], out = new Float64Array(n).fill(NaN);
  for (let i = 0; i < n; i++) { const v = arr[i], ok = nn(v); SC.push(SC[i] + (ok ? 1 : 0)); S1.push(S1[i] + (ok ? v : 0)); S2.push(S2[i] + (ok ? v * v : 0)); }
  for (let i = 0; i < n; i++) { if (!nn(arr[i])) continue; const a = Math.max(0, i - w + 1), c = SC[i + 1] - SC[a]; if (c < 50) continue; const m = (S1[i + 1] - S1[a]) / c, sd = Math.sqrt(Math.max(0, (S2[i + 1] - S2[a]) / c - m * m)); if (sd > 1e-12) out[i] = (arr[i] - m) / sd; }
  return out;
}
/* series : [{name, arr, overlay}] ; superposé : (valeur − clôture) / ATR ; oscillateur : z-score glissant sur 200 bougies. Retourne des colonnes (une par série). */
function buildFeatures(series, c, atr) {
  const n = c.length;
  return series.map(s => {
    if (s.overlay) { const out = new Float64Array(n).fill(NaN); for (let j = 0; j < n; j++) { const v = s.arr[j]; if (nn(v) && nn(atr[j]) && atr[j] > 0) out[j] = (v - c[j]) / atr[j]; } return out; }
    return trailZ(Array.from({ length: n }, (_, j) => s.arr[j]), 200);
  });
}
function kmeans3(paths, termSorted) {
  const K = paths.length, H = paths[0].length, ix = termSorted, cent = [0.17, 0.5, 0.83].map(q => paths[ix[Math.min(K - 1, Math.floor(q * K))]].slice()); let lab = new Array(K).fill(0);
  const d2 = (a, b) => { let s = 0; for (let i = 0; i < H; i++) s += (a[i] - b[i]) * (a[i] - b[i]); return s; };
  for (let it = 0; it < 20; it++) {
    let ch = false; for (let k = 0; k < K; k++) { let b = 0, bd = Infinity; for (let q = 0; q < 3; q++) { const d = d2(paths[k], cent[q]); if (d < bd) { bd = d; b = q; } } if (lab[k] !== b) { lab[k] = b; ch = true; } }
    for (let q = 0; q < 3; q++) { const mem = []; for (let k = 0; k < K; k++) if (lab[k] === q) mem.push(k); if (!mem.length) continue; for (let i = 0; i < H; i++) cent[q][i] = mem.reduce((s, k) => s + paths[k][i], 0) / mem.length; }
    if (!ch) break;
  }
  return { lab, cent, d2 };
}
/* cols : colonnes de caractéristiques ; o,h,l,c,atr : tableaux ; opts : {H, K}. Retourne null + raison si impossible. */
function analogs(cols, atr, o, h, l, c, cut, opts) {
  const H = opts.H, K = opts.K, m = cols.length; if (!m) return { error: 'Aucun indicateur actif : active des indicateurs pour alimenter la prédiction.' };
  if (!cols.every(col => nn(col[cut]))) return { error: 'Les indicateurs actifs n\'ont pas encore de valeur à ce point (début d\'historique).' };
  if (!(atr[cut] > 0)) return { error: 'ATR indisponible à ce point.' };
  const cand = []; for (let j = 60; j + H <= cut; j++) if (atr[j] > 0 && cols.every(col => nn(col[j]))) cand.push(j);
  if (cand.length < Math.max(3 * K, 150)) return { error: `Trop peu de passé comparable (${cand.length} bougies, il en faut ${Math.max(3 * K, 150)}). Charge plus d'historique ou retire un indicateur.` };
  const mu = cols.map(col => cand.reduce((s, j) => s + col[j], 0) / cand.length), sd = cols.map((col, k) => Math.sqrt(cand.reduce((s, j) => s + (col[j] - mu[k]) ** 2, 0) / cand.length) || 1);
  const z = (j) => cols.map((col, k) => Math.max(-4, Math.min(4, (col[j] - mu[k]) / sd[k]))), q = z(cut);
  const dist = cand.map(j => { const v = z(j); let s = 0; for (let k = 0; k < m; k++) s += (v[k] - q[k]) ** 2; return [Math.sqrt(s), j]; }).sort((a, b) => a[0] - b[0]);
  const fwd = (j) => { const out = []; for (let t = 1; t <= H; t++) out.push({ o: (o[j + t] - c[j]) / atr[j], h: (h[j + t] - c[j]) / atr[j], l: (l[j + t] - c[j]) / atr[j], c: (c[j + t] - c[j]) / atr[j] }); return out; };
  const sel = dist.slice(0, K).map(d => ({ j: d[1], dist: d[0], f: fwd(d[1]) })), term = (a) => a.f[H - 1].c;
  const baseUp = cand.reduce((s, j) => s + (c[j + H] > c[j] ? 1 : 0), 0) / cand.length, baseMean = cand.reduce((s, j) => s + (c[j + H] - c[j]) / atr[j], 0) / cand.length;
  const condUp = sel.reduce((s, a) => s + (term(a) > 0 ? 1 : 0), 0) / sel.length, condMean = sel.reduce((s, a) => s + term(a), 0) / sel.length;
  const paths = sel.map(a => a.f.map(x => x.c)), order = sel.map((a, i) => i).sort((a, b) => term(sel[a]) - term(sel[b])), km = kmeans3(paths, order);
  const scen = []; for (let g = 0; g < 3; g++) {
    const mem = sel.map((a, i) => i).filter(i => km.lab[i] === g); if (!mem.length) continue;
    let best = mem[0], bd = Infinity; mem.forEach(i => { const d = km.d2(paths[i], km.cent[g]); if (d < bd) { bd = d; best = i; } });
    scen.push({ prob: mem.length / sel.length, size: mem.length, term: km.cent[g][H - 1], candles: sel[best].f, analog: sel[best].j, termMed: mem.map(i => term(sel[i])).sort((a, b) => a - b)[Math.floor(mem.length / 2)] });
  }
  scen.sort((a, b) => b.term - a.term); const nm = ['Scénario haut', 'Scénario médian', 'Scénario bas']; scen.forEach((s, i) => { s.name = scen.length === 3 ? nm[i] : 'Scénario ' + (i + 1); });
  return { scen, cond: { pUp: condUp, mean: condMean }, base: { pUp: baseUp, mean: baseMean }, K: sel.length, nCand: cand.length, H, avgDist: sel.reduce((s, a) => s + a.dist, 0) / sel.length };
}
/* étiquettes ABC / WXY sur la trajectoire d'un scénario (unités ATR, ancrée à 0 à la clôture du point choisi) */
function labelScenario(candles, thr) {
  const hh = candles.map(x => x.h), ll = candles.map(x => x.l), zz = IND.zigzag(hh, ll, thr || 0.8), piv = zz.filter(p => p.i >= 0), n = piv.length;
  const lab = n <= 3 ? ['A', 'B', 'C'] : n <= 5 ? ['A', 'B', 'C', 'D', 'E'] : null, out = [];
  piv.forEach((p, i) => { let l = lab ? lab[i] : ({ 2: 'W', 3: 'X', 6: 'Y', 7: 'X', 10: 'Z' })[i]; if (l) out.push({ k: p.i, price: p.price, hi: p.type === 'H', label: l }); });
  return out;
}

/* ---------- 2. projections géométriques ---------- */
const sortB = (a, b) => a <= b ? [a, b] : [b, a];
/* P : pivots ZigZag confirmés [{i, t, price}] (le dernier est le plus récent). Retourne [{type, name, dir, pivots:[idx], labels:[[idx, lettre]], bands:[{lo, hi, label}]}] */
function projections(P, tol, types) {
  const m = P.length, out = [], T = types || {}; if (m < 3) return out;
  const px = (k) => P[m - 1 - k].price, id = (k) => m - 1 - k;     // k = 0 : dernier pivot
  /* harmoniques : X A B C confirmés → zone de D */
  if (T.harm && m >= 4) {
    const X = px(3), A = px(2), B = px(1), C = px(0), s = sg(A - X), XA = A_(A - X);
    if (XA && s * (A - B) > 0 && s * (B - X) > 0 && s * (A - C) > 0 && s * (C - B) > 0) {
      const ab = A_(A - B) / XA, bc = A_(C - B) / A_(A - B), BC = A_(C - B);
      for (const h of ZCm.HARM) {
        const inR = (x, lo, hi) => x >= lo * (1 - tol) && x <= hi * (1 + tol); if (!inR(ab, h.ab[0], h.ab[1]) || !inR(bc, h.bc[0], h.bc[1])) continue;
        const ad = sortB(A - s * XA * h.ad * (1 + tol), A - s * XA * h.ad * (1 - tol)), cd = sortB(C - s * BC * h.cd[1] * (1 + tol), C - s * BC * h.cd[0] * (1 - tol)), lo = Math.max(ad[0], cd[0]), hi = Math.min(ad[1], cd[1]);
        if (lo > hi) continue; out.push({ type: 'XABCD', name: `${h.name} ${s > 0 ? 'haussier' : 'baissier'} : zone D`, dir: s, pivots: [id(3), id(2), id(1), id(0)], labels: [[id(3), 'X'], [id(2), 'A'], [id(1), 'B'], [id(0), 'C']], bands: [{ lo, hi, label: 'PRZ ' + h.name }] });
      }
    }
  }
  /* correction ABC : après A → zone de B ; après B → cibles de C */
  if (T.abc) {
    if (m >= 2) { const p0 = px(1), a1 = px(0), a = a1 - p0, sa = sg(a), la = A_(a); if (la) { const [lo, hi] = sortB(a1 - sa * la * 0.786, a1 - sa * la * 0.382); out.push({ type: 'ABC', name: `ABC ${sa > 0 ? '↑' : '↓'} : zone de B (38 – 79 % de A)`, dir: sa, pivots: [id(1), id(0)], labels: [[id(0), 'A']], bands: [{ lo, hi, label: 'B ?' }] }); } }
    if (m >= 3) {
      const p0 = px(2), a1 = px(1), b1 = px(0), a = a1 - p0, sa = sg(a), la = A_(a), rb = A_(b1 - a1) / la;
      if (la && sg(b1 - a1) === -sa && rb >= 0.382 * (1 - tol) && rb <= 1.382 * (1 + tol)) out.push({ type: 'ABC', name: `ABC ${sa > 0 ? '↑' : '↓'} : cibles de C`, dir: sa, pivots: [id(2), id(1), id(0)], labels: [[id(1), 'A'], [id(0), 'B']], bands: [0.618, 1, 1.272, 1.618].map(r => { const p = b1 + sa * la * r; return { lo: p, hi: p, label: 'C ' + r }; }) });
    }
  }
  /* impulsion : 0-1-2 → onde 3 ; 0-1-2-3 → onde 4 ; 0-1-2-3-4 → onde 5 */
  if (T.imp) {
    if (m >= 3) { const p0 = px(2), p1 = px(1), p2 = px(0), s = sg(p1 - p0), w1 = A_(p1 - p0), r2 = s * (p1 - p2) / w1; if (w1 && s * (p2 - p0) > 0 && r2 >= 0.236 * (1 - tol) && r2 <= 0.99)
      out.push({ type: 'IMP', name: `Impulsion ${s > 0 ? '↑' : '↓'} : cibles de l'onde 3`, dir: s, pivots: [id(2), id(1), id(0)], labels: [[id(2), '0'], [id(1), '1'], [id(0), '2']], bands: [1, 1.618, 2.618].map(r => { const p = p2 + s * w1 * r; return { lo: p, hi: p, label: 'onde 3 ' + r }; }) }); }
    if (m >= 4) { const p0 = px(3), p1 = px(2), p2 = px(1), p3 = px(0), s = sg(p1 - p0), w1 = A_(p1 - p0), w3 = s * (p3 - p2), r2 = s * (p1 - p2) / w1; if (w1 && w3 > 0 && s * (p2 - p0) > 0 && r2 >= 0.236 * (1 - tol) && r2 <= 0.99 && s * (p3 - p1) > 0) {
      const [lo, hi] = sortB(p3 - s * w3 * 0.5, p3 - s * w3 * 0.236); const lim = p1; const lo2 = s > 0 ? Math.max(lo, lim) : lo, hi2 = s > 0 ? hi : Math.min(hi, lim);
      if (lo2 <= hi2) out.push({ type: 'IMP', name: `Impulsion ${s > 0 ? '↑' : '↓'} : zone de l'onde 4 (sans chevaucher l'onde 1)`, dir: s, pivots: [id(3), id(2), id(1), id(0)], labels: [[id(3), '0'], [id(2), '1'], [id(1), '2'], [id(0), '3']], bands: [{ lo: lo2, hi: hi2, label: 'onde 4 ?' }] }); } }
    if (m >= 5) { const p = [4, 3, 2, 1, 0].map(px), s = sg(p[1] - p[0]), w1 = A_(p[1] - p[0]), w3 = s * (p[3] - p[2]), r4 = s * (p[3] - p[4]) / w3; if (w1 && w3 > 0 && s * (p[2] - p[0]) > 0 && s * (p[3] - p[1]) > 0 && s * (p[4] - p[1]) > 0 && r4 >= 0.146 * (1 - tol) && r4 <= 0.786 * (1 + tol))
      out.push({ type: 'IMP', name: `Impulsion ${s > 0 ? '↑' : '↓'} : cibles de l'onde 5`, dir: s, pivots: [4, 3, 2, 1, 0].map(id), labels: [[id(4), '0'], [id(3), '1'], [id(2), '2'], [id(1), '3'], [id(0), '4']], bands: [0.618, 1].map(r => { const q = p[4] + s * w1 * r; return { lo: q, hi: q, label: 'onde 5 ' + r }; }) }); }
  }
  /* ABCD : A B C → zone de D (AB = CD ou 1,272 – 1,618 de BC) */
  if (T.abcd && m >= 3) {
    const A = px(2), B = px(1), C = px(0), s = sg(B - A), AB = A_(B - A), BC = A_(C - B); if (AB && sg(C - B) === -s && s * (C - A) > 0 && BC / AB >= 0.382 * (1 - tol) && BC / AB <= 0.886 * (1 + tol)) {
      const lvl = [C + s * AB, C + s * BC * 1.272, C + s * BC * 1.618], [lo, hi] = sortB(Math.min(...lvl), Math.max(...lvl));
      out.push({ type: 'ABCD', name: `ABCD ${s > 0 ? 'baissier' : 'haussier'} : zone de D`, dir: -s, pivots: [id(2), id(1), id(0)], labels: [[id(2), 'A'], [id(1), 'B'], [id(0), 'C']], bands: [{ lo, hi, label: 'D ? (AB=CD, 1,272–1,618 BC)' }] });
    }
  }
  /* WXY : W = ABC complète → zone de X ; W + X → cibles de Y */
  if (T.wxy) {
    if (m >= 4 && ZCm.abcAt(P, m - 4, tol, true)) { const w = ZCm.abcAt(P, m - 4, tol, true), p0 = px(3), C = px(0), W = A_(C - p0), sa = w.sa, [lo, hi] = sortB(C - sa * W * 1.0, C - sa * W * 0.382);
      out.push({ type: 'WXY', name: `WXY ${sa > 0 ? '↑' : '↓'} : zone de X (38 – 100 % de W)`, dir: sa, pivots: [id(3), id(2), id(1), id(0)], labels: [[id(0), 'W']], bands: [{ lo, hi, label: 'X ?' }] }); }
    if (m >= 5 && ZCm.abcAt(P, m - 5, tol, true)) { const w = ZCm.abcAt(P, m - 5, tol, true), p0 = px(4), C = px(1), Xp = px(0), W = A_(C - p0), sa = w.sa, x = A_(Xp - C) / W;
      if (sg(Xp - C) === -sa && x >= 0.382 * (1 - tol) && x <= 1.0 * (1 + tol)) out.push({ type: 'WXY', name: `WXY ${sa > 0 ? '↑' : '↓'} : cibles de Y`, dir: sa, pivots: [4, 3, 2, 1, 0].map(id), labels: [[id(1), 'W'], [id(0), 'X']], bands: [0.618, 1, 1.618].map(r => { const q = Xp + sa * W * r; return { lo: q, hi: q, label: 'Y ' + r }; }) }); }
  }
  return out;
}

/* Caractéristiques issues des zones FVG / order blocks, causales : à la bougie j on ne connaît que les zones formées (f ≤ j) et pas encore terminées (fin > j).
   Distance signée (clôture − bord de la zone la plus proche) / ATR, plafonnée à ±10 (10 = « pas de zone vivante »). Une colonne par sorte de zone et par sens. */
function zoneFeatures(o, h, l, c, atr, fv, ob) {
  const n = c.length, X = { o, h, l, c }, C = o.map((_, i) => ({ o: o[i], h: h[i], l: l[i], c: c[i] })), cols = [], names = [];
  const make = (label, zs, mode) => [1, -1].forEach(dir => {
    const L = zs.filter(z => z.dir === dir).map(z => Object.assign(z, { end: ZCm.endOf(X, z, mode) })), arr = new Float64Array(n).fill(NaN);
    for (let j = 0; j < n; j++) { const a = atr[j]; if (!(a > 0)) continue; let best = null;
      for (const z of L) { if (z.f > j) break; if (z.end >= 0 && z.end <= j) continue; const d = c[j] > z.top ? (c[j] - z.top) / a : c[j] < z.bot ? (c[j] - z.bot) / a : 0; if (best === null || Math.abs(d) < Math.abs(best)) best = d; }
      arr[j] = best === null ? 10 * dir : Math.max(-10, Math.min(10, best)); }
    cols.push(arr); names.push(label + (dir > 0 ? ' haussier' : ' baissier'));
  });
  if (fv && fv.on) make('FVG', IND.fvgZones(C, fv.gap), fv.mode);
  if (ob && ob.on) make('Order block', IND.orderBlocks(C, ob.disp), ob.mode);
  return { cols, names };
}
/* Vagues dans un scénario : on prolonge les derniers pivots réels (confirmés au point choisi) par les pivots de la trajectoire du scénario, puis on cherche les motifs de zones_calc.js
   (ABC, ABCD, harmoniques, WXY, impulsion, triangle) dont le dernier pivot est dans le scénario. Sans motif reconnu, les pivots du scénario reçoivent les lettres A, B, C, D, E...
   Unités : ATR, prix 0 = clôture du point choisi ; indice 0 = point choisi, 1 = première bougie du scénario. realP : [{i ≤ 0, price, hi}]. */
function scenarioWaves(cand, realP, tol, thr) {
  const zz = IND.zigzag(cand.map(x => x.h), cand.map(x => x.l), thr), comb = realP.map(p => ({ i: p.i, t: p.i, price: p.price, hi: p.hi, sc: false }));
  zz.forEach(p => { const sp = { i: 1 + p.i, t: 1 + p.i, price: p.price, hi: p.type === 'H', sc: true, k: p.i }, L = comb[comb.length - 1];
    if (L && L.hi === sp.hi) { if (sp.hi ? sp.price > L.price : sp.price < L.price) comb[comb.length - 1] = sp; } else comb.push(sp); });
  const own = comb.filter(p => p.sc); if (!own.length) return { labels: [], name: null };
  let best = null;
  try { ZCm.waves(comb, { tol, count: 3, types: { abc: true, abcd: true, harm: true, wxy: true, imp: true, tri: true } }).forEach(w => { const end = w.start + w.n - 1; if (end >= comb.length || !comb[end].sc) return; if (!best || w.n > best.n || (w.n === best.n && end > best.end)) best = Object.assign({ end }, w); }); } catch (e) { best = null; }
  let labels;
  if (best) labels = best.pts.filter(([q]) => comb[q] && comb[q].sc).map(([q, l]) => ({ k: comb[q].k, price: comb[q].price, hi: comb[q].hi, label: l }));
  else labels = own.slice(0, 6).map((p, q) => ({ k: p.k, price: p.price, hi: p.hi, label: 'ABCDEF'[q] }));
  return { labels, name: best ? best.name : null };
}
/* V dans un scénario : on colle la trajectoire du scénario (en prix) aux dernières bougies réelles, on cherche les V de zones_calc.js et on garde le dernier confirmé DANS le scénario
   (son creux ou sommet peut être dans la partie réelle). real : {o,h,l,c} (jusqu'au point choisi inclus), sc : [{o,h,l,c}] en prix. Retour : { name, label: {k (0 = 1re bougie du scénario), price, hi} } ou null. */
function scenarioV(real, sc, vo) {
  const L = Math.min(real.c.length, 80), s = real.c.length - L, cat = (key) => real[key].slice(s).concat(sc.map(x => x[key])), X = { o: cat('o'), h: cat('h'), l: cat('l'), c: cat('c') };
  const V = ZCm.detectV(X, vo).filter(v => v.j >= L && (vo.inv !== false || v.dir > 0)); if (!V.length) return null; const v = V[V.length - 1];
  return { name: v.name, label: { k: v.k - L, price: v.kPrice, hi: v.dir < 0, label: 'V' } };
}
/* Fibonacci. Causal : à la bougie j on ne connaît que la jambe A → B dont les deux pivots sont confirmés (conf ≤ j).
   Trois colonnes pour les analogues : position dans le repli (0 = B, 1 = retour sur A, < 0 = extension), sens de la jambe, écart en ATR au niveau le plus proche. */
function fibFeatures(h, l, c, atr, mult) {
  const n = c.length, zz = IND.zigzag(h, l, atr.map(v => nn(v) ? mult * v : null)).filter(p => !p.pending);
  const pos = new Float64Array(n).fill(NaN), dir = new Float64Array(n).fill(NaN), dist = new Float64Array(n).fill(NaN);
  for (let j = 0, k = -1, lv = null; j < n; j++) {
    while (k + 1 < zz.length && zz[k + 1].conf <= j) { k++; if (k >= 1) lv = IND.fibLevels(zz[k - 1].price, zz[k].price); }
    if (!lv || !(atr[j] > 0)) continue;
    const A = zz[k - 1].price, B = zz[k].price; if (A === B) continue;
    pos[j] = Math.max(-2, Math.min(3, IND.fibPosition(A, B, c[j]))); dir[j] = sg(B - A);
    let d = Infinity; lv.ret.concat(lv.ext).forEach(x => { const e = (c[j] - x.price) / atr[j]; if (A_(e) < A_(d)) d = e; });
    dist[j] = Math.max(-5, Math.min(5, d));
  }
  return { cols: [pos, dir, dist], names: ['Fibo position', 'Fibo sens', 'Fibo écart au niveau'] };
}
/* Niveaux à dessiner pour la jambe A → B (indices de pivots facultatifs) */
function fibProjection(A, B) {
  const lv = IND.fibLevels(A, B), line = (p, label) => ({ lo: p, hi: p, label }), [g1, g2] = sortB(B - (B - A) * 0.618, B - (B - A) * 0.65);
  return [{ lo: g1, hi: g2, label: 'repli 0,618–0,65' }]
    .concat(lv.ret.filter(x => [0.236, 0.382, 0.5, 0.786].includes(x.r)).map(x => line(x.price, 'repli ' + x.r)))
    .concat(lv.ext.filter(x => x.r > 1).map(x => line(x.price, 'ext ' + x.r)));
}
const API = { fibFeatures, fibProjection, scenarioV, trailZ, buildFeatures, analogs, labelScenario, projections, zoneFeatures, scenarioWaves };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.PC = API;
})(typeof window !== 'undefined' ? window : globalThis);
