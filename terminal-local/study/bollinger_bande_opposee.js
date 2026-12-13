/* Cassure des bandes de Bollinger : sortir au retour à la moyenne (règle actuelle) ou garder le trade jusqu'à ce que le prix retouche la bande opposée ?
   Et ce scénario « petite cassure, retour à la moyenne (on sort ou le stop saute), puis le mouvement repart dans le sens du trade » est-il plus fréquent
   quand la compression est faible (bandes assez serrées) et que le prix monte ou baisse lentement ?
   Sorties comparées (mêmes bandes, mêmes frais, un trade à la fois par marché, strat_engine.trades) :
     - « moyenne »          : règle actuelle (stop autre côté de la bougie + 0,5 ATR, sortie à la clôture de l'autre côté de la moyenne, 40 bougies) ;
     - « bande opposée »    : stop = la bande opposée à celle cassée (valeur de la bougie précédente), touchée en cours de bougie ; elle suit les bandes ;
     - « bande opp. serrée » : idem, mais le stop ne recule jamais (il ne fait que se resserrer) ;
     - « clôture bande opp. » : sortie à la 1re clôture au-delà de la bande opposée (niveau qui ne recule pas). 150 bougies max pour les trois.
   1 R = distance entre l'entrée et le stop initial (pour les sorties « bande », la bande opposée au moment de la cassure : le R est plus large).
   Contexte avant la cassure : rang de la largeur des bandes parmi ses 250 dernières valeurs ; pente de la moyenne des bandes sur 10 bougies, en ATR,
   dans le sens de la cassure (« lente » : 0,3 à 2 ATR).
   Usage : node study/bollinger_bande_opposee.js <dossier des CSV SYMBOLE-1h.csv / SYMBOLE-4h.csv> [multiplicateur = 2] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const DIR = process.argv[2], MULT = +(process.argv[3] || 2), SPLIT = Date.UTC(2024, 6, 1) / 1000, OUT = path.join(__dirname, '..', 'docs', `BOLLINGER_BANDE_OPPOSEE${MULT === 2 ? '' : '_' + MULT}.md`);
const nn = Number.isFinite;
const SER = fs.readdirSync(DIR).filter(f => /^[A-Z0-9]+-(1h|4h)\.csv$/.test(f)).map(f => {
  const k = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] }));
  const qv = k.reduce((a, x) => a + x.close * x.volume, 0) / k.length * (f.includes('-4h') ? 6 : 24); return { f, tf: f.includes('-4h') ? '4h' : '1h', k, small: qv < 50e6 };
});
const EXITS = [['Moyenne (actuelle)', { exit: 'mid' }], ['Bande opposée', { exit: 'band' }], ['Bande opp. serrée', { exit: 'band', ratchet: true }], ['Clôture bande opp.', { exit: 'bandClose', ratchet: true }]];
const CTX = [['Toutes les cassures', null], ['Bandes serrées (rang < 20 %)', { maxRank: 0.2 }], ['Compression faible (rang 20 à 50 %)', { minRank: 0.2, maxRank: 0.5 }], ['Bandes larges (rang > 50 %)', { minRank: 0.5 }],
  ['Pente lente dans le sens (0,3 à 2 ATR)', { minSlope: 0.3, maxSlope: 2 }], ['Pente plate (−0,3 à 0,3 ATR)', { minSlope: -0.3, maxSlope: 0.3 }], ['Pente contraire (< −0,3 ATR)', { maxSlope: -0.3 }], ['Pente forte dans le sens (> 2 ATR)', { minSlope: 2 }],
  ['**Ton cas : rang < 50 % et pente lente dans le sens**', { maxRank: 0.5, minSlope: 0.3, maxSlope: 2 }], ['Rang < 50 % et pente plate', { maxRank: 0.5, minSlope: -0.3, maxSlope: 0.3 }]];
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
/* fréquence du scénario : sortie « moyenne » (stop ou retour à la moyenne) perdante ou nulle, puis dans les 40 bougies suivantes le prix dépasse de 1 ATR
   le meilleur prix atteint pendant le trade, dans le sens du trade */
function scen(X, trs) { const k = X.k, h = k.map(x => x.high), l = k.map(x => x.low); let n = 0, y = 0;
  trs.forEach(t => { if (t.R > 0.2) return; n++; let best = t.side > 0 ? -Infinity : Infinity; for (let q = t.i; q <= t.j; q++) best = t.side > 0 ? Math.max(best, h[q]) : Math.min(best, l[q]);
    const a = t.atrPct * t.entry; for (let q = t.j + 1; q <= Math.min(k.length - 1, t.j + 40); q++) if (t.side > 0 ? h[q] >= best + a : l[q] <= best - a) { y++; break; } });
  return [y, n]; }
