/* Analyse des premières touches de la bande basse (15 min, 2020-2023) produites par study/touche_basse_15m.js.
   Taux de base, témoin au hasard, frais, AUC de chaque indicateur (rebonds contre continuations), tranches, et impressions tirées des 100 images.
   Usage : node study/touche_basse_analyse.js <touches.json> <rapport.md> */
'use strict';
const fs = require('fs');
const [IN, OUT] = process.argv.slice(2), D = JSON.parse(fs.readFileSync(IN, 'utf8')), T = D.touches, RND = D.temoins;
const nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
const mean = (a) => { const z = a.filter(nn); return z.length ? z.reduce((x, y) => x + y, 0) / z.length : null; };
const med = (a) => { const z = a.filter(nn).sort((x, y) => x - y); return z.length ? z[z.length >> 1] : null; };
const week = (t) => Math.floor((t - 345600) / 604800);
/* t sur les sommes par semaine (les cryptos bougent ensemble) */
function tWeek(rows, f) { const W = new Map(); for (const r of rows) { const v = f(r); if (!nn(v)) continue; const k = week(r.t); W.set(k, (W.get(k) || 0) + v); } const z = [...W.values()]; if (z.length < 5) return null; const mu = mean(z), sd = Math.sqrt(z.reduce((x, y) => x + (y - mu) ** 2, 0) / (z.length - 1)); return sd ? mu / sd * Math.sqrt(z.length) : null; }
function auc(a, b) { const A = a.filter(nn).sort((x, y) => x - y), B = b.filter(nn).sort((x, y) => x - y); if (!A.length || !B.length) return null; let k = 0, s = 0; for (const x of A) { while (k < B.length && B[k] < x) k++; let e = k; while (e < B.length && B[e] === x) e++; s += k + (e - k) / 2; } return s / (A.length * B.length); }
const f2 = (x, d = 2) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(d) : '—', pc = (x) => nn(x) ? Math.round(100 * x) + ' %' : '—', f1 = (x) => nn(x) ? x.toFixed(2) : '—';
const out = [], P = (s) => out.push(s);
const share = (Z, k) => Z.length ? Z.filter(r => r.issue === k).length / Z.length : null;
/* résumé d'un groupe : parts, variations, achat naïf (moyenne, stop 1 ATR sous le plus bas), vente naïve à +8 h */
function row(nm, Z) {
  return `| ${nm} | ${Z.length} | ${pc(share(Z, 'rebond'))} | ${pc(share(Z, 'continuation'))} | ${f2(mean(Z.map(r => r.f4)))} | ${f2(mean(Z.map(r => r.f32)))} | ${f2(mean(Z.map(r => r.fee)))} | ${f2(mean(Z.map(r => r.Rbrut)))} | **${f2(mean(Z.map(r => r.Rnaif)))}** <small>(t ${f2(tWeek(Z, r => r.Rnaif), 1)})</small> | ${f2(mean(Z.map(r => -r.f32 - r.fee)))} <small>(t ${f2(tWeek(Z, r => -r.f32 - r.fee), 1)})</small> |`;
}
const HEAD = '| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |\n|---|---|---|---|---|---|---|---|---|---|';
const reb = T.filter(r => r.issue === 'rebond'), con = T.filter(r => r.issue === 'continuation');

P('# Touche de la bande basse de Bollinger en 15 min — observation 2020-2023\n');
P('Protocole figé avant le premier lancement : `TOUCHE_BASSE_15M_PROTOCOLE.md`. Scripts : `study/touche_basse_15m.js` (touches, indicateurs, galerie) et `study/touche_basse_analyse.js` (ce rapport). Galerie : `galerie_touche_basse/` (100 images).\n');
P(`**${T.length} premières touches** (plus bas ≤ bande basse 20 × 2, aucune touche sur les 10 bougies d'avant), top 30 de chaque année, 71 cryptos, 2020-2023. Rebond = la moyenne est atteinte avant 1 ATR sous le plus bas de la bougie de touche (8 h max) ; continuation = l'inverse. « Achat naïf » = achat à la clôture de la touche, objectif la moyenne, stop 1 ATR sous le plus bas, 8 h max, frais OKX au marché (0,1 % par côté + glissement). « Vente +8 h » = vente à la clôture, rachat 8 h plus tard. **Ce ne sont pas des stratégies proposées, juste deux façons simples de chiffrer ce qui suit.**\n`);

