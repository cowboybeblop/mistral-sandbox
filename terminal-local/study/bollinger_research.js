/* Recherche complète sur les bandes de Bollinger : « quand le prix ressort des bandes, il a tendance à revenir », et autres motifs.
   Usage : node study/bollinger_research.js <dossier des CSV> [sortie.md]

   Pour chaque motif et chaque réglage de bandes (20 × 2, 20 × 2,5, 20 × 3) :
   1. Ce qui suit l'événement : mouvement dans le sens attendu à 1, 3, 5, 10, 20 bougies (en ATR), sens juste, t de Student,
      comparé au mouvement moyen de TOUTES les bougies sur le même horizon (la tendance de fond est retirée).
   2. Pour les motifs « retour vers la moyenne » : le prix touche-t-il la moyenne mobile (bande du milieu) avant de partir de 1 ATR
      dans l'autre sens ? Comparé à un placebo : mêmes distances (en ATR), à des instants tirés au hasard, dans un sens tiré au hasard.
   3. Une stratégie par motif : entrée à la clôture, objectif = bande du milieu (motifs de retour) ou 2 ATR (motifs de cassure), stop 1,5 ATR
      au-delà de l'extrême, sortie au bout de 20 bougies ; frais 0,02 % et 0,05 % par côté ; stop testé avant l'objectif dans une même bougie ;
      calibration avant le 1er juillet 2024, hors échantillon après ; comparaison à des trades au sens tiré au hasard aux mêmes instants. */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js');