const L = ['# Cassure des bandes : sortie à la moyenne ou stop à la bande opposée ?\n',
  `Bandes 20 × ${String(MULT).replace('.', ',')}, archives Binance spot, ${SER.length} séries. Frais + glissement 0,05 % par côté (grosses cryptos), 0,1 % (petites, moins de 50 M$ par jour). Avant juillet 2024 → après (t, nombre de trades). Script : \`study/bollinger_bande_opposee.js\`.\n`,
  '« Rattrapé » : part des trades « moyenne » perdants ou à peine gagnants (≤ +0,2 R) après lesquels le prix est reparti dans le sens du trade et a dépassé de plus de 1 ATR le meilleur prix du trade dans les 40 bougies suivantes. C’est le scénario décrit : on sort, puis le mouvement continue.\n'];
for (const tf of ['4h', '1h']) for (const [gn, sm] of [['Grosses cryptos', false], ['Petites cryptos', true]]) {
  const XS = SER.filter(X => X.tf === tf && X.small === sm); if (!XS.length) continue;
  L.push(`\n## ${gn}, ${tf}\n`, `| Contexte avant la cassure | « Rattrapé » après une sortie à la moyenne | ${EXITS.map(e => e[0]).join(' | ')} |`, '|---|---|' + EXITS.map(() => '---').join('|') + '|');
  for (const [cn, pre] of CTX) {
    const cells = EXITS.map(([, ex]) => { const cal = [], hol = [], all = [];
      XS.forEach(X => ST.trades(X.k, Object.assign({ period: 20, mult: MULT, cost: sm ? 0.001 : 0.0005, from: 300, pre: pre || undefined, feat: true }, ex)).forEach(t => { (t.tIn < SPLIT ? cal : hol).push(t.R); all.push(t); }));
      return { cal, hol }; });
    let y = 0, n = 0; XS.forEach(X => { const tr = ST.trades(X.k, { period: 20, mult: MULT, cost: sm ? 0.001 : 0.0005, from: 300, pre: pre || undefined, feat: true, exit: 'mid' }); const [a, b] = scen(X, tr); y += a; n += b; });
    L.push(`| ${cn} | ${n ? (y / n * 100).toFixed(0) + ' %' : '—'} <small>(${n})</small> | ` + cells.map(c => `${fR(c.cal)} → ${fR(c.hol)}`).join(' | ') + ' |');
  }
}
/* portefeuille BTC/ETH 4h + 1h (capital 10 000 $, risque 1 %, levier 5, 4 positions max, sans bot), comme l'onglet « Stratégie Bollinger » */
const PF = SER.filter(X => /^(BTC|ETH)USDT-(1h|4h)\.csv$/.test(X.f));
if (PF.length) {
  L.push('\n## Portefeuille BTC/ETH 4h + 1h (comme l’onglet « Stratégie Bollinger », sans bot)\n', '*Trades · espérance par trade · résultat du capital · pire baisse ; avant juillet 2024 → après.*\n', '| Bandes | Filtre avant la cassure | ' + EXITS.map(e => e[0]).join(' | ') + ' |', '|---|---|' + EXITS.map(() => '---').join('|') + '|');
  const fP = (st) => `${st.n} · ${(st.avgR >= 0 ? '+' : '') + st.avgR.toFixed(2)} R · ${(st.ret >= 0 ? '+' : '') + (st.ret * 100).toFixed(0)} % · ${(st.maxDD * 100).toFixed(0)} %`;
  for (const [per, mu] of [[20, 2], [20, 2.5], [65, 2.9]]) for (const [fn, pre] of [['aucun', null], ['rang < 50 % et pente lente', { maxRank: 0.5, minSlope: 0.3, maxSlope: 2 }], ['rang < 50 % et pente plate', { maxRank: 0.5, minSlope: -0.3, maxSlope: 0.3 }]]) {
    const cells = EXITS.map(([, ex]) => { const ms = PF.map(X => ({ sym: X.f.split('-')[0], tf: X.tf, market: 'spot', trades: ST.trades(X.k, Object.assign({ period: per, mult: mu, cost: 0.0005, from: 300, pre: pre || undefined, feat: !!pre }, ex)) }));
      const P = (f) => ST.portfolio(ms.map(m => Object.assign({}, m, { trades: m.trades.filter(f) })), { capital: 10000, risk: 1, lev: 5, maxPos: 4, cost: 0.0005 }).stats;
      return `${fP(P(t => t.tIn < SPLIT))} → ${fP(P(t => t.tIn >= SPLIT))}`; });
    L.push(`| ${per} × ${String(mu).replace('.', ',')} | ${fn} | ${cells.join(' | ')} |`);
  }
}
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
