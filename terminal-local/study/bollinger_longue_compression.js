/* Confirmation de la piste « longue compression » : cassure des bandes 20 × 2 après au moins N bougies de bandes serrées (rang de la largeur ≤ 20 %
   parmi les 250 dernières bougies), en 4h. La piste a été trouvée sur BTC, ETH, SOL, BNB, XRP, ADA (docs/BOLLINGER_COMPRESSION_CASSURE.md) ;
   on la teste ici telle quelle sur des cryptos jamais utilisées (vrai test hors échantillon), puis en portefeuille.
   Règle (strat_engine.trades) : entrée à la clôture de la 1re clôture hors bande ; stop initial de l'autre côté de la bougie + 0,5 ATR ;
   sortie « moyenne » (clôture de l'autre côté de la moyenne des bandes, 40 bougies) ou « courir » (stop suiveur 3 ATR sous la meilleure clôture, 100 bougies).
   Usage : node study/bollinger_longue_compression.js <dossier des cryptos d'origine> <dossier des nouvelles cryptos> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D1, D2] = process.argv.slice(2), SPLIT = Date.UTC(2024, 6, 1) / 1000, OUT = path.join(__dirname, '..', 'docs', 'BOLLINGER_LONGUE_COMPRESSION.md');
const ORIG = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'ADAUSDT'];
const load = (dir, f) => { const k = fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] }));
  const qv = k.reduce((a, x) => a + x.close * x.volume, 0) / k.length * 6; return { sym: f.split('-')[0], k, qv, cost: qv < 50e6 ? 0.001 : 0.0005 }; };
const OLD = ORIG.filter(s => fs.existsSync(path.join(D1, s + '-4h.csv'))).map(s => load(D1, s + '-4h.csv')), NEW = fs.readdirSync(D2).filter(f => /-4h\.csv$/.test(f) && !ORIG.includes(f.split('-')[0])).map(f => load(D2, f));
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} R (t ${s.t.toFixed(1)}, ${s.n})` : '—'; };
const T = (X, o) => ST.trades(X.k, Object.assign({ period: 20, mult: 2, cost: X.cost, from: 300 }, o));
const cut = (tr, f) => tr.filter(f).map(t => t.R);
const L = ['# Longues compressions puis cassure : confirmation sur des cryptos jamais testées\n',
  `Cryptos d’origine (où la piste a été trouvée) : ${OLD.map(X => X.sym).join(', ')}. **Nouvelles cryptos (test hors échantillon)** : ${NEW.map(X => X.sym + (X.cost > 0.0005 ? '*' : '')).join(', ')} (* moins de 50 M$ par jour : frais 0,1 % par côté ; sinon 0,05 %). Bandes 20 × 2, 4h, archives Binance spot 2019-2026. Script : \`study/bollinger_longue_compression.js\`.\n`,
  'Règle : 1re clôture hors des bandes alors que leur largeur est restée dans les 20 % les plus serrées de ses 250 dernières valeurs pendant au moins N bougies. Entrée à cette clôture, stop initial de l’autre côté de la bougie + 0,5 ATR (= 1 R). Sortie « moyenne » : clôture de l’autre côté de la moyenne des bandes (40 bougies max). Sortie « courir » : stop suiveur à 3 ATR de la meilleure clôture (100 bougies max). Un trade à la fois par crypto, frais compris.\n'];
/* 1. par groupe, durée, sens, sortie */
L.push('## 1. Espérance par trade\n', '| Cryptos | Règle | Sortie moyenne : avant 2024-07 | après | Sortie courir : avant | après |', '|---|---|---|---|---|---|');
for (const [gn, G] of [['Origine', OLD], ['**Nouvelles**', NEW], ['Toutes', OLD.concat(NEW)]]) {
  const rows = [['Toutes les cassures (témoin)', {}], ['Compression ≥ 10 bougies', { pre: { minDur: 10 } }], ['**Compression ≥ 20 bougies**', { pre: { minDur: 20 } }], ['Compression ≥ 30 bougies', { pre: { minDur: 30 } }],
    ['≥ 20 bougies, achats seulement', { pre: { minDur: 20, side: 1 } }], ['≥ 20 bougies, ventes seulement', { pre: { minDur: 20, side: -1 } }]];
  for (const [rn, o] of rows) { const a = [].concat(...G.map(X => T(X, Object.assign({ exit: 'mid' }, o)))), b = [].concat(...G.map(X => T(X, Object.assign({ exit: 'trail' }, o))));
    L.push(`| ${gn} | ${rn} | ${fR(cut(a, t => t.tIn < SPLIT))} | ${fR(cut(a, t => t.tIn >= SPLIT))} | ${fR(cut(b, t => t.tIn < SPLIT))} | ${fR(cut(b, t => t.tIn >= SPLIT))} |`); }
}
/* 2. par crypto (nouvelles) */
L.push('\n## 2. Chaque nouvelle crypto (compression ≥ 20 bougies)\n', '| Crypto | Sortie moyenne | Sortie courir | Témoin : toutes les cassures (moyenne) |', '|---|---|---|---|');
let posM = 0, posC = 0;
NEW.forEach(X => { const a = T(X, { exit: 'mid', pre: { minDur: 20 } }).map(t => t.R), b = T(X, { exit: 'trail', pre: { minDur: 20 } }).map(t => t.R), c = T(X, { exit: 'mid' }).map(t => t.R); if (S(a).m > 0) posM++; if (S(b).m > 0) posC++;
  L.push(`| ${X.sym} | ${fR(a)} | ${fR(b)} | ${fR(c)} |`); });
