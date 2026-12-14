/* Sorties évolutives (TP et SL qui bougent) sur les deux stratégies du bot : 4h (65 × 2,9) et 1h (260 × 2,9).
   Mêmes entrées que le bot ; seule la sortie change. Protocole : docs/SORTIES_EVOLUTIVES.md (écrit avant le lancement).
   Usage : DATA=<dossier des données> [TFS=4h,1h | TFS=15m] node study/sorties_evolutives.js */
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad';
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const SETS = tf => [['2020-2023', S + '/data/' + tf, D(2020), D(2024), 1, 30], ['2024-2025', S + '/data/' + tf, D(2024), D(2026), 1, 30],
  ['2026', S + (tf === '15m' ? '/fut/spot15' : '/d26/' + tf), D(2026), D(2027), 1, 30], ['n° 31-100', S + '/d31/' + tf, D(2024), D(2027), 31, 100]];
const BOTS = [['4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['15m', { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2 }]].filter(([tf]) => (process.env.TFS || '4h,1h').split(',').includes(tf));   // TFS=15m pour le 15 min
/* Variantes. s = sens, R1 = distance du stop initial en prix. Chaque bougie : 1) stop touché (au pire de l'ouverture et du stop),
   2) prise partielle touchée, 3) sorties à la clôture, 4) mise à jour du stop à la clôture. */
const V = [
  ['A. Base (stop fixe, sortie à la clôture au-delà de la moyenne)', {}],
  ['B. Stop au point mort dès +1 R', { be: 1 }],
  ['C. Stop suiveur 3 ATR dès +1,5 R', { trail: 3, trailFrom: 1.5 }],
  ['D. Stop suiveur 2 ATR dès +1 R', { trail: 2, trailFrom: 1 }],
  ['E. Stop qui suit la moyenne des bandes (touchée en cours de bougie)', { midStop: 1 }],
  ['F. Moitié encaissée à +2 R, reste comme la base', { half: 2 }],
  ['G. Laisser courir : stop suiveur 3 ATR seul, durée × 2', { trail: 3, trailFrom: 0, noMid: 1, dur: 2 }],
  ['H. Sortie sur bougie d\'épuisement (> 2,5 ATR dans le sens du trade)', { climax: 2.5 }],
];
function bands(c, p, m) { const n = c.length, mid = new Array(n).fill(NaN); let s = 0, s2 = 0; for (let i = 0; i < n; i++) { s += c[i]; s2 += c[i] * c[i]; if (i >= p) { s -= c[i - p]; s2 -= c[i - p] * c[i - p]; } if (i >= p - 1) mid[i] = s / p; } return mid; }
function atr(k) { const n = k.length, A = new Array(n).fill(NaN); let a = 0; for (let i = 1; i < n; i++) { const tr = Math.max(k[i].high - k[i].low, Math.abs(k[i].high - k[i - 1].close), Math.abs(k[i].low - k[i - 1].close)); if (i <= 14) { a += tr / 14; if (i === 14) A[i] = a; } else { a = (a * 13 + tr) / 14; A[i] = a; } } return A; }
function sim(k, mid, A, t, o, maxBars) {
  const s = t.side, i = t.i, px = k[i].close, sl0 = t.sl, R1 = Math.abs(px - sl0), n = k.length, mb = maxBars * (o.dur || 1);
  let sl = sl0, best = px, part = 0, partPx = 0, x = null, j;
  for (j = i + 1; j <= Math.min(n - 1, i + mb); j++) {
    const b = k[j];
    if (s > 0 ? b.low <= sl : b.high >= sl) { x = s > 0 ? Math.min(sl, b.open) : Math.max(sl, b.open); break; }
    if (o.half && !part) { const tp = px + s * o.half * R1; if (s > 0 ? b.high >= tp : b.low <= tp) { part = 0.5; partPx = s > 0 ? Math.max(tp, b.open) : Math.min(tp, b.open); } }
    if (!o.noMid && (s > 0 ? b.close < mid[j] : b.close > mid[j])) { x = b.close; break; }
    if (o.climax && s * (b.close - b.open) > o.climax * A[j]) { x = b.close; break; }
    best = s > 0 ? Math.max(best, b.close) : Math.min(best, b.close);
    if (o.be && s * (best - px) >= R1 && s * (px - sl) > 0) sl = px * (1 + s * 0.0025);
    if (o.trail && s * (best - px) >= o.trailFrom * R1) { const ns = best - s * o.trail * A[j]; if (s * (ns - sl) > 0) sl = ns; }
    if (o.midStop && s * (mid[j] - sl) > 0) sl = mid[j];
  }
  if (x === null) { j = Math.min(n - 1, i + mb); x = k[j].close; }
  const ret = part ? 0.5 * s * (partPx / px - 1) + 0.5 * s * (x / px - 1) : s * (x / px - 1);
  return { tOut: k[j].time, j, ret, exit: x };
}
for (const [tf, B] of BOTS) {
  const res = V.map(() => []);
  for (const [nm, dir, a, b, r0, r1] of SETS(tf)) {
    const T = V.map(() => []);
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) {
      const sym = f.split('-')[0];
      const r = fs.readFileSync(dir + '/' + f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= a - (tf === '4h' ? 400 : tf === '1h' ? 100 : 30) * 86400 && x[0] < b + 60 * 86400);
      if (r.length < 600) continue;
      const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), mid = bands(k.map(x => x.close), B.period), A = atr(k);
      const pre = { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: B.fresh, minVolR: B.vol };
      for (const t of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre })) {
        if (t.tIn < a || t.tIn >= b) continue; const q = rk(sym, t.tIn); if (!(q >= r0 && q <= r1)) continue;
        const fee = 2 * (0.001 + slip(q));
        V.forEach(([, o], vi) => { const e = sim(k, mid, A, t, o, B.maxBars), ret = e.ret - fee; T[vi].push(Object.assign({}, t, { sym, rank: q, tOut: e.tOut, j: e.j, exit: e.exit, ret, R: ret / t.stopDist })); });
      }
    }
    T.forEach((L, vi) => { const P = ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
      const m = L.length ? L.reduce((x, t) => x + t.R, 0) / L.length : 0, w = L.length ? L.filter(t => t.R > 0).length / L.length : 0;
      res[vi].push({ nm, R: m, n: L.length, w, ret: P.ret, dd: P.maxDD }); });
  }
  console.log(`\n== ${tf} (${B.period} × ${B.mult})`);
  V.forEach(([lab], vi) => console.log(`| ${lab} | ` + res[vi].map(x => `${x.R >= 0 ? '+' : ''}${x.R.toFixed(2)} R · ${(x.w * 100).toFixed(0)} % · ${x.ret >= 0 ? '+' : ''}${(x.ret * 100).toFixed(0)} % (${(x.dd * 100).toFixed(0)} %)`).join(' | ') + ' |'));
  fs.writeFileSync(`${S}/sorties_${tf}.json`, JSON.stringify(res));
}
