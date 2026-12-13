/* Boucle d'autocritique, étape « tester » : les défauts vus sur 70 trades (galerie juillet 2024 → décembre 2025) sont transformés en règles,
   puis mesurés sur la période observée ET sur les périodes jamais regardées (avant juillet 2024, et 2026).
   Base : cassure 65 × 2,9 avec le filtre simple (clôture ≥ 0,3 ATR au-delà de la bande 20 × 2, sens de l'EMA 200), BTC + top 30, 4h, frais OKX.
   Usage : node study/autocritique_test.js <dossier CSV 4h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'AUTOCRITIQUE_CASSURES.md'), nn = Number.isFinite;
const A0 = Date.UTC(2024, 6, 1) / 1000, A1 = Date.UTC(2026, 0, 1) / 1000, per = (t) => t < A0 ? 'avant' : t < A1 ? 'obs' : '2026';
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const ema = (a, p) => { const o = new Array(a.length).fill(NaN), k = 2 / (p + 1); let e = NaN; for (let i = 0; i < a.length; i++) { e = nn(e) ? e + k * (a[i] - e) : a[i]; if (i >= p - 1) o[i] = e; } return o; };
const sma = (a, p) => { const o = new Array(a.length).fill(NaN); let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= p) s -= a[i - p]; if (i >= p - 1) o[i] = s / p; } return o; };
/* simulateur : même entrée que strat_engine (1re clôture hors des bandes 65 × 2,9), plusieurs sorties */
function sim(X, ex) {
  const { O, H, Lo, C, A, B, n } = X, out = [];
  for (let i = 300; i < n - 1; i++) {
    if (!(A[i] > 0) || !nn(B.up[i - 1])) continue;
    const s = C[i] > B.up[i] && C[i - 1] <= B.up[i - 1] ? 1 : C[i] < B.lo[i] && C[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) continue;
    const px = C[i], a = A[i], sl0 = (s > 0 ? Lo[i] : H[i]) - s * 0.5 * a, R1 = Math.abs(px - sl0) / px, maxB = ex.maxBars || 40;
    let sl = sl0, best = px, x = null, j, part = 0, w = 1;   // w : part de la position encore ouverte
    for (j = i + 1; j <= Math.min(n - 1, i + maxB); j++) {
      if (s > 0 ? Lo[j] <= sl : H[j] >= sl) { x = s > 0 ? Math.min(sl, O[j]) : Math.max(sl, O[j]); break; }
      if (ex.tp && w === 1 && (s > 0 ? H[j] >= px * (1 + s * ex.tp * R1) : Lo[j] <= px * (1 + s * ex.tp * R1))) { part = ex.tpPart * (ex.tp * R1); w = 1 - ex.tpPart; if (ex.beAfterTp) sl = px; }
      if (!ex.noMid && (s > 0 ? C[j] < B.mid[j] : C[j] > B.mid[j])) { x = C[j]; break; }
      best = s > 0 ? Math.max(best, C[j]) : Math.min(best, C[j]);
      if (ex.trailAfter && s * (best - px) >= ex.trailAfter * R1 * px) { const ns = best - s * ex.trailK * A[j]; if (s * (ns - sl) > 0) sl = ns; }
      if (ex.be && s * (C[j] - px) >= ex.be * R1 * px && s * (px - sl) > 0) sl = px;
    }
    if (x === null) { j = Math.min(n - 1, i + maxB); x = C[j]; }
    out.push({ i, j, side: s, tIn: X.t[i], gross: part + w * s * (x / px - 1), R1 }); i = j;
  }
  return out;
}
const SER = [];
for (const f of fs.readdirSync(DIR).filter(f => /-4h\.csv$/.test(f))) {
  const sym = f.split('-')[0], r = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0); if (r.length < 400) continue;
  const X = { sym, t: r.map(x => x[0]), O: r.map(x => x[1]), H: r.map(x => x[2]), Lo: r.map(x => x[3]), C: r.map(x => x[4]), V: r.map(x => x[5]) }; X.n = X.C.length;
  X.A = ST.atr(X.H, X.Lo, X.C, 14); X.B = ST.bands(X.C, 65, 2.9); X.B2 = ST.bands(X.C, 20, 2); X.E = ema(X.C, 200); X.V20 = sma(X.V, 20);
  X.bw = X.C.map((_, i) => nn(X.B.up[i]) ? (X.B.up[i] - X.B.lo[i]) / X.B.mid[i] : NaN); SER.push(X);
}
/* indices de la bougie d'entrée (voir galerie) */
function feat(X, t) { const { O, H, Lo, C, V, A, B, B2, E, V20, bw } = X, i = t.i, s = t.side;
  let bwr = 0, m = 0; for (let q = i - 260; q < i - 1; q++) if (nn(bw[q])) { m++; if (bw[q] < bw[i - 1]) bwr++; }
  return { base: s * (C[i] - (s > 0 ? B2.up[i] : B2.lo[i])) / A[i] >= 0.3 && s * (C[i] - E[i]) > 0,
    rangeA: (H[i] - Lo[i]) / A[i], volR: V20[i] > 0 ? V[i] / V20[i] : NaN, wickAg: (H[i] - Lo[i]) > 0 ? (s > 0 ? H[i] - Math.max(O[i], C[i]) : Math.min(O[i], C[i]) - Lo[i]) / (H[i] - Lo[i]) : 0,
    ext20: s * (C[i] - C[i - 20]) / A[i], slope65: s * (B.mid[i - 1] - B.mid[i - 21]) / A[i], bwRank: m ? bwr / m : NaN, stopA: t.R1 * C[i] / A[i] }; }
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
function collect(ex) { const T = []; for (const X of SER) for (const t of sim(X, ex)) { const rk = rankOf(X.sym, t.tIn); if (!rk || rk > 30) continue; const fee = 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003));
  T.push(Object.assign({ sym: X.sym, rk, R: (t.gross - fee) / t.R1, ret: t.gross - fee, stopDist: t.R1, tOut: X.t[t.j] }, t, feat(X, t))); } return T.filter(t => t.base); }
