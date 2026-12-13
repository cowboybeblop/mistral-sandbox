/* Pourquoi la stratégie perd en 1h ? Comparaison 1h / 4h des mêmes réglages (65 × 2,9 + 3 filtres), BTC + top 30, frais OKX, 2020-2026.
   Pour chaque trade : issue (stop, durée, moyenne), jusqu'où le prix est allé dans le bon sens avant le stop (en R), et ce qu'aurait donné
   la même entrée gardée N bougies sans stop (le signal est-il dans le bon sens ?). Et : les signaux 1h tombent-ils dans les cassures 4h gagnantes ?
   Usage : node study/diagnostic_1h.js <dossier CSV 1h> <dossier CSV 4h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D1, D4, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'DIAGNOSTIC_1H.md');
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const F = { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true };
const ld = (dir, tf) => fs.readdirSync(dir).filter(f => f.endsWith(`-${tf}.csv`)).map(f => ({ sym: f.split('-')[0], k: fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] })) })).filter(X => X.k.length > 1200);
function analyse(SER, HS) { const T = [];
  for (const X of SER) { const k = X.k, n = k.length;
    for (const t of ST.trades(k, { period: 65, mult: 2.9, cost: 0, from: 1000, exit: 'mid', pre: F })) { const rk = rankOf(X.sym, t.tIn); if (!rk || rk > 30) continue;
      const fee = 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003)), s = t.side, px = t.entry; let mfe = 0;
      for (let q = t.i + 1; q <= Math.min(n - 1, t.i + 160); q++) { if (s > 0 ? k[q].low <= t.sl : k[q].high >= t.sl) break; mfe = Math.max(mfe, s * ((s > 0 ? k[q].high : k[q].low) / px - 1)); }
      const hold = HS.map(h => t.i + h < n ? (s * (k[t.i + h].close / px - 1) - fee) / t.stopDist : NaN);
      T.push({ sym: X.sym, tIn: t.tIn, tOut: t.tOut, side: s, R: (t.ret - fee) / t.stopDist, why: t.why, bars: t.j - t.i, mfeR: mfe / t.stopDist, stop: t.stopDist, hold }); } }
  return T; }
const m = (a) => { const v = a.filter(Number.isFinite); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : NaN; }, med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
const pc = (x) => (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
const T1 = analyse(ld(D1, '1h'), [40, 80, 160, 320]), T4 = analyse(ld(D4, '4h'), [10, 20, 40, 80]);
const row = (nm, T) => { const st = T.filter(t => /^stop/.test(t.why)).length / T.length, du = T.filter(t => /^durée/.test(t.why)).length / T.length;
  return `| ${nm} | ${T.length} | ${f2(m(T.map(t => t.R)))} R | ${pc(st)} | ${pc(du)} | ${med(T.filter(t => /^stop/.test(t.why)).map(t => t.bars))} b. | ${(med(T.map(t => t.stop)) * 100).toFixed(1)} % | ${f2(med(T.map(t => t.mfeR)))} R | ${pc(T.filter(t => t.mfeR >= 2).length / T.length)} |`; };
const L = ['# Pourquoi la stratégie perd en 1h ?\n', 'Mêmes réglages en 1h et en 4h (65 × 2,9 + cassure franche + anti-épuisement + vraie cassure, sortie à la moyenne ou 40 bougies), BTC + top 30 de chaque année, 2020-2026, frais OKX. Script : `study/diagnostic_1h.js`.\n',
  '## 1. Comment les trades finissent\n', '| | Trades | Espérance | Sortis au stop | Sortis à 40 bougies | Durée médiane avant le stop | Stop médian | Plus loin avant le stop (médiane) | Vont à +2 R ou plus avant le stop |', '|---|---|---|---|---|---|---|---|---|', row('**1h**', T1), row('**4h**', T4)];
L.push('\n## 2. Le signal est-il dans le bon sens ? (même entrée, gardée N bougies sans stop)\n', '| 1h : gardé 40 b. (1,7 j) | 80 b. (3,3 j) | 160 b. (6,7 j) | 320 b. (13 j) |', '|---|---|---|---|', '| ' + [0, 1, 2, 3].map(h => f2(m(T1.map(t => t.hold[h]))) + ' R').join(' | ') + ' |',
  '\n| 4h : gardé 10 b. (1,7 j) | 20 b. (3,3 j) | 40 b. (6,7 j) | 80 b. (13 j) |', '|---|---|---|---|', '| ' + [0, 1, 2, 3].map(h => f2(m(T4.map(t => t.hold[h]))) + ' R').join(' | ') + ' |');
/* les signaux 1h tombent-ils dans les trades 4h gagnants ? */
const by4 = {}; T4.forEach(t => (by4[t.sym] = by4[t.sym] || []).push(t));
let inWin = 0, inLose = 0, out = 0; const Rin = [], Rout = [], Rlose = [];
for (const t of T1) { const z = (by4[t.sym] || []).find(u => t.tIn >= u.tIn && t.tIn < u.tOut && u.side === t.side); if (!z) { out++; Rout.push(t.R); } else if (z.R > 0) { inWin++; Rin.push(t.R); } else { inLose++; Rlose.push(t.R); } }
L.push('\n## 3. Les trades 1h pendant les bons mouvements 4h\n', '| Trades 1h… | Part | Espérance 1h |', '|---|---|---|', `| pendant un trade 4h gagnant (même sens) | ${pc(inWin / T1.length)} | ${f2(m(Rin))} R |`, `| pendant un trade 4h perdant | ${pc(inLose / T1.length)} | ${f2(m(Rlose))} R |`, `| hors de tout trade 4h | ${pc(out / T1.length)} | ${f2(m(Rout))} R |`);
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
