/* Vérification sur 3 ans (2024, 2025, 2026 janv.-nov.) des règles validées ou échouées de justesse, avec un test de précision.
   Question : un test final sur 11 mois suffit-il pour trancher des écarts de quelques points ?

   Règles (définies dans PISTES_PORTEFEUILLE.md et FINANCEMENT_FILTRE.md, rien de nouveau ici) :
     4h : bot (0,75 %) contre F3 (1 % si la foule n'est pas du côté du trade, 0,5 % sinon)
     1h : bot contre F3
     4h + 1h dans un seul portefeuille : P5b (8 places à 0,5 %) et P5b + risque selon la fraîcheur (0,67 % / 0,33 %), contre le bot 4h seul
   ATTENTION : 2024 et 2025 faisaient partie de la période de sélection (2020-2025) ; seul 2026 est hors échantillon.
   Chaque année : portefeuille neuf de 10 000 $. « 3 ans » : un seul portefeuille de janvier 2024 à novembre 2026.
   Précision : rendements hebdomadaires de la règle et de sa référence ; écart moyen annualisé et score t de l'écart
   (t = moyenne / (écart-type / √semaines)). |t| < 2 : écart non distinguable du hasard.
   ETH seul (pour information : ETH est n° 2 du top 30 chaque année, il était dans toutes les études).
   Usage : node study/verif_3ans.js <4h 2019-2025> <1h 2019-2025> <4h 2025-2026> <1h 2025-2026> <dossier financement> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, D4b, D1b, DF, UF] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const OUT = path.join(__dirname, '..', 'docs', 'VERIF_3ANS.md');
const A24 = Date.UTC(2024, 0, 1) / 1000, Y25 = Date.UTC(2025, 0, 1) / 1000, Y26 = Date.UTC(2026, 0, 1) / 1000, END = Date.UTC(2026, 11, 1) / 1000, WEEK = 7 * 86400;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 || r >= 30 ? 0 : r + 1; };
const FEE = (rk) => 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003));
const STRATS = { '4h': { nom: '4h', tf: 14400, P: 65, maxB: 40, slA: 0.5, fresh: 25, minV: 0, n7: 42 }, '1h': { nom: '1h', tf: 3600, P: 260, maxB: 160, slA: 2, fresh: 100, minV: 2, n7: 168 } };
const FUND = {}; const fundOf = (sym) => { if (sym in FUND) return FUND[sym]; let f = path.join(DF, `${sym}-funding.csv`); if (!fs.existsSync(f)) f = path.join(DF, `1000${sym}-funding.csv`);
  FUND[sym] = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => nn(r[1])).sort((a, b) => a[0] - b[0]) : null; return FUND[sym]; };
const fundAt = (sym, t) => { const F = fundOf(sym); if (!F) return NaN; let lo = 0, hi = F.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (F[m][0] < t) { k = m; lo = m + 1; } else hi = m - 1; } if (k < 2 || t - F[k][0] > 9 * 3600) return NaN; return (F[k][1] + F[k - 1][1] + F[k - 2][1]) / 3; };
const load = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] }));
function tradesOf(S, dir, a, b) {
  const out = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(`-${S.nom}.csv`))) {
    const sym = f.split('-')[0], k = load(path.join(dir, f)); if (k.length < 600) continue; const c = k.map(x => x.close);
    for (const t of ST.trades(k, { period: S.P, mult: 2.9, cost: 0, from: 300, exit: 'mid', maxBars: S.maxB, stopATR: S.slA, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: S.fresh, minVolR: S.minV } })) {
      const tIn = t.tIn + S.tf; if (tIn < a || tIn >= b) continue; const rk = rankOf(sym, t.tIn); if (!rk) continue; const net = t.ret - FEE(rk), f0 = fundAt(sym, tIn);
      out.push({ sym, strat: S.nom, rank: rk, tIn, tOut: t.tOut + S.tf, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist, f: f0, contre: nn(f0) ? t.side * (f0 - 0.0001) <= 0 : null,
        frais: t.i > S.n7 && t.side * (c[t.i - 1] / c[t.i - 1 - S.n7] - 1) * 100 <= 5, y: new Date(tIn * 1000).getUTCFullYear() });
    }
  }
  return out;
}
const ord = (a, b) => a.tIn - b.tIn || a.rank - b.rank || (a.sym < b.sym ? -1 : a.sym > b.sym ? 1 : 0);
const T = {}; for (const k of ['4h', '1h']) T[k] = [...tradesOf(STRATS[k], k === '4h' ? D4 : D1, A24, Y26), ...tradesOf(STRATS[k], k === '4h' ? D4b : D1b, Y26, END)].sort(ord);
T.both = [...T['4h'], ...T['1h']].sort(ord);
/* portefeuille avec courbe ; risk(t) en % */
function pfx(X, maxPos, risk, a, b) {
  let eq = 10000, wsB = 0, peak = 10000, dd = 0; const open = [], cv = [[a, 10000]]; let n = 0, rs = 0, ws = 0;
  const book = (p) => { const pnl = p.notional * p.ret, save = pnl > 0 ? pnl * 0.1 : 0; eq += pnl - save; wsB += save; peak = Math.max(peak, eq + wsB); dd = Math.max(dd, 1 - (eq + wsB) / peak); cv.push([p.tOut, eq + wsB]); n++; rs += p.R * p.w; ws += p.w; };
  const closeUntil = (t) => { open.sort((x, y) => x.tOut - y.tOut); while (open.length && open[0].tOut <= t) book(open.shift()); };
  for (const t of X) { if (t.tIn < a || t.tIn >= b) continue; closeUntil(t.tIn); if (open.length >= maxPos) continue; const w = risk(t) / 0.75, notional = Math.min(eq * risk(t) / 100 / t.stopDist, 3 * eq - open.reduce((s, p) => s + p.notional, 0)); if (notional > 0) open.push(Object.assign({ notional, w }, t)); }
  closeUntil(Infinity); const ret = (eq + wsB) / 10000 - 1;
  const val = (t) => { let v = 10000; for (const p of cv) { if (p[0] > t) break; v = p[1]; } return v; }, wk = []; for (let t = a; t + WEEK <= b; t += WEEK) wk.push(val(t + WEEK) / val(t) - 1);
  return { ret, dd, mar: ret / dd, n, meanR: rs / ws, wk };
}
const tstat = (A, B) => { const d = A.map((x, i) => x - B[i]), n = d.length, m = d.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1)); return { ann: m * 52, t: sd ? m / (sd / Math.sqrt(n)) : 0 }; };
const R = { bot: () => 0.75, F3: (t) => t.contre === null ? 0.75 : t.contre ? 1 : 0.5, half: () => 0.5, S1: (t) => t.frais ? 2 / 3 : 1 / 3 };
const CASES = [
  ['4h : F3 risque selon la foule (validée en 2026)', ['4h', 5, R.F3], ['4h', 5, R.bot]],
  ['1h : F3 risque selon la foule (échec de justesse en 2026)', ['1h', 5, R.F3], ['1h', 5, R.bot]],
  ['4h + 1h : 8 places à 0,5 % (P5b)', ['both', 8, R.half], ['4h', 5, R.bot]],
  ['4h + 1h : P5b + risque selon la fraîcheur (échec de justesse en 2026)', ['both', 8, R.S1], ['4h', 5, R.bot]]];
