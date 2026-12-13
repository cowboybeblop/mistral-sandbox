/* Gestion du risque de la stratégie initiale (Bollinger 65 × 2,9, sortie à la moyenne, 4h) sur BTC + top 30 de chaque année, frais OKX,
   UNIQUEMENT à partir de juillet 2024 (le capital part de 10 000 $ le 1er juillet 2024).
   Deux façons de dimensionner une position :
     - « risque » : on risque X % du capital jusqu'au stop (la taille dépend de la distance du stop) ;
     - « part du portefeuille » : chaque position vaut X % du capital, quel que soit le stop.
   Paramètres testés : risque ou part, positions simultanées max, levier max, wallet saver. Stabilité : 2e semestre 2024 → mi-2025 et mi-2025 → fin 2026.
   Usage : node study/risque_2024.js <dossier CSV 4h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'RISQUE_DEPUIS_2024.md');
const T0 = Date.UTC(2024, 6, 1) / 1000, MID = Date.UTC(2025, 6, 1) / 1000, TAKER = 0.0010;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const T = [];
for (const f of fs.readdirSync(DIR).filter(f => /-4h\.csv$/.test(f))) {
  const sym = f.split('-')[0], k = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4] }));
  if (k.length < 400) continue;
  ST.trades(k, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid' }).forEach(t => { if (t.tIn < T0) return; const r = rankOf(sym, t.tIn); if (!r || r > 30) return;
    const net = t.ret - 2 * (TAKER + (r <= 10 ? 0.0001 : 0.0003)); T.push({ sym, rank: r, tIn: t.tIn, tOut: t.tOut, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist }); });
}
T.sort((a, b) => a.tIn - b.tIn);
const run = (o, f) => ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: f ? T.filter(f) : T }], Object.assign({ capital: 10000, cost: 0 }, o)).stats;
const score = (s) => Math.log(Math.max(1e-9, s.capital / 10000)) / Math.max(0.05, s.maxDD);
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
const RES = [];
for (const risk of [0.25, 0.5, 0.75, 1, 1.5, 2, 3]) for (const maxPos of [1, 2, 3, 5, 8, 12]) for (const lev of [1, 2, 3, 5, 10]) for (const ws of [0, 0.1, 0.25])
  RES.push({ mode: 'risque', label: `risque ${risk} %`, o: { risk, maxPos, lev, ws }, st: run({ risk, maxPos, lev, ws }) });
for (const frac of [0.05, 0.1, 0.2, 0.3, 0.5, 1]) for (const maxPos of [1, 2, 3, 5, 8, 12]) for (const lev of [1, 2, 3, 5, 10]) for (const ws of [0, 0.1, 0.25])
  RES.push({ mode: 'part', label: `${frac * 100} % du capital par position`, o: { frac, risk: 1, maxPos, lev, ws }, st: run({ frac, risk: 1, maxPos, lev, ws }) });
RES.forEach(r => { r.sc = score(r.st); r.h1 = run(r.o, t => t.tIn < MID); r.h2 = run(r.o, t => t.tIn >= MID); });
const L = ['# Gestion du risque de la stratégie initiale, depuis juillet 2024\n',
  `Stratégie Bollinger 65 × 2,9 (sortie à la moyenne), 4h, **BTC + top 30 de chaque année**, frais OKX (taker 0,10 % + glissement). Capital de départ 10 000 $ le 1er juillet 2024, jusqu’à fin novembre 2026. ${T.length} signaux. ${RES.length} réglages testés. Script : \`study/risque_2024.js\`.\n`,
  `Espérance par trade sur la période : ${(T.reduce((a, t) => a + t.R, 0) / T.length).toFixed(2)} R. Stop médian : ${(T.map(t => t.stopDist).sort((a, b) => a - b)[T.length >> 1] * 100).toFixed(1)} % du prix.\n`,
  '« Score prudent » = croissance (en log) ÷ pire baisse : récompense ce qui monte sans grosses chutes. « 1re moitié » = juillet 2024 → juin 2025, « 2e moitié » = juillet 2025 → novembre 2026 (chacune repart de 10 000 $).\n'];
const row = (r, k) => `| ${k + 1} | ${r.mode === 'risque' ? 'risque ' + String(r.o.risk).replace('.', ',') + ' % / trade' : (r.o.frac * 100) + ' % du capital / position'} | ${r.o.maxPos} | ${r.o.lev} | ${r.o.ws * 100} % | **${fP(r.st)}** | ${r.st.ws > 0 ? Math.round(r.st.ws).toLocaleString('fr-FR') + ' $' : '—'} | ${fP(r.h1)} | ${fP(r.h2)} |`;
const head = ['| # | Taille | Positions max | Levier max | Wallet saver | Résultat 2024-07 → 2026-11 | Dans le wallet saver | 1re moitié | 2e moitié |', '|---|---|---|---|---|---|---|---|---|'];
L.push('## Les 15 meilleurs réglages, score prudent\n', ...head, ...RES.slice().sort((a, b) => b.sc - a.sc).slice(0, 15).map(row));
L.push('\n## Les 10 meilleurs par résultat brut (sans tenir compte des baisses)\n', ...head, ...RES.slice().sort((a, b) => b.st.capital - a.st.capital).slice(0, 10).map(row));
L.push('\n## Risque par trade × positions max (levier 3, sans wallet saver)\n', '| Risque | 1 position | 2 | 3 | 5 | 8 | 12 |', '|---|---|---|---|---|---|---|');
for (const risk of [0.25, 0.5, 0.75, 1, 1.5, 2, 3]) L.push(`| ${String(risk).replace('.', ',')} % | ` + [1, 2, 3, 5, 8, 12].map(mp => fP(RES.find(r => r.mode === 'risque' && r.o.risk === risk && r.o.maxPos === mp && r.o.lev === 3 && r.o.ws === 0).st)).join(' | ') + ' |');
L.push('\n## Part du portefeuille par position × positions max (levier 3, sans wallet saver)\n', '| Part | 1 position | 2 | 3 | 5 | 8 | 12 |', '|---|---|---|---|---|---|---|');
for (const frac of [0.05, 0.1, 0.2, 0.3, 0.5, 1]) L.push(`| ${frac * 100} % | ` + [1, 2, 3, 5, 8, 12].map(mp => fP(RES.find(r => r.mode === 'part' && r.o.frac === frac && r.o.maxPos === mp && r.o.lev === 3 && r.o.ws === 0).st)).join(' | ') + ' |');
L.push('\n## Effet du levier max (risque 1 %, 5 positions, sans wallet saver)\n', '| Levier 1 | 2 | 3 | 5 | 10 |', '|---|---|---|---|---|', '| ' + [1, 2, 3, 5, 10].map(lev => fP(RES.find(r => r.mode === 'risque' && r.o.risk === 1 && r.o.maxPos === 5 && r.o.lev === lev && r.o.ws === 0).st)).join(' | ') + ' |');
L.push('\n## Effet du wallet saver (risque 1 %, 5 positions, levier 3)\n', '| Wallet saver | Total | dont à l’abri | Pire baisse |', '|---|---|---|---|', ...[0, 0.1, 0.25].map(ws => { const s = RES.find(r => r.mode === 'risque' && r.o.risk === 1 && r.o.maxPos === 5 && r.o.lev === 3 && r.o.ws === ws).st; return `| ${ws * 100} % | ${Math.round(s.capital).toLocaleString('fr-FR')} $ | ${Math.round(s.ws).toLocaleString('fr-FR')} $ | ${(s.maxDD * 100).toFixed(0)} % |`; }));
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
