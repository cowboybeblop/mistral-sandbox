/* Étude des 1000 + 1000 mouvements (phase 1, observation) — protocole : docs/MOUVEMENTS_PROTOCOLE.md (figé avant le premier lancement).
   Bougies 4h, top 30 de chaque année, 2020-2023 SEULEMENT (2024-2026 et les n° 31-100 restent cachés pour la validation).
   1. Mouvements : jambes ZigZag 4 ATR d'amplitude ≥ 8 ATR ; tirage de 1000 haussiers et 1000 baissiers (graine 20261213).
   2. Caractéristiques à la clôture de la bougie de départ, comparées aux « faux départs » (nouvel extrême de 20 bougies sans mouvement)
      et à des bougies au hasard : fréquence, lift, AUC.
   3. Démarrage (première clôture à 2 ATR du départ) et fin des mouvements.
   4. Bougies à fort pourcentage (corps ≥ 3 ATR) : ce qui suit, selon le contexte.
   5. Galeries SVG (pages HTML à photographier) et pages « à l'aveugle » (graphiques coupés à la bougie candidate).
   Usage : node study/mouvements_1000.js <dossier CSV 4h> <dossier docs> <dossier galeries> */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), U = require('./univers_top100.json');
const [DIR, DOCS, GAL] = process.argv.slice(2);
const Y0 = Date.UTC(2020, 0, 1) / 1000, Y1 = Date.UTC(2024, 0, 1) / 1000, ZZ = 4, MINAMP = 8, nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
let seed = 20261213; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = (Z, n) => { const z = Z.slice(), o = []; while (o.length < n && z.length) o.push(z.splice(Math.floor(rnd() * z.length), 1)[0]); return o; };
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const inObs = (t) => t >= Y0 && t < Y1;

/* ---------- chargement et indicateurs ---------- */
const M = {};
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('-4h.csv'))) {
  const sym = f.split('-')[0], r = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0);
  if (r.length < 600) continue;
  const t = r.map(x => x[0]), o = r.map(x => x[1]), h = r.map(x => x[2]), l = r.map(x => x[3]), c = r.map(x => x[4]), v = r.map(x => x[5]), tb = r.map(x => x[6]);
  if (!t.some(x => inObs(x) && rankOf(sym, x) && rankOf(sym, x) <= 30)) continue;
  const A = IND.atr(h, l, c, 14), cs = r.map(x => ({ o: x[1], h: x[2], l: x[3], c: x[4] }));
  const m = { sym, t, o, h, l, c, v, tb, A, n: c.length,
    e200: IND.ema(c, 200), e50: IND.ema(c, 50), bb: IND.bbands(c, 20, 2), rsi: IND.rsi(c, 14), vs: IND.sma(v, 20), adx: IND.adx(h, l, c, 14).adx,
    st: IND.supertrend(h, l, c, 10, 3).dir, ichi: IND.ichimoku(h, l, c, 9, 26, 52, 26), pd: IND.pivotsDaily(t, h, l, c),
    zz: IND.zigzag(h, l, A.map(a => nn(a) ? a * ZZ : null)), pat: {} };
  const endOf = (z) => { for (let j = z.f + 1; j < m.n; j++) if (z.dir > 0 ? c[j] < z.bot : c[j] > z.top) return j; return m.n; };   // fin de vie : clôture au-delà du bord lointain
  m.fvg = IND.fvgZones(cs, 0.3).map(z => Object.assign(z, { end: endOf(z) }));
  m.ob = IND.orderBlocks(cs, 1.5).map(z => Object.assign(z, { end: endOf(z) }));
  IND.patterns(r.map(x => ({ open: x[1], high: x[2], low: x[3], close: x[4] }))).forEach(p => (m.pat[p.i] = m.pat[p.i] || []).push(p));
  // largeur de Bollinger en centile sur 250 bougies
  m.bwp = new Array(m.n).fill(null); for (let i = 270; i < m.n; i++) { let b = 0, k = 0; for (let q = i - 250; q < i; q++) if (nn(m.bb.bw[q])) { k++; if (m.bb.bw[q] < m.bb.bw[i]) b++; } m.bwp[i] = k ? b / k : null; }
  m.idx = new Map(t.map((x, i) => [x, i]));
  M[sym] = m;
}
const BTC = M.BTCUSDT;
console.log(`cryptos chargées : ${Object.keys(M).length}`);