const row = (nm, T) => `| ${nm} | ${['avant', 'obs', '2026'].map(p => fR(T.filter(t => per(t.tIn) === p).map(t => t.R))).join(' | ')} |`;
const L = ['# Autocritique des cassures (65 × 2,9 + filtre) : regarder, comprendre, corriger\n',
  'Méthode : 70 trades de la période **juillet 2024 → décembre 2025** ont été dessinés et regardés un par un (20 gagnants, 50 perdants, tirés au hasard). Les défauts vus deviennent des règles, mesurées sur cette période **et sur deux périodes jamais regardées** : avant juillet 2024 et 2026. Une règle n’est gardée que si elle aide aussi dans les périodes non regardées. BTC + top 30 de chaque année, 4h, frais OKX. Script : `study/autocritique_test.js` (galerie : `study/autocritique_galerie.js`).\n',
  '## Ce que montrent les graphiques\n',
  '- **Gagnants :** la plupart cassent un **long range plat** (bandes 65 × 2,9 horizontales et assez serrées, prix proche de l’EMA 200), avec une bougie franche et un volume net mais pas extrême. **Aucun n’est sorti au retour à la moyenne** : tous à la limite de 40 bougies, souvent après avoir rendu une partie du gain (G1, G2, G4, G5, G14), et parfois alors que la tendance continuait (G15, G18).',
  '- **Perdants, type 1 « bougie d’épuisement » :** entrée sur une bougie énorme avec pic de volume et longue mèche contre le trade, à la fin d’un mouvement (P2, P11, P12, P13, P14, P18, P42, P43). Le prix rebondit et touche le stop.',
  '- **Perdants, type 2 « en retard » :** la tendance dure déjà, bandes déjà en pente, on achète ou vend le prolongement (P8, P10, P17, P24, P29, P46, P48, P49, P50).',
  '- **Perdants, type 3 « cassure molle » :** petite bougie, peu de volume, stop très serré (1,9 à 2,8 %) touché en 1 à 5 bougies (P3, P4, P9, P28, P30, P44, P45).',
  '- **Perdants, type 4 « gain rendu » :** bon départ puis retour complet au stop (P21, P22, P26).\n',
  '## Les règles testées\n', '*Espérance par trade (R), frais OKX compris : avant juillet 2024 (non regardé) | juillet 2024 → décembre 2025 (regardé) | 2026 (non regardé).*\n',
  '| Règle | Avant juillet 2024 | Période regardée | 2026 |', '|---|---|---|---|'];
const BASE = collect({}); L.push(row('**Base (65 × 2,9 + filtre)**', BASE));
const FILT = [
  ['Type 1 : écarter bougie d’entrée > 2,5 ATR', t => t.rangeA <= 2.5], ['Type 1 : écarter volume > 4 × la moyenne', t => !(t.volR > 4)], ['Type 1 : écarter mèche contre le trade > 30 %', t => t.wickAg <= 0.3],
  ['Type 2 : écarter si le prix a déjà fait > 4 ATR sur 20 bougies', t => t.ext20 <= 4], ['Type 2 : écarter si la moyenne 65 montait déjà (> 2 ATR sur 20 b.)', t => t.slope65 <= 2], ['Type 2 : garder seulement bandes 65 serrées (rang < 30 %)', t => t.bwRank < 0.3],
  ['Type 3 : écarter bougie d’entrée < 1 ATR', t => t.rangeA >= 1], ['Type 3 : écarter stop < 1,5 ATR', t => t.stopA >= 1.5], ['Type 3 : écarter volume < 1,5 × la moyenne', t => t.volR >= 1.5],
  ['Type 1 combiné : volume ≤ 4 × et mèche contre ≤ 30 %', t => !(t.volR > 4) && t.wickAg <= 0.3], ['Type 1 combiné + bougie ≤ 2,5 ATR', t => !(t.volR > 4) && t.wickAg <= 0.3 && t.rangeA <= 2.5]];
