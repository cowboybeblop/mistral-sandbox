/* Comment améliorer la projection (mode projection, ligne blanche = moyenne des analogues) ?
   Mesure, sur archives Binance, la prévision de la clôture suivante (H = 1) et à H = 5 par :
   A. la méthode actuelle (indicateurs par défaut + Fibonacci, 60 voisins, moyenne des trajectoires) ;
   B. A avec rétrécissement appris en walk-forward (on multiplie la prévision par la pente prévu → réel observée sur le passé) ;
   C. caractéristiques multi-échelles moins dépendantes de la dernière bougie (rendements 3/5/10/20, RSI, écarts EMA, volatilité), voisins plus nombreux ;
   D. C + rétrécissement.
   Usage : node study/projection_ameliorations.js <dossier CSV> */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), PC = require('../app/proj_calc.js');
const DIR = process.argv[2], SPLIT = Date.UTC(2024, 6, 1) / 1000;
function load(name) {
  const r = fs.readFileSync(path.join(DIR, name + '.csv'), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).slice(-60000);
  const X = { t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]), v: r.map(x => x[5]), tbv: r.map(x => x[6]) }; X.n = X.c.length; X.atr = IND.atr(X.h, X.l, X.c, 14);
  const m = IND.macd(X.c, 12, 26, 9);
  X.A = PC.buildFeatures([{ arr: IND.ema(X.c, 20), overlay: true }, { arr: IND.ema(X.c, 50), overlay: true }, { arr: IND.rsi(X.c, 14), overlay: false }, { arr: m.line, overlay: false }, { arr: m.signal, overlay: false }, { arr: m.hist, overlay: false }, { arr: IND.deltaKlines(X.v, X.tbv), overlay: false }], X.c, X.atr).concat(PC.fibFeatures(X.h, X.l, X.c, X.atr, 3).cols);
  const R = (k) => X.c.map((c, i) => i >= k && X.atr[i] > 0 ? (c - X.c[i - k]) / X.atr[i] / Math.sqrt(k) : NaN), a100 = IND.sma(X.atr.map(v => v || 0), 100);
  X.C = [R(3), R(5), R(10), R(20), IND.rsi(X.c, 14).map(v => v == null ? NaN : (v - 50) / 15), IND.ema(X.c, 50).map((e, i) => (X.c[i] - e) / X.atr[i] / 3), X.atr.map((v, i) => a100[i] ? Math.log(v / a100[i]) : NaN)];
  return X;
}
function knnMean(X, cols, i, K, H, pool) {
  const m = cols.length, lo = Math.max(250, i - pool), hi = i - H; const mu = new Array(m).fill(0), sd = new Array(m).fill(0); let n = 0;
  for (let j = lo; j <= hi; j += 5) { if (!cols.every(c => Number.isFinite(c[j]))) continue; n++; cols.forEach((c, k) => { mu[k] += c[j]; sd[k] += c[j] * c[j]; }); }
  mu.forEach((v, k) => { mu[k] = v / n; sd[k] = Math.sqrt(Math.max(1e-12, sd[k] / n - mu[k] * mu[k])); });
  const z = (j, k) => Math.max(-4, Math.min(4, (cols[k][j] - mu[k]) / sd[k])); if (!cols.every(c => Number.isFinite(c[i]))) return null; const q = cols.map((_, k) => z(i, k));
  const best = []; for (let j = lo; j <= hi; j++) { if (!(X.atr[j] > 0) || !cols.every(c => Number.isFinite(c[j]))) continue; let s = 0; for (let k = 0; k < m; k++) s += (z(j, k) - q[k]) ** 2; if (best.length < K) { best.push([s, j]); best.sort((a, b) => a[0] - b[0]); } else if (s < best[K - 1][0]) { best[K - 1] = [s, j]; best.sort((a, b) => a[0] - b[0]); } }
  return best.reduce((s, [, j]) => s + (X.c[j + H] - X.c[j]) / X.atr[j], 0) / best.length;
}
const out = [];
for (const [file, stride] of [['BTCUSDT-15m', 6], ['BTCUSDT-1h', 2], ['ETHUSDT-1h', 2]]) for (const H of [1, 5]) {
  const X = load(file), P = [];
  for (let i = X.n - 9000; i + H < X.n; i += stride) {
    const a = knnMean(X, X.A, i, 60, H, 2000), c = knnMean(X, X.C, i, 200, H, 20000); if (a === null || c === null) continue;
    P.push({ t: X.t[i], a, c, y: (X.c[i + H] - X.c[i]) / X.atr[i], body: (X.c[i] - X.o[i]) / X.atr[i] });
  }
  /* rétrécissement walk-forward : pente des moindres carrés prévu → réel sur les 1 500 points passés dont l'issue est connue */
  const shrink = (key) => P.map((p, k) => { const past = P.slice(Math.max(0, k - 1500), Math.max(0, k - Math.ceil(H / stride))); if (past.length < 300) return null; const sxy = past.reduce((s, x) => s + x[key] * x.y, 0), sxx = past.reduce((s, x) => s + x[key] * x[key], 0); return Math.max(0, sxy / sxx) * p[key]; });
  const b = shrink('a'), d = shrink('c'); P.forEach((p, k) => { p.b = b[k]; p.d = d[k]; });
  const H2 = P.filter(p => p.t >= SPLIT && p.b !== null && p.d !== null), corr = (u, v) => { const n = u.length, mu = u.reduce((s, x) => s + x, 0) / n, mv = v.reduce((s, x) => s + x, 0) / n; let a = 0, bb = 0, c = 0; u.forEach((x, k) => { a += (x - mu) * (v[k] - mv); bb += (x - mu) ** 2; c += (v[k] - mv) ** 2; }); return a / Math.sqrt(bb * c); };
  const y = H2.map(p => p.y), e0 = H2.reduce((s, p) => s + Math.abs(p.y), 0) / H2.length;
  const row = { file, H, n: H2.length, corrBodyReal: corr(H2.map(p => p.body), y) };
  ['a', 'b', 'c', 'd'].forEach(k => { const v = H2.map(p => p[k]); row[k] = { hit: H2.filter(p => p[k] * p.y > 0).length / H2.filter(p => p[k] !== 0).length, corr: corr(v, y), body: corr(v, H2.map(p => p.body)), err: H2.reduce((s, p) => s + Math.abs(p[k] - p.y), 0) / H2.length / e0, amp: v.reduce((s, x) => s + Math.abs(x), 0) / v.length }; });
  out.push(row); console.error(file, H, H2.length);
}
const L = ['# Améliorer la projection : mesures sur archives Binance (hors échantillon, après le 1er juillet 2024)\n', 'Prévision du mouvement à H bougies (en ATR). *Erreur* = erreur absolue moyenne / erreur de « prix inchangé » (100 % = aussi bien que ne rien prévoir). *Lien avec la bougie précédente* = corrélation entre la prévision et le corps de la dernière bougie. Généré par `study/projection_ameliorations.js`.\n',
  '| Marché | H | Points | Lien réel ↔ dernière bougie | Méthode | Sens juste | Corrélation prévu ↔ réel | Lien prévision ↔ dernière bougie | Amplitude moyenne prévue (ATR) | Erreur vs « prix inchangé » |', '|---|---|---|---|---|---|---|---|---|---|'];
const NM = { a: 'A. actuelle', b: 'B. actuelle + rétrécissement', c: 'C. multi-échelle, 200 voisins, 20 000 bougies', d: 'D. C + rétrécissement' };
out.forEach(r => ['a', 'b', 'c', 'd'].forEach(k => L.push(`| ${r.file} | ${r.H} | ${r.n} | ${r.corrBodyReal.toFixed(2)} | ${NM[k]} | ${(r[k].hit * 100).toFixed(1)} % | ${r[k].corr.toFixed(3)} | ${r[k].body.toFixed(2)} | ${r[k].amp.toFixed(2)} | ${(r[k].err * 100).toFixed(1)} % |`)));
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'PROJECTION_AMELIORATIONS.md'), L.join('\n') + '\n'); console.log(L.slice(2).join('\n'));