/* ---------- caractéristiques à la clôture de la bougie i, orientées dans le sens s du mouvement attendu ---------- */
// s = +1 : on attend une hausse (le prix vient de faire un plus bas) ; s = -1 : l'inverse. « bas » = côté opposé au mouvement attendu.
function volProfile(m, a, b) {   // profil de volume des bougies a..b : POC, bas et haut de la zone de valeur (70 %)
  let lo = Infinity, hi = -Infinity; for (let q = a; q <= b; q++) { lo = Math.min(lo, m.l[q]); hi = Math.max(hi, m.h[q]); }
  const N = 40, bins = new Array(N).fill(0), w = (hi - lo) / N || 1; for (let q = a; q <= b; q++) { const tp = (m.h[q] + m.l[q] + m.c[q]) / 3; bins[Math.min(N - 1, Math.floor((tp - lo) / w))] += m.v[q]; }
  let p = 0; for (let k = 1; k < N; k++) if (bins[k] > bins[p]) p = k; const tot = bins.reduce((x, y) => x + y, 0); let L = p, H = p, acc = bins[p];
  while (acc < 0.7 * tot && (L > 0 || H < N - 1)) { const dl = L > 0 ? bins[L - 1] : -1, dh = H < N - 1 ? bins[H + 1] : -1; if (dh >= dl) { H++; acc += bins[H]; } else { L--; acc += bins[L]; } }
  return { poc: lo + (p + 0.5) * w, val: lo + L * w, vah: lo + (H + 1) * w };
}
function lastLeg(m, i, s) {   // dernière jambe ZigZag confirmée à la clôture de i, dans le sens s (s > 0 : jambe haussière bas → haut, que le prix est en train de corriger)
  let B = null, A = null; for (let q = m.zz.length - 1; q >= 1; q--) { const p = m.zz[q]; if (p.pending || !(p.conf <= i)) continue; if (s > 0 ? p.type === 'H' : p.type === 'L') { B = p; A = m.zz[q - 1]; break; } }
  return A && B ? { A, B } : null;
}
function feat(m, i, s) {
  const { o, h, l, c, v, A } = m, a = A[i]; if (!nn(a) || i < 300) return null;
  const lowS = (q) => s > 0 ? l[q] : h[q], hiS = (q) => s > 0 ? h[q] : l[q];
  let ext20 = s > 0 ? Infinity : -Infinity, far20 = s > 0 ? -Infinity : Infinity; for (let q = i - 20; q < i; q++) { ext20 = s > 0 ? Math.min(ext20, l[q]) : Math.max(ext20, h[q]); far20 = s > 0 ? Math.max(far20, h[q]) : Math.min(far20, l[q]); }
  const rng = h[i] - l[i] || 1e-12, body = Math.abs(c[i] - o[i]), wickBack = s > 0 ? Math.min(o[i], c[i]) - l[i] : h[i] - Math.max(o[i], c[i]);
  const F = {};
  F.nouvelExtreme20 = s * (ext20 - lowS(i)) > 0;                                 // nouveau plus bas (plus haut) de 20 bougies
  F.balayageReprise = F.nouvelExtreme20 && s * (c[i] - ext20) > 0;               // balayage de liquidité : mèche sous le plus bas de 20, clôture au-dessus
  F.mecheRejet = wickBack / rng;                                                 // part de la mèche côté rejet
  F.corpsSens = s * (c[i] - o[i]) / a;                                           // corps dans le sens attendu (ATR)
  F.chute20 = s * (far20 - c[i]) / a;                                            // ampleur de la baisse des 20 dernières bougies (ATR)
  F.var7j = -s * (c[i] / c[i - 42] - 1) * 100;                                   // baisse sur 7 jours (%, positif = le prix a reculé contre le mouvement attendu)
  F.rsi = s > 0 ? m.rsi[i] : 100 - m.rsi[i];                                     // RSI orienté (bas = survente avant une hausse)
  F.bbPos = nn(m.bb.pb[i]) ? (s > 0 ? m.bb.pb[i] : 1 - m.bb.pb[i]) : null;      // position dans Bollinger 20 × 2 (0 = bande basse)
  F.horsBande = nn(m.bb.pb[i]) && F.bbPos < 0;
  F.largeurBB = m.bwp[i];                                                        // centile de la largeur des bandes (compression basse)
  F.ema200 = s * (c[i] - m.e200[i]) / a;                                          // au-dessus (+) / sous (−) l'EMA 200, en ATR, orienté
  F.pente200 = s * (m.e200[i] / m.e200[i - 30] - 1) * 100;
  F.adx = m.adx[i];
  F.volR = m.vs[i - 1] > 0 ? v[i] / m.vs[i - 1] : null;
  F.acheteurs = v[i] > 0 ? (s > 0 ? m.tb[i] / v[i] : 1 - m.tb[i] / v[i]) : null; // part du volume agresseur dans le sens attendu
  F.supertrendSens = m.st[i] === s;
  const sa = m.ichi.spanA[i], sb = m.ichi.spanB[i]; F.nuage = nn(sa) && nn(sb) ? (s * (c[i] - Math.max(sa, sb)) > 0 && s * (c[i] - Math.min(sa, sb)) > 0 ? 'au-delà, côté du mouvement' : s * (c[i] - Math.max(sa, sb)) < 0 && s * (c[i] - Math.min(sa, sb)) < 0 ? 'de l’autre côté' : 'dedans') : null;
  // FVG et order blocks actifs (créés avant i, pas encore invalidés) dans le sens attendu, que la bougie i vient toucher
  const touch = (Z) => Z.some(z => z.dir === s && z.f < i && z.f >= i - 150 && z.end >= i && (s > 0 ? l[i] <= z.top && h[i] >= z.bot : h[i] >= z.bot && l[i] <= z.top));
  F.toucheFVG = touch(m.fvg); F.toucheOB = touch(m.ob);
  F.fvgCree = m.fvg.some(z => z.f === i && z.dir === s);                         // la bougie i ferme un FVG dans le sens attendu
  F.fvgContreProche = (() => { let d = null; for (const z of m.fvg) if (z.dir === -s && z.f < i && z.f >= i - 150 && z.end >= i) { const dd = s > 0 ? (z.bot - c[i]) / a : (c[i] - z.top) / a; if (dd > 0 && (d === null || dd < d)) d = dd; } return d; })();   // distance au FVG opposé (cible) le plus proche
  // Fibonacci de la dernière jambe confirmée dans le sens attendu : où en est la correction
  const lg = lastLeg(m, i, s); F.fibRetrace = lg ? (lg.B.price - lowS(i)) / (lg.B.price - lg.A.price) : null;
  F.fibZone = F.fibRetrace === null ? null : F.fibRetrace < 0.382 ? '< 0,382' : F.fibRetrace < 0.618 ? '0,382-0,618' : F.fibRetrace <= 0.786 ? '0,618-0,786 (poche dorée)' : F.fibRetrace <= 1 ? '0,786-1' : '> 1 (sous le départ)';
  // divergence RSI : extrême plus bas que l'extrême des 5-30 bougies précédentes, mais RSI moins extrême
  { let qq = -1; for (let q = i - 30; q <= i - 5; q++) if (qq < 0 || s * (lowS(qq) - lowS(q)) > 0) qq = q; F.divergenceRSI = qq > 0 && s * (lowS(qq) - lowS(i)) > 0 && s * (m.rsi[i] - m.rsi[qq]) > 3; }
  const vp = volProfile(m, i - 100, i - 1); F.profilVol = s * (c[i] - vp.val) < 0 && s * (c[i] - vp.vah) < 0 ? 'sous la zone de valeur' : s * (c[i] - vp.vah) > 0 && s * (c[i] - vp.val) > 0 ? 'au-dessus de la zone de valeur' : 'dans la zone de valeur';
  F.distPOC = s * (vp.poc - c[i]) / a;
  const S1 = s > 0 ? m.pd.S1[i] : m.pd.R1[i]; F.pivotS1 = nn(S1) && s * (lowS(i) - S1) <= 0;   // la bougie a touché S1 (R1 pour un mouvement baissier)
  const P = m.pat[i] || []; F.chandelier = P.some(p => p.dir === s) ? 'figure ' + (s > 0 ? 'haussière' : 'baissière') : P.some(p => p.dir === -s) ? 'figure contraire' : 'aucune';
  const bi = BTC.idx.get(m.t[i]); F.btc7j = bi !== undefined && bi >= 42 ? s * (BTC.c[bi] / BTC.c[bi - 42] - 1) * 100 : null; F.btcEma200 = bi !== undefined ? s * (BTC.c[bi] - BTC.e200[bi]) > 0 : null;
  F.heure = new Date(m.t[i] * 1000).getUTCHours(); F.weekend = [0, 6].includes(new Date(m.t[i] * 1000).getUTCDay());
  return F;
}

