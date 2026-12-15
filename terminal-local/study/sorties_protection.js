/* Protéger les gros gains : stop qui suit le prix seulement une fois le trade bien gagnant. Mêmes entrées que le bot.
   Protocole : docs/SORTIES_PROTECTION.md (écrit avant le lancement). Usage : DATA=<dossier> [STRATS=4h,1h,1h0,15m] node study/sorties_protection.js */
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad';
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const SETS = tf => [['2020-2023', S + '/data/' + tf, D(2020), D(2024), 1, 30], ['2024-2025', S + '/data/' + tf, D(2024), D(2026), 1, 30],
  ['2026', S + (tf === '15m' ? '/fut/spot15' : '/d26/' + tf), D(2026), D(2027), 1, 30], ['n° 31-100', S + '/d31/' + tf, D(2024), D(2027), 31, 100]];
const STRATS = [['4h', '4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', '1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['1h0', '1h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0, climaxVol: 0 }], ['15m', '15m', { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2 }]]
  .filter(([id]) => (process.env.STRATS || '4h,1h,1h0,15m').split(',').includes(id));
const NOMS = { '4h': '4h (65 × 2,9)', '1h': '1h (260 × 2,9)', '1h0': "1h d'origine (65 × 2,9)", '15m': '15 min (130 × 2,9)' };
// a = seuil d'activation en R (meilleure clôture) ; lock = stop remonté à +lock R ; trail = stop suiveur à trail ATR de la meilleure clôture ; give = stop qui rend au plus give × le gain max
const V = [['A. Base (stop fixe)', {}], ['P1. Dès +2 R : stop verrouillé à +1 R', { a: 2, lock: 1 }], ['P2. Dès +3 R : stop verrouillé à +2 R', { a: 3, lock: 2 }],
  ['P3. Dès +2 R : stop suiveur 3 ATR', { a: 2, trail: 3 }], ['P4. Dès +3 R : stop suiveur 2 ATR', { a: 3, trail: 2 }], ['P5. Dès +2 R : rendre au plus la moitié du gain max', { a: 2, give: 0.5 }]];
const bandsMid = (c, p) => { const n = c.length, m = new Array(n).fill(NaN); let s = 0; for (let i = 0; i < n; i++) { s += c[i]; if (i >= p) s -= c[i - p]; if (i >= p - 1) m[i] = s / p; } return m; };
function sim(k, mid, A, t, o, maxBars) {
  const s = t.side, i = t.i, px = k[i].close, R1 = Math.abs(px - t.sl); let sl = t.sl, best = px, x = null, j, maxR = 0;
  for (j = i + 1; j <= Math.min(k.length - 1, i + maxBars); j++) { const b = k[j];
    if (s > 0 ? b.low <= sl : b.high >= sl) { x = s > 0 ? Math.min(sl, b.open) : Math.max(sl, b.open); break; }
    if (s > 0 ? b.close < mid[j] : b.close > mid[j]) { x = b.close; break; }
    best = s > 0 ? Math.max(best, b.close) : Math.min(best, b.close); const g = s * (best - px) / R1; maxR = Math.max(maxR, g);
    if (o.a && g >= o.a) { let ns = sl;
      if (o.lock) ns = px + s * o.lock * R1; if (o.trail) ns = best - s * o.trail * A[j]; if (o.give) ns = px + s * (1 - o.give) * g * R1;
      if (s * (ns - sl) > 0) sl = ns; } }
  if (x === null) { j = Math.min(k.length - 1, i + maxBars); x = k[j].close; }
  return { tOut: k[j].time, ret: s * (x / px - 1), maxR };
}
const atr = k => ST.atr(k.map(x => x.high), k.map(x => x.low), k.map(x => x.close), 14);
for (const [id, tf, B] of STRATS) {
  const res = V.map(() => []), rendu = [];
  for (const [nm, dir, a, b, r0, r1] of SETS(tf)) {
    const T = V.map(() => []);
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) {
      const sym = f.split('-')[0];
      const r = fs.readFileSync(dir + '/' + f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= a - (tf === '4h' ? 400 : tf === '1h' ? 100 : 30) * 86400 && x[0] < b + 60 * 86400);
      if (r.length < 600) continue;
      const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), mid = bandsMid(k.map(x => x.close), B.period), A = atr(k);
      const pre = { minBeyond20: 0.3, trend200: true, antiClimax: true, climaxVol: B.climaxVol, trueBreak: true, fresh: B.fresh, minVolR: B.vol };
      for (const t of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre })) {
        if (t.tIn < a || t.tIn >= b) continue; const q = rk(sym, t.tIn); if (!(q >= r0 && q <= r1)) continue; const fee = 2 * (0.001 + slip(q));
        V.forEach(([, o], vi) => { const e = sim(k, mid, A, t, o, B.maxBars), ret = e.ret - fee; T[vi].push(Object.assign({}, t, { sym, rank: q, tOut: e.tOut, ret, R: ret / t.stopDist, maxR: e.maxR })); });
      }
    }
    const L0 = T[0], big = L0.filter(t => t.maxR >= 2), lost = big.filter(t => t.R < 0);
    rendu.push(`${nm} : ${big.length} trades sur ${L0.length} ont atteint +2 R ; ${lost.length} ont fini perdants (${big.length ? Math.round(100 * lost.length / big.length) : 0} %) ; ces ${big.length} trades rapportent en moyenne ${big.length ? (big.reduce((s, t) => s + t.R, 0) / big.length).toFixed(2) : '—'} R`);
    T.forEach((L, vi) => { const P = ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
      const m = L.length ? L.reduce((x, t) => x + t.R, 0) / L.length : 0; res[vi].push(`${m >= 0 ? '+' : ''}${m.toFixed(2)} R · ${P.ret >= 0 ? '+' : ''}${(P.ret * 100).toFixed(0)} % (${(P.maxDD * 100).toFixed(0)} %)`); });
  }
  console.log(`\n### ${NOMS[id]}\n\nGains rendus avec le stop fixe :\n` + rendu.map(x => '- ' + x).join('\n') + '\n\n| Sortie | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |\n|---|---|---|---|---|');
  V.forEach(([lab], vi) => console.log(`| ${lab} | ${res[vi].join(' | ')} |`));
}
