/* Les signaux de « collage à la bande » (docs/MECHE_SIGNAUX.md) servent-ils à trader DANS le sens de la bande ?
   A. Au signal « mèche sortie, clôture à l'intérieur » (bandes 20 × 2), on prend le trade dans le sens de la bande (mèche en haut → achat),
      entrée à la clôture, stop sous la moyenne des bandes (−0,2 ATR), sortie à la clôture de l'autre côté de la moyenne (40 bougies) ou stop suiveur 3 ATR.
   B. Les mêmes indices, mesurés à la bougie de cassure, comme filtres de la stratégie initiale (65 × 2,9, sortie à la moyenne).
   BTC + top 30 de chaque année (sans biais du survivant), 4h, frais OKX (taker 0,10 % + glissement). Règle choisie avant juillet 2024, vérifiée après.
   Usage : node study/collage_bande.js <dossier CSV 4h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'COLLAGE_BANDE.md');
const TAKER = 0.0010, SPLIT = Date.UTC(2024, 6, 1) / 1000, nn = Number.isFinite;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const fee = (r) => 2 * (TAKER + (r <= 10 ? 0.0001 : 0.0003));
const ema = (a, p) => { const o = new Array(a.length).fill(NaN), k = 2 / (p + 1); let e = NaN; for (let i = 0; i < a.length; i++) { e = nn(e) ? e + k * (a[i] - e) : a[i]; if (i >= p - 1) o[i] = e; } return o; };
const sma = (a, p) => { const o = new Array(a.length).fill(NaN); let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= p) s -= a[i - p]; if (i >= p - 1) o[i] = s / p; } return o; };
function rsi(c, p) { const o = new Array(c.length).fill(NaN); let g = 0, l = 0; for (let i = 1; i < c.length; i++) { const d = c[i] - c[i - 1]; if (i <= p) { g += Math.max(d, 0) / p; l += Math.max(-d, 0) / p; } else { g = (g * (p - 1) + Math.max(d, 0)) / p; l = (l * (p - 1) + Math.max(-d, 0)) / p; } if (i >= p) o[i] = l ? 100 - 100 / (1 + g / l) : 100; } return o; }
/* indices au moment de la bougie i, pour un trade dans le sens d (+1 achat) ; Bx = bandes de référence (20 × 2) */
function feats(X, i, d) { const { O, H, Lo, C, V, A, B, R14, E200, V20, bw } = X, band = d > 0 ? B.up[i] : B.lo[i];
  let walk = 0, touch = 0; for (let q = i - 10; q < i; q++) { if (d > 0 ? C[q] >= B.up[q] : C[q] <= B.lo[q]) walk++; if (d > 0 ? H[q] >= B.up[q] : Lo[q] <= B.lo[q]) touch++; }
  let hiP = -Infinity, rsiP = -Infinity, loP = Infinity, rsiL = Infinity; for (let q = i - 20; q < i; q++) { hiP = Math.max(hiP, H[q]); rsiP = Math.max(rsiP, R14[q]); loP = Math.min(loP, Lo[q]); rsiL = Math.min(rsiL, R14[q]); }
  const rng = H[i] - Lo[i];
  return { closeVsBand: d * (C[i] - band) / A[i],                                     // > 0 : clôture au-delà de la bande ; < 0 : à l'intérieur
    walk, touch, slope: d * (B.mid[i] - B.mid[i - 10]) / A[i], bwChg: bw[i] / bw[i - 5], rsiD: d > 0 ? R14[i] : 100 - R14[i],
    div: d > 0 ? (H[i] >= hiP && R14[i] < rsiP - 3) : (Lo[i] <= loP && R14[i] > rsiL + 3),
    wickAg: rng > 0 ? (d > 0 ? H[i] - Math.max(O[i], C[i]) : Math.min(O[i], C[i]) - Lo[i]) / rng : 0,        // mèche contre le trade (rejet)
    colorWith: d * (C[i] - O[i]) > 0, volR: V20[i] > 0 ? V[i] / V20[i] : NaN, trendWith: d * (C[i] - E200[i]) > 0 }; }