/* ---------- 1. mouvements ---------- */
const legs = { 1: [], '-1': [] };
for (const m of Object.values(M)) for (let q = 1; q < m.zz.length; q++) {
  const a = m.zz[q - 1], b = m.zz[q]; if (b.pending || !inObs(m.t[a.i])) continue; const rk = rankOf(m.sym, m.t[a.i]); if (!rk || rk > 30) continue;
  const s = b.type === 'H' ? 1 : -1, amp = s * (b.price - a.price) / m.A[a.i]; if (!(amp >= MINAMP) || a.i < 300) continue;
  legs[s].push({ m, s, i: a.i, j: b.i, amp, pct: Math.abs(b.price / a.price - 1) * 100, dur: b.i - a.i, rk, conf: a.conf, endConf: b.conf, prevStart: q >= 2 ? m.zz[q - 2] : null });
}
const MV = { 1: pick(legs[1], 1000), '-1': pick(legs[-1], 1000) };
const startSet = new Set(); for (const s of [1, -1]) legs[s].forEach(L => { for (let d = -2; d <= 2; d++) startSet.add(`${L.m.sym}|${L.i + d}|${s}`); });
// témoins
const FAUX = { 1: [], '-1': [] }, HAS = { 1: [], '-1': [] };
for (const m of Object.values(M)) for (let i = 300; i < m.n - 60; i++) {
  if (!inObs(m.t[i])) continue; const rk = rankOf(m.sym, m.t[i]); if (!rk || rk > 30) continue;
  for (const s of [1, -1]) {
    let ext = s > 0 ? Infinity : -Infinity; for (let q = i - 20; q < i; q++) ext = s > 0 ? Math.min(ext, m.l[q]) : Math.max(ext, m.h[q]);
    if (s * (ext - (s > 0 ? m.l[i] : m.h[i])) > 0 && !startSet.has(`${m.sym}|${i}|${s}`)) FAUX[s].push({ m, i, s, rk });
    if (rnd() < 0.004) HAS[s].push({ m, i, s, rk });
  }
}
const nFauxTot = { 1: FAUX[1].length, '-1': FAUX[-1].length };
for (const s of [1, -1]) { FAUX[s] = pick(FAUX[s], 3000); HAS[s] = pick(HAS[s], 3000); }
console.log(`jambes ≥ ${MINAMP} ATR : ${legs[1].length} haussières, ${legs[-1].length} baissières ; faux départs : ${nFauxTot[1]} / ${nFauxTot[-1]}`);

const featAll = (Z, key) => Z.map(z => Object.assign(z, { F: feat(z.m, key ? z[key] : z.i, z.s) })).filter(z => z.F);
for (const s of [1, -1]) { MV[s] = featAll(MV[s]); FAUX[s] = featAll(FAUX[s]); HAS[s] = featAll(HAS[s]); }

/* ---------- statistiques ---------- */
const pc = (x, d = 0) => (x * 100).toFixed(d) + ' %', f2 = (x, d = 2) => nn(x) ? x.toFixed(d) : '—';
function auc(a, b) {   // P(x_a > x_b), a = mouvements, b = témoins
  const A = a.filter(nn).sort((x, y) => x - y), B = b.filter(nn).sort((x, y) => x - y); if (!A.length || !B.length) return null;
  let k = 0, s = 0; for (const x of A) { while (k < B.length && B[k] < x) k++; let e = k; while (e < B.length && B[e] === x) e++; s += k + (e - k) / 2; } return s / (A.length * B.length);
}
const med = (a) => { const z = a.filter(nn).sort((x, y) => x - y); return z.length ? z[z.length >> 1] : null; };
const q = (a, p) => { const z = a.filter(nn).sort((x, y) => x - y); return z.length ? z[Math.floor(p * (z.length - 1))] : null; };
const BIN = ['nouvelExtreme20', 'balayageReprise', 'horsBande', 'supertrendSens', 'toucheFVG', 'toucheOB', 'fvgCree', 'divergenceRSI', 'pivotS1', 'btcEma200', 'weekend'];
const CONT = ['mecheRejet', 'corpsSens', 'chute20', 'var7j', 'rsi', 'bbPos', 'largeurBB', 'ema200', 'pente200', 'adx', 'volR', 'acheteurs', 'fvgContreProche', 'fibRetrace', 'distPOC', 'btc7j', 'heure'];
const CAT = ['nuage', 'fibZone', 'profilVol', 'chandelier'];
const LIB = { nouvelExtreme20: 'Nouvel extrême de 20 bougies', balayageReprise: 'Balayage du plus bas de 20 puis clôture au-dessus', horsBande: 'Clôture hors de Bollinger 20 × 2', supertrendSens: 'Supertrend déjà dans le sens', toucheFVG: 'Touche un FVG actif dans le sens', toucheOB: 'Touche un order block actif dans le sens', fvgCree: 'La bougie ferme un FVG dans le sens', divergenceRSI: 'Divergence RSI', pivotS1: 'Touche le pivot journalier S1 (R1)', btcEma200: 'BTC du bon côté de son EMA 200', weekend: 'Week-end',
  mecheRejet: 'Mèche de rejet (part de la bougie)', corpsSens: 'Corps dans le sens (ATR)', chute20: 'Recul des 20 dernières bougies (ATR)', var7j: 'Recul sur 7 jours (%)', rsi: 'RSI orienté (bas = survente)', bbPos: 'Position dans Bollinger (0 = bande basse)', largeurBB: 'Largeur des bandes (centile 250)', ema200: 'Distance à l’EMA 200 (ATR, orientée)', pente200: 'Pente de l’EMA 200 sur 30 bougies (%)', adx: 'ADX', volR: 'Volume / moyenne 20', acheteurs: 'Part agresseur dans le sens', fvgContreProche: 'Distance au FVG opposé le plus proche (ATR)', fibRetrace: 'Retracement de la jambe précédente', distPOC: 'Distance au POC 100 bougies (ATR)', btc7j: 'BTC sur 7 jours dans le sens (%)', heure: 'Heure UTC',
  nuage: 'Nuage Ichimoku', fibZone: 'Zone de Fibonacci', profilVol: 'Profil de volume (100 bougies)', chandelier: 'Chandelier' };
const out = []; const P = (x) => out.push(x);
const R = { date: new Date().toISOString().slice(0, 10), legs: { up: legs[1].length, dn: legs[-1].length }, faux: nFauxTot };

