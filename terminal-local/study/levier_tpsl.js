/* Exploration (pas un protocole de sélection) : taille de position / levier, largeur du stop, objectif fixe en R, sur les stratégies 4h et 1h du bot.
   Usage : DATA=<dossier des données> node study/levier_tpsl.js */
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad';
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const SETS = tf => [['2020-23', S + '/data/' + tf, D(2020), D(2024), 1, 30], ['2024-25', S + '/data/' + tf, D(2024), D(2026), 1, 30], ['2026', S + '/d26/' + tf, D(2026), D(2027), 1, 30], ['31-100', S + '/d31/' + tf, D(2024), D(2027), 31, 100]];
const BOTS = [['4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }, [0.25, 0.5, 1, 1.5, 2]], ['1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }, [1, 1.5, 2, 3]]];
const bands = (c, p) => { const n = c.length, m = new Array(n).fill(NaN); let s = 0; for (let i = 0; i < n; i++) { s += c[i]; if (i >= p) s -= c[i - p]; if (i >= p - 1) m[i] = s / p; } return m; };
function simTP(k, mid, t, tpR, maxBars) {   // sortie du bot + objectif fixe à tpR × la distance du stop (ordre limite, touché en cours de bougie ; stop prioritaire)
  const s = t.side, i = t.i, px = k[i].close, sl = t.sl, R1 = Math.abs(px - sl), tp = px + s * tpR * R1; let x = null, j;
  for (j = i + 1; j <= Math.min(k.length - 1, i + maxBars); j++) { const b = k[j];
    if (s > 0 ? b.low <= sl : b.high >= sl) { x = s > 0 ? Math.min(sl, b.open) : Math.max(sl, b.open); break; }
    if (s > 0 ? b.high >= tp : b.low <= tp) { x = s > 0 ? Math.max(tp, b.open) : Math.min(tp, b.open); break; }
    if (s > 0 ? b.close < mid[j] : b.close > mid[j]) { x = b.close; break; } }
  if (x === null) { j = Math.min(k.length - 1, i + maxBars); x = k[j].close; }
  return { tOut: k[j].time, ret: s * (x / px - 1) };
}
const fmt = (R, P) => `${R >= 0 ? '+' : ''}${R.toFixed(2)} R · ${P.ret >= 0 ? '+' : ''}${(P.ret * 100).toFixed(0)} % (${(P.maxDD * 100).toFixed(0)} %)`;
const pf = (L, tf, o) => ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], Object.assign({ capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }, o));
const mR = L => L.length ? L.reduce((s, t) => s + t.R, 0) / L.length : 0;
for (const [tf, B, STOPS] of BOTS) {
  const base = {}, stops = {}, tps = {};
  for (const [nm, dir, a, b, r0, r1] of SETS(tf)) {
    base[nm] = []; stops[nm] = STOPS.map(() => []); tps[nm] = [2, 3, 5].map(() => []);
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) {
      const sym = f.split('-')[0];
      const r = fs.readFileSync(dir + '/' + f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= a - (tf === '4h' ? 400 : 100) * 86400 && x[0] < b + 60 * 86400);
      if (r.length < 600) continue;
      const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), cache = {}, mid = bands(k.map(x => x.close), B.period);
      const pre = { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: B.fresh, minVolR: B.vol };
      const run = st => ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: st, pre, rankCache: cache })
        .filter(t => t.tIn >= a && t.tIn < b && rk(sym, t.tIn) >= r0 && rk(sym, t.tIn) <= r1).map(t => { const q = rk(sym, t.tIn), fee = 2 * (0.001 + slip(q)); return Object.assign({}, t, { sym, rank: q, fee, ret: t.ret - fee, R: (t.ret - fee) / t.stopDist }); });
      STOPS.forEach((st, si) => { const L = run(st); stops[nm][si].push(...L); if (st === B.stopATR) { base[nm].push(...L);
        [2, 3, 5].forEach((tp, ti) => tps[nm][ti].push(...L.map(t => { const e = simTP(k, mid, t, tp, B.maxBars), ret = e.ret - t.fee; return Object.assign({}, t, { tOut: e.tOut, ret, R: ret / t.stopDist }); }))); } });
    }
  }
  const P = Object.keys(base);
  console.log(`\n=== ${tf} (${B.period} × ${B.mult}, stop ${B.stopATR} ATR) ===`);
  // levier réellement utilisé avec les réglages du bot
  for (const nm of P) { const pt = pf(base[nm], tf).trades, ev = []; pt.forEach(t => { const x = t.notional / t.eqBefore; ev.push([t.tIn, x], [t.tOut, -x]); }); ev.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    let cur = 0, mx = 0, w = 0, tot = 0, last = ev.length ? ev[0][0] : 0; for (const [t, d] of ev) { tot += cur * (t - last); w += t - last; last = t; cur += d; mx = Math.max(mx, cur); }
    const per = pt.map(t => t.notional / t.eqBefore).sort((p, q) => p - q);
    console.log(`levier utilisé ${nm} : par position médiane ×${per[per.length >> 1].toFixed(2)} (stop médian ${(100 * pt.map(t => t.stopDist).sort((p, q) => p - q)[pt.length >> 1]).toFixed(1)} %), toutes positions : moyenne ×${(tot / w).toFixed(2)}, maximum ×${mx.toFixed(2)} (plafond ×3)`); }
  console.log('\n| Taille (risque par trade · positions max · levier max) | ' + P.join(' | ') + ' |');
  for (const [rsk, mp, lev] of [[0.5, 5, 3], [0.75, 5, 3], [1, 5, 3], [1.5, 5, 3], [2, 5, 3], [0.75, 3, 3], [0.75, 8, 3], [0.75, 10, 3], [1, 8, 3], [1, 8, 5], [1.5, 8, 5]])
    console.log(`| ${rsk} % · ${mp} pos. · ×${lev} | ` + P.map(nm => { const st = pf(base[nm], tf, { risk: rsk, maxPos: mp, lev }).stats; return `${st.ret >= 0 ? '+' : ''}${(st.ret * 100).toFixed(0)} % (${(st.maxDD * 100).toFixed(0)} %)`; }).join(' | ') + ' |');
  console.log('\n| Stop (ATR au-delà de la bougie) | ' + P.join(' | ') + ' |');
  STOPS.forEach((st, si) => console.log(`| ${st}${st === B.stopATR ? ' (bot)' : ''} | ` + P.map(nm => fmt(mR(stops[nm][si]), pf(stops[nm][si], tf).stats)).join(' | ') + ' |'));
  console.log('\n| Objectif fixe en plus de la sortie à la moyenne | ' + P.join(' | ') + ' |');
  console.log('| aucun (bot) | ' + P.map(nm => fmt(mR(base[nm]), pf(base[nm], tf).stats)).join(' | ') + ' |');
  [2, 3, 5].forEach((tp, ti) => console.log(`| ${tp} R | ` + P.map(nm => fmt(mR(tps[nm][ti]), pf(tps[nm][ti], tf).stats)).join(' | ') + ' |'));
}
