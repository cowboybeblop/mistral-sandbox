/* Corrélation du top 30 avec BTC (4h) : mesure, anticipation (« preshot ») et essoufflement des trades quand BTC part à l'inverse.
   1. Corrélation glissante des rendements 4h sur 30 jours (180 bougies) de chaque crypto du top 30 avec BTC : moyenne par crypto et par année.
   2. Preshot : BTC fait un gros mouvement sur une bougie (> 2 écarts-types) et la crypto, très corrélée (> 0,7), a bougé moins de la moitié.
      Suit-elle sur les 1 à 3 bougies suivantes ? Trade simulé : entrée à la clôture dans le sens de BTC, sortie après 1, 2 ou 3 bougies, frais OKX.
   3. Essoufflement : pendant un trade de la stratégie actuelle (65 × 2,9 + filtres), sortir quand BTC part à l'inverse
      (clôture de BTC de l'autre côté de sa moyenne 20, ou BTC −1,5 ATR contre le trade sur 6 bougies) ; et filtre à l'entrée
      (ne pas trader une crypto très corrélée quand BTC va dans l'autre sens).
   Avant juillet 2024 / juillet 2024 → décembre 2025 / 2026. BTC + top 30 de chaque année, frais OKX.
   Usage : node study/correlation_btc.js <dossier CSV 4h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'CORRELATION_BTC.md'), nn = Number.isFinite;
const A0 = Date.UTC(2024, 6, 1) / 1000, A1 = Date.UTC(2026, 0, 1) / 1000, per = (t) => t < A0 ? 'avant' : t < A1 ? 'obs' : '2026', PERS = ['avant', 'obs', '2026'];
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const fee = (r) => 2 * (0.001 + (r <= 10 ? 0.0001 : 0.0003)), W = 180;
const load = (f) => { const r = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0);
  const X = { sym: f.split('-')[0], k: r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), t: r.map(x => x[0]), H: r.map(x => x[2]), Lo: r.map(x => x[3]), C: r.map(x => x[4]) }; X.n = X.C.length; X.idx = new Map(X.t.map((t, i) => [t, i])); return X; };
const SER = fs.readdirSync(DIR).filter(f => /-4h\.csv$/.test(f)).map(load).filter(X => X.n > 400), BTC = SER.find(X => X.sym === 'BTCUSDT');
BTC.r = BTC.C.map((c, i) => i ? Math.log(c / BTC.C[i - 1]) : 0); BTC.A = ST.atr(BTC.H, BTC.Lo, BTC.C, 14); BTC.B = ST.bands(BTC.C, 20, 2);
BTC.sd = BTC.r.map((_, i) => { if (i < W) return NaN; let s = 0, q = 0; for (let k = i - W + 1; k <= i; k++) { s += BTC.r[k]; q += BTC.r[k] * BTC.r[k]; } const m = s / W; return Math.sqrt(Math.max(0, q / W - m * m)); });
/* corrélation glissante crypto / BTC sur les bougies communes */
for (const X of SER) { X.r = X.C.map((c, i) => i ? Math.log(c / X.C[i - 1]) : 0); X.bi = X.t.map(t => BTC.idx.get(t)); X.corr = new Array(X.n).fill(NaN); X.sd = new Array(X.n).fill(NaN);
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, m = 0; const q = [];
  for (let i = 1; i < X.n; i++) { const b = X.bi[i]; if (b === undefined || !b) { continue; } const x = X.r[i], y = BTC.r[b]; q.push([x, y]); sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; m++;
    if (q.length > W) { const [ox, oy] = q.shift(); sx -= ox; sy -= oy; sxx -= ox * ox; syy -= oy * oy; sxy -= ox * oy; m--; }
    if (m === W) { const cv = sxy / W - sx * sy / W / W, vx = sxx / W - sx * sx / W / W, vy = syy / W - sy * sy / W / W; X.corr[i] = vx > 0 && vy > 0 ? cv / Math.sqrt(vx * vy) : NaN; X.sd[i] = Math.sqrt(Math.max(0, vx)); } } }
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v, u = 'R', k = 1) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + (s.m * k).toFixed(2)} ${u} <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
const L = ['# Corrélation du top 30 avec BTC : mesurer, anticiper, prévoir l’essoufflement\n', 'Archives Binance 4h, BTC + top 30 de chaque année (sans biais du survivant), 2020-2026, frais OKX. Corrélation : rendements 4h, fenêtre glissante de 30 jours (180 bougies). Périodes : avant juillet 2024 / juillet 2024 → décembre 2025 / 2026. Script : `study/correlation_btc.js`.\n'];
/* 1. tableau des corrélations */
const yrs = [2020, 2021, 2022, 2023, 2024, 2025, 2026], cur = U.actuel.slice(0, 31).filter(s => s !== 'BTCUSDT'), byY = {};
for (const X of SER) { if (X === BTC) continue; for (let i = 0; i < X.n; i++) { if (!nn(X.corr[i])) continue; const y = new Date(X.t[i] * 1000).getUTCFullYear(), rk = rankOf(X.sym, X.t[i]); if (!rk || rk > 30) continue; ((byY[X.sym] = byY[X.sym] || {})[y] = byY[X.sym][y] || []).push(X.corr[i]); } }
const mean = (a) => a && a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const lastCorr = (sym) => { const X = SER.find(z => z.sym === sym); if (!X) return NaN; for (let i = X.n - 1; i >= 0; i--) if (nn(X.corr[i])) return X.corr[i]; return NaN; };
L.push('## 1. Corrélation avec BTC (top 30 actuel)\n', '*Moyenne par année quand la crypto était dans le top 30 ; « fin 2026 » = valeur sur les 30 derniers jours des données.*\n', '| Crypto | Fin 2026 | ' + yrs.join(' | ') + ' |', '|---|---|' + yrs.map(() => '---').join('|') + '|');
for (const sym of cur) { const v = lastCorr(sym); if (!nn(v)) continue; L.push(`| ${sym.replace('USDT', '')} | **${v.toFixed(2)}** | ` + yrs.map(y => { const m = mean((byY[sym] || {})[y]); return nn(m) ? m.toFixed(2) : '—'; }).join(' | ') + ' |'); }
const allY = yrs.map(y => mean([].concat(...Object.values(byY).map(o => o[y] || []))));
L.push(`| *Moyenne du top 30* | | ${allY.map(v => nn(v) ? v.toFixed(2) : '—').join(' | ')} |`);
/* 2. preshot */
L.push('\n## 2. Anticiper : BTC bouge fort, la crypto corrélée n’a pas encore suivi\n', '*Signal : |rendement BTC| > 2 écarts-types sur une bougie 4h, crypto corrélée > 0,7, qui a bougé moins de la moitié de BTC (en écarts-types). Trade dans le sens de BTC, entrée à la clôture, sortie après N bougies, frais OKX. Résultat moyen par trade en %.*\n', '| Sortie après | ' + PERS.map(p => p === 'avant' ? 'Avant juillet 2024' : p === 'obs' ? 'Juillet 2024 → déc. 2025' : '2026').join(' | ') + ' | Part qui suit (même sens) |', '|---|---|---|---|---|');
for (const H of [1, 2, 3]) { const E = { avant: [], obs: [], '2026': [] }; let fol = 0, tot = 0;
  for (const X of SER) { if (X === BTC) continue; for (let i = W + 1; i < X.n - H; i++) { const b = X.bi[i]; if (b === undefined || !(X.corr[i] > 0.7) || !nn(BTC.sd[b])) continue; const rk = rankOf(X.sym, X.t[i]); if (!rk || rk > 30) continue;
    const zb = BTC.r[b] / BTC.sd[b]; if (Math.abs(zb) < 2) continue; const s = Math.sign(zb), za = X.r[i] / X.sd[i]; if (!(s * za < 0.5 * Math.abs(zb))) continue;
    const g = s * (X.C[i + H] / X.C[i] - 1); E[per(X.t[i])].push(g - fee(rk)); tot++; if (g > 0) fol++; } }
  L.push(`| ${H} bougie${H > 1 ? 's' : ''} (${H * 4} h) | ${PERS.map(p => fR(E[p], '%', 100)).join(' | ')} | ${(fol / tot * 100).toFixed(0)} % |`); }