P('# Étude des 1000 + 1000 mouvements — phase 1 : observation (2020-2023)\n');
P('Protocole figé avant le premier lancement : `MOUVEMENTS_PROTOCOLE.md`. Script : `study/mouvements_1000.js`. Bougies 4h Binance spot, top 30 de chaque année, **2020-2023 seulement** (2024-2026 et les n° 31-100 restent cachés pour la validation).\n');
P('@@ENBREF@@\n');
P(`## 1. Les mouvements\n\nZigZag 4 ATR ; un mouvement = jambe d’au moins ${MINAMP} ATR. Il y en a ${legs[1].length} haussiers et ${legs[-1].length} baissiers sur 2020-2023 ; on en tire 1000 de chaque au hasard.\n`);
P('| | Haussiers | Baissiers |\n|---|---|---|');
const ms = (s, fn) => fn(MV[s]);
P(`| Amplitude médiane (ATR) | ${f2(med(MV[1].map(z => z.amp)), 1)} | ${f2(med(MV[-1].map(z => z.amp)), 1)} |`);
P(`| Amplitude médiane (%) | ${f2(med(MV[1].map(z => z.pct)), 1)} % | ${f2(med(MV[-1].map(z => z.pct)), 1)} % |`);
P(`| Amplitude 25 % / 75 % (ATR) | ${f2(q(MV[1].map(z => z.amp), .25), 1)} / ${f2(q(MV[1].map(z => z.amp), .75), 1)} | ${f2(q(MV[-1].map(z => z.amp), .25), 1)} / ${f2(q(MV[-1].map(z => z.amp), .75), 1)} |`);
P(`| Durée médiane (bougies 4h) | ${med(MV[1].map(z => z.dur))} (${f2(med(MV[1].map(z => z.dur)) / 6, 1)} j) | ${med(MV[-1].map(z => z.dur))} (${f2(med(MV[-1].map(z => z.dur)) / 6, 1)} j) |`);
P(`| Départ confirmé par le ZigZag après (bougies) | ${med(MV[1].map(z => z.conf - z.i))} | ${med(MV[-1].map(z => z.conf - z.i))} |`);
P(`| Part de l’amplitude déjà faite à la confirmation | ${pc(med(MV[1].map(z => z.s * (z.m.c[z.conf] - (z.s > 0 ? z.m.l[z.i] : z.m.h[z.i])) / z.m.A[z.i] / z.amp)))} | ${pc(med(MV[-1].map(z => z.s * (z.m.c[z.conf] - (z.s > 0 ? z.m.l[z.i] : z.m.h[z.i])) / z.m.A[z.i] / z.amp)))} |`);
P('');

P('## 2. La bougie de départ, comparée aux faux départs et au hasard\n');
P('*Faux départs* : bougies qui font un nouveau plus bas (pour une hausse) ou plus haut (pour une baisse) de 20 bougies, comme un vrai départ, mais sans mouvement ≥ 8 ATR qui part de là (± 2 bougies). *Hasard* : bougies quelconques, même crypto et même année. **Lift** = fréquence chez les départs / fréquence chez les faux départs (1 = aucune information ; > 1,5 commence à être intéressant). **AUC** : probabilité qu’un départ ait une valeur plus haute qu’un faux départ (0,5 = aucune information).\n');
P('Attention au recul : le départ est, par construction, le point le plus bas de la jambe. Tout ce qui décrit « le prix est au plus bas » y est automatique ; seul l’écart avec les faux départs (qui sont aussi des plus bas) compte.\n');
R.bin = {}; R.cont = {}; R.cat = {};
P('### Caractéristiques oui / non\n\n| Caractéristique | Départs ↑ | Faux départs ↑ | Hasard ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Hasard ↓ | Lift ↓ |\n|---|---|---|---|---|---|---|---|---|');
for (const k of BIN) { const fr = (Z) => Z.filter(z => z.F[k] === true).length / Z.filter(z => z.F[k] !== null).length; const row = [1, -1].map(s => { const a = fr(MV[s]), b = fr(FAUX[s]), c = fr(HAS[s]); return { a, b, c, lift: b > 0 ? a / b : null }; }); R.bin[k] = row;
  P(`| ${LIB[k]} | ${pc(row[0].a)} | ${pc(row[0].b)} | ${pc(row[0].c)} | **${f2(row[0].lift)}** | ${pc(row[1].a)} | ${pc(row[1].b)} | ${pc(row[1].c)} | **${f2(row[1].lift)}** |`); }
P('\n### Mesures continues (médianes et AUC départs contre faux départs)\n\n| Mesure | Départs ↑ | Faux ↑ | Hasard ↑ | AUC ↑ | Départs ↓ | Faux ↓ | Hasard ↓ | AUC ↓ |\n|---|---|---|---|---|---|---|---|---|');
for (const k of CONT) { const row = [1, -1].map(s => ({ a: med(MV[s].map(z => z.F[k])), b: med(FAUX[s].map(z => z.F[k])), c: med(HAS[s].map(z => z.F[k])), auc: auc(MV[s].map(z => z.F[k]), FAUX[s].map(z => z.F[k])) })); R.cont[k] = row;
  P(`| ${LIB[k]} | ${f2(row[0].a)} | ${f2(row[0].b)} | ${f2(row[0].c)} | **${f2(row[0].auc)}** | ${f2(row[1].a)} | ${f2(row[1].b)} | ${f2(row[1].c)} | **${f2(row[1].auc)}** |`); }
P('\n### Catégories (répartition et lift contre les faux départs)\n');
for (const k of CAT) { const vals = [...new Set([...MV[1], ...MV[-1], ...FAUX[1], ...FAUX[-1]].map(z => z.F[k]).filter(x => x !== null))].sort();
  P(`**${LIB[k]}**\n\n| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |\n|---|---|---|---|---|---|---|`); R.cat[k] = {};
  for (const v of vals) { const fr = (Z) => Z.filter(z => z.F[k] === v).length / Z.filter(z => z.F[k] !== null).length; const row = [1, -1].map(s => ({ a: fr(MV[s]), b: fr(FAUX[s]) })); R.cat[k][v] = row;
    P(`| ${v} | ${pc(row[0].a)} | ${pc(row[0].b)} | **${f2(row[0].a / row[0].b)}** | ${pc(row[1].a)} | ${pc(row[1].b)} | **${f2(row[1].a / row[1].b)}** |`); }
  P(''); }

/* ---------- 2 bis. caractéristiques combinées : taux de vrais départs parmi les candidats (tous les nouveaux extrêmes de 20 bougies) ---------- */
// Base : parmi les nouveaux extrêmes de 20 bougies, quelle part est le départ d'un mouvement ≥ 8 ATR ? (estimé sur tous les candidats, sans échantillon)
P('### Combien de nouveaux extrêmes de 20 bougies deviennent un départ ?\n');
const CAND = { 1: [], '-1': [] };
for (const m of Object.values(M)) for (let i = 300; i < m.n - 60; i++) { if (!inObs(m.t[i])) continue; const rk = rankOf(m.sym, m.t[i]); if (!rk || rk > 30) continue;
  for (const s of [1, -1]) { let ext = s > 0 ? Infinity : -Infinity; for (let q2 = i - 20; q2 < i; q2++) ext = s > 0 ? Math.min(ext, m.l[q2]) : Math.max(ext, m.h[q2]); if (s * (ext - (s > 0 ? m.l[i] : m.h[i])) > 0) CAND[s].push({ m, i, s, rk, ok: startSet.has(`${m.sym}|${i}|${s}`) }); } }
