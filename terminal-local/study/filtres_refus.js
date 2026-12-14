/* Les cassures que le bot refuse à cause d'un seul filtre : auraient-elles fait de bons trades ?
   Pour chaque filtre (ou partie de filtre), on l'enlève seul, tous les autres gardés : les trades ajoutés sont exactement ceux refusés par ce filtre seul.
   Protocole : docs/FILTRES_REFUS.md (écrit avant le lancement). Usage : DATA=<dossier des données> [TFS=4h,1h,15m] node study/filtres_refus.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad', nn = Number.isFinite;
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const SETS = tf => [['2020-2023', S + '/data/' + tf, D(2020), D(2024), 1, 30], ['2024-2025', S + '/data/' + tf, D(2024), D(2026), 1, 30],
  ['2026', S + (tf === '15m' ? '/fut/spot15' : '/d26/' + tf), D(2026), D(2027), 1, 30], ['n° 31-100', S + '/d31/' + tf, D(2024), D(2027), 31, 100]];
const BOTS = [['4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['15m', { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2 }]].filter(([tf]) => (process.env.TFS || '4h,1h,15m').split(',').includes(tf));
// parties des filtres, recodées à l'identique du moteur (app/strat_engine.js) pour pouvoir les enlever une par une
const PARTS = {
  grande: (x, i, s) => !(x.h[i] - x.l[i] > 0) || (x.h[i] - x.l[i]) / x.A[i] <= 2.5,                                                   // bougie ≤ 2,5 ATR
  meche: (x, i, s) => { const rg = x.h[i] - x.l[i]; if (!(rg > 0)) return true; const wk = s > 0 ? x.h[i] - Math.max(x.o[i], x.c[i]) : Math.min(x.o[i], x.c[i]) - x.l[i]; return wk / rg <= 0.3; },
  volx: (x, i, s) => { if (!x.hasVol || i < 20) return true; let sv = 0; for (let q = i - 19; q <= i; q++) sv += x.v[q]; return !(x.v[i] > 4 * sv / 20); },  // volume ≤ 4 × moyenne 20
  ecarte: (x, i, s) => i >= 5 && s * ((s > 0 ? x.B.up[i] : x.B.lo[i]) - (s > 0 ? x.B.up[i - 5] : x.B.lo[i - 5])) >= 0,                 // la bande cassée s'écarte (vraie cassure)
  loin: (x, i, s) => s * (x.c[i] - x.E[i]) / x.A[i] < 10,                                                                              // < 10 ATR de l'EMA 200 (vraie cassure)
  franche: (x, i, s) => s * (x.c[i] - (s > 0 ? x.B20.up[i] : x.B20.lo[i])) / x.A[i] >= 0.3,                                             // 0,3 ATR au-delà de la bande 20 × 2
};
const VARS = [['bot (tous les filtres)', []], ['sans anti-épuisement (les 3 parties)', ['grande', 'meche', 'volx']], ['sans « bougie > 2,5 ATR »', ['grande']], ['sans « volume > 4 × »', ['volx']],
  ['sans « mèche > 30 % »', ['meche']], ['sans « cassure franche »', ['franche']], ['sans « bande qui s\'écarte »', ['ecarte']], ['sans « < 10 ATR de l\'EMA 200 »', ['loin']]];
const tw = L => { const w = {}; for (const t of L) { const k = Math.floor(t.tIn / 604800); w[k] = (w[k] || 0) + t.R; } const v = Object.values(w), n = v.length; if (n < 3) return 0;
  const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)); return sd > 0 ? m / sd * Math.sqrt(n) : 0; };
const out = {};
for (const [tf, B] of BOTS) {
  const res = VARS.map(() => []);
  for (const [nm, dir, a, b, r0, r1] of SETS(tf)) {
    const T = VARS.map(() => []);
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) {
      const sym = f.split('-')[0];
      const r = fs.readFileSync(dir + '/' + f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= a - (tf === '4h' ? 400 : tf === '1h' ? 100 : 30) * 86400 && x[0] < b + 60 * 86400);
      if (r.length < 600) continue;
      const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), cache = {};
      const c = k.map(z => z.close), x = { o: k.map(z => z.open), h: k.map(z => z.high), l: k.map(z => z.low), c, v: k.map(z => z.volume || 0) };
      x.hasVol = x.v.some(z => z > 0); x.A = ST.atr(x.h, x.l, c, 14); x.B = ST.bands(c, B.period, B.mult); x.B20 = ST.bands(c, 20, 2);
      x.E = c.map(() => NaN); { let e = NaN; const k2 = 2 / 201; for (let i = 0; i < c.length; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= 199) x.E[i] = e; } }
      VARS.forEach(([, off], vi) => {
        const keep = Object.keys(PARTS).filter(p => !off.includes(p));
        const pre = { trend200: true, fresh: B.fresh, minVolR: B.vol };   // les filtres découpés passent par accept
        const L = ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre, rankCache: cache,
          accept: (i, s) => keep.every(p => PARTS[p](x, i, s)) });
        for (const t of L) { if (t.tIn < a || t.tIn >= b) continue; const q = rk(sym, t.tIn); if (!(q >= r0 && q <= r1)) continue;
          const ret = t.ret - 2 * (0.001 + slip(q)); T[vi].push(Object.assign({}, t, { sym, rank: q, ret, R: ret / t.stopDist, added: off.length > 0 && !off.every(p => PARTS[p](x, t.i, t.side)) })); }
      });
    }
    T.forEach((L, vi) => { const P = ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
      const m = z => z.length ? z.reduce((s, t) => s + t.R, 0) / z.length : 0, ad = L.filter(t => t.added);
      res[vi].push({ nm, R: m(L), n: L.length, ret: P.ret, dd: P.maxDD, addR: m(ad), addN: ad.length, addT: tw(ad), addW: ad.length ? ad.filter(t => t.R > 0).length / ad.length : 0 }); });
  }
  out[tf] = res;
  console.log(`\n== ${tf} (${B.period} × ${B.mult}) — ensemble : R · trades · portefeuille (pire baisse) — refusés par ce seul filtre : R (t hebdo) · nombre · gagnants`);
  VARS.forEach(([lab], vi) => console.log(`| ${lab} | ` + res[vi].map(z => `${z.R >= 0 ? '+' : ''}${z.R.toFixed(2)} R · ${z.n} · ${z.ret >= 0 ? '+' : ''}${(z.ret * 100).toFixed(0)} % (${(z.dd * 100).toFixed(0)} %)`
    + (vi ? ` — refusés ${z.addR >= 0 ? '+' : ''}${z.addR.toFixed(2)} R (t ${z.addT.toFixed(1)}) · ${z.addN} · ${(z.addW * 100).toFixed(0)} %` : '')).join(' | ') + ' |'));
}
fs.writeFileSync(S + '/filtres_refus.json', JSON.stringify(out));