const PER = [['2024', A24, Y25], ['2025', Y25, Y26], ['2026 (janv.-nov.)', Y26, END], ['3 ans (2024 → nov. 2026)', A24, END]];
const pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—', f1 = (x) => (x >= 0 ? '+' : '') + x.toFixed(1);
const L = ['# Vérification sur 3 ans : 2024, 2025, 2026\n', 'Script : `study/verif_3ans.js`. Règles inchangées (voir `PISTES_PORTEFEUILLE.md`, `FINANCEMENT_FILTRE.md`). BTC + top 30 de chaque année, frais OKX, portefeuille 10 000 $ (levier 3, wallet saver 10 %), neuf chaque année ; « 3 ans » = un seul portefeuille de janvier 2024 à novembre 2026.\n',
  '**Attention :** 2024 et 2025 faisaient partie de la période de sélection. Seul 2026 est hors échantillon. Le score t mesure si l’écart de rendement hebdomadaire entre la règle et sa référence se distingue du hasard : |t| ≥ 2 = écart probablement réel ; |t| < 2 = indistinguable du bruit.\n'];
for (const [nm, A, B] of CASES) {
  L.push(`## ${nm}\n`, '| Période | Règle : trades · portefeuille · baisse · rend./baisse | Référence : trades · portefeuille · baisse · rend./baisse | Écart de rendement annualisé | Score t |', '|---|---|---|---|---|');
  for (const [pn, a, b] of PER) { const r = pfx(T[A[0]], A[1], A[2], a, b), q = pfx(T[B[0]], B[1], B[2], a, b), s = tstat(r.wk, q.wk);
    L.push(`| ${pn} | ${r.n} · ${pc(r.ret)} · ${(r.dd * 100).toFixed(0)} % · ${r.mar.toFixed(1)} | ${q.n} · ${pc(q.ret)} · ${(q.dd * 100).toFixed(0)} % · ${q.mar.toFixed(1)} | ${pc(s.ann)} | ${f1(s.t)} |`);
    console.log(nm.slice(0, 30).padEnd(30), pn.padEnd(26), r.n, pc(r.ret), (r.dd * 100).toFixed(0), r.mar.toFixed(1), '| réf', q.n, pc(q.ret), (q.dd * 100).toFixed(0), q.mar.toFixed(1), '| écart', pc(s.ann), 't', f1(s.t)); }
  L.push('');
}
/* l'effet lui-même, trade par trade : contre la foule vs foule du même côté ; fraîches vs autres */
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const diffT = (A, B) => { const se = Math.sqrt(sd(A) ** 2 / A.length + sd(B) ** 2 / B.length); return (mean(A) - mean(B)) / se; };
L.push('## L’effet lui-même, trade par trade\n', 'Moyenne par trade du bot, et score t de la différence entre les deux groupes.\n', '| Stratégie | Effet | Période | Groupe favorable : trades · moy. R | Autre groupe : trades · moy. R | Score t |', '|---|---|---|---|---|---|');
for (const k of ['4h', '1h']) for (const [eff, fa, fb] of [['Foule (contre / avec)', t => t.contre === true, t => t.contre === false], ['Fraîcheur (≤ 5 % / > 5 %)', t => t.frais, t => !t.frais]]) for (const [pn, a, b] of PER) {
  const X = T[k].filter(t => t.tIn >= a && t.tIn < b), A = X.filter(fa).map(t => t.R), B = X.filter(fb).map(t => t.R);
  L.push(`| ${k} | ${eff} | ${pn} | ${A.length} · ${f2(mean(A))} | ${B.length} · ${f2(mean(B))} | ${f1(diffT(A, B))} |`); }