const base = (s) => CAND[s].filter(z => z.ok).length / CAND[s].length;
P(`Parmi les ${CAND[1].length} nouveaux plus bas de 20 bougies, **${pc(base(1), 1)}** sont (à ± 2 bougies) le départ d’une hausse ≥ 8 ATR ; parmi les ${CAND[-1].length} nouveaux plus hauts, **${pc(base(-1), 1)}** le départ d’une baisse ≥ 8 ATR. Un signal de retournement doit faire nettement mieux que ces taux de base.\n`);
R.base = { up: base(1), dn: base(-1) };
// taux de départ selon quelques combinaisons (calculées sur tous les candidats)
const CF = []; for (const s of [1, -1]) { const Z = pick(CAND[s].filter(z => !z.ok), 15000).concat(CAND[s].filter(z => z.ok)); Z.forEach(z => { z.F = feat(z.m, z.i, z.s); }); CF[s] = { Z: Z.filter(z => z.F), w: (CAND[s].length - CAND[s].filter(z => z.ok).length) / Math.min(15000, CAND[s].filter(z => !z.ok).length) }; }
const rate = (s, fn) => { let ok = 0, all = 0; for (const z of CF[s].Z) if (fn(z.F)) { const w = z.ok ? 1 : CF[s].w; all += w; if (z.ok) ok++; } return { rate: all ? ok / all : null, n: Math.round(all) }; };
const COMBOS = [
  ['Tous les candidats', F => true],
  ['Balayage + reprise (clôture au-dessus du plus bas de 20)', F => F.balayageReprise],
  ['Balayage + reprise + mèche de rejet ≥ 50 %', F => F.balayageReprise && F.mecheRejet >= 0.5],
  ['Touche un FVG actif dans le sens', F => F.toucheFVG], ['Touche un order block actif', F => F.toucheOB],
  ['Poche dorée de Fibonacci (0,618-0,786)', F => F.fibZone && F.fibZone.startsWith('0,618')],
  ['Divergence RSI', F => F.divergenceRSI], ['Divergence RSI + balayage + reprise', F => F.divergenceRSI && F.balayageReprise],
  ['Hors bande + volume ≥ 2×', F => F.horsBande && F.volR >= 2], ['Recul 7 jours ≥ 20 %', F => F.var7j >= 20], ['Recul 7 jours ≥ 20 % + balayage + reprise', F => F.var7j >= 20 && F.balayageReprise],
  ['Du bon côté de l’EMA 200 (correction dans une tendance)', F => F.ema200 > 0], ['Du bon côté de l’EMA 200 + balayage + reprise', F => F.ema200 > 0 && F.balayageReprise],
  ['Poche dorée + du bon côté de l’EMA 200', F => F.fibZone && F.fibZone.startsWith('0,618') && F.ema200 > 0],
  ['Poche dorée + balayage + reprise', F => F.fibZone && F.fibZone.startsWith('0,618') && F.balayageReprise],
  ['FVG ou OB touché + balayage + reprise', F => (F.toucheFVG || F.toucheOB) && F.balayageReprise],
  ['Figure de chandelier dans le sens', F => F.chandelier.startsWith('figure ') && !F.chandelier.includes('contraire')],
  ['Compression (largeur des bandes < 20e centile)', F => F.largeurBB < 0.2],
  ['Sous la zone de valeur du profil de volume', F => F.profilVol === 'sous la zone de valeur'],
];
P('| Situation à la clôture | Candidats ↑ | Taux de départ ↑ | Candidats ↓ | Taux de départ ↓ |\n|---|---|---|---|---|'); R.combos = [];
for (const [nm, fn] of COMBOS) { const a = rate(1, fn), b = rate(-1, fn); R.combos.push({ nm, up: a, dn: b }); P(`| ${nm} | ${a.n} | ${a.rate === null ? '—' : pc(a.rate, 1)} | ${b.n} | ${b.rate === null ? '—' : pc(b.rate, 1)} |`); }
P('');

/* ---------- 3. démarrage et fin ---------- */
P('## 3. Comment les mouvements démarrent et finissent\n');
// démarrage : première clôture à ≥ 2 ATR du point de départ
const ign = (z) => { const { m, s, i } = z, base0 = s > 0 ? m.l[i] : m.h[i]; for (let j = i; j <= z.j; j++) if (s * (m.c[j] - base0) >= 2 * m.A[i]) return j; return null; };
const IG = { 1: [], '-1': [] }; for (const s of [1, -1]) for (const z of MV[s]) { const j = ign(z); if (j === null) continue; const { m } = z, a = m.A[z.i];
  const big = Math.max(...[0, 1, 2, 3, 4, 5].map(d => j - d >= z.i ? s * (m.c[j - d] - m.o[j - d]) / m.A[j - d - 1] : -9));
  let fr = -Infinity, fq = -1; for (let q2 = z.i - 1; q2 >= z.i - 40; q2--) { // dernier sommet de structure (fractal 2) avant le départ, côté opposé
    if (q2 >= 2 && q2 + 2 < z.i && (s > 0 ? m.h[q2] > m.h[q2 - 1] && m.h[q2] > m.h[q2 - 2] && m.h[q2] > m.h[q2 + 1] && m.h[q2] > m.h[q2 + 2] : m.l[q2] < m.l[q2 - 1] && m.l[q2] < m.l[q2 - 2] && m.l[q2] < m.l[q2 + 1] && m.l[q2] < m.l[q2 + 2])) { fq = q2; fr = s > 0 ? m.h[q2] : m.l[q2]; break; } }
  let bos = null; if (fq >= 0) for (let q2 = z.i + 1; q2 <= z.j; q2++) if (s * (m.c[q2] - fr) > 0) { bos = q2; break; }
  IG[s].push({ z, j, nb: j - z.i, done: s * (m.c[j] - (s > 0 ? m.l[z.i] : m.h[z.i])) / a / z.amp, rest: s * ((s > 0 ? m.h[z.j] : m.l[z.j]) - m.c[j]) / a, big, fvg: m.fvg.some(f => f.dir === s && f.f > z.i && f.f <= j), volR: Math.max(...Array.from({ length: j - z.i + 1 }, (_, d) => m.v[z.i + d] / m.vs[z.i + d - 1])),
    bosNb: bos === null ? null : bos - z.i, bosDone: bos === null ? null : s * (m.c[bos] - (s > 0 ? m.l[z.i] : m.h[z.i])) / a / z.amp, bosRest: bos === null ? null : s * ((s > 0 ? m.h[z.j] : m.l[z.j]) - m.c[bos]) / a }); }
