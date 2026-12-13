/* 3e boucle d'autocritique de la 1h, avec garde-fous contre l'apprentissage par cœur.
   Base : stratégie « ★ 1h » (260 × 2,9 + cassure franche + anti-épuisement + vraie cassure, volume ≥ 2 ×, stop 2 ATR, 160 bougies).
   - Période d'observation NOUVELLE : 2022-2023 (100 trades regardés), jamais regardée en 1h auparavant.
   - Hypothèses fixées AVANT les tests, seuils ronds, pas d'ajustement ensuite.
   - Critère de sélection sur 2020-2025 : la règle doit améliorer l'espérance par trade au moins 5 années sur 6
     ET pour les deux groupes (BTC + top 10, n° 11 à 30).
   - 2026 = test final, regardé une seule fois, seulement pour les règles retenues (les autres restent affichées sans 2026).
   Usage : node study/autocritique_1h_3.js <dossier CSV 1h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'AUTOCRITIQUE_1H_3.md'), nn = Number.isFinite;
const Y26 = Date.UTC(2026, 0, 1) / 1000, YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const ema = (a, p) => { const o = new Array(a.length).fill(NaN), k = 2 / (p + 1); let e = NaN; for (let i = 0; i < a.length; i++) { e = nn(e) ? e + k * (a[i] - e) : a[i]; if (i >= p - 1) o[i] = e; } return o; };
const SER = fs.readdirSync(DIR).filter(f => /-1h\.csv$/.test(f)).map(f => { const k = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] }));
  const C = k.map(x => x.close); return { sym: f.split('-')[0], k, C, H: k.map(x => x.high), L: k.map(x => x.low), A: ST.atr(k.map(x => x.high), k.map(x => x.low), C, 14), B: ST.bands(C, 260, 2.9), E: ema(C, 200) }; }).filter(X => X.k.length > 1200);
const BASE = { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, cost: 0, from: 1000, exit: 'mid', pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, minVolR: 2 } };
const HYP = [
  ['Base « ★ 1h »', () => true],
  ['H1 première cassure : aucune clôture au-delà de la bande 260 dans les 100 bougies précédentes', (X, i, s) => { for (let q = i - 100; q < i; q++) if (s > 0 ? X.C[q] > X.B.up[q] : X.C[q] < X.B.lo[q]) return false; return true; }],
  ['H2 tendance : EMA 200 en pente dans le sens du trade sur 24 bougies', (X, i, s) => s * (X.E[i] - X.E[i - 24]) > 0],
  ['H3 pas en retard : le prix n’a pas fait plus de 10 ATR sur les 100 bougies précédentes', (X, i, s) => s * (X.C[i] - X.C[i - 100]) / X.A[i] <= 10],
  ['H4 pas de bougie pic : bougie de cassure ≤ 2 ATR', (X, i) => (X.H[i] - X.L[i]) / X.A[i] <= 2]];
function collect(f) { const T = []; for (const X of SER) ST.trades(X.k, Object.assign({}, BASE, { accept: (i, s) => f(X, i, s) })).forEach(t => { const rk = rankOf(X.sym, t.tIn); if (!rk || rk > 30) return;
  const net = t.ret - 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003)); T.push({ sym: X.sym, rank: rk, tIn: t.tIn, tOut: t.tOut, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist, y: new Date(t.tIn * 1000).getUTCFullYear() }); }); return T; }
const mean = (v) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—';
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '1h', market: 'spot', trades: T.filter(x => x.tIn >= a && x.tIn < b).sort((x, y) => x.tIn - y.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
const R = HYP.map(([nm, f]) => ({ nm, T: collect(f) })), base = R[0].T;
const byY = (T) => YEARS.map(y => mean(T.filter(t => t.y === y).map(t => t.R))), grp = (T, lo, hi) => mean(T.filter(t => t.tIn < Y26 && t.rank >= lo && t.rank <= hi).map(t => t.R));
const bY = byY(base), bG1 = grp(base, 1, 10), bG2 = grp(base, 11, 30);
const L = ['# 3e autocritique de la 1h — avec garde-fous contre l’apprentissage par cœur\n',
  'Base : stratégie « ★ 1h » (260 × 2,9 + 3 filtres, volume ≥ 2 ×, stop 2 ATR, 160 bougies). BTC + top 30 de chaque année, frais OKX. Script : `study/autocritique_1h_3.js`.\n',
  '**Garde-fous :** 100 trades regardés sur une période **nouvelle** (2022-2023) ; 4 hypothèses fixées **avant** les tests, avec des seuils ronds non ajustés ; une règle est retenue seulement si elle améliore **au moins 5 années sur 6** (2020-2025) **et** les deux groupes de cryptos ; **2026 n’est regardé qu’une fois, à la fin, pour les règles retenues**.\n',
  '## Ce que montrent les graphiques 2022-2023\n',
  '- **Gagnants :** cassures franches après un long plat (bandes 260 horizontales), souvent lors des grandes journées de marché (chutes de mai et juin 2022, reprise d’octobre à décembre 2023).',
  '- **Perdants :** surtout des achats où **le prix avait déjà cassé la bande peu avant** (P3, P5, P26, P27, P29-P31, P34, P38, P46, P48, P50 : le mouvement était déjà fait) ; des cassures dans un marché qui **hésite autour de l’EMA 200 plate** (P21, P22, P24, P42, P45) ; quelques **bougies pics** (P4, P34, P44, P48) ; et des trades qui stagnent longtemps avant le stop.\n',
  '## Hypothèses (2020-2025, espérance par trade en R)\n', '| Règle | ' + YEARS.join(' | ') + ' | Années améliorées | BTC + top 10 | n° 11 à 30 | Retenue ? |', '|---|' + YEARS.map(() => '---').join('|') + '|---|---|---|---|'];
const kept = [];
for (const r of R) { const y = byY(r.T), g1 = grp(r.T, 1, 10), g2 = grp(r.T, 11, 30), better = y.filter((v, k) => v > bY[k]).length, ok = r !== R[0] && better >= 5 && g1 > bG1 && g2 > bG2; if (ok) kept.push(r);
  L.push(`| ${r.nm} | ${y.map(f2).join(' | ')} | ${r === R[0] ? '—' : better + ' / 6'} | ${f2(g1)} | ${f2(g2)} | ${r === R[0] ? '—' : ok ? '**oui**' : 'non'} |`); }
L.push('\n## Test final sur 2026 (regardé une seule fois)\n');
if (!kept.length) L.push('Aucune hypothèse ne passe le critère : **on ne change rien**. 2026 n’a pas été utilisé.');
else { L.push('| Version | 2026 : espérance | Portefeuille 2026 | Portefeuille juillet 2024 → nov. 2026 |', '|---|---|---|---|');
  const A0 = Date.UTC(2024, 6, 1) / 1000, row = (nm, T) => `| ${nm} | ${f2(mean(T.filter(t => t.tIn >= Y26).map(t => t.R)))} R (${T.filter(t => t.tIn >= Y26).length}) | ${fP(pf(T, Y26, Infinity))} | ${fP(pf(T, A0, Infinity))} |`;
  L.push(row('Base « ★ 1h »', base)); kept.forEach(r => L.push(row(r.nm, r.T)));
  if (kept.length > 1) { const all = collect((X, i, s) => kept.every(k => HYP.find(h => h[0] === k.nm)[1](X, i, s))); L.push(row('**Toutes les règles retenues ensemble**', all)); } }
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
