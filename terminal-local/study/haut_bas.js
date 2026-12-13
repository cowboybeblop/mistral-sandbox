/* Haussier contre baissier, sans le scénario médian : à chaque bougie, on parie sur le scénario haut ou le scénario bas,
   celui qui regroupe le plus de situations passées voisines. Justesse par niveau de confiance, et gain moyen après frais.
   Usage : node study/haut_bas.js <CSV> [tf en s = 900] [tactique = scalp|swing] [K = 80] [bougies reprévues = 60000] */
'use strict';
const fs = require('fs'), E = require('../app/bot_engine.js');
const [file, tfA, tactic = 'scalp', KA, WA] = process.argv.slice(2), tf = +(tfA || 900), K = +(KA || 80), W = +(WA || 60000), COST = 0.0005;
let lines = fs.readFileSync(file, 'utf8').trim().split('\n'); lines = lines.slice(Math.max(0, lines.length - W - 12000));
const k = lines.map(l => { const r = l.split(',').map(Number); return { time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5], tbv: r[6] }; });
const a = k.length - Math.min(W, k.length - 3000), t0 = Date.now(), st = E.prepareStudy(k, { tf, K, pool: 10000, tactic, from: a });
const H = st.hs[4], sp = a + Math.floor((k.length - a) * 0.6), d = (i) => new Date(k[i].time * 1000).toISOString().slice(0, 10);
const P = [];
for (let i = a; i + H < k.length; i++) { const hb = st.scen.hb[i - a]; if (!Number.isFinite(hb[0])) continue; P.push({ i, ph: hb[0], pb: hb[1], pu: st.ens.p[4][i - a], ret: k[i + H].close / k[i].close - 1 }); }
const L = [`# Haussier contre baissier (sans le médian) — ${file.split(/[\\/]/).pop()}, ${tactic}, K = ${K}, horizon ${H} bougies\n`,
  `Calculé en ${((Date.now() - t0) / 60000).toFixed(1)} min. Choix ${d(a)} → ${d(sp)}, vérification → ${d(k.length - 1)}. Pari : scénario haut si sa part de voisins dépasse celle du scénario bas, sinon scénario bas. Gain = mouvement réel dans le sens du pari à l'horizon ; frais + glissement 0,05 % par côté (0,10 % l'aller-retour).\n`];
for (const [nm, f] of [['Choix', p => p.i < sp], ['Vérification', p => p.i >= sp]]) {
  const S = P.filter(f); L.push(`## ${nm} (${S.length} bougies)\n`, '| Confiance (écart haut − bas) | Bougies | Part de la période | Sens juste | Gain moyen avant frais | Après frais |', '|---|---|---|---|---|---|');
  for (const [lo, hi] of [[0, 0.1], [0.1, 0.2], [0.2, 0.3], [0.3, 0.45], [0.45, 1.01]]) {
    const B = S.filter(p => Math.abs(p.ph - p.pb) >= lo && Math.abs(p.ph - p.pb) < hi); if (!B.length) continue;
    const g = B.map(p => Math.sign(p.ph - p.pb) * p.ret), m = g.reduce((x, y) => x + y, 0) / B.length, hit = B.filter(p => Math.sign(p.ph - p.pb) * p.ret > 0).length / B.length;
    L.push(`| ${lo.toFixed(2)} à ${Math.min(1, hi).toFixed(2)} | ${B.length} | ${(B.length / S.length * 100).toFixed(1)} % | ${(hit * 100).toFixed(1)} % ± ${(196 * Math.sqrt(hit * (1 - hit) / B.length)).toFixed(1)} | ${(m * 100).toFixed(3)} % | ${((m - 2 * COST) * 100).toFixed(3)} % |`);
  }
  const all = S.map(p => Math.sign(p.ph - p.pb) * p.ret), hitAll = S.filter(p => Math.sign(p.ph - p.pb) * p.ret > 0).length / S.length, avgAbs = S.reduce((x, p) => x + Math.abs(p.ret), 0) / S.length;
  const pu = S.filter(p => (p.pu > 0.5 ? 1 : -1) * p.ret > 0).length / S.length;
  L.push(`\nToutes confiances : sens juste ${(hitAll * 100).toFixed(1)} % (avec toutes les voisines, sans scénarios : ${(pu * 100).toFixed(1)} %). Mouvement moyen à l'horizon : ${(avgAbs * 100).toFixed(3)} % ; il faudrait un sens juste d'environ ${(50 + 50 * 2 * COST / avgAbs).toFixed(1)} % rien que pour payer les frais.\n`);
}
const out = file.replace(/\.csv$/i, '') + `_haut_bas_${tactic}_K${K}.md`; fs.writeFileSync(out, L.join('\n') + '\n'); console.log(L.join('\n')); console.log('\nRapport : ' + out);
