// Le simulateur sur bougies OHLC (1h ou 15m) donne-t-il les mêmes résultats que le rejeu exact sur le chemin en 1 minute ?
// Mêmes trades (instants et sens tirés au hasard), mêmes règles (stop suiveur et point mort déplacés à la clôture de la bougie du timeframe).
// Usage : node tests/ohlc_vs_1m.js <CSV 1m> [minutes par bougie : 60]
'use strict';
const fs = require('fs'), E = require('../app/bot_engine.js'), IND = require('../app/indicators.js');
const M = +(process.argv[3] || 60), m1 = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(l => l.split(',').map(Number));
const B = []; m1.forEach((r, k) => { const t = Math.floor(r[0] / (60 * M)) * 60 * M; let b = B[B.length - 1]; if (!b || b.t !== t) B.push(b = { t, o: r[1], h: r[2], l: r[3], c: r[4], k0: k, k1: k }); b.h = Math.max(b.h, r[2]); b.l = Math.min(b.l, r[3]); b.c = r[4]; b.k1 = k; });
const A = IND.atr(B.map(b => b.h), B.map(b => b.l), B.map(b => b.c), 14), rng = E.mulberry(3);
const run = (pol, i, side, H, fine) => {
  const pos = E.openPos(side, B[i].c, A[i], pol, H, 0.0005);
  for (let k = i + 1; k < B.length; k++) {
    const bar = B[k]; let r;
    if (fine) { for (let q = bar.k0; q <= bar.k1; q++) { r = E.onPrice(pos, { o: m1[q][1], h: m1[q][2], l: m1[q][3], c: m1[q][4] }, pol, 0.0005); if (r.exit !== undefined) break; } }
    else r = E.onPrice(pos, bar, pol, 0.0005);
    if (r.exit === undefined) r = E.onBarEnd(pos, bar, pol, 0.0005);
    if (r.exit === undefined) r = E.onClose(pos, bar.c, null, pol);
    if (r.exit !== undefined) return side * (r.exit / B[i].c - 1) / (Math.abs(B[i].c - pos.sl0) / B[i].c);
  }
  return null;
};
let worst = 0, bad = 0;
for (const tactic of ['scalp', 'swing']) for (const pol of E.grid(tactic).filter((_, k) => k % 11 === 0)) {
  const D = [], a = [], b = [];
  for (let q = 0; q < 1500; q++) { const i = 20 + Math.floor(rng() * (B.length - 80)), side = rng() < 0.5 ? 1 : -1, H = E.TACTICS[tactic].hs[(pol.h || 3) - 1], x = run(pol, i, side, H, false), y = run(pol, i, side, H, true); if (x === null || y === null) continue; a.push(x); b.push(y); D.push(x - y); }
  const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length, md = mean(D), se = Math.sqrt(D.reduce((s, x) => s + (x - md) ** 2, 0) / D.length / D.length);
  if (Math.abs(md / se) > Math.abs(worst)) worst = md / se;
  if (md > 0.02 && md / se > 3) { bad++; console.log('OPTIMISTE', tactic, JSON.stringify(pol), 'OHLC', mean(a).toFixed(3), '1m', mean(b).toFixed(3), 'écart', md.toFixed(3), 'R'); }
}
console.log(bad ? `${bad} politique(s) où l'OHLC est plus optimiste que le chemin 1m` : `OK (${M} min) : l'OHLC n'est jamais plus optimiste que le chemin 1m de plus de 0,02 R (z extrême ${worst.toFixed(2)})`); process.exit(bad ? 1 : 0);