const SER = [];
for (const f of fs.readdirSync(DIR).filter(f => /-4h\.csv$/.test(f))) {
  const sym = f.split('-')[0], r = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0); if (r.length < 400) continue;
  const X = { sym, t: r.map(x => x[0]), O: r.map(x => x[1]), H: r.map(x => x[2]), Lo: r.map(x => x[3]), C: r.map(x => x[4]), V: r.map(x => x[5]) }; X.n = X.C.length;
  X.k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] }));
  X.A = ST.atr(X.H, X.Lo, X.C, 14); X.B = ST.bands(X.C, 20, 2); X.R14 = rsi(X.C, 14); X.E200 = ema(X.C, 200); X.V20 = sma(X.V, 20); X.bw = X.C.map((_, i) => nn(X.B.up[i]) ? (X.B.up[i] - X.B.lo[i]) / X.B.mid[i] : NaN);
  SER.push(X);
}
/* A : dans le sens de la bande au signal mèche */
const EA = [];
for (const X of SER) { const { O, H, Lo, C, A, B, t, n } = X;
  for (let i = 300; i < n - 41; i++) { const rk = rankOf(X.sym, t[i]); if (!rk || rk > 30 || !(A[i] > 0)) continue;
    const up = H[i] > B.up[i] && C[i] < B.up[i] && C[i] > B.mid[i], dn = Lo[i] < B.lo[i] && C[i] > B.lo[i] && C[i] < B.mid[i]; if (up === dn) continue;
    const d = up ? 1 : -1, px = C[i], sl = B.mid[i] - d * 0.2 * A[i], R1 = Math.abs(px - sl) / px; if (!(d * (px - sl) > 0)) continue;
    let x1 = null, x2 = null, st = sl, best = px;
    for (let j = i + 1; j <= i + 40 && (x1 === null || x2 === null); j++) {
      if (x1 === null) { if (d > 0 ? Lo[j] <= sl : H[j] >= sl) x1 = d > 0 ? Math.min(sl, O[j]) : Math.max(sl, O[j]); else if (d > 0 ? C[j] < B.mid[j] : C[j] > B.mid[j]) x1 = C[j]; }
      if (x2 === null) { if (d > 0 ? Lo[j] <= st : H[j] >= st) x2 = d > 0 ? Math.min(st, O[j]) : Math.max(st, O[j]); else { best = d > 0 ? Math.max(best, C[j]) : Math.min(best, C[j]); const ns = best - d * 3 * A[j]; if (d * (ns - st) > 0) st = ns; } } }
    if (x1 === null) x1 = C[i + 40]; if (x2 === null) x2 = C[i + 40];
    const r1 = d * (x1 / px - 1) - fee(rk), r2 = d * (x2 / px - 1) - fee(rk);
    EA.push(Object.assign({ t: t[i], R: r1 / R1, Rt: r2 / R1 }, feats(X, i, d))); } }
/* B : cassures 65 × 2,9 */
const EB = [];
for (const X of SER) ST.trades(X.k, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid' }).forEach(tr => { const rk = rankOf(X.sym, tr.tIn); if (!rk || rk > 30) return;
  const net = tr.ret - fee(rk); EB.push(Object.assign({ t: tr.tIn, R: net / tr.stopDist }, feats(X, tr.i, tr.side))); });
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} R <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
const FEATS = (inside) => [
  [inside ? 'Où clôture la bougie (en ATR depuis la bande ; négatif = à l’intérieur)' : 'Clôture au-delà de la bande (en ATR)', e => e.closeVsBand, inside ? [[-99, -1, 'plus de 1 ATR à l’intérieur'], [-1, -0.3, '0,3 à 1 ATR à l’intérieur'], [-0.3, 0.01, 'tout près de la bande (< 0,3 ATR)']] : [[0, 0.3, '< 0,3 ATR'], [0.3, 1, '0,3 à 1 ATR'], [1, 99, '> 1 ATR']]],
  ['Clôtures au-delà de la bande sur les 10 bougies d’avant (marche le long de la bande)', e => e.walk, [[0, 0.5, 'aucune'], [0.5, 2.5, '1 à 2'], [2.5, 99, '3 ou plus']]],
  ['Pente de la moyenne sur 10 bougies dans le sens du trade (ATR)', e => e.slope, [[-99, 0, 'contre ou plate'], [0, 1.5, '0 à 1,5'], [1.5, 99, '> 1,5']]],
  ['Écartement des bandes sur 5 bougies', e => e.bwChg, [[0, 1.1, 'stables ou se resserrent'], [1.1, 1.3, 's’écartent un peu'], [1.3, 99, 's’écartent fort']]],
  ['RSI 14 dans le sens du trade', e => e.rsiD, [[0, 60, '< 60'], [60, 70, '60 à 70'], [70, 101, '> 70']]],
  ['Divergence RSI contre le trade', e => e.div ? 1 : 0, [[0.5, 2, 'oui'], [-1, 0.5, 'non']]],
  ['Mèche contre le trade (part de la bougie)', e => e.wickAg, [[0, 0.2, '< 20 %'], [0.2, 0.5, '20 à 50 %'], [0.5, 1.01, '> 50 %']]],
  ['Bougie de la couleur du trade', e => e.colorWith ? 1 : 0, [[0.5, 2, 'oui'], [-1, 0.5, 'non']]],
  ['Volume ÷ moyenne 20', e => e.volR, [[0, 1, '< 1'], [1, 2, '1 à 2'], [2, 999, '> 2']]],
  ['Tendance de fond (EMA 200) dans le sens du trade', e => e.trendWith ? 1 : 0, [[0.5, 2, 'oui'], [-1, 0.5, 'non']]]];
