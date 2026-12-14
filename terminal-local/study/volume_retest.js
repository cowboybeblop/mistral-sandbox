/* Retest du filtre de volume (bougie de cassure > k × la moyenne des 24 bougies précédentes) sur les stratégies 1h et 4h du bot.
   Seuils : aucun, 1,5, 2, 2,5, 3. Ensembles : top 30 2020-2023, 2024-2025, 2026 ; n° 31-100 2024-2026. Frais OKX ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3.
   Usage : node study/volume_retest.js <4h> <1h> <4h 2026> <1h 2026> <4h n° 31-100> <1h n° 31-100> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [D4, D1, D4b, D1b, D4c, D1c] = process.argv.slice(2), D = (y) => Date.UTC(y, 0, 1) / 1000;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005;
const BOT = { '4h': { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25 }, '1h': { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100 } };
const SETS = [['Top 30, 2020-2023', { '4h': D4, '1h': D1 }, D(2020), D(2024), 1, 30], ['Top 30, 2024-2025', { '4h': D4, '1h': D1 }, D(2024), D(2026), 1, 30], ['Top 30, 2026', { '4h': D4b, '1h': D1b }, D(2026), D(2027), 1, 30], ['N° 31-100, 2024-2026', { '4h': D4c, '1h': D1c }, D(2024), D(2027), 31, 100]];
const KS = [0, 1.5, 2, 2.5, 3], f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2), pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %';
const out = ['# Retest du filtre de volume (× la moyenne des 24 bougies précédentes)\n', 'Script : `study/volume_retest.js`. Stratégies du bot (4h : 65 × 2,9 ; 1h : 260 × 2,9) avec tous leurs autres filtres ; seul le seuil de volume change. Frais OKX. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3. Cellule : R moyen par trade · nombre de trades · portefeuille (pire baisse). **En gras** : le réglage actuel du bot.\n', '@@ENBREF@@\n'];
for (const tf of ['1h', '4h']) { const B = BOT[tf]; out.push(`## ${tf}\n\n| Volume minimum | ${SETS.map(s => s[0]).join(' | ')} |\n|---|${SETS.map(() => '---|').join('')}`);
  const cache = {}; for (const [nm, d, a, b, r0, r1] of SETS) { cache[nm] = []; for (const f of fs.readdirSync(d[tf]).filter(f => f.endsWith(`-${tf}.csv`))) { const sym = f.split('-')[0], r = fs.readFileSync(path.join(d[tf], f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= a - (tf === '4h' ? 400 : 150) * 86400 && x[0] < b + 20 * 86400); if (r.length < 1200) continue; cache[nm].push({ sym, k: r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })) }); } }
  for (const kv of KS) { const cells = [];
    for (const [nm, , a, b, r0, r1] of SETS) { const T = []; for (const { sym, k } of cache[nm]) for (const t of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: 300, exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: B.fresh, minVolR: kv } })) {
        if (t.tIn < a || t.tIn >= b) continue; const rk = rankOf(sym, t.tIn); if (!(rk >= r0 && rk <= r1)) continue; const fee = 2 * (0.001 + slip(rk)); T.push(Object.assign({}, t, { sym, rank: rk, ret: t.ret - fee, R: (t.ret - fee) / t.stopDist })); }
      const P = ST.portfolio([{ sym: '', tf, market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats, m = T.length ? T.reduce((x, t) => x + t.R, 0) / T.length : 0;
      cells.push(`${f2(m)} · ${T.length} · ${pc(P.ret)} (${(P.maxDD * 100).toFixed(0)} %)`); }
    const cur = (tf === '1h' && kv === 2) || (tf === '4h' && kv === 0); out.push(`| ${cur ? '**' : ''}${kv ? '≥ ' + kv + ' ×' : 'aucun'}${cur ? '** (actuel)' : ''} | ${cells.join(' | ')} |`); }
  out.push(''); }
let md = out.join('\n'); const SY = path.join(__dirname, 'volume_retest_synthese.md'); md = md.replace('@@ENBREF@@\n', fs.existsSync(SY) ? fs.readFileSync(SY, 'utf8').trim() + '\n' : '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'VOLUME_RETEST.md'), md); console.log(md.split('\n').filter(l => l.startsWith('|') || l.startsWith('##')).join('\n'));
