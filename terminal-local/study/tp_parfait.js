/* TP parfait (borne haute, impossible en réalité) : chaque trade du bot sort au meilleur prix atteint après l'entrée, avant que le stop soit
   touché et au plus tard à la durée maximale de la stratégie. Le stop ne change pas. Si la bougie qui touche le stop a aussi fait un nouveau
   meilleur prix, on ne le compte pas (on ne sait pas lequel est venu d'abord). Usage : DATA=<dossier> node study/tp_parfait.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad';
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = s => Date.parse(s) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const STRATS = [['4h', '4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', '1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['1h expérimentale', '1h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0, climaxVol: 0 }], ['15m expérimental', '15m', { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2 }]];
const PER = tf => [['2020-2023', `${S}/data/${tf}`, D('2020-01-01'), D('2024-01-01'), 1, 30], ['2024-2025', `${S}/data/${tf}`, D('2024-01-01'), D('2026-01-01'), 1, 30],
  ['2026', tf === '15m' ? `${S}/fut/spot15` : `${S}/d26/${tf}`, D('2026-01-01'), D('2027-01-01'), 1, 30], ['n° 31-100', `${S}/d31/${tf}`, D('2024-01-01'), D('2027-01-01'), 31, 100]];
const load = f => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0).map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] }));
function parfait(k, t, maxBars) {   // meilleur prix avant le stop, dans la durée maximale
  const s = t.side, px = k[t.i].close; let best = px, jb = t.i;
  for (let j = t.i + 1; j <= Math.min(k.length - 1, t.i + maxBars); j++) { const b = k[j]; if (s > 0 ? b.low <= t.sl : b.high >= t.sl) break; const p = s > 0 ? b.high : b.low; if (s * (p - best) > 0) { best = p; jb = j; } }
  return { exit: best, j: jb, tOut: k[jb].time, ret: s * (best / px - 1) };
}
const OUT = [], say = x => { OUT.push(x); console.log(x); };
say('| Stratégie | Période | Trades | Bot : R moyen · gains réinvestis · mise fixe | TP parfait : R moyen · gains réinvestis · mise fixe | Part du TP parfait captée par le bot | Trades jamais passés en gain (après frais) |\n|---|---|---|---|---|---|---|');
for (const [nm, tf, B] of STRATS) for (const [pn, dir, a, b, r0, r1] of PER(tf)) {
  const base = [], perf = []; let jamais = 0;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) { const sym = f.split('-')[0], k = load(dir + '/' + f).filter(c => c.time >= a - (tf === '4h' ? 400 : tf === '1h' ? 100 : 30) * 86400 && c.time < b + 60 * 86400); if (k.length < 600) continue;
    for (const t of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, climaxVol: B.climaxVol, trueBreak: true, fresh: B.fresh, minVolR: B.vol } })) {
      if (t.tIn < a || t.tIn >= b) continue; const q = rk(sym, t.tIn); if (!(q >= r0 && q <= r1)) continue; const fee = 2 * (0.001 + slip(q));
      base.push(Object.assign({}, t, { sym, rank: q, ret: t.ret - fee, R: (t.ret - fee) / t.stopDist }));
      const p = parfait(k, t, B.maxBars); let ret = p.ret - fee, tOut = p.tOut;
      if (p.ret <= fee) { jamais++; ret = t.ret - fee; tOut = t.tOut; }   // jamais en gain : pas de TP possible, le trade finit comme celui du bot (stop ou sortie normale)
      perf.push(Object.assign({}, t, { sym, rank: q, tOut, ret, R: ret / t.stopDist }));
    } }
  const pf = (L, o) => ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], Object.assign({ capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }, o)).stats, mR = L => L.reduce((s, t) => s + t.R, 0) / L.length;
  const fmt = v => { const x = v * 100; return (x >= 0 ? '+' : '') + (Math.abs(x) >= 1e6 ? (x / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' millions de' : Math.round(x).toLocaleString('fr-FR')) + ' %'; };
  const c = L => { const P = pf(L, {}), F = pf(L, { riskUsd: 75 }); return `${mR(L) >= 0 ? '+' : ''}${mR(L).toFixed(2)} R · ${fmt(P.ret)} · **${fmt(F.ret)}** (baisse ${(F.maxDD * 100).toFixed(0)} %)`; };
  say(`| ${nm} | ${pn} | ${base.length} | ${c(base)} | ${c(perf)} | ${Math.round(100 * mR(base) / mR(perf))} % | ${Math.round(100 * jamais / base.length)} % |`);
}
fs.writeFileSync(S + '/tp_parfait.md', OUT.join('\n') + '\n');
