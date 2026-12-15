/* Vérification : la stratégie 4h du bot, un seul portefeuille continu sur 6 ans (2020-2025) et sur 2020-2026, frais OKX,
   top 30 de chaque année. Plus des variantes qui expliqueraient un résultat différent (une seule crypto, achats seulement, sans filtres...).
   Usage : DATA=<dossier des données> node study/verif_4h_6ans.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad';
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const load = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0) : [];
const syms = [...new Set([...fs.readdirSync(S + '/data/4h'), ...fs.readdirSync(S + '/d26/4h')].filter(f => f.endsWith('-4h.csv')).map(f => f.split('-')[0]))];
const K = {}; for (const sym of syms) { const m = new Map(); for (const r of load(`${S}/data/4h/${sym}-4h.csv`).concat(load(`${S}/d26/4h/${sym}-4h.csv`))) m.set(r[0], r);
  K[sym] = [...m.values()].sort((a, b) => a[0] - b[0]).map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })); }
const PRE = { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: 25 };
function trades(opt, filt) { const out = [];
  for (const sym of syms) { if (filt.only && !filt.only.includes(sym)) continue; const k = K[sym]; if (k.length < 600) continue;
    for (const t of ST.trades(k, Object.assign({ period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid', maxBars: 40, stopATR: 0.5, pre: PRE }, opt))) {
      if (t.tIn < filt.a || t.tIn >= filt.b) continue; const q = rk(sym, t.tIn); if (!filt.only && !(q >= 1 && q <= 30)) continue; if (filt.side && t.side !== filt.side) continue;
      const fee = filt.fee ?? 2 * (0.001 + slip(q || 30)), ret = t.ret - fee; out.push(Object.assign({}, t, { sym, rank: q || 1, ret, R: ret / t.stopDist })); } }
  return out; }
const run = (lab, opt, filt, pfo) => { const L = trades(opt, filt), PF = ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: L }], Object.assign({ capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }, pfo || {})), P = Object.assign({}, PF.stats, { years: PF.years || PF.stats.years || [] });
  const m = L.length ? L.reduce((s, t) => s + t.R, 0) / L.length : 0;
  console.log(`| ${lab} | ${L.length} | ${Math.round(100 * L.filter(t => t.R > 0).length / Math.max(1, L.length))} % | ${m >= 0 ? '+' : ''}${m.toFixed(2)} R | ${P.ret >= 0 ? '+' : ''}${(P.ret * 100).toFixed(0)} % | ${(P.maxDD * 100).toFixed(0)} % | ${P.years.map(y => `${y.year} ${y.pct >= 0 ? '+' : ''}${(y.pct * 100).toFixed(0)} %`).join(' · ')} |`); };
const Y6 = { a: D(2020), b: D(2026) }, Y7 = { a: D(2020), b: D(2027) };
console.log('| Version | Trades | Gagnants | R moyen | Portefeuille | Pire baisse | Par année |\n|---|---|---|---|---|---|---|');
run('**Bot 4h, 2020-2025 (6 ans)**', {}, Y6);
run('Bot 4h, 2020 → fin nov. 2026', {}, Y7);
run('Bot 4h, 6 ans, risque 1 %', {}, Y6, { risk: 1 });
run('Bot 4h, 6 ans, sans réinvestir les gains (mise fixe 75 $ de risque)', {}, Y6, { riskUsd: 75 });
run('Bot 4h, 6 ans, achats seulement', {}, Object.assign({ side: 1 }, Y6));
run('Bot 4h, 6 ans, BTC seul', {}, Object.assign({ only: ['BTCUSDT'] }, Y6));
run('Bot 4h, 6 ans, BTC et ETH seuls', {}, Object.assign({ only: ['BTCUSDT', 'ETHUSDT'] }, Y6));
run('Bot 4h, 6 ans, sans aucun filtre', { pre: null }, Y6);
run('Bot 4h, 6 ans, bandes 20 × 2 (réglage Binance)', { period: 20, mult: 2 }, Y6);
run('Bot 4h, 6 ans, frais 0,2 % par côté', {}, Object.assign({ fee: 0.004 }, Y6));
run('Bot 4h, 6 ans, 1 seule position à la fois', {}, Y6, { maxPos: 1 });
