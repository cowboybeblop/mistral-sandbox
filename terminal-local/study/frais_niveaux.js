/* Combien coûtent les frais ? Les stratégies du bot avec trois barèmes : OKX au comptant « taker » (hypothèse actuelle, 0,1 % + glissement),
   contrats perpétuels OKX « taker » (0,05 % + glissement) et perpétuels « maker » (0,02 %, ordres limites, sans glissement). Usage : DATA=<dossier> node study/frais_niveaux.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad';
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = s => Date.parse(s) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const BAR = [['sans frais', () => 0], ['perpétuels maker 0,02 %', q => 0.0002], ['perpétuels taker 0,05 % + glissement', q => 0.0005 + slip(q)], ['comptant taker 0,1 % + glissement (actuel)', q => 0.001 + slip(q)]];
const STRATS = [['4h', '4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', '1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['15m', '15m', { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2 }]];
const PER = tf => [['2024-2025', `${S}/data/${tf}`, D('2024-01-01'), D('2026-01-01')], ['2026', tf === '15m' ? `${S}/fut/spot15` : `${S}/d26/${tf}`, D('2026-01-01'), D('2027-01-01')]];
const load = f => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0).map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] }));
console.log('| Stratégie, période | Trades | Distance du stop (médiane) | Frais aller-retour actuels, en R | ' + BAR.map(b => b[0]).join(' | ') + ' |\n|---|---|---|---|' + BAR.map(() => '---|').join(''));
for (const [nm, tf, B] of STRATS) for (const [pn, dir, a, b] of PER(tf)) {
  const T = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) { const sym = f.split('-')[0], k = load(dir + '/' + f).filter(x => x.time >= a - (tf === '4h' ? 400 : tf === '1h' ? 100 : 30) * 86400 && x.time < b + 60 * 86400); if (k.length < 600) continue;
    for (const t of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: B.fresh, minVolR: B.vol } }))
      if (t.tIn >= a && t.tIn < b && rk(sym, t.tIn) >= 1 && rk(sym, t.tIn) <= 30) T.push(Object.assign({}, t, { sym, rank: rk(sym, t.tIn) })); }
  const sd = T.map(t => t.stopDist).sort((x, y) => x - y)[T.length >> 1], feeR = T.reduce((s, t) => s + 2 * (0.001 + slip(t.rank)) / t.stopDist, 0) / T.length;
  const cells = BAR.map(([, fee]) => { const L = T.map(t => { const ret = t.ret - 2 * fee(t.rank); return Object.assign({}, t, { ret, R: ret / t.stopDist }); });
    const P = ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats, m = L.reduce((s, t) => s + t.R, 0) / L.length;
    return `${m >= 0 ? '+' : ''}${m.toFixed(2)} R · ${P.ret >= 0 ? '+' : ''}${(P.ret * 100).toFixed(0)} %`; });
  console.log(`| ${nm}, ${pn} | ${T.length} | ${(100 * sd).toFixed(2).replace('.', ',')} % | ${feeR.toFixed(2).replace('.', ',')} R | ${cells.join(' | ')} |`);
}
