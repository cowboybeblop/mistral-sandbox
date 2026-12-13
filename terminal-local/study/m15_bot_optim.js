/* Stratégie 15 min EXPÉRIMENTALE pour le bot fictif : optimisation du moteur du bot (cassure de Bollinger, app/strat_engine.js) sur des bougies 15 min.
   Demande : « donner du tonus » au bot fictif avec une stratégie 15 min, optimisée avant publication. Rappel honnête : toutes nos études 15 min
   (STRATEGIE_15M.md, M15_*.md, SCAN_*.md) concluent qu'aucune règle ne paie durablement les frais en 15 min. On optimise quand même, proprement :
     - grille de 54 réglages (période 65 / 130 / 260, multiplicateur 2,5 / 2,9 / 3,3, stop 0,5 / 1 / 2 ATR, volume min 0 / 2×), mêmes filtres que le bot 4h ;
       durée max = 0,62 × période et « première cassure » = 0,385 × période (mêmes proportions que les stratégies 4h et 1h du bot) ;
     - choix sur 2020-2023 (top 30) : meilleur MAR parmi les réglages dont les 2 voisins de multiplicateur sont positifs (plateau) ;
     - vérification UNE fois du réglage choisi sur 2024-2025 (top 30) et sur 2026 (top 30 2026).
   Frais OKX : 0,1 % par côté + glissement 0,01 % / 0,03 %. Portefeuille du bot : 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %.
   Usage : node study/m15_bot_optim.js <15m 2019-2025> <15m 2025-06 → 2026-11 (top 30 2026)> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [D15, D26] = process.argv.slice(2), D = (y) => Date.UTC(y, 0, 1) / 1000;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : 0.0003;
const GRID = []; for (const period of [65, 130, 260]) for (const mult of [2.5, 2.9, 3.3]) for (const stopATR of [0.5, 1, 2]) for (const vol of [0, 2]) GRID.push({ period, mult, stopATR, vol });
const optOf = (g) => ({ period: g.period, mult: g.mult, cost: 0, from: 300, exit: 'mid', maxBars: Math.round(0.62 * g.period), stopATR: g.stopATR, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: Math.round(0.385 * g.period), minVolR: g.vol } });
function tradesFor(dir, a, b, grid) {
  const out = grid.map(() => []);
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-15m.csv'))) {
    const sym = f.split('-')[0], r = fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[0] >= a - 15 * 86400 && x[0] < b + 5 * 86400 && x[4] > 0);
    if (r.length < 3000 || !r.some(x => x[0] >= a && x[0] < b && rankOf(sym, x[0]) && rankOf(sym, x[0]) <= 30)) continue;
    const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] }));
    grid.forEach((g, gi) => { for (const t of ST.trades(k, optOf(g))) { if (t.tIn < a || t.tIn >= b) continue; const rk = rankOf(sym, t.tIn); if (!rk || rk > 30) continue; const ret = t.ret - 2 * (0.001 + slip(rk)); out[gi].push(Object.assign({}, t, { sym, rank: rk, ret, R: ret / t.stopDist })); } });
    process.stdout.write('.');
  }
  return out;
}
function stats(T) {
  const P = ST.portfolio([{ sym: '', tf: '15m', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
  const yr = T.length ? (T.reduce((x, t) => Math.max(x, t.tOut), 0) - T.reduce((x, t) => Math.min(x, t.tIn), Infinity)) / 31557600 : 1, ann = P.capital > 0 ? Math.pow(P.capital / 10000, 1 / Math.max(yr, 0.5)) - 1 : -1;
  const R = T.map(t => t.R), m = R.length ? R.reduce((x, y) => x + y, 0) / R.length : 0, wk = new Map(); T.forEach(t => { const w = Math.floor(t.tIn / 604800); wk.set(w, (wk.get(w) || 0) + t.R); });
  const W = [...wk.values()], wm = W.reduce((x, y) => x + y, 0) / (W.length || 1), wsd = Math.sqrt(W.reduce((x, y) => x + (y - wm) ** 2, 0) / Math.max(1, W.length - 1));
  const years = {}; T.forEach(t => { const y = new Date(t.tIn * 1000).getUTCFullYear(); (years[y] = years[y] || []).push(t.R); });
  return { n: T.length, avgR: m, tWeek: wsd ? wm / wsd * Math.sqrt(W.length) : 0, ret: P.ret, dd: P.maxDD, mar: P.maxDD > 0 ? ann / P.maxDD : 0, win: T.filter(t => t.R > 0).length / (T.length || 1), years: Object.fromEntries(Object.entries(years).map(([y, a]) => [y, a.reduce((x, z) => x + z, 0) / a.length])) };
}
const name = (g) => `${g.period} × ${g.mult}, stop ${g.stopATR} ATR, volume ${g.vol ? '≥ ' + g.vol + '×' : 'libre'}`;
const pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
// 1. sélection
const SEL = tradesFor(D15, D(2020), D(2024), GRID), S = GRID.map((g, i) => Object.assign({ g }, stats(SEL[i])));
const key = (g) => `${g.period}|${g.mult}|${g.stopATR}|${g.vol}`, byKey = new Map(S.map(s => [key(s.g), s]));
S.forEach(s => { const nb = [2.5, 2.9, 3.3].filter(m => m !== s.g.mult).map(m => byKey.get(key(Object.assign({}, s.g, { mult: m })))); s.plateau = nb.every(x => x && x.avgR > 0) && s.avgR > 0; });
const cands = S.filter(s => s.plateau && s.n >= 300 && s.ret > 0).sort((a, b) => b.mar - a.mar), best = cands[0] || S.slice().sort((a, b) => b.mar - a.mar)[0];
console.log('\nchoisi', name(best.g), best.mar.toFixed(2));
// 2. vérification une fois
const V1 = stats(tradesFor(D15, D(2024), D(2026), [best.g])[0]), V2 = stats(tradesFor(D26, D(2026), D(2027), [best.g])[0]);
const out = [];
out.push('# Stratégie 15 min expérimentale du bot fictif — optimisation et vérification\n');
out.push('Script : `study/m15_bot_optim.js`. Même moteur que les stratégies 4h et 1h du bot (cassure de Bollinger, `app/strat_engine.js`), appliqué aux bougies 15 min, avec les mêmes filtres. Frais OKX 0,1 % par côté + glissement ; portefeuille du bot (10 000 $, risque 0,75 %, 5 positions, levier 3). **t hebdo** = t des sommes de R par semaine.\n');
out.push('@@ENBREF@@\n');
out.push(`## Choix sur 2020-2023 (top 30) — 54 réglages\n\nRègle de choix fixée avant le lancement : meilleur MAR parmi les réglages positifs, avec au moins 300 trades, dont les deux voisins de multiplicateur sont positifs (plateau). ${cands.length} réglage(s) remplissent ces conditions.\n`);
out.push('| Réglage | Trades | Gagnants | R moyen | t hebdo | Portefeuille | Pire baisse | MAR | Plateau |\n|---|---|---|---|---|---|---|---|---|');
for (const s of S.slice().sort((a, b) => b.mar - a.mar)) out.push(`| ${name(s.g)}${s === best ? ' **(choisi)**' : ''} | ${s.n} | ${(s.win * 100).toFixed(0)} % | ${f2(s.avgR)} | ${s.tWeek.toFixed(1)} | ${pc(s.ret)} | ${(s.dd * 100).toFixed(0)} % | ${s.mar.toFixed(2)} | ${s.plateau ? 'oui' : 'non'} |`);
out.push(`\n## Vérification du réglage choisi (${name(best.g)}), lancée une seule fois\n\n| Période | Trades | Gagnants | R moyen | t hebdo | Portefeuille | Pire baisse | MAR | R moyen par année |\n|---|---|---|---|---|---|---|---|---|`);
for (const [nm, s] of [['Choix : 2020-2023', best], ['2024-2025 (top 30)', V1], ['2026 (top 30 2026)', V2]]) out.push(`| ${nm} | ${s.n} | ${(s.win * 100).toFixed(0)} % | ${f2(s.avgR)} | ${s.tWeek.toFixed(1)} | ${pc(s.ret)} | ${(s.dd * 100).toFixed(0)} % | ${s.mar.toFixed(2)} | ${Object.entries(s.years).map(([y, r]) => y + ' ' + f2(r)).join(' · ')} |`);
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'M15_BOT_EXPERIMENTAL.json'), JSON.stringify({ best: best.g, opt: optOf(best.g), selection: best, v2425: V1, v2026: V2, grid: S.map(s => ({ g: s.g, n: s.n, avgR: s.avgR, ret: s.ret, dd: s.dd, mar: s.mar, plateau: s.plateau })) }, null, 1));
let md = out.join('\n'); const SY = path.join(__dirname, 'm15_bot_optim_synthese.md'); md = md.replace('@@ENBREF@@\n', fs.existsSync(SY) ? fs.readFileSync(SY, 'utf8').trim() + '\n' : '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'M15_BOT_EXPERIMENTAL.md'), md); console.log('écrit');