P('**Démarrage** : première clôture à au moins 2 ATR du point de départ.\n\n| | Haussiers | Baissiers |\n|---|---|---|');
const igRow = (lab, fn, fmt) => P(`| ${lab} | ${fmt(fn(IG[1]))} | ${fmt(fn(IG[-1]))} |`);
igRow('Bougies après le départ (médiane)', Z => med(Z.map(x => x.nb)), x => x);
igRow('Part du mouvement déjà faite', Z => med(Z.map(x => x.done)), x => pc(x));
igRow('Reste à faire (médiane, ATR)', Z => med(Z.map(x => x.rest)), x => f2(x, 1));
igRow('Une bougie de corps ≥ 2 ATR dans le sens pendant le démarrage', Z => Z.filter(x => x.big >= 2).length / Z.length, x => pc(x));
igRow('Un FVG dans le sens créé pendant le démarrage', Z => Z.filter(x => x.fvg).length / Z.length, x => pc(x));
igRow('Un volume ≥ 2× la moyenne pendant le démarrage', Z => Z.filter(x => x.volR >= 2).length / Z.length, x => pc(x));
igRow('Cassure de structure (clôture au-delà du dernier sommet fractal) pendant le mouvement', Z => Z.filter(x => x.bosNb !== null).length / Z.length, x => pc(x));
igRow('… bougies après le départ (médiane)', Z => med(Z.map(x => x.bosNb)), x => x);
igRow('… part du mouvement déjà faite à la cassure', Z => med(Z.map(x => x.bosDone)), x => pc(x));
igRow('… reste à faire après la cassure (médiane, ATR)', Z => med(Z.map(x => x.bosRest)), x => f2(x, 1));
P('');
R.ign = { up: IG[1].length, dn: IG[-1].length };
// fin : extension par rapport à la jambe précédente, RSI, bandes, volume, au point d'arrivée — comparé à des bougies prises au milieu des mouvements
P('**Fin des mouvements** : au point d’arrivée (le plus haut d’une hausse, le plus bas d’une baisse), comparé à une bougie tirée au hasard au milieu du même mouvement.\n');
const endF = (z, j) => { const { m, s } = z, A0 = z.prevStart; const ext = A0 ? s * ((s > 0 ? m.h[j] : m.l[j]) - (s > 0 ? m.l[z.i] : m.h[z.i])) / Math.abs(A0.price - (s > 0 ? m.l[z.i] : m.h[z.i])) : null;
  return { ext, rsi: s > 0 ? m.rsi[j] : 100 - m.rsi[j], bb: nn(m.bb.pb[j]) ? (s > 0 ? m.bb.pb[j] : 1 - m.bb.pb[j]) : null, volR: m.v[j] / m.vs[j - 1], ema: s * (m.c[j] - m.e200[j]) / m.A[j], meche: (s > 0 ? m.h[j] - Math.max(m.o[j], m.c[j]) : Math.min(m.o[j], m.c[j]) - m.l[j]) / ((m.h[j] - m.l[j]) || 1e-12) }; };
P('| Mesure (médiane) | Fin ↑ | Milieu ↑ | AUC ↑ | Fin ↓ | Milieu ↓ | AUC ↓ |\n|---|---|---|---|---|---|---|');
const EN = {}; for (const s of [1, -1]) { EN[s] = { fin: MV[s].map(z => endF(z, z.j)), mil: MV[s].map(z => endF(z, z.i + 1 + Math.floor(rnd() * Math.max(1, z.j - z.i - 1)))) }; }
for (const [k, lab] of [['ext', 'Taille / jambe précédente (extension de Fibonacci)'], ['rsi', 'RSI orienté'], ['bb', 'Position dans Bollinger (1 = bande du sens)'], ['volR', 'Volume / moyenne 20'], ['ema', 'Distance à l’EMA 200 (ATR)'], ['meche', 'Mèche côté sens (part de la bougie)']])
  P(`| ${lab} | ${f2(med(EN[1].fin.map(x => x[k])))} | ${f2(med(EN[1].mil.map(x => x[k])))} | ${f2(auc(EN[1].fin.map(x => x[k]), EN[1].mil.map(x => x[k])))} | ${f2(med(EN[-1].fin.map(x => x[k])))} | ${f2(med(EN[-1].mil.map(x => x[k])))} | ${f2(auc(EN[-1].fin.map(x => x[k]), EN[-1].mil.map(x => x[k])))} |`);
const extD = (s) => { const Z = EN[s].fin.map(x => x.ext).filter(nn); return [[0, 1], [1, 1.272], [1.272, 1.618], [1.618, 2.618], [2.618, 1e9]].map(([a, b]) => pc(Z.filter(x => x >= a && x < b).length / Z.length)).join(' · '); };
P(`\nRépartition de l’extension finale (< 1 · 1-1,272 · 1,272-1,618 · 1,618-2,618 · > 2,618) : hausses ${extD(1)} ; baisses ${extD(-1)}.\n`);

/* ---------- 4. bougies à fort pourcentage ---------- */
P('## 4. Bougies à fort pourcentage (corps ≥ 3 ATR)\n');
const BIGC = [], RANDC = [];
for (const m of Object.values(M)) for (let i = 300; i < m.n - 31; i++) { if (!inObs(m.t[i])) continue; const rk = rankOf(m.sym, m.t[i]); if (!rk || rk > 30) continue;
  const a = m.A[i - 1], body = m.c[i] - m.o[i], s = Math.sign(body) || 1; if (!nn(a)) continue;
  const fw = (k) => s * (m.c[i + k] - m.c[i]) / a; let mfe = 0, mae = 0; for (let k = 1; k <= 30; k++) { mfe = Math.max(mfe, s * ((s > 0 ? m.h[i + k] : m.l[i + k]) - m.c[i]) / a); mae = Math.max(mae, -s * ((s > 0 ? m.l[i + k] : m.h[i + k]) - m.c[i]) / a); }
  let hi20 = s > 0 ? -Infinity : Infinity; for (let q2 = i - 20; q2 < i; q2++) hi20 = s > 0 ? Math.max(hi20, m.h[q2]) : Math.min(hi20, m.l[q2]);
  const rec = { m, i, s, rk, sz: Math.abs(body) / a, pct: Math.abs(m.c[i] / m.o[i] - 1) * 100, f1: fw(1), f6: fw(6), f30: fw(30), mfe, mae,
    cassure20: s * (m.c[i] - hi20) > 0, fvg: s > 0 ? m.l[i] > m.h[i - 2] : m.h[i] < m.l[i - 2], meche: (s > 0 ? m.h[i] - m.c[i] : m.c[i] - m.l[i]) / ((m.h[i] - m.l[i]) || 1e-12), volR: m.v[i] / m.vs[i - 1], ema: s * (m.c[i] - m.e200[i]) > 0, v7: s * (m.c[i - 1] / m.c[i - 43] - 1) * 100,
    btc: (() => { const bi = BTC.idx.get(m.t[i]); return bi === undefined ? null : Math.sign(BTC.c[bi] - BTC.o[bi]) === s; })() };
  if (rec.sz >= 3) BIGC.push(rec); else if (rnd() < 0.01) RANDC.push(rec); }
const fstat = (Z) => ({ n: Z.length, f1: Z.reduce((x, z) => x + z.f1, 0) / Z.length, f6: Z.reduce((x, z) => x + z.f6, 0) / Z.length, f30: Z.reduce((x, z) => x + z.f30, 0) / Z.length, p30: Z.filter(z => z.f30 > 0).length / Z.length, mfe: med(Z.map(z => z.mfe)), mae: med(Z.map(z => z.mae)),
  t30: (() => { const mu = Z.reduce((x, z) => x + z.f30, 0) / Z.length, sd = Math.sqrt(Z.reduce((x, z) => x + (z.f30 - mu) ** 2, 0) / (Z.length - 1)); return mu / sd * Math.sqrt(Z.length); })() });