const A20 = Date.UTC(2020, 0, 1) / 1000, TALL = {}; for (const k of ['4h', '1h']) TALL[k] = [...tradesOf(STRATS[k], k === '4h' ? D4 : D1, A20, Y26), ...T[k].filter(t => t.tIn >= Y26)];
for (const k of ['4h', '1h']) for (const [eff, fa, fb] of [['Foule (contre / avec)', t => t.contre === true, t => t.contre === false], ['Fraîcheur (≤ 5 % / > 5 %)', t => t.frais, t => !t.frais]]) {
  const X = TALL[k], A = X.filter(fa).map(t => t.R), B = X.filter(fb).map(t => t.R), d = mean(A) - mean(B), s = Math.sqrt((sd(A) ** 2 + sd(B) ** 2) / 2), need = 2 * (2 * s / d) ** 2, perY = X.length / 6.9;
  L.push(`| ${k} | ${eff} | **7 ans (2020 → nov. 2026)** | ${A.length} · ${f2(mean(A))} | ${B.length} · ${f2(mean(B))} | **${f1(diffT(A, B))}** |`);
  console.log('7 ans', k, eff, A.length, f2(mean(A)), B.length, f2(mean(B)), 't', f1(diffT(A, B)), 'écart-type', s.toFixed(1), 'trades nécessaires pour t = 2 :', need.toFixed(0), '≈', (need / perY).toFixed(1), 'ans'); }
L.push('');
/* ETH seul */
L.push('## ETH seul (pour information)\n', 'ETHUSDT est n° 2 du top 30 chaque année : il était dans toutes les études. Ce n’est donc pas une donnée neuve.\n', '| Stratégie | Période | Trades | Gagnants | Moy. R | Total R | dont contre la foule : trades · moy. R | avec la foule : trades · moy. R |', '|---|---|---|---|---|---|---|---|');
for (const k of ['4h', '1h']) for (const [pn, a, b] of PER) { const X = T[k].filter(t => t.sym === 'ETHUSDT' && t.tIn >= a && t.tIn < b), A = X.filter(t => t.contre === true), B = X.filter(t => t.contre === false);
  L.push(`| ${k} | ${pn} | ${X.length} | ${X.length ? (X.filter(t => t.R > 0).length / X.length * 100).toFixed(0) + ' %' : '—'} | ${f2(mean(X.map(t => t.R)))} | ${f1(X.reduce((s, t) => s + t.R, 0))} | ${A.length} · ${f2(mean(A.map(t => t.R)))} | ${B.length} · ${f2(mean(B.map(t => t.R)))} |`); }
L.push('');
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('écrit', OUT);