L.push(`\nPositives : ${posM} / ${NEW.length} avec la sortie à la moyenne, ${posC} / ${NEW.length} en laissant courir.`);
/* 3. portefeuille */
const ALL = OLD.concat(NEW), opt = { capital: 10000, risk: 1, lev: 5, maxPos: 4, cost: 0.0005 };
const pf = (o, f) => ST.portfolio(ALL.map(X => ({ sym: X.sym, tf: '4h', market: 'spot', trades: ST.trades(X.k, Object.assign({ cost: X.cost, from: 300 }, o)).filter(f || (() => true)) })), opt);
const fP = (s) => `${s.n} trades · ${(s.avgR >= 0 ? '+' : '') + s.avgR.toFixed(2)} R (t ${s.t.toFixed(1)}) · ${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · pire baisse ${(s.maxDD * 100).toFixed(0)} %`;
const STR = [['Continuation actuelle 20 × 2,5, sortie moyenne (toutes les cassures)', { period: 20, mult: 2.5, exit: 'mid' }], ['Zone 65 × 2,9, sortie moyenne', { period: 65, mult: 2.9, exit: 'mid' }],
  ['**Longue compression ≥ 20 b., 20 × 2, sortie moyenne**', { period: 20, mult: 2, exit: 'mid', pre: { minDur: 20 } }], ['**Longue compression ≥ 20 b., 20 × 2, laisser courir**', { period: 20, mult: 2, exit: 'trail', pre: { minDur: 20 } }],
  ['Longue compression ≥ 10 b., 20 × 2, laisser courir', { period: 20, mult: 2, exit: 'trail', pre: { minDur: 10 } }]];
L.push(`\n## 3. Portefeuille sur les ${ALL.length} cryptos en 4h\n`, `Capital 10 000 $, risque 1 % par trade, levier max 5, 4 positions simultanées max. Chaque ligne est simulée séparément sur chaque période (le capital repart de 10 000 $).\n`, '| Stratégie | Avant juillet 2024 | Après juillet 2024 |', '|---|---|---|');
const yrs = {};
for (const [nm, o] of STR) { L.push(`| ${nm} | ${fP(pf(o, t => t.tIn < SPLIT).stats)} | ${fP(pf(o, t => t.tIn >= SPLIT).stats)} |`); yrs[nm] = pf(o).years; }
const Y = [...new Set([].concat(...Object.values(yrs).map(v => v.map(y => y.year))))].sort();
L.push('\n**Résultat par année (simulation continue sur toute la période)**\n', '| Stratégie | ' + Y.join(' | ') + ' |', '|---|' + Y.map(() => '---').join('|') + '|');
for (const [nm] of STR) L.push(`| ${nm} | ` + Y.map(y => { const r = yrs[nm].find(z => z.year === y); return r ? `${(r.pct >= 0 ? '+' : '') + (r.pct * 100).toFixed(0)} % (${r.n})` : '—'; }).join(' | ') + ' |');
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
