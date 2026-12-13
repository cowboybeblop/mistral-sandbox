/* La stratégie actuelle en 1h ? BTC + top 30 de chaque année, frais OKX (taker 0,10 % + glissement), archives Binance 1h 2020-2026.
   Variantes : mêmes réglages qu'en 4h (65 × 2,9, 3 filtres, 40 bougies = 40 h) ; équivalent en durée (bandes 260 × 2,9 = 65 bougies 4h, 160 bougies max) ;
   sans filtres ; 20 × 2,5. Avant juillet 2024 / juillet 2024 → décembre 2025 / 2026 ; portefeuille risque 0,75 %, 5 positions, levier 3.
   Usage : node study/test_1h.js <dossier CSV 1h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'TEST_1H.md');
const A0 = Date.UTC(2024, 6, 1) / 1000, A1 = Date.UTC(2026, 0, 1) / 1000, per = (t) => t < A0 ? 'avant' : t < A1 ? 'obs' : '2026';
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const F = { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true };
const V = [['Mêmes réglages qu’en 4h : 65 × 2,9 + 3 filtres, 40 bougies (40 h)', { period: 65, mult: 2.9, pre: F }], ['Équivalent en durée : 260 × 2,9 + 3 filtres, 160 bougies (= 40 bougies 4h)', { period: 260, mult: 2.9, pre: F, maxBars: 160 }],
  ['65 × 2,9 sans filtre', { period: 65, mult: 2.9 }], ['20 × 2,5 sans filtre (d’origine)', { period: 20, mult: 2.5 }], ['65 × 2,9 + 3 filtres, 80 bougies max', { period: 65, mult: 2.9, pre: F, maxBars: 80 }]];
const SER = fs.readdirSync(DIR).filter(f => /-1h\.csv$/.test(f)).map(f => ({ sym: f.split('-')[0], k: fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] })) })).filter(X => X.k.length > 1200);
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} R <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '1h', market: 'spot', trades: T.filter(x => x.tIn >= a && x.tIn < b).sort((x, y) => x.tIn - y.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
const L = ['# La stratégie actuelle en 1h\n', `BTC + top 30 de chaque année (${SER.length} cryptos), bougies 1h 2020-2026, frais OKX. Portefeuille : 10 000 $ au départ de chaque période, risque 0,75 %, 5 positions, levier 3. Script : \`study/test_1h.js\`.\n`,
  '| Variante | Avant juillet 2024 | Juillet 2024 → déc. 2025 | 2026 | Stop médian | Frais en R | Portefeuille juillet 2024 → nov. 2026 | Portefeuille 2026 |', '|---|---|---|---|---|---|---|---|'];
for (const [nm, o] of V) { const T = [];
  for (const X of SER) ST.trades(X.k, Object.assign({ cost: 0, from: 1000, exit: 'mid' }, o)).forEach(t => { const rk = rankOf(X.sym, t.tIn); if (!rk || rk > 30) return; const fee = 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003)), net = t.ret - fee;
    T.push({ sym: X.sym, rank: rk, tIn: t.tIn, tOut: t.tOut, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist, feeR: fee / t.stopDist }); });
  const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
  L.push(`| ${nm} | ${['avant', 'obs', '2026'].map(p => fR(T.filter(t => per(t.tIn) === p).map(t => t.R))).join(' | ')} | ${(med(T.map(t => t.stopDist)) * 100).toFixed(1)} % | ${med(T.map(t => t.feeR)).toFixed(2)} R | ${fP(pf(T, A0, Infinity))} | ${fP(pf(T, A1, Infinity))} |`); process.stderr.write('.'); }
L.push('\n*Pour comparer, en 4h (docs/AUTOCRITIQUE_CASSURES_2.md) : +0,27 / +0,20 / +0,53 R par trade ; portefeuille juillet 2024 → novembre 2026 +140 %, 2026 +64 %.*');
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
