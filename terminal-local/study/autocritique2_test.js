/* Deuxième boucle d'autocritique (100 réussis / 100 ratés regardés, juillet 2024 → décembre 2025) sur la cassure 65 × 2,9 avec les filtres
   « cassure franche » + « anti-épuisement ». Nouvelles hypothèses vues sur les graphiques, testées filtre appliqué à l'entrée (comme le bot),
   sur la période regardée et sur les deux périodes non regardées (avant juillet 2024, 2026). BTC + top 30, 4h, frais OKX.
   Usage : node study/autocritique2_test.js <dossier CSV 4h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'AUTOCRITIQUE_CASSURES_2.md'), nn = Number.isFinite;
const A0 = Date.UTC(2024, 6, 1) / 1000, A1 = Date.UTC(2026, 0, 1) / 1000, per = (t) => t < A0 ? 'avant' : t < A1 ? 'obs' : '2026';
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const ema = (a, p) => { const o = new Array(a.length).fill(NaN), k = 2 / (p + 1); let e = NaN; for (let i = 0; i < a.length; i++) { e = nn(e) ? e + k * (a[i] - e) : a[i]; if (i >= p - 1) o[i] = e; } return o; };
const SER = [];
for (const f of fs.readdirSync(DIR).filter(f => /-4h\.csv$/.test(f))) {
  const sym = f.split('-')[0], r = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0); if (r.length < 400) continue;
  const X = { sym, k: r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), t: r.map(x => x[0]), H: r.map(x => x[2]), Lo: r.map(x => x[3]), C: r.map(x => x[4]) }; X.n = X.C.length;
  X.A = ST.atr(X.H, X.Lo, X.C, 14); X.B = ST.bands(X.C, 65, 2.9); X.B2 = ST.bands(X.C, 20, 2); X.E = ema(X.C, 200); SER.push(X);
}
/* largeur du marché : nombre de cryptos du top 30 qui cassent leurs bandes 65 × 2,9 dans le même sens sur la bougie ou les 2 précédentes */
const BRD = new Map();
for (const X of SER) for (let i = 70; i < X.n; i++) { const { C, B } = X; if (!nn(B.up[i - 1])) continue; const s = C[i] > B.up[i] && C[i - 1] <= B.up[i - 1] ? 1 : C[i] < B.lo[i] && C[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) continue;
  const rk = rankOf(X.sym, X.t[i]); if (!rk || rk > 30) continue; const key = X.t[i] + ':' + s; BRD.set(key, (BRD.get(key) || 0) + 1); }
const breadth = (t, s) => [0, 1, 2].reduce((a, k) => a + (BRD.get((t - k * 14400) + ':' + s) || 0), 0) - 1;
const BTC = SER.find(X => X.sym === 'BTCUSDT'), btcIdx = new Map(BTC.t.map((t, i) => [t, i]));
const btcWith = (t, s) => { const i = btcIdx.get(t); return i !== undefined && s * (BTC.C[i] - BTC.E[i]) > 0; };
const RULES = [
  ['Base (cassure franche + anti-épuisement)', () => true],
  ['H6 : la bande 65 ne se resserre pas contre le trade (pente sur 5 b. ≥ 0)', (X, i, s) => s * ((s > 0 ? X.B.up[i] : X.B.lo[i]) - (s > 0 ? X.B.up[i - 5] : X.B.lo[i - 5])) >= 0],
  ['H6 bis : la bande 65 s’écarte déjà dans le sens du trade (> 0,5 ATR sur 5 b.)', (X, i, s) => s * ((s > 0 ? X.B.up[i] : X.B.lo[i]) - (s > 0 ? X.B.up[i - 5] : X.B.lo[i - 5])) / X.A[i] > 0.5],
  ['H7 : prix à moins de 6 ATR de l’EMA 200', (X, i, s) => s * (X.C[i] - X.E[i]) / X.A[i] < 6],
  ['H7 bis : prix à moins de 10 ATR de l’EMA 200', (X, i, s) => s * (X.C[i] - X.E[i]) / X.A[i] < 10],
  ['H8 : au moins 2 autres cryptos cassent dans le même sens (3 bougies)', (X, i, s) => breadth(X.t[i], s) >= 2],
  ['H8 bis : au moins 5 autres cryptos cassent dans le même sens', (X, i, s) => breadth(X.t[i], s) >= 5],
  ['H8 ter : cassure isolée (aucune autre crypto)', (X, i, s) => breadth(X.t[i], s) === 0],
  ['H9 : le prix ne longeait pas déjà la bande 20 × 2 (≤ 3 clôtures dehors sur 20 b.)', (X, i, s) => { let w = 0; for (let q = i - 20; q < i; q++) if (s > 0 ? X.C[q] > X.B2.up[q] : X.C[q] < X.B2.lo[q]) w++; return w <= 3; }],
  ['H10 : BTC du même côté de son EMA 200', (X, i, s) => btcWith(X.t[i], s)],
  ['**H6 + H7 bis**', (X, i, s) => s * ((s > 0 ? X.B.up[i] : X.B.lo[i]) - (s > 0 ? X.B.up[i - 5] : X.B.lo[i - 5])) >= 0 && s * (X.C[i] - X.E[i]) / X.A[i] < 10]];
const PRE = { minBeyond20: 0.3, trend200: true, antiClimax: true };
function collect(acc) { const T = []; for (const X of SER) ST.trades(X.k, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid', pre: PRE, accept: (i, s) => acc(X, i, s) }).forEach(t => { const rk = rankOf(X.sym, t.tIn); if (!rk || rk > 30) return;
  const net = t.ret - 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003)); T.push({ sym: X.sym, rank: rk, tIn: t.tIn, tOut: t.tOut, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist }); }); return T; }
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: T.filter(x => x.tIn >= a && x.tIn < b).sort((x, y) => x.tIn - y.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
const L = ['# Deuxième boucle d’autocritique des cassures (100 réussis / 100 ratés)\n', 'Stratégie : 65 × 2,9 avec « cassure franche » + « anti-épuisement ». Trades regardés : juillet 2024 → décembre 2025. Règles testées filtre appliqué à l’entrée (comme le bot), BTC + top 30, frais OKX. Portefeuille : risque 0,75 %, 5 positions, levier 3, 10 000 $ au départ de chaque période. Script : `study/autocritique2_test.js`.\n',
  '| Règle | Avant juillet 2024 (non regardé) | Juillet 2024 → déc. 2025 (regardé) | 2026 (non regardé) | Portefeuille juillet 2024 → nov. 2026 | Portefeuille 2026 |', '|---|---|---|---|---|---|'];
const RES = [];
for (const [nm, f] of RULES) { const T = collect(f), r = { nm, T, m: {} }; ['avant', 'obs', '2026'].forEach(p => r.m[p] = S(T.filter(t => per(t.tIn) === p).map(t => t.R)).m); RES.push(r);
  L.push(`| ${nm} | ${['avant', 'obs', '2026'].map(p => fR(T.filter(t => per(t.tIn) === p).map(t => t.R))).join(' | ')} | ${fP(pf(T, A0, Infinity))} | ${fP(pf(T, A1, Infinity))} |`); process.stderr.write('.'); }
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