P('## Ce qui suit une touche, comparé au hasard\n');
P(HEAD);
P(row('Toutes les touches', T));
for (const y of [2020, 2021, 2022, 2023]) P(row(String(y), T.filter(r => r.an === y)));
P(row('BTC + ETH', T.filter(r => /^(BTC|ETH)USDT$/.test(r.sym))));
P(row('n° 2 à 10', T.filter(r => r.rk >= 2 && r.rk <= 10)));
P(row('n° 11 à 30', T.filter(r => r.rk > 10)));
P(`\n**Témoin au hasard** (${RND.length} bougies hors touches) : +1 h ${f2(mean(RND.map(r => r.f4)))} ATR, +8 h ${f2(mean(RND.map(r => r.f32)))} ATR, frais ${f2(mean(RND.map(r => r.fee)))} ATR. Touches : +1 h ${f2(mean(T.map(r => r.f4)))}, +8 h ${f2(mean(T.map(r => r.f32)))}.\n`);
P(`Ordres de grandeur : la moyenne est à ${f1(med(T.map(r => r.cible_atr)))} ATR au-dessus de la clôture (médiane), le stop à ${f1(med(T.map(r => r.risque_atr)))} ATR en dessous ; un aller-retour coûte ${f1(med(T.map(r => r.fee)))} ATR (médiane). Plus grande hausse sur 8 h : ${f1(med(T.map(r => r.mfe)))} ATR (médiane), plus grande baisse : ${f1(med(T.map(r => r.mae)))} ATR.\n`);

/* AUC de chaque mesure numérique */
const keys = Object.keys(T[0].F).filter(k => T.slice(0, 2000).some(r => typeof r.F[k] === 'number'));
const A = keys.map(k => { const a = auc(reb.map(r => r.F[k]), con.map(r => r.F[k])); return { k, a, mr: mean(reb.map(r => r.F[k])), mc: mean(con.map(r => r.F[k])) }; }).filter(x => nn(x.a)).sort((x, y) => Math.abs(y.a - 0.5) - Math.abs(x.a - 0.5));
P('## Quels indicateurs séparent les rebonds des continuations ?\n');
P(`${reb.length} rebonds, ${con.length} continuations, ${T.length - reb.length - con.length} sans issue. AUC : 0,5 = aucune séparation ; > 0,5 = valeur plus haute pour les rebonds. Les 15 plus séparateurs sur ${A.length} mesures :\n`);
P('| Mesure (à la clôture de la touche) | Moyenne rebonds | Moyenne continuations | AUC |\n|---|---|---|---|');
A.slice(0, 15).forEach(x => P(`| ${x.k} | ${f1(x.mr)} | ${f1(x.mc)} | **${x.a.toFixed(3)}** |`));
P(`\nToutes les autres mesures ont une AUC entre ${Math.min(...A.slice(15).map(x => x.a)).toFixed(2)} et ${Math.max(...A.slice(15).map(x => x.a)).toFixed(2)}.\n`);

/* ajouté après le premier lancement (avant toute lecture de 2024-2026) : prédire l'issue n'est pas prédire le gain → quelles mesures changent le résultat AVANT frais ? */
P('### Prédire l’issue n’est pas prédire le gain : ce qui change le résultat avant frais\n');
P('Pour chaque mesure : résultat moyen de l’achat naïf **avant frais** dans le quintile le plus haut moins le plus bas (t par semaine sur la différence), et dérive à +8 h. Ajouté après le premier lancement.\n');
P('| Mesure | Achat naïf avant frais : Q1 → Q5 (R) | Écart Q5 − Q1 | t hebdo | +8 h : Q1 → Q5 (ATR) |\n|---|---|---|---|---|');
const G = keys.map(k => { const z = T.filter(r => nn(r.F[k])).sort((a, b) => a.F[k] - b.F[k]), n = z.length; if (n < 5000) return null; const q1 = z.slice(0, Math.floor(n / 5)), q5 = z.slice(Math.floor(4 * n / 5));
  if (q1[q1.length - 1].F[k] === q5[0].F[k]) return null; const d = mean(q5.map(r => r.Rbrut)) - mean(q1.map(r => r.Rbrut));
  const tw = tWeek(q5.map(r => Object.assign({}, r, { v: r.Rbrut })).concat(q1.map(r => Object.assign({}, r, { v: -r.Rbrut }))), r => r.v);
  return { k, a: mean(q1.map(r => r.Rbrut)), b: mean(q5.map(r => r.Rbrut)), d, tw, fa: mean(q1.map(r => r.f32)), fb: mean(q5.map(r => r.f32)) }; }).filter(Boolean).sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
