/* Autocritique de la stratégie 1h seule (sans regarder le 4h). Base : bandes 260 × 2,9 + cassure franche + anti-épuisement + vraie cassure,
   sortie à la moyenne ou 160 bougies, sur bougies 1h. 100 trades regardés (juillet 2024 → décembre 2025) ; règles testées filtre/sortie
   appliqués comme le ferait le bot, sur la période regardée et les deux non regardées (avant juillet 2024, 2026). BTC + top 30, frais OKX.
   Usage : node study/autocritique_1h_test.js <dossier CSV 1h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'AUTOCRITIQUE_1H.md'), nn = Number.isFinite;
const A0 = Date.UTC(2024, 6, 1) / 1000, A1 = Date.UTC(2026, 0, 1) / 1000, per = (t) => t < A0 ? 'avant' : t < A1 ? 'obs' : '2026';
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const ema = (a, p) => { const o = new Array(a.length).fill(NaN), k = 2 / (p + 1); let e = NaN; for (let i = 0; i < a.length; i++) { e = nn(e) ? e + k * (a[i] - e) : a[i]; if (i >= p - 1) o[i] = e; } return o; };
const SER = fs.readdirSync(DIR).filter(f => /-1h\.csv$/.test(f)).map(f => { const k = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] }));
  const C = k.map(x => x.close), V = k.map(x => x.volume); return { sym: f.split('-')[0], k, C, A: ST.atr(k.map(x => x.high), k.map(x => x.low), C, 14), E800: ema(C, 800), V }; }).filter(X => X.k.length > 1200);
const PRE = { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true }, BASE = { period: 260, mult: 2.9, maxBars: 160, pre: PRE };
const V = [
  ['Base 1h (260 × 2,9 + 3 filtres, 160 bougies)', {}],
  ['Type 1 : stop plus large (1 ATR au lieu de 0,5)', { stopATR: 1 }], ['Type 1 : stop plus large (1,5 ATR)', { stopATR: 1.5 }], ['Type 1 : stop plus large (2 ATR)', { stopATR: 2 }],
  ['Types 2-3 : prix à moins de 15 ATR de l’EMA 800 (≈ EMA 200 en 4h)', { acc: (X, i, s) => s * (X.C[i] - X.E800[i]) / X.A[i] < 15 }],
  ['Types 2-3 : le prix n’a pas déjà fait plus de 8 ATR sur 24 bougies', { acc: (X, i, s) => s * (X.C[i] - X.C[i - 24]) / X.A[i] <= 8 }],
  ['Type 4 : sortie si pas à +0,5 R après 48 bougies', { ex: (X, j, s, i, sd) => j - i >= 48 && s * (X.C[j] / X.C[i] - 1) < 0.5 * sd }],
  ['Type 4 : sortie si pas à +0,5 R après 72 bougies', { ex: (X, j, s, i, sd) => j - i >= 72 && s * (X.C[j] / X.C[i] - 1) < 0.5 * sd }],
  ['Heure : entrée pendant la séance américaine (13-21 h UTC)', { acc: (X, i) => { const h = X.k[i].time % 86400 / 3600; return h >= 13 && h < 21; } }],
  ['Heure : entrée hors séance asiatique (après 7 h UTC)', { acc: (X, i) => X.k[i].time % 86400 / 3600 >= 7 }],
  ['Volume : bougie de cassure > 2 × la moyenne 24 h', { acc: (X, i) => { let s = 0; for (let q = i - 24; q < i; q++) s += X.V[q]; return X.V[i] > 2 * s / 24; } }],
  ['**Volume > 2 × + stop 1,5 ATR**', { stopATR: 1.5, acc: (X, i) => { let s = 0; for (let q = i - 24; q < i; q++) s += X.V[q]; return X.V[i] > 2 * s / 24; } }],
  ['**Volume > 2 × + stop 2 ATR**', { stopATR: 2, acc: (X, i) => { let s = 0; for (let q = i - 24; q < i; q++) s += X.V[q]; return X.V[i] > 2 * s / 24; } }]];
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '1h', market: 'spot', trades: T.filter(x => x.tIn >= a && x.tIn < b).sort((x, y) => x.tIn - y.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
function collect(v) { const T = []; for (const X of SER) { let sd = 0;
  const o = Object.assign({ cost: 0, from: 1000, exit: 'mid' }, BASE, v.stopATR ? { stopATR: v.stopATR } : {}, v.acc ? { accept: (i, s) => v.acc(X, i, s) } : {}, v.ex ? { exitFn: (j, s, i) => { const a = X.A[i], px = X.C[i], low = s > 0 ? X.k[i].low : X.k[i].high, slv = low - s * (v.stopATR ?? 0.5) * a; return v.ex(X, j, s, i, Math.abs(px - slv) / px); }, exitWhy: 'pas de progrès' } : {});
  ST.trades(X.k, o).forEach(t => { const rk = rankOf(X.sym, t.tIn); if (!rk || rk > 30) return; const net = t.ret - 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003)); T.push({ sym: X.sym, rank: rk, tIn: t.tIn, tOut: t.tOut, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist }); }); } return T; }
const L = ['# Autocritique de la stratégie 1h (sans le 4h)\n', 'Base : bandes 260 × 2,9 (même durée que 65 × 2,9 en 4h) + cassure franche + anti-épuisement + vraie cassure, sortie à la moyenne ou après 160 bougies 1h. 100 trades regardés sur juillet 2024 → décembre 2025 (40 gagnants, 60 perdants). BTC + top 30 de chaque année, frais OKX. Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3. Script : `study/autocritique_1h_test.js`.\n',
  '| Règle | Avant juillet 2024 (non regardé) | Juillet 2024 → déc. 2025 (regardé) | 2026 (non regardé) | Portefeuille juillet 2024 → nov. 2026 | Portefeuille 2026 |', '|---|---|---|---|---|---|'];
for (const [nm, v] of V) { const T = collect(v); L.push(`| ${nm} | ${['avant', 'obs', '2026'].map(p => fR(T.filter(t => per(t.tIn) === p).map(t => t.R))).join(' | ')} | ${fP(pf(T, A0, Infinity))} | ${fP(pf(T, A1, Infinity))} |`); process.stderr.write('.'); }
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
