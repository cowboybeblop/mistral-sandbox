/* 100 réglages des bandes de Bollinger pour la stratégie de continuation (strat_engine.js), sur les mêmes bougies pour chaque réglage.
   Période p de 10 à 70 (10 valeurs) × multiplicateur m de 1,5 à 3 (10 valeurs), plus le réglage de référence 20 × 2,5.
   Mesures : (1) portefeuille BTC/ETH 4h + 1h (capital 10 000 $, risque 1 %, levier 5, 4 positions max, sans bot), comme docs/STRATEGIE_BOLLINGER.md ;
             (2) espérance par trade sur 16 cryptos (petites / grosses), frais 0,1 % / 0,05 % par côté.
   Tous les réglages commencent à la même bougie (la 300e) ; calibration avant juillet 2024, vérification après.
   Usage : node study/bollinger_reglages.js <dossier des CSV SYMBOLE-1h.csv / SYMBOLE-4h.csv> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const DIR = process.argv[2], SPLIT = Date.UTC(2024, 6, 1) / 1000, OUT = path.join(__dirname, '..', 'docs', 'BOLLINGER_REGLAGES.md');
const PS = [10, 17, 23, 30, 37, 43, 50, 57, 63, 70], MS = [1.5, 1.67, 1.83, 2, 2.17, 2.33, 2.5, 2.67, 2.83, 3];
const load = (f) => fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5], tbv: r[6] }));
const SER = fs.readdirSync(DIR).filter(f => /^[A-Z0-9]+-(1h|4h)\.csv$/.test(f)).map(f => { const k = load(f); const qv = k.reduce((a, x) => a + x.close * x.volume, 0) / k.length * (f.includes('-4h') ? 6 : 24); return { f, sym: f.split('-')[0], tf: f.split('-')[1].replace('.csv', ''), k, small: qv < 50e6 }; });
const PF = SER.filter(s => /^(BTC|ETH)USDT-(4h|1h)\.csv$/.test(s.f));
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
function run(p, m) {
  const r = { p, m };
  const tr = PF.map(s => ({ sym: s.sym, tf: s.tf, market: 'spot', trades: ST.trades(s.k, { period: p, mult: m, cost: 0.0005, from: 300 }) }));
  const port = (f) => ST.portfolio(tr.map(x => Object.assign({}, x, { trades: x.trades.filter(f) })), { capital: 10000, risk: 1, lev: 5, maxPos: 4, cost: 0.0005 }).stats;
  r.pAll = port(() => true); r.pCal = port(t => t.tIn < SPLIT); r.pHold = port(t => t.tIn >= SPLIT);
  ['small', 'large'].forEach(g => ['4h', '1h'].forEach(tf => { const cal = [], hold = [];
    SER.filter(s => s.tf === tf && s.small === (g === 'small')).forEach(s => ST.trades(s.k, { period: p, mult: m, cost: g === 'small' ? 0.001 : 0.0005, from: 300 }).forEach(t => (t.tIn < SPLIT ? cal : hold).push(t.R)));
    r[g + tf] = { cal: S(cal), hold: S(hold) }; }));
  return r;
}
const t0 = Date.now(), RES = [];
for (const p of PS) for (const m of MS) { RES.push(run(p, m)); process.stderr.write(`\r${RES.length} / 100`); }
const REF = run(20, 2.5); process.stderr.write(`\rterminé en ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
const sg = (v, d = 2) => (v >= 0 ? '+' : '') + v.toFixed(d), get = (p, m) => RES.find(r => r.p === p && r.m === m);
const grid = (title, fn) => ['\n### ' + title + '\n', '| p \\ m | ' + MS.join(' | ') + ' |', '|---|' + MS.map(() => '---').join('|') + '|', ...PS.map(p => `| **${p}** | ` + MS.map(m => fn(get(p, m))).join(' | ') + ' |')].join('\n');
/* corrélation de rang calibration / vérification (le classement des réglages se conserve-t-il ?) */
function spearman(a, b) { const rk = (x) => { const o = x.map((v, i) => [v, i]).sort((u, w) => u[0] - w[0]), r = new Array(x.length); o.forEach(([, i], k) => r[i] = k); return r; }; const A = rk(a), B = rk(b), n = a.length, ma = (n - 1) / 2; let num = 0, da = 0, db = 0; for (let i = 0; i < n; i++) { num += (A[i] - ma) * (B[i] - ma); da += (A[i] - ma) ** 2; db += (B[i] - ma) ** 2; } return num / Math.sqrt(da * db); }
const L = ['# Stratégie de continuation Bollinger : 100 réglages des bandes\n',
  `Même règle que l’onglet « Stratégie Bollinger » (entrée à la 1re clôture hors bande dans le sens de la sortie, stop de l’autre côté de la bougie + 0,5 ATR, sortie à la clôture de l’autre côté de la moyenne des bandes ou après 40 bougies), sans bot. Seuls changent la période **p** (${PS.join(', ')}) et le multiplicateur **m** (${MS.join(', ')}) des bandes. Toutes les simulations utilisent les mêmes bougies et commencent à la même bougie. Calibration : avant juillet 2024 ; vérification : après. Script : \`study/bollinger_reglages.js\`.\n`,
  `Portefeuille : ${PF.map(s => s.f.replace('.csv', '')).join(', ')} ; capital 10 000 $, risque 1 % par trade, levier max 5, 4 positions max, frais 0,05 % par côté. Cryptos : ${SER.filter(s => s.tf === '4h').length} en 4h et ${SER.filter(s => s.tf === '1h').length} en 1h ; petites (moins de 50 M$ par jour, frais 0,1 %) : ${[...new Set(SER.filter(s => s.small).map(s => s.sym))].join(', ')}.\n`];