G.slice(0, 12).forEach(x => P(`| ${x.k} | ${f2(x.a)} → ${f2(x.b)} | **${f2(x.d)}** | ${f2(x.tw, 1)} | ${f2(x.fa)} → ${f2(x.fb)} |`));
P('');
P('### La volatilité décide du coût des frais (ajouté après le premier lancement)\n');
{ const z = T.filter(r => nn(r.F.atr_pct)).sort((a, b) => a.F.atr_pct - b.F.atr_pct), n = z.length; P(HEAD); for (let q = 0; q < 5; q++) { const Z = z.slice(Math.floor(q * n / 5), Math.floor((q + 1) * n / 5)); P(row(`ATR ${Z[0].F.atr_pct.toFixed(2)} à ${Z[Z.length - 1].F.atr_pct.toFixed(2)} % du prix`, Z)); } P(''); }
/* tranches des meilleures mesures */
P('### Tranches (quintiles) des mesures les plus séparatrices\n');
for (const x of A.slice(0, 6)) {
  const z = T.filter(r => nn(r.F[x.k])).sort((a, b) => a.F[x.k] - b.F[x.k]), n = z.length; P(`**${x.k}**\n`); P(HEAD);
  for (let q = 0; q < 5; q++) { const Z = z.slice(Math.floor(q * n / 5), Math.floor((q + 1) * n / 5)); P(row(`${f1(Z[0].F[x.k])} à ${f1(Z[Z.length - 1].F[x.k])}`, Z)); }
  P('');
}
/* catégories */
P('### Catégories\n');
for (const k of ['ichimoku', 'pivot', 'profil', 'jambe', 'seance', 'chandelier']) {
  const g = {}; T.forEach(r => { let v = r.F[k]; if (k === 'chandelier') v = v === 'aucun' ? 'aucun' : r.F.chand_hausse ? 'figure haussière' : 'autre figure'; (g[v] = g[v] || []).push(r); });
  P(`**${k}**\n`); P(HEAD); Object.keys(g).sort((a, b) => g[b].length - g[a].length).forEach(v => { if (g[v].length >= 300) P(row(v, g[v])); }); P('');
}
/* impressions tirées des 100 images, chiffrées sur toutes les touches */
P('## Les impressions des 100 images, vérifiées sur les 103 080 touches\n');
const H = [
  ['1. Grosse bougie rouge de touche (≥ 2 ATR, corps rouge, clôture sous la bande)', r => r.F.taille_atr >= 2 && r.F.corps_atr < 0 && r.F.cloture_hors === 1],
  ['   — autres touches', r => !(r.F.taille_atr >= 2 && r.F.corps_atr < 0 && r.F.cloture_hors === 1)],
  ['2. Sortie de compression (largeur des bandes ≤ centile 20)', r => r.F.largeur_bb_centile <= 0.2],
  ['   — bandes larges (≥ centile 80)', r => r.F.largeur_bb_centile >= 0.8],
  ['3. Grosse bougie rouge ET compression', r => r.F.taille_atr >= 2 && r.F.corps_atr < 0 && r.F.cloture_hors === 1 && r.F.largeur_bb_centile <= 0.2],
  ['4. Tendance haussière (au-dessus de l’EMA 200 en 15 min et en 4h)', r => r.F.dist_e200 > 0 && r.F.h4_sur_e200 === 1],
  ['   — tendance baissière (en dessous des deux)', r => r.F.dist_e200 < 0 && r.F.h4_sur_e200 === 0],
  ['5. Fin de baisse : ≥ 8 touches basses sur les 50 bougies d’avant', r => r.F.touches_50 >= 8],
  ['   — repli rapide : bande haute touchée il y a ≤ 20 bougies', r => r.F.bougies_depuis_haut <= 20],
  ['6. Gros volume à la touche (≥ 3 × la moyenne)', r => r.F.vol_rel >= 3],
  ['7. Petite touche : mèche basse ≥ 50 %, bougie < 1 ATR', r => r.F.meche_basse >= 0.5 && r.F.taille_atr < 1],
  ['8. Tendance haussière + petite touche', r => r.F.dist_e200 > 0 && r.F.h4_sur_e200 === 1 && r.F.meche_basse >= 0.5 && r.F.taille_atr < 1],
];
P(HEAD); H.forEach(([nm, f]) => P(row(nm, T.filter(f))));
fs.writeFileSync(OUT, out.join('\n') + '\n'); console.log(out.join('\n'));
