/* Portefeuille « continuation Bollinger » avec et sans le bot, sur archives (BTC/ETH 4h et 1h par défaut).
   Usage : node study/strategie_bollinger.js <dossier des CSV> [frais % = 0.05]   (ETHUSDT-4h : node study/telecharger.js ETHUSDT 4h 2018 donnees)
   Prévisions du bot : prepareStudy (tactique swing, 80 voisins), à partir de la 3 000e bougie (4h : tout l'historique ; 1h : 30 000 dernières bougies). */
'use strict';
const fs = require('fs'), path = require('path'), E = require('../app/bot_engine.js'), ST = require('../app/strat_engine.js');
const DIR = process.argv[2], cost = (+(process.argv[3] || 0.05)) / 100, SPLIT = Date.UTC(2024, 6, 1) / 1000;
const M = [['BTCUSDT-4h', 14400, 20000], ['ETHUSDT-4h', 14400, 20000], ['BTCUSDT-1h', 3600, 30000], ['ETHUSDT-1h', 3600, 30000]].filter(([f]) => fs.existsSync(path.join(DIR, f + '.csv'))).map(([f, tf, last]) => {
  const k = fs.readFileSync(path.join(DIR, f + '.csv'), 'utf8').trim().split('\n').slice(-last).map(l => { const r = l.split(',').map(Number); return { time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5], tbv: r[6] }; });
  const st = E.prepareStudy(k, { tf, K: 80, pool: 10000, tactic: 'swing', from: 3000 }); console.error(f, 'prévisions du bot prêtes');
  return { f, candles: k, bot: { ws: st.ws, mu: st.ens.mu } };
});
const V = { 'Sans bot': {}, 'Avec bot : filtre': { filter: 1 }, 'Avec bot : protection (point mort dès +1 ATR)': { be: 1 }, 'Avec bot : dosage du risque': { size: 1 }, 'Avec bot : filtre + protection (réglage par défaut)': { filter: 1, be: 1 }, 'Avec bot : les trois': { filter: 1, be: 1, size: 1 } };
const fmt = (s) => `${s.n} · ${(s.win * 100).toFixed(0)} % · ${(s.avgR >= 0 ? '+' : '') + s.avgR.toFixed(3)} R (t ${s.t.toFixed(1)}) · ${(s.ret * 100).toFixed(0)} % · ${(s.maxDD * 100).toFixed(0)} % · ${s.pf.toFixed(2)}`;
const L = ['# Stratégie Bollinger (continuation) : portefeuille avec et sans le bot\n', `Marchés : ${M.map(m => m.f).join(', ')}. Bandes 20 × 2,5. Capital 10 000 $, risque 1 % par trade, levier max 5, 4 positions simultanées max, frais + glissement ${(cost * 100).toFixed(2).replace('.', ',')} % par côté. Les réglages « avec bot » ont été fixés d’avance (filtre : score du bot ≥ −0,05 ATR ; dosage ×1,5 si score > 0,1, ×0,5 si < 0 ; protection : stop au point mort frais compris dès +1 ATR à la clôture). Script : \`study/strategie_bollinger.js\`.\n`,
  '*Colonnes : trades · gagnants · espérance par trade (R) · résultat du capital · pire baisse · profit factor.*\n', '| Version | Toute la période | Avant juillet 2024 | Après juillet 2024 |', '|---|---|---|---|'];
for (const [nm, U] of Object.entries(V)) {
  const P = (f) => ST.portfolio(M.map(m => ({ sym: m.f.split('-')[0], tf: m.f.split('-')[1], market: 'spot', trades: ST.trades(m.candles, { mult: 2.5, cost, from: m.bot.ws, bot: m.bot, useBot: U }).filter(f) })), { capital: 10000, risk: 1, lev: 5, maxPos: 4, cost }).stats;
  L.push(`| ${nm} | ${fmt(P(() => true))} | ${fmt(P(t => t.tIn < SPLIT))} | ${fmt(P(t => t.tIn >= SPLIT))} |`);
}
L.push('\nLecture : le filtre et la protection améliorent l’espérance, le profit factor et la pire baisse sur la période récente ; le dosage du risque selon le bot la dégrade (il augmente la taille sur des trades qui ne sont pas meilleurs). La protection fait passer la part de trades gagnants d’environ 1 sur 3 à plus de 1 sur 2. Attention : la période 1h « avant juillet 2024 » ne couvre que quelques mois (historique du bot), et la pire baisse reste importante (≈ 30 %) avec 1 % de risque et 4 positions.');
const OUT = path.join(__dirname, '..', 'docs', 'STRATEGIE_BOLLINGER.md'); fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