const fmtP = (s) => `${s.n} trades · ${sg(s.avgR)} R (t ${s.t.toFixed(1)}) · capital ${sg(s.ret * 100, 0)} % · pire baisse ${(s.maxDD * 100).toFixed(0)} %`;
L.push('## Réglage de référence 20 × 2,5\n', `- Portefeuille, calibration : ${fmtP(REF.pCal)}`, `- Portefeuille, vérification : ${fmtP(REF.pHold)}`, `- Grosses cryptos 4h : ${sg(REF.large4h.cal.m)} R puis ${sg(REF.large4h.hold.m)} R · petites 4h : ${sg(REF.small4h.cal.m)} R puis ${sg(REF.small4h.hold.m)} R · grosses 1h : ${sg(REF.large1h.cal.m)} R puis ${sg(REF.large1h.hold.m)} R · petites 1h : ${sg(REF.small1h.cal.m)} R puis ${sg(REF.small1h.hold.m)} R\n`);
const pos = (f) => RES.filter(f).length;
L.push('## Vue d’ensemble\n',
  `- Portefeuille BTC/ETH : ${pos(r => r.pCal.avgR > 0)} réglages sur 100 gagnent en calibration, ${pos(r => r.pHold.avgR > 0)} en vérification, ${pos(r => r.pCal.avgR > 0 && r.pHold.avgR > 0)} sur les deux périodes.`,
  `- Corrélation de rang entre calibration et vérification (espérance du portefeuille) : ${spearman(RES.map(r => r.pCal.avgR), RES.map(r => r.pHold.avgR)).toFixed(2)} (1 = même classement, 0 = aucun lien).`,
  ...['large4h', 'large1h', 'small4h', 'small1h'].map(g => `- ${{ large4h: 'Grosses cryptos 4h', large1h: 'Grosses cryptos 1h', small4h: 'Petites cryptos 4h', small1h: 'Petites cryptos 1h' }[g]} : ${pos(r => r[g].cal.m > 0)} réglages positifs en calibration, ${pos(r => r[g].hold.m > 0)} en vérification ; corrélation de rang ${spearman(RES.map(r => r[g].cal.m), RES.map(r => r[g].hold.m)).toFixed(2)}.`));
const top = RES.slice().sort((a, b) => b.pCal.avgR - a.pCal.avgR).slice(0, 10);
L.push('\n## Les 10 meilleurs réglages choisis sur la calibration, et ce qu’ils donnent ensuite\n', '| p × m | Portefeuille, calibration | Portefeuille, vérification | Grosses 4h (cal. → vérif.) | Petites 4h (cal. → vérif.) |', '|---|---|---|---|---|',
  ...top.map(r => `| ${r.p} × ${r.m} | ${fmtP(r.pCal)} | ${fmtP(r.pHold)} | ${sg(r.large4h.cal.m)} → ${sg(r.large4h.hold.m)} R | ${sg(r.small4h.cal.m)} → ${sg(r.small4h.hold.m)} R |`));
L.push('\n## Grilles (lignes : période p ; colonnes : multiplicateur m)');
L.push(grid('Portefeuille BTC/ETH, espérance par trade (R), calibration', r => sg(r.pCal.avgR)));
L.push(grid('Portefeuille BTC/ETH, espérance par trade (R), vérification', r => sg(r.pHold.avgR)));
L.push(grid('Portefeuille BTC/ETH, résultat du capital sur toute la période', r => sg(r.pAll.ret * 100, 0) + ' %'));
L.push(grid('Portefeuille BTC/ETH, pire baisse sur toute la période', r => (r.pAll.maxDD * 100).toFixed(0) + ' %'));
L.push(grid('Portefeuille BTC/ETH, nombre de trades sur toute la période', r => String(r.pAll.n)));
L.push(grid('Grosses cryptos 4h, espérance (R) calibration → vérification', r => `${sg(r.large4h.cal.m)} → ${sg(r.large4h.hold.m)}`));
L.push(grid('Grosses cryptos 1h, espérance (R) calibration → vérification', r => `${sg(r.large1h.cal.m)} → ${sg(r.large1h.hold.m)}`));
L.push(grid('Petites cryptos 4h, espérance (R) calibration → vérification', r => `${sg(r.small4h.cal.m)} → ${sg(r.small4h.hold.m)}`));
L.push(grid('Petites cryptos 1h, espérance (R) calibration → vérification', r => `${sg(r.small1h.cal.m)} → ${sg(r.small1h.hold.m)}`));
fs.writeFileSync(OUT, L.join('\n') + '\n'); fs.writeFileSync(OUT.replace('.md', '.json'), JSON.stringify({ PS, MS, REF, RES }, null, 0)); console.log(L.join('\n'));