const DIR = process.argv[2], OUT = process.argv[3] || path.join(__dirname, '..', 'docs', 'RECHERCHE_BOLLINGER.md');
const SPLIT = Date.UTC(2024, 6, 1) / 1000, HS = [1, 3, 5, 10, 20];
let seed = 3; const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
function load(name) {
  const r = fs.readFileSync(path.join(DIR, name + '.csv'), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)), n = r.length;
  const X = { name, n, t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]) };
  X.atr = IND.atr(X.h, X.l, X.c, 14); X.sma50 = IND.sma(X.c, 50); return X;
}
/* ---------- motifs : renvoient [{ i, dir, kind: 'retour'|'cassure', ext (extrême de l'excursion), mid }] ---------- */
function events(X, p, m) {
  const b = IND.bbands(X.c, p, m), up = b.up, lo = b.lo, mid = b.mid, n = X.n, E = {}, ok = (i) => Number.isFinite(up[i]) && Number.isFinite(up[i - 1]) && X.atr[i] > 0;
  const add = (k, e) => (E[k] = E[k] || []).push(e);
  const bw = up.map((u, i) => Number.isFinite(u) ? (u - lo[i]) / mid[i] : NaN);
  for (let i = 130; i < n - 21; i++) {
    if (!ok(i)) continue;
    const outUp = X.c[i] > up[i], outLo = X.c[i] < lo[i], wasUp = X.c[i - 1] > up[i - 1], wasLo = X.c[i - 1] < lo[i - 1];
    // 1. première clôture hors des bandes → pari sur le retour
    if (outLo && !wasLo) add('Clôture hors bande (1re), pari sur le retour', { i, dir: 1, kind: 'retour', ext: X.l[i], mid: mid[i] });
    if (outUp && !wasUp) add('Clôture hors bande (1re), pari sur le retour', { i, dir: -1, kind: 'retour', ext: X.h[i], mid: mid[i] });
    // 1b. même chose, pari sur la continuation (contrôle du sens)
    if (outLo && !wasLo) add('Clôture hors bande (1re), pari sur la continuation', { i, dir: -1, kind: 'cassure', ext: X.h[i], mid: mid[i] });
    if (outUp && !wasUp) add('Clôture hors bande (1re), pari sur la continuation', { i, dir: 1, kind: 'cassure', ext: X.l[i], mid: mid[i] });
    // 2. retour à l'intérieur après une clôture dehors (le prix « ressort puis revient »)
    if (wasLo && !outLo) add('Retour dans les bandes après une clôture dehors', { i, dir: 1, kind: 'retour', ext: Math.min(X.l[i], X.l[i - 1]), mid: mid[i] });
    if (wasUp && !outUp) add('Retour dans les bandes après une clôture dehors', { i, dir: -1, kind: 'retour', ext: Math.max(X.h[i], X.h[i - 1]), mid: mid[i] });
    // 3. mèche hors bande, clôture dedans (rejet)
    if (X.l[i] < lo[i] && X.c[i] > lo[i] && !wasLo && X.l[i - 1] >= lo[i - 1]) add('Mèche hors bande, clôture dedans (rejet)', { i, dir: 1, kind: 'retour', ext: X.l[i], mid: mid[i] });
    if (X.h[i] > up[i] && X.c[i] < up[i] && !wasUp && X.h[i - 1] <= up[i - 1]) add('Mèche hors bande, clôture dedans (rejet)', { i, dir: -1, kind: 'retour', ext: X.h[i], mid: mid[i] });
    // 4. marche sur la bande : 3e clôture d'affilée dehors → pari sur le retour
    const run = (s) => { let k = 0; while (k < 10 && (s > 0 ? X.c[i - k] > up[i - k] : X.c[i - k] < lo[i - k])) k++; return k; };
    if (run(-1) === 3) add('Marche sur la bande (3 clôtures dehors), pari sur le retour', { i, dir: 1, kind: 'retour', ext: Math.min(X.l[i], X.l[i - 1], X.l[i - 2]), mid: mid[i] });
    if (run(1) === 3) add('Marche sur la bande (3 clôtures dehors), pari sur le retour', { i, dir: -1, kind: 'retour', ext: Math.max(X.h[i], X.h[i - 1], X.h[i - 2]), mid: mid[i] });
    // 5. excursion forte : clôture à plus de 0,5 ATR au-delà de la bande
    if (X.c[i] < lo[i] - 0.5 * X.atr[i] && !(X.c[i - 1] < lo[i - 1] - 0.5 * X.atr[i - 1])) add('Excursion forte (> 0,5 ATR hors bande), pari sur le retour', { i, dir: 1, kind: 'retour', ext: X.l[i], mid: mid[i] });
    if (X.c[i] > up[i] + 0.5 * X.atr[i] && !(X.c[i - 1] > up[i - 1] + 0.5 * X.atr[i - 1])) add('Excursion forte (> 0,5 ATR hors bande), pari sur le retour', { i, dir: -1, kind: 'retour', ext: X.h[i], mid: mid[i] });
    // 6. squeeze (largeur au plus bas de 120 bougies dans les 5 dernières) puis 1re clôture dehors → pari sur la cassure
    let sq = false; for (let k = 1; k <= 5 && !sq; k++) { const j = i - k; let mn = Infinity; for (let q = j - 119; q <= j; q++) if (bw[q] < mn) mn = bw[q]; if (bw[j] <= mn) sq = true; }
    if (sq && outUp && !wasUp) add('Squeeze puis cassure, pari sur la cassure', { i, dir: 1, kind: 'cassure', ext: X.l[i], mid: mid[i] });
    if (sq && outLo && !wasLo) add('Squeeze puis cassure, pari sur la cassure', { i, dir: -1, kind: 'cassure', ext: X.h[i], mid: mid[i] });
    // 7. W de Bollinger : 1er creux sous la bande basse, 2e creux plus haut et dans les bandes, puis clôture au-dessus de la moyenne
    if (X.c[i] > mid[i] && X.c[i - 1] <= mid[i - 1]) for (const s of [1, -1]) {
      let a1 = -1; for (let j = i - 3; j >= i - 25; j--) if (s > 0 ? X.c[j] < lo[j] : X.c[j] > up[j]) { a1 = j; break; }
      if (s < 0) break; if (a1 < 0) continue;
      let low2 = Infinity, k2 = -1; for (let j = a1 + 2; j < i; j++) if (X.l[j] < low2) { low2 = X.l[j]; k2 = j; }
      if (k2 > 0 && low2 > X.l[a1] && low2 > lo[k2]) add('W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne', { i, dir: 1, kind: 'cassure', ext: low2, mid: mid[i] });
    }
    if (X.c[i] < mid[i] && X.c[i - 1] >= mid[i - 1]) {   // M de Bollinger (symétrique)
      let a1 = -1; for (let j = i - 3; j >= i - 25; j--) if (X.c[j] > up[j]) { a1 = j; break; }
      if (a1 >= 0) { let hi2 = -Infinity, k2 = -1; for (let j = a1 + 2; j < i; j++) if (X.h[j] > hi2) { hi2 = X.h[j]; k2 = j; } if (k2 > 0 && hi2 < X.h[a1] && hi2 < up[k2]) add('W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne', { i, dir: -1, kind: 'cassure', ext: hi2, mid: mid[i] }); }
    }
    // 8. rebond sur la moyenne en tendance (moyenne montante, prix au-dessus de la SMA 50, mèche qui touche la moyenne)
    if (mid[i] > mid[i - 5] && X.c[i] > X.sma50[i] && X.l[i] <= mid[i] && X.c[i] > mid[i] && X.l[i - 1] > mid[i - 1]) add('Rebond sur la moyenne en tendance', { i, dir: 1, kind: 'cassure', ext: X.l[i], mid: mid[i] });
    if (mid[i] < mid[i - 5] && X.c[i] < X.sma50[i] && X.h[i] >= mid[i] && X.c[i] < mid[i] && X.h[i - 1] < mid[i - 1]) add('Rebond sur la moyenne en tendance', { i, dir: -1, kind: 'cassure', ext: X.h[i], mid: mid[i] });
  }
  return E;
}
/* ---------- 1. ce qui suit ---------- */
function after(X, L) {
  const drift = HS.map(h => { let s = 0, c = 0; for (let i = 130; i + h < X.n; i++) if (X.atr[i] > 0) { s += (X.c[i + h] - X.c[i]) / X.atr[i]; c++; } return s / c; });
  return HS.map((h, k) => { const v = L.filter(e => e.i + h < X.n).map(e => e.dir * ((X.c[e.i + h] - X.c[e.i]) / X.atr[e.i] - drift[k])), n = v.length, m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1));
    return { h, n, m, t: sd > 0 ? m / sd * Math.sqrt(n) : 0, hit: v.filter(x => x > 0).length / n }; });
}
/* ---------- 2. retour à la moyenne avant 1 ATR contre (et placebo) ---------- */
function firstHit(X, i, dir, target, against, maxH) { for (let k = i + 1; k <= Math.min(X.n - 1, i + maxH); k++) { const adv = dir > 0 ? X.l[k] <= against : X.h[k] >= against, fav = dir > 0 ? X.h[k] >= target : X.l[k] <= target; if (adv) return 0; if (fav) return 1; } return -1; }
function backToMid(X, L) {
  let ok = 0, n = 0, pok = 0, pn = 0;
  L.forEach(e => { const dMid = e.dir * (e.mid - X.c[e.i]); if (!(dMid > 0)) return; const r = firstHit(X, e.i, e.dir, e.mid, X.c[e.i] - e.dir * X.atr[e.i], 60); if (r < 0) return; n++; ok += r;
    for (let q = 0; q < 3; q++) { const j = 150 + Math.floor(rng() * (X.n - 220)); if (!(X.atr[j] > 0)) continue; const d = rng() < 0.5 ? 1 : -1, k = X.atr[j] / X.atr[e.i], r2 = firstHit(X, j, d, X.c[j] + d * dMid * k, X.c[j] - d * X.atr[j], 60); if (r2 < 0) continue; pn++; pok += r2; } });
  return { n, p: ok / (n || 1), placebo: pok / (pn || 1) };
}
/* ---------- 3. stratégie ---------- */
function trade(X, e, cost) {
  const s = e.dir, px = X.c[e.i], a = X.atr[e.i], stop = e.ext - s * 1.5 * a, tgt = e.kind === 'retour' ? e.mid : px + s * 2 * a;
  if (!(s * (px - stop) > 0) || !(s * (tgt - px) > 0)) return null;
  for (let k = e.i + 1; k <= Math.min(X.n - 1, e.i + 20); k++) {
    if (s > 0 ? X.l[k] <= stop : X.h[k] >= stop) return out(s > 0 ? Math.min(stop, X.o[k]) : Math.max(stop, X.o[k]));
    if (s > 0 ? X.h[k] >= tgt : X.l[k] <= tgt) return out(s > 0 ? Math.max(tgt, X.o[k]) : Math.min(tgt, X.o[k]));
  }
  return out(X.c[Math.min(X.n - 1, e.i + 20)]);
  function out(x) { const ret = s * (x / px - 1) - 2 * cost; return { t: X.t[e.i], ret, R: ret / (Math.abs(px - stop) / px) }; }
}
const st = (T) => { const n = T.length; if (!n) return { n: 0 }; const m = T.reduce((a, x) => a + x.ret, 0) / n, sd = Math.sqrt(T.reduce((a, x) => a + (x.ret - m) ** 2, 0) / Math.max(1, n - 1)); return { n, win: T.filter(x => x.ret > 0).length / n, avgR: T.reduce((a, x) => a + x.R, 0) / n, avg: m, t: sd > 0 ? m / sd * Math.sqrt(n) : 0 }; };
function strat(X, L, cost) {
  const T = L.map(e => trade(X, e, cost)).filter(Boolean), Tw = L.map(e => { const d = rng() < 0.5 ? 1 : -1, c = X.c[e.i]; return trade(X, Object.assign({}, e, { dir: d, ext: c - d * Math.abs(c - e.ext), mid: c + d * Math.abs(e.mid - c) }), cost); }).filter(Boolean);   // mêmes distances, sens au hasard
  return { cal: st(T.filter(x => x.t < SPLIT)), hold: st(T.filter(x => x.t >= SPLIT)), twin: st(Tw.filter(x => x.t >= SPLIT)) };
}
/* sortie au temps : on garde N bougies, sans stop ni objectif ; frais 0,02 % par côté ; un seul trade à la fois */
function holdN(X, L, N) {
  const T = []; let busy = -1; L.forEach(e => { if (e.i <= busy || e.i + N >= X.n) return; const ret = e.dir * (X.c[e.i + N] / X.c[e.i] - 1) - 0.0004; T.push({ t: X.t[e.i], ret, R: ret / (X.atr[e.i] / X.c[e.i]) }); busy = e.i + N; });
  return { cal: st(T.filter(x => x.t < SPLIT)), hold: st(T.filter(x => x.t >= SPLIT)) };
}
/* ---------- programme ---------- */
const SETS = ['BTCUSDT-4h', 'BTCUSDT-1h', 'ETHUSDT-1h', 'BTCUSDT-15m', 'BTCUSDT-5m', 'BTCUSDT-1m'].filter(f => fs.existsSync(path.join(DIR, f + '.csv')));
const BANDS = [[20, 2], [20, 2.5], [20, 3]], R = [];
for (const f of SETS) {
  const X = load(f), t0 = Date.now();
  for (const [p, m] of BANDS) { const E = events(X, p, m); Object.entries(E).forEach(([k, L]) => R.push({ f, p, m, k, n: L.length, hold5: holdN(X, L, 5), hold10: holdN(X, L, 10), aft: after(X, L), mid: L[0] && L[0].kind === 'retour' ? backToMid(X, L) : null, s2: strat(X, L, 0.0002), s5: strat(X, L, 0.0005) })); }
  console.error(`${f} : ${X.n} bougies, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
fs.writeFileSync(OUT.replace(/\.md$/, '.json'), JSON.stringify(R));
const pc = (v) => (v * 100).toFixed(1) + ' %', sg = (v, d = 3) => (v >= 0 ? '+' : '') + v.toFixed(d), fS = (s) => !s.n ? '—' : `${s.n} · ${(s.win * 100).toFixed(0)} % · ${sg(s.avgR)} R · t ${s.t.toFixed(2)}`;
const L = ['# Recherche : les motifs de Bollinger\n', 'Archives Binance spot (BTC 4h, 1h, 15m, 5m, 1m ; ETH 1h). Script : `study/bollinger_research.js`. Bandes : moyenne 20 ± 2, 2,5 ou 3 écarts-types.\n'];
/* synthèse : motifs qui tiennent partout */
const KINDS = [...new Set(R.map(r => r.k))];
L.push('## Synthèse par motif (bandes 20 × 2)\n', '*Mouvement à 5 bougies dans le sens attendu, tendance de fond retirée (ATR) ; t ; sens juste. Puis : la moyenne est-elle touchée avant 1 ATR contre (réel / placebo). Puis la stratégie hors échantillon (après juillet 2024) à 0,02 % de frais : trades · gagnants · espérance · t ; et son jumeau au sens tiré au hasard.*\n');
L.push('| Motif | Marché | Événements | Mouvement à 5 b. | Sens juste | Retour à la moyenne (réel / placebo) | Stratégie hors échantillon, frais 0,02 % | Jumeau au hasard | Frais 0,05 % |', '|---|---|---|---|---|---|---|---|---|');
KINDS.forEach(k => R.filter(r => r.k === k && r.p === 20 && r.m === 2).forEach(r => { const a = r.aft[2]; L.push(`| ${k} | ${r.f} | ${r.n} | ${sg(a.m)} (t ${a.t.toFixed(1)}) | ${pc(a.hit)} | ${r.mid ? pc(r.mid.p) + ' / ' + pc(r.mid.placebo) : '—'} | ${fS(r.s2.hold)} | ${fS(r.s2.twin)} | ${fS(r.s5.hold)} |`); }));
L.push('\n## Sortie au temps (sans stop ni objectif), frais 0,02 % par côté : calibration / hors échantillon\n', '*Espérance en R = en ATR au moment de l’entrée.*\n', '| Motif | Marché | Bandes | 5 bougies : calibration | 5 bougies : hors échantillon | 10 bougies : calibration | 10 bougies : hors échantillon |', '|---|---|---|---|---|---|---|');
R.forEach(r => L.push(`| ${r.k} | ${r.f} | 20 × ${r.m} | ${fS(r.hold5.cal)} | ${fS(r.hold5.hold)} | ${fS(r.hold10.cal)} | ${fS(r.hold10.hold)} |`));
L.push('\n## Détail : mouvement après l’événement selon l’horizon et la largeur des bandes\n', '| Motif | Marché | Bandes | Événements | 1 b. | 3 b. | 5 b. | 10 b. | 20 b. |', '|---|---|---|---|---|---|---|---|---|');
R.forEach(r => L.push(`| ${r.k} | ${r.f} | 20 × ${r.m} | ${r.n} | ${r.aft.map(a => `${sg(a.m, 2)} (t ${a.t.toFixed(1)})`).join(' | ')} |`));
L.push('\n## Détail : stratégies (calibration avant juillet 2024 / hors échantillon après), frais 0,02 % par côté\n', '| Motif | Marché | Bandes | Calibration | Hors échantillon | Jumeau au hasard (hors éch.) |', '|---|---|---|---|---|---|');
R.forEach(r => L.push(`| ${r.k} | ${r.f} | 20 × ${r.m} | ${fS(r.s2.cal)} | ${fS(r.s2.hold)} | ${fS(r.s2.twin)} |`));
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.error('rapport : ' + OUT);
