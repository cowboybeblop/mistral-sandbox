/* Durée maximale des trades × 1, × 2, × 3, × 4 (15 min) et × 2 (4h, 1h), avec trois barèmes de frais. Usage : DATA=<dossier> node study/duree_trades.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad';
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = s => Date.parse(s) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const BAR = [['comptant (actuel)', q => 0.001 + slip(q)], ['perpétuels, ordre au marché', q => 0.0005 + slip(q)], ['perpétuels, ordre limite', () => 0.0002]];
const STRATS = [['15m', { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2 }, [1, 2, 3, 4]], ['4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }, [1, 2]],
  ['1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }, [1, 2]]];
const PER = tf => [['2020-2023', `${S}/data/${tf}`, D('2020-01-01'), D('2024-01-01'), 1, 30], ['2024-2025', `${S}/data/${tf}`, D('2024-01-01'), D('2026-01-01'), 1, 30],
  ['2026', tf === '15m' ? `${S}/fut/spot15` : `${S}/d26/${tf}`, D('2026-01-01'), D('2027-01-01'), 1, 30], ['n° 31-100', `${S}/d31/${tf}`, D('2024-01-01'), D('2027-01-01'), 31, 100]];
const load = f => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0).map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] }));
for (const [tf, B, XS] of STRATS) {
  const P = PER(tf), res = {};
  for (const [pn, dir, a, b, r0, r1] of P) for (const x of XS) {
    const T = []; let durs = 0, sortiesDuree = 0;
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) { const sym = f.split('-')[0], k = load(dir + '/' + f).filter(c => c.time >= a - (tf === '4h' ? 400 : tf === '1h' ? 100 : 30) * 86400 && c.time < b + 60 * 86400); if (k.length < 600) continue;
      for (const t of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars * x, stopATR: B.stopATR, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: B.fresh, minVolR: B.vol } }))
        if (t.tIn >= a && t.tIn < b && rk(sym, t.tIn) >= r0 && rk(sym, t.tIn) <= r1) { T.push(Object.assign({}, t, { sym, rank: rk(sym, t.tIn) })); durs += t.j - t.i; if (/^durée/.test(t.why)) sortiesDuree++; } }
    res[pn + x] = { n: T.length, dur: durs / T.length, pd: sortiesDuree / T.length, cells: BAR.map(([, fee]) => { const L = T.map(t => { const ret = t.ret - 2 * fee(t.rank); return Object.assign({}, t, { ret, R: ret / t.stopDist }); });
      const st = ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats, m = L.reduce((s, t) => s + t.R, 0) / L.length;
      return `${m >= 0 ? '+' : ''}${m.toFixed(2)} R · ${st.ret >= 0 ? '+' : ''}${(st.ret * 100).toFixed(0)} % (${(st.maxDD * 100).toFixed(0)} %)`; }) };
  }
  for (const [bi, [bn]] of BAR.entries()) {
    console.log(`\n### ${tf}, frais : ${bn}\n\n| Durée max | ` + P.map(p => p[0]).join(' | ') + ' |\n|---|' + P.map(() => '---|').join(''));
    for (const x of XS) console.log(`| × ${x} (${B.maxBars * x} bougies) | ` + P.map(p => res[p[0] + x].cells[bi]).join(' | ') + ' |');
  }
  console.log(`\n${tf} — durée moyenne d'un trade et part des sorties à la durée maximale (2024-2025) : ` + XS.map(x => `× ${x} : ${res['2024-2025' + x].dur.toFixed(0)} bougies, ${Math.round(100 * res['2024-2025' + x].pd)} %`).join(' ; '));
}