P(`${BIGC.length} bougies de corps ≥ 3 ATR en 2020-2023 (top 30), soit ${(BIGC.length / 4 / 30).toFixed(1)} par crypto et par an ; corps médian ${f2(med(BIGC.map(z => z.pct)), 1)} %. Mesures en ATR (ATR de la bougie précédente), **dans le sens de la bougie** (positif = continuation, négatif = retour). Témoin : bougies ordinaires (corps < 3 ATR), même mesure dans le sens de leur corps.\n`);
P('| Groupe | Nombre | +1 bougie | +6 | +30 | +30 positif | t (+30) | Meilleur gain sur 30 (méd.) | Pire recul sur 30 (méd.) |\n|---|---|---|---|---|---|---|---|---|');
const bRow = (nm, Z) => { if (Z.length < 20) return; const S = fstat(Z); P(`| ${nm} | ${S.n} | ${f2(S.f1)} | ${f2(S.f6)} | ${f2(S.f30)} | ${pc(S.p30)} | ${f2(S.t30, 1)} | ${f2(S.mfe, 1)} | ${f2(S.mae, 1)} |`); return S; };
R.big = {};
const GROUPS = [['Toutes', z => true], ['Haussières', z => z.s > 0], ['Baissières', z => z.s < 0], ['Corps 3-4 ATR', z => z.sz < 4], ['Corps 4-6 ATR', z => z.sz >= 4 && z.sz < 6], ['Corps ≥ 6 ATR', z => z.sz >= 6],
  ['Casse le plus haut (bas) de 20', z => z.cassure20], ['Ne casse pas', z => !z.cassure20], ['Laisse un FVG', z => z.fvg], ['Pas de FVG', z => !z.fvg], ['Mèche de reprise ≥ 30 %', z => z.meche >= 0.3], ['Clôture au plus fort (mèche < 10 %)', z => z.meche < 0.1],
  ['Volume ≥ 4×', z => z.volR >= 4], ['Volume < 2×', z => z.volR < 2], ['Du bon côté de l’EMA 200', z => z.ema], ['Contre l’EMA 200', z => !z.ema], ['Après +20 % sur 7 jours dans le sens', z => z.v7 >= 20], ['Après un recul sur 7 jours (contre le sens)', z => z.v7 < 0],
  ['BTC dans le même sens', z => z.btc === true], ['BTC en sens inverse', z => z.btc === false],
  ['Hausse, casse le plus haut de 20, du bon côté de l’EMA 200', z => z.s > 0 && z.cassure20 && z.ema], ['Baisse, casse le plus bas de 20, sous l’EMA 200', z => z.s < 0 && z.cassure20 && z.ema]];
for (const [nm, fn] of GROUPS) R.big[nm] = bRow(nm, BIGC.filter(fn));
R.big['Témoin'] = bRow('*Témoin : bougies ordinaires*', RANDC);
P('');
// par année
P('Par année (toutes les bougies fortes, +30 bougies, ATR) : ' + [2020, 2021, 2022, 2023].map(y => { const Z = BIGC.filter(z => new Date(z.m.t[z.i] * 1000).getUTCFullYear() === y); const S = fstat(Z); return `${y} : ${f2(S.f30)} (${S.n})`; }).join(' · ') + '.\n');

