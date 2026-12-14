/* Cassure retardée : si la 1re clôture hors de la bande est refusée par un filtre, laisser une bougie suivante donner le signal
   (tant que le prix reste hors de la bande, au plus W bougies après la sortie). Protocole : docs/CASSURE_RETARDEE.md (écrit avant).
   Usage : DATA=<dossier des données> [TFS=4h,1h,15m] node study/cassure_retardee.js */
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad';
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const SETS = tf => [['2020-2023', S + '/data/' + tf, D(2020), D(2024), 1, 30], ['2024-2025', S + '/data/' + tf, D(2024), D(2026), 1, 30],
  ['2026', S + (tf === '15m' ? '/fut/spot15' : '/d26/' + tf), D(2026), D(2027), 1, 30], ['n° 31-100', S + '/d31/' + tf, D(2024), D(2027), 31, 100]];
const BOTS = [['4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['15m', { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2 }]].filter(([tf]) => (process.env.TFS || '4h,1h,15m').split(',').includes(tf));
const WS = [0, 2, 4, 8, 16];
const tw = L => { const w = {}; for (const t of L) { const k = Math.floor(t.tIn / 604800); w[k] = (w[k] || 0) + t.R; } const v = Object.values(w), n = v.length; if (n < 3) return 0;
  const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)); return sd > 0 ? m / sd * Math.sqrt(n) : 0; };
const out = {};
for (const [tf, B] of BOTS) {
  const res = WS.map(() => []);
  for (const [nm, dir, a, b, r0, r1] of SETS(tf)) {
    const T = WS.map(() => []);
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) {
      const sym = f.split('-')[0];
      const r = fs.readFileSync(dir + '/' + f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= a - (tf === '4h' ? 400 : tf === '1h' ? 100 : 30) * 86400 && x[0] < b + 60 * 86400);
      if (r.length < 600) continue;
      const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), cache = {};
      const pre = { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: B.fresh, minVolR: B.vol };
      WS.forEach((W, wi) => { for (const t of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre, late: W, rankCache: cache })) {
        if (t.tIn < a || t.tIn >= b) continue; const q = rk(sym, t.tIn); if (!(q >= r0 && q <= r1)) continue;
        const ret = t.ret - 2 * (0.001 + slip(q)); T[wi].push(Object.assign({}, t, { sym, rank: q, ret, R: ret / t.stopDist })); } });
    }
    T.forEach((L, wi) => { const P = ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
      const m = x => x.length ? x.reduce((s, t) => s + t.R, 0) / x.length : 0, late = L.filter(t => t.i > t.i0);
      res[wi].push({ nm, R: m(L), n: L.length, ret: P.ret, dd: P.maxDD, lateR: m(late), lateN: late.length, lateT: tw(late), lateDelay: late.length ? late.reduce((s, t) => s + t.i - t.i0, 0) / late.length : 0 }); });
  }
  out[tf] = res;
  console.log(`\n== ${tf} (${B.period} × ${B.mult}) — ensemble : R · trades · portefeuille (pire baisse) — trades ajoutés : R (t hebdo) · nombre · retard moyen`);
  WS.forEach((W, wi) => console.log(`| ${W ? 'jusqu\'à ' + W + ' bougies' : 'base (1re clôture seulement)'} | ` + res[wi].map(x => `${x.R >= 0 ? '+' : ''}${x.R.toFixed(2)} R · ${x.n} · ${x.ret >= 0 ? '+' : ''}${(x.ret * 100).toFixed(0)} % (${(x.dd * 100).toFixed(0)} %)` + (W ? ` — ajoutés ${x.lateR >= 0 ? '+' : ''}${x.lateR.toFixed(2)} R (t ${x.lateT.toFixed(1)}) · ${x.lateN} · ${x.lateDelay.toFixed(1)} b.` : '')).join(' | ') + ' |'));
}
fs.writeFileSync(S + '/cassure_retardee.json', JSON.stringify(out));