/* 3. essoufflement : stratégie actuelle, sorties et filtres liés à BTC */
const PRE = { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true };
const btcAgainstMid = (t, s) => { const b = BTC.idx.get(t); return b !== undefined && s * (BTC.C[b] - BTC.B.mid[b]) < 0; };
const btcAgainstRun = (t, s) => { const b = BTC.idx.get(t); return b !== undefined && b >= 6 && s * (BTC.C[b] - BTC.C[b - 6]) / BTC.A[b] < -1.5; };
const VAR = [
  ['Stratégie actuelle (65 × 2,9 + 3 filtres)', {}],
  ['Sortie si BTC clôture de l’autre côté de sa moyenne 20 (cryptos corrélées > 0,6)', { ex: (X, j, s) => X.corr[j] > 0.6 && btcAgainstMid(X.t[j], s) }],
  ['Sortie si BTC fait −1,5 ATR contre le trade sur 6 bougies (corrélées > 0,6)', { ex: (X, j, s) => X.corr[j] > 0.6 && btcAgainstRun(X.t[j], s) }],
  ['Sortie si BTC −1,5 ATR contre, mais seulement si le trade est déjà gagnant', { ex: (X, j, s, i) => X.corr[j] > 0.6 && btcAgainstRun(X.t[j], s) && s * (X.C[j] - X.C[i]) > 0 }],
  ['Entrée refusée si BTC est de l’autre côté de sa moyenne 20 (corrélées > 0,6)', { acc: (X, i, s) => !(X.corr[i] > 0.6 && btcAgainstMid(X.t[i], s)) }],
  ['Entrée refusée si la crypto est très corrélée (> 0,8)', { acc: (X, i) => !(X.corr[i] > 0.8) }],
  ['Entrée seulement si la crypto est peu corrélée (< 0,6)', { acc: (X, i) => X.corr[i] < 0.6 }]];
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: T.filter(x => x.tIn >= a && x.tIn < b).sort((x, y) => x.tIn - y.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
L.push('\n## 3. Prévoir l’essoufflement : que faire quand BTC part à l’inverse du trade ?\n', '*Stratégie actuelle (cassure 65 × 2,9 + cassure franche + anti-épuisement + vraie cassure) sur le top 30 hors BTC. Espérance par trade ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3.*\n',
  '| Variante | Avant juillet 2024 | Juillet 2024 → déc. 2025 | 2026 | Portefeuille juillet 2024 → nov. 2026 | Portefeuille 2026 |', '|---|---|---|---|---|---|');
for (const [nm, v] of VAR) { const T = [];
  for (const X of SER) { if (X === BTC) continue; ST.trades(X.k, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid', pre: PRE, accept: v.acc ? (i, s) => v.acc(X, i, s) : undefined, exitFn: v.ex ? (j, s, i) => v.ex(X, j, s, i) : undefined }).forEach(t => {
    const rk = rankOf(X.sym, t.tIn); if (!rk || rk > 30) return; const net = t.ret - fee(rk); T.push({ sym: X.sym, rank: rk, tIn: t.tIn, tOut: t.tOut, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist }); }); }
  L.push(`| ${nm} | ${PERS.map(p => fR(T.filter(t => per(t.tIn) === p).map(t => t.R))).join(' | ')} | ${fP(pf(T, A0, Infinity))} | ${fP(pf(T, A1, Infinity))} |`); process.stderr.write('.'); }
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
