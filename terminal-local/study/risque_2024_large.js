/* Gestion du risque élargie (valeurs hautes) pour la stratégie initiale 65 × 2,9, BTC + top 30, frais OKX, depuis juillet 2024 seulement.
   Tailles testées : risque 0,5 à 5 % par trade ; part du portefeuille 5 à 100 % par position ; MISE FIXE en dollars (500 à 20 000 $ par position) ;
   RISQUE FIXE en dollars (50 à 500 $ jusqu'au stop) ; positions max 5 à 30 ; levier max 3 à 50. Version avec le filtre simple
   (clôture ≥ 0,3 ATR au-delà de la bande 20 × 2 et dans le sens de l'EMA 200, docs/COLLAGE_BANDE.md).
   Usage : node study/risque_2024_large.js <dossier CSV 4h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'RISQUE_DEPUIS_2024_LARGE.md');
const T0 = Date.UTC(2024, 6, 1) / 1000, MID = Date.UTC(2025, 6, 1) / 1000, TAKER = 0.0010, nn = Number.isFinite;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const ema = (a, p) => { const o = new Array(a.length).fill(NaN), k = 2 / (p + 1); let e = NaN; for (let i = 0; i < a.length; i++) { e = nn(e) ? e + k * (a[i] - e) : a[i]; if (i >= p - 1) o[i] = e; } return o; };
const T = [];
for (const f of fs.readdirSync(DIR).filter(f => /-4h\.csv$/.test(f))) {
  const sym = f.split('-')[0], k = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4] }));
  if (k.length < 400) continue; const C = k.map(x => x.close), H = k.map(x => x.high), Lo = k.map(x => x.low), A = ST.atr(H, Lo, C, 14), B = ST.bands(C, 20, 2), E = ema(C, 200);
  ST.trades(k, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid' }).forEach(t => { if (t.tIn < T0) return; const r = rankOf(sym, t.tIn); if (!r || r > 30) return; const i = t.i, d = t.side;
    const net = t.ret - 2 * (TAKER + (r <= 10 ? 0.0001 : 0.0003)), filt = d * (C[i] - (d > 0 ? B.up[i] : B.lo[i])) / A[i] >= 0.3 && d * (C[i] - E[i]) > 0;
    T.push({ sym, rank: r, tIn: t.tIn, tOut: t.tOut, side: d, ret: net, stopDist: t.stopDist, R: net / t.stopDist, filt }); });
}
T.sort((a, b) => a.tIn - b.tIn);
const run = (o, f) => ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: T.filter(f || (() => true)) }], Object.assign({ capital: 10000, cost: 0 }, o)).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
const fPh = (o, f) => { const a = run(o, t => (!f || f(t)) && t.tIn < MID), b = run(o, t => (!f || f(t)) && t.tIn >= MID); return `${fP(a)} | ${fP(b)}`; };
const L = ['# Gestion du risque élargie (valeurs hautes), depuis juillet 2024\n',
  `Stratégie 65 × 2,9, BTC + top 30 de chaque année, 4h, frais OKX. Capital de départ 10 000 $ le 1er juillet 2024 → novembre 2026 (${T.length} signaux). Chaque case : résultat · pire baisse. « 1re / 2e moitié » : juillet 2024 → juin 2025 / juillet 2025 → novembre 2026, chacune repartant de 10 000 $. Script : \`study/risque_2024_large.js\`.\n`,
  '**Attention : en spot, il n’y a pas de levier.** Un levier au-delà de 1 demande du trading sur marge ou des contrats perpétuels (avec frais de financement et risque de liquidation, non comptés ici).\n'];
const G = (title, rowsLab, rowsVal, cols, mk) => { L.push(`\n## ${title}\n`, `| | ${cols.map(c => c[0]).join(' | ')} |`, `|---|${cols.map(() => '---').join('|')}|`); rowsVal.forEach((v, k) => L.push(`| ${rowsLab[k]} | ` + cols.map(c => fP(run(mk(v, c[1])))).join(' | ') + ' |')); };
const POS = [['5 pos.', 5], ['10 pos.', 10], ['15 pos.', 15], ['20 pos.', 20], ['30 pos.', 30]], LEV = [['levier 3', 3], ['5', 5], ['10', 10], ['20', 20], ['50', 50]];
G('Risque par trade × positions max (levier 10)', ['0,5 %', '1 %', '2 %', '3 %', '4 %', '5 %'], [0.5, 1, 2, 3, 4, 5], POS, (r, p) => ({ risk: r, maxPos: p, lev: 10 }));
G('Risque par trade × levier max (10 positions)', ['0,5 %', '1 %', '2 %', '3 %', '4 %', '5 %'], [0.5, 1, 2, 3, 4, 5], LEV, (r, l) => ({ risk: r, maxPos: 10, lev: l }));
G('Part du portefeuille par position × positions max (levier 10)', ['5 %', '10 %', '20 %', '30 %', '50 %', '100 %'], [0.05, 0.1, 0.2, 0.3, 0.5, 1], POS, (f, p) => ({ frac: f, risk: 1, maxPos: p, lev: 10 }));
G('Mise fixe en dollars par position × positions max (levier 10)', ['500 $', '1 000 $', '2 000 $', '5 000 $', '10 000 $', '20 000 $'], [500, 1000, 2000, 5000, 10000, 20000], POS, (s, p) => ({ stakeUsd: s, risk: 1, maxPos: p, lev: 10 }));
G('Risque fixe en dollars par trade × positions max (levier 10)', ['50 $', '100 $', '200 $', '300 $', '500 $'], [50, 100, 200, 300, 500], POS, (s, p) => ({ riskUsd: s, risk: 1, maxPos: p, lev: 10 }));
/* stabilité des réglages forts sur les deux moitiés, avec et sans le filtre simple */
L.push('\n## Les réglages forts sur les deux moitiés (avec et sans le filtre simple)\n', '| Réglage | 1re moitié | 2e moitié | Avec filtre : 1re moitié | 2e moitié |', '|---|---|---|---|---|');
for (const [nm, o] of [['risque 0,75 %, 5 pos., levier 3 (conseil actuel)', { risk: 0.75, maxPos: 5, lev: 3 }], ['risque 1 %, 10 pos., levier 10', { risk: 1, maxPos: 10, lev: 10 }], ['risque 2 %, 10 pos., levier 10', { risk: 2, maxPos: 10, lev: 10 }], ['risque 3 %, 10 pos., levier 20', { risk: 3, maxPos: 10, lev: 20 }], ['risque 5 %, 20 pos., levier 50', { risk: 5, maxPos: 20, lev: 50 }],
  ['20 % du capital par position, 5 pos., levier 10', { frac: 0.2, risk: 1, maxPos: 5, lev: 10 }], ['mise fixe 2 000 $, 10 pos., levier 10', { stakeUsd: 2000, risk: 1, maxPos: 10, lev: 10 }], ['risque fixe 100 $, 10 pos., levier 10', { riskUsd: 100, risk: 1, maxPos: 10, lev: 10 }]])
  L.push(`| ${nm} | ${fPh(o)} | ${fPh(o, t => t.filt)} |`);
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