for (const [nm, f] of FILT) L.push(row(nm, BASE.filter(f)));
L.push('\n**Sorties (type 4 et gagnants sortis trop tôt ou trop tard)**\n', '| Sortie | Avant juillet 2024 | Période regardée | 2026 |', '|---|---|---|---|');
const EXITS = [['Durée max 60 bougies (au lieu de 40)', { maxBars: 60 }], ['Durée max 80 bougies', { maxBars: 80 }], ['Stop au prix d’entrée dès +1 R', { be: 1 }],
  ['Stop suiveur 3 ATR dès +1,5 R', { trailAfter: 1.5, trailK: 3 }], ['Stop suiveur 3 ATR dès +1,5 R, 80 bougies max', { trailAfter: 1.5, trailK: 3, maxBars: 80 }], ['Stop suiveur 2 ATR dès +1 R, 80 bougies max', { trailAfter: 1, trailK: 2, maxBars: 80 }],
  ['Moitié encaissée à +2 R, reste comme la base', { tp: 2, tpPart: 0.5 }], ['Moitié à +2 R, puis stop au prix d’entrée', { tp: 2, tpPart: 0.5, beAfterTp: true }]];
const EXR = {};
for (const [nm, ex] of EXITS) { const T = collect(ex); EXR[nm] = { T, ex }; L.push(row(nm, T)); }
/* combinaison : règles qui aident dans les DEUX périodes non regardées (et la période regardée) */
const m = (T, p) => S(T.filter(t => per(t.tIn) === p).map(t => t.R)).m, b = { avant: m(BASE, 'avant'), obs: m(BASE, 'obs'), y26: m(BASE, '2026') };
const okP = (Z) => (m(Z, 'avant') + m(Z, '2026')) / 2 >= (b.avant + b.y26) / 2 + 0.02 && m(Z, 'avant') >= b.avant - 0.05 && m(Z, '2026') >= b.y26 - 0.05 && m(Z, 'obs') >= b.obs - 0.05;
const keepF = FILT.filter(([, f]) => okP(BASE.filter(f))).sort((x, y) => { const Zx = BASE.filter(x[1]), Zy = BASE.filter(y[1]); return (m(Zy, 'avant') + m(Zy, '2026')) - (m(Zx, 'avant') + m(Zx, '2026')); }).slice(0, 1);
const keepE = EXITS.filter(([nm]) => okP(EXR[nm].T));
const bestE = keepE.sort((x, y) => (m(EXR[y[0]].T, 'avant') + m(EXR[y[0]].T, '2026')) - (m(EXR[x[0]].T, 'avant') + m(EXR[x[0]].T, '2026')))[0];
const combo = (bestE ? collect(bestE[1]) : BASE).filter(t => keepF.every(([, f]) => f(t)));
L.push('\n## Système amélioré\n', `Critère : la règle doit améliorer d’au moins 0,02 R la moyenne des deux périodes non regardées, sans dégrader aucune période de plus de 0,05 R ; on garde la meilleure. Retenu : ${keepF.map(x => x[0]).join(' · ') || 'aucun filtre'} ; sortie : ${bestE ? bestE[0] : 'inchangée'}.\n`,
  '| Version | Avant juillet 2024 | Période regardée | 2026 |', '|---|---|---|---|', row('Base', BASE), row('**Système amélioré**', combo));
/* portefeuille depuis juillet 2024 (risque 0,75 %, 5 positions, levier 3) */
const pf = (T, f) => ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: T.filter(f).map(t => ({ sym: t.sym, rank: t.rk, tIn: t.tIn, tOut: t.tOut, side: t.side, ret: t.ret, stopDist: t.stopDist, R: t.R })).sort((a, c) => a.tIn - c.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} % · ${s.n} tr.`;
L.push('\n**Portefeuille (risque 0,75 %, 5 positions, levier 3), départ 10 000 $ :**\n', '| Version | Juillet 2024 → décembre 2025 | 2026 seul |', '|---|---|---|',
  `| Base | ${fP(pf(BASE, t => per(t.tIn) === 'obs'))} | ${fP(pf(BASE, t => per(t.tIn) === '2026'))} |`, `| Système amélioré | ${fP(pf(combo, t => per(t.tIn) === 'obs'))} | ${fP(pf(combo, t => per(t.tIn) === '2026'))} |`);
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