/* ---------- 5. galeries ---------- */
fs.mkdirSync(GAL, { recursive: true });
function chart(m, s, a, b, mark, opt) {   // a..b : bougies affichées ; mark : {i, j?, label}
  const W = 760, Hh = 300, Hv = 46, n = b - a + 1, bw = W / n, O = m.o, H = m.h, L = m.l, C = m.c, V = m.v;
  let lo = Infinity, hi = -Infinity; for (let q2 = a; q2 <= b; q2++) { lo = Math.min(lo, L[q2]); hi = Math.max(hi, H[q2]); } const pad = (hi - lo) * 0.05; lo -= pad; hi += pad;
  const Y = (v) => (hi - v) / (hi - lo) * Hh, X = (q2) => (q2 - a + 0.5) * bw, g = [];
  const clip = (v) => Math.max(0, Math.min(Hh, Y(v)));
  // FVG et OB actifs pendant la fenêtre
  for (const [Z, col] of [[m.fvg, '#7e57c2'], [m.ob, '#ffb300']]) for (const z of Z) { if (z.f > b || z.end < a || z.f < a - 150) continue; const x0 = X(Math.max(a, z.kind === 'OB' ? z.k : z.f - 2)) - bw / 2, x1 = X(Math.min(b, z.end)) + bw / 2;
    g.push(`<rect x="${x0.toFixed(1)}" y="${clip(z.top).toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${Math.max(1, clip(z.bot) - clip(z.top)).toFixed(1)}" fill="${z.dir > 0 ? col : col}" fill-opacity="${z.dir > 0 ? 0.22 : 0.14}" stroke="${z.dir > 0 ? '#26a69a' : '#ef5350'}" stroke-opacity="0.5" stroke-width="0.6"/>`); }
  const line = (arr, col, w, dash) => { const pts = []; for (let q2 = a; q2 <= b; q2++) if (nn(arr[q2])) pts.push(`${X(q2).toFixed(1)},${clip(arr[q2]).toFixed(1)}`); g.push(`<polyline fill="none" stroke="${col}" stroke-width="${w}" ${dash ? 'stroke-dasharray="4 3"' : ''} points="${pts.join(' ')}"/>`); };
  line(m.bb.up, '#5d6475', 0.9); line(m.bb.lo, '#5d6475', 0.9); line(m.bb.mid, '#5d6475', 0.7, true); line(m.e200, '#ff9800', 1.3); line(m.e50, '#29b6f6', 0.9);
  // Fibonacci de la dernière jambe confirmée (dans le sens attendu) à la bougie marquée
  const lg = lastLeg(m, mark.i, s); if (lg && lg.A.i >= a - 200) { for (const r of [0, 0.382, 0.5, 0.618, 0.786, 1]) { const p = lg.B.price - (lg.B.price - lg.A.price) * r, x0 = X(Math.max(a, lg.A.i)); g.push(`<line x1="${x0.toFixed(1)}" x2="${X(Math.min(b, mark.i + 15)).toFixed(1)}" y1="${clip(p).toFixed(1)}" y2="${clip(p).toFixed(1)}" stroke="#90caf9" stroke-opacity="${r === 0.618 || r === 0.786 ? 0.9 : 0.45}" stroke-width="0.7" stroke-dasharray="2 2"/><text x="${(x0 + 2).toFixed(1)}" y="${(clip(p) - 2).toFixed(1)}" fill="#90caf9" font-size="9">${r}</text>`); } }
  let vmax = 0; for (let q2 = a; q2 <= b; q2++) vmax = Math.max(vmax, V[q2]);
  for (let q2 = a; q2 <= b; q2++) { const up = C[q2] >= O[q2], hl = q2 === mark.i, inMv = mark.j && q2 > mark.i && q2 <= mark.j, col = hl ? '#f7c948' : inMv ? (up ? '#26a69a' : '#ef5350') : (up ? '#1f8f86' : '#b04848');
    g.push(`<line x1="${X(q2).toFixed(1)}" x2="${X(q2).toFixed(1)}" y1="${Y(H[q2]).toFixed(1)}" y2="${Y(L[q2]).toFixed(1)}" stroke="${col}"/><rect x="${(X(q2) - bw * 0.35).toFixed(1)}" y="${Math.min(Y(O[q2]), Y(C[q2])).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${Math.max(1, Math.abs(Y(O[q2]) - Y(C[q2]))).toFixed(1)}" fill="${col}"/>`,
      `<rect x="${(X(q2) - bw * 0.35).toFixed(1)}" y="${(Hh + Hv - V[q2] / vmax * Hv).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${(V[q2] / vmax * Hv).toFixed(1)}" fill="${hl ? '#f7c948' : '#3a4256'}"/>`); }
  return `<svg width="${W}" height="${Hh + Hv}"><rect width="${W}" height="${Hh + Hv}" fill="#131722"/>${g.join('')}</svg>`;
}
const page = (title, cards) => `<!doctype html><meta charset="utf-8"><style>body{background:#0b0e14;color:#d1d4dc;font:12px sans-serif;margin:6px;width:1540px}.g{display:grid;grid-template-columns:repeat(2,770px);gap:4px}.h{padding:2px 4px}</style><div class="h"><b>${title}</b> — bougies 4h, EMA 200 orange, EMA 50 bleue, Bollinger 20×2 gris, FVG violet / OB orange (bord vert = haussier, rouge = baissier), Fibonacci de la dernière jambe en pointillés bleus, bougie jaune = repère</div><div class="g">${cards.join('')}</div>`;
const dt = (m, i) => new Date(m.t[i] * 1000).toISOString().slice(0, 13).replace('T', ' ') + 'h';
const pages = [];
function writePages(nm, items, per, mk) { for (let p = 0; p * per < items.length; p++) { const f = path.join(GAL, `${nm}_${p + 1}.html`); fs.writeFileSync(f, page(`${nm} ${p + 1}`, items.slice(p * per, (p + 1) * per).map(mk))); pages.push(f); } }
const mvCard = (z, k) => `<div><div class="h"><b>${k + 1}</b> ${z.m.sym.replace('USDT', '')} #${z.rk} · ${dt(z.m, z.i)} · ${z.s > 0 ? 'HAUSSE' : 'BAISSE'} ${f2(z.amp, 1)} ATR (${f2(z.pct, 0)} %) en ${z.dur} b.</div>${chart(z.m, z.s, Math.max(0, z.i - 90), Math.min(z.m.n - 1, z.j + 15), { i: z.i, j: z.j })}</div>`;
writePages('hausses', pick(MV[1], 24), 8, mvCard); writePages('baisses', pick(MV[-1], 24), 8, mvCard);
writePages('faux_departs', pick(FAUX[1].concat(FAUX[-1]), 16), 8, (z, k) => `<div><div class="h"><b>${k + 1}</b> ${z.m.sym.replace('USDT', '')} #${z.rk} · ${dt(z.m, z.i)} · faux départ ${z.s > 0 ? 'haussier (nouveau plus bas)' : 'baissier (nouveau plus haut)'}</div>${chart(z.m, z.s, Math.max(0, z.i - 90), Math.min(z.m.n - 1, z.i + 40), { i: z.i })}</div>`);
writePages('bougies_fortes', pick(BIGC, 16), 8, (z, k) => `<div><div class="h"><b>${k + 1}</b> ${z.m.sym.replace('USDT', '')} #${z.rk} · ${dt(z.m, z.i)} · bougie ${z.s > 0 ? 'haussière' : 'baissière'} ${f2(z.sz, 1)} ATR (${f2(z.pct, 1)} %) · +30 : ${f2(z.f30, 1)} ATR</div>${chart(z.m, z.s, Math.max(0, z.i - 70), Math.min(z.m.n - 1, z.i + 35), { i: z.i })}</div>`);
// pages à l'aveugle : 20 vrais départs + 20 faux, coupés à la bougie candidate (balayage + reprise des deux côtés pour que ce ne soit pas trivial)
const okC = pick(CF[1].Z.concat(CF[-1].Z).filter(z => z.ok && z.F.balayageReprise), 20), koC = pick(CF[1].Z.concat(CF[-1].Z).filter(z => !z.ok && z.F.balayageReprise), 20), blind = pick(okC.concat(koC), 40);
writePages('aveugle', blind, 8, (z, k) => `<div><div class="h"><b>N° ${k + 1}</b> · ${z.s > 0 ? 'nouveau plus bas de 20 bougies : une HAUSSE ≥ 8 ATR part-elle d’ici ?' : 'nouveau plus haut de 20 bougies : une BAISSE ≥ 8 ATR part-elle d’ici ?'}</div>${chart(z.m, z.s, Math.max(0, z.i - 110), z.i, { i: z.i })}</div>`);
fs.writeFileSync(path.join(GAL, 'aveugle_reponses.json'), JSON.stringify(blind.map((z, k) => ({ n: k + 1, sym: z.m.sym, t: z.m.t[z.i], sens: z.s, depart: z.ok }))));
P(`## 5. Galeries\n\nPages générées (dans le dossier des galeries, hors dépôt) : ${pages.map(p => path.basename(p)).join(', ')}.\n`);
P('@@GALERIE@@\n');
P('@@AVEUGLE@@\n');

fs.writeFileSync(path.join(DOCS, 'MOUVEMENTS_1000.json'), JSON.stringify(R, null, 1));
let md = out.join('\n'); const SY = path.join(__dirname, 'mouvements_1000_synthese.md');
if (fs.existsSync(SY)) { const S = fs.readFileSync(SY, 'utf8'); const sec = (k) => { const m2 = S.match(new RegExp(`<!-- ${k} -->([\\s\\S]*?)<!-- /${k} -->`)); return m2 ? m2[1].trim() : ''; }; md = md.replace('@@ENBREF@@', sec('ENBREF')).replace('@@GALERIE@@', sec('GALERIE')).replace('@@AVEUGLE@@', sec('AVEUGLE')); }
else md = md.replace(/@@\w+@@\n/g, '');
fs.writeFileSync(path.join(DOCS, 'MOUVEMENTS_1000.md'), md);
console.log('ok', pages.length, 'pages');