function section(title, E, keys, inside) {
  const cal = E.filter(e => e.t < SPLIT), hol = E.filter(e => e.t >= SPLIT), L = [`\n## ${title}\n`];
  L.push(`**Sans filtre :** ${keys.map(([k, nm]) => `${nm} ${fR(cal.map(e => e[k]))} → ${fR(hol.map(e => e[k]))}`).join(' · ')}\n`);
  const F = FEATS(inside), CONDS = [];
  for (const [nm, f, bk] of F) { L.push(`\n**${nm}**\n`, '| Tranche | ' + keys.map(([, n]) => `${n} : avant | après`).join(' | ') + ' |', '|---|' + keys.map(() => '---|---').join('|') + '|');
    for (const [a, b, lab] of bk) { const c = cal.filter(e => f(e) >= a && f(e) < b), h = hol.filter(e => f(e) >= a && f(e) < b); CONDS.push({ nm: `${nm.split(' (')[0]} : ${lab}`, f: e => f(e) >= a && f(e) < b });
      L.push(`| ${lab} | ` + keys.map(([k]) => `${fR(c.map(e => e[k]))} | ${fR(h.map(e => e[k]))}`).join(' | ') + ' |'); } }
  for (const [k, nm] of keys) { let rule = [], pool = cal; const minN = Math.max(150, Math.round(cal.length * 0.08));
    for (let step = 0; step < 3; step++) { let best = null; for (const c of CONDS) { if (rule.includes(c)) continue; const Z = pool.filter(c.f); if (Z.length < minN) continue; const m = S(Z.map(e => e[k])).m; if (!best || m > best.m) best = { c, m }; }
      if (!best || best.m <= S(pool.map(e => e[k])).m + 0.03) break; rule.push(best.c); pool = pool.filter(best.c.f); }
    const ok = e => rule.every(c => c.f(e));
    L.push(`\n**Règle combinée pour « ${nm} » (choisie avant juillet 2024)** : ${rule.map(c => c.nm).join(' + ') || 'aucune amélioration'} → avant ${fR(cal.filter(ok).map(e => e[k]))} · **après ${fR(hol.filter(ok).map(e => e[k]))}** (sans filtre après : ${fR(hol.map(e => e[k]))}).`); }
  return L;
}
const L = ['# Collage à la bande : trader dans son sens, et filtrer les cassures\n', `BTC + top 30 de chaque année (sans biais du survivant), 4h, archives Binance 2020-2026, frais OKX. Avant juillet 2024 → après. Script : \`study/collage_bande.js\`.\n`];
L.push(...section('A. Au signal « mèche sortie, clôture à l’intérieur », trader DANS le sens de la bande', EA, [['R', 'sortie à la moyenne'], ['Rt', 'laisser courir']], true));
L.push(...section('B. Les indices comme filtres de la stratégie initiale (65 × 2,9)', EB, [['R', 'cassure 65 × 2,9']], false));
{ const cal = EB.filter(e => e.t < SPLIT), hol = EB.filter(e => e.t >= SPLIT), F = [['Sans filtre', e => true], ['Clôture à au moins 0,3 ATR au-delà de la bande', e => e.closeVsBand >= 0.3], ['Avec la tendance de fond (EMA 200)', e => e.trendWith], ['**Les deux (filtre simple)**', e => e.closeVsBand >= 0.3 && e.trendWith]];
  L.push('\n### Filtre simple, fixé à l’avance (deux tranches négatives sur les deux périodes)\n', '| Filtre | Avant juillet 2024 | Après |', '|---|---|---|', ...F.map(([n, f]) => `| ${n} | ${fR(cal.filter(f).map(e => e.R))} | ${fR(hol.filter(f).map(e => e.R))} |`)); }
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
