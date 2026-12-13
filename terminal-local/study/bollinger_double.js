/* Double trade Bollinger « bien placé » : trade 1 = continuation après la sortie des bandes ; trade 2 = retour, placé grâce aux mesures du sommet.
   Usage : node study/bollinger_double.js <dossier des CSV> [frais % par côté = 0.05]

   1. Mesures (calibration, avant juillet 2024) : ampleur de la continuation jusqu'au sommet (% et ATR), délai, indicateurs au sommet.
   2. Placement du trade 2 cherché sur la calibration seulement (grille) : on déclenche à la clôture de la 1re bougie qui remplit TOUTES les conditions :
      ampleur déjà faite ≥ A ATR, volume ≥ V × moyenne 20, mèche côté sommet ≥ W de l'amplitude, RSI (sens du mouvement) ≥ Rr,
      confirmation (aucune / bougie de couleur opposée) ; à ce moment le trade 1 est clôturé et le trade 2 ouvert en sens inverse,
      objectif = moyenne des bandes ou retracement de 38,2 / 50 % du mouvement, stop 0,5 ATR au-delà du meilleur prix, au plus 20 bougies.
      Sans déclenchement, le trade 1 sort au passage de la moyenne (comme la continuation seule).
   3. Le placement choisi (le même pour tous les marchés) est jugé sur la période d'après juillet 2024, contre la continuation seule. */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js');
const DIR = process.argv[2], COST = (+(process.argv[3] || 0.05)) / 100, SPLIT = Date.UTC(2024, 6, 1) / 1000, OUT = path.join(__dirname, '..', 'docs', 'BOLLINGER_DOUBLE_TRADE.md');
const nn = Number.isFinite;
function load(f) {
  const r = fs.readFileSync(path.join(DIR, f + '.csv'), 'utf8').trim().split('\n').map(l => l.split(',').map(Number));
  const X = { f, t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]), v: r.map(x => x[5]) }; X.n = X.c.length;
  X.atr = IND.atr(X.h, X.l, X.c, 14); X.rsi = IND.rsi(X.c, 14); X.vsma = IND.sma(X.v, 20); X.bb = IND.bbands(X.c, 20, 2.5); return X;
}
function episodes(X) {
  const bb = X.bb, E = [];
  for (let i = 130; i < X.n - 62; i++) {
    if (!(X.atr[i] > 0) || !nn(bb.up[i - 1])) continue;
    const s = X.c[i] > bb.up[i] && X.c[i - 1] <= bb.up[i - 1] ? 1 : X.c[i] < bb.lo[i] && X.c[i - 1] >= bb.lo[i - 1] ? -1 : 0; if (!s) continue;
    let end = Math.min(X.n - 1, i + 40), top = i; for (let k = i + 1; k <= end; k++) { if (s > 0 ? X.h[k] > X.h[top] : X.l[k] < X.l[top]) top = k; if (s > 0 ? X.c[k] < bb.mid[k] : X.c[k] > bb.mid[k]) { end = k; break; } }
    E.push({ X, i, s, end, top, t: X.t[i] }); i = end;
  }
  return E;
}
/* simulation d'un épisode avec un placement p (null = continuation seule) */
function sim(e, p, cost) {
  const X = e.X, s = e.s, bb = X.bb, px = X.c[e.i], a = X.atr[e.i], stop1 = (s > 0 ? X.l[e.i] : X.h[e.i]) - s * 0.5 * a; let best = px, x1 = null, k1 = -1, trig = false;
  for (let k = e.i + 1; k <= Math.min(X.n - 1, e.i + 40); k++) {
    if (s > 0 ? X.l[k] <= stop1 : X.h[k] >= stop1) { x1 = s > 0 ? Math.min(stop1, X.o[k]) : Math.max(stop1, X.o[k]); k1 = k; break; }
    best = s > 0 ? Math.max(best, X.h[k]) : Math.min(best, X.l[k]);
    if (p) {
      const r = X.h[k] - X.l[k], wick = r > 0 ? (s > 0 ? X.h[k] - Math.max(X.o[k], X.c[k]) : Math.min(X.o[k], X.c[k]) - X.l[k]) / r : 0, rsi = s > 0 ? X.rsi[k] : 100 - X.rsi[k];
      if (s * (best - px) / a >= p.A && X.v[k] >= p.V * X.vsma[k] && wick >= p.W && rsi >= p.R && (!p.conf || (s > 0 ? X.c[k] < X.o[k] : X.c[k] > X.o[k]))) { x1 = X.c[k]; k1 = k; trig = true; break; }
    }
    if (s > 0 ? X.c[k] < bb.mid[k] : X.c[k] > bb.mid[k]) { x1 = X.c[k]; k1 = k; break; }
  }
  if (x1 === null) { k1 = Math.min(X.n - 1, e.i + 40); x1 = X.c[k1]; }
  const r1 = (s * (x1 / px - 1) - 2 * cost) / (a / px); let r2 = 0;
  if (trig) {
    const q = -s, p2 = X.c[k1], st2 = best + s * 0.5 * a, tg = p.tg === 'moyenne' ? bb.mid[k1] : best - s * p.tg * (best - px);
    if (q * (tg - p2) > 0) { let x = null; for (let k = k1 + 1; k <= Math.min(X.n - 1, k1 + 20) && x === null; k++) { if (q > 0 ? X.l[k] <= st2 : X.h[k] >= st2) x = q > 0 ? Math.min(st2, X.o[k]) : Math.max(st2, X.o[k]); else if (q > 0 ? X.h[k] >= tg : X.l[k] <= tg) x = tg; }
      if (x === null) x = X.c[Math.min(X.n - 1, k1 + 20)]; r2 = (q * (x / p2 - 1) - 2 * cost) / (a / px); }
  }
  return { r1, r2, tot: r1 + r2, trig };
}
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((x, y) => x + y, 0) / n, sd = Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const med = (a) => { const s = a.filter(nn).sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }, avg = (a) => { const b = a.filter(nn); return b.reduce((x, y) => x + y, 0) / b.length; };
const q = (a, f) => { const s = a.filter(nn).sort((x, y) => x - y); return s[Math.floor(f * (s.length - 1))]; };
const f2 = (v) => (v >= 0 ? '+' : '') + v.toFixed(2);
const MK = ['BTCUSDT-4h', 'ETHUSDT-4h', 'BTCUSDT-1h', 'ETHUSDT-1h'].filter(f => fs.existsSync(path.join(DIR, f + '.csv')));
const ALL = []; MK.forEach(f => { const X = load(f); ALL.push(...episodes(X)); });
const CAL = ALL.filter(e => e.t < SPLIT), HOLD = ALL.filter(e => e.t >= SPLIT);
const L = ['# Double trade Bollinger « bien placé »\n', `Bandes 20 × 2,5. Frais ${(COST * 100).toFixed(2).replace('.', ',')} % par côté. Marchés : ${MK.join(', ')}. Placement choisi sur la calibration (avant juillet 2024), jugé après. Gains en R = ATR à l’entrée. Script : \`study/bollinger_double.js\`.\n`];
/* ---- 1. mesures sur la calibration ---- */
L.push('## 1. La continuation jusqu’au sommet (calibration)\n', '| Marché | Épisodes | Ampleur jusqu’au sommet : médiane / moyenne (%) | idem (ATR) | 25 % / 75 % des cas (ATR) | Sommet au bout de (bougies) : médiane / moyenne | Au sommet : RSI | Volume / moyenne | Mèche côté sommet | Retour à la moyenne après le sommet (% du mouvement) |', '|---|---|---|---|---|---|---|---|---|---|');
MK.forEach(f => { const E = CAL.filter(e => e.X.f === f), X = E[0].X;
  const pctA = E.map(e => e.s * ((e.s > 0 ? X.h[e.top] : X.l[e.top]) / X.c[e.i] - 1) * 100), atrA = E.map(e => e.s * ((e.s > 0 ? X.h[e.top] : X.l[e.top]) - X.c[e.i]) / X.atr[e.i]), dT = E.map(e => e.top - e.i);
  const rsi = E.map(e => e.s > 0 ? X.rsi[e.top] : 100 - X.rsi[e.top]), vol = E.map(e => X.v[e.top] / X.vsma[e.top]), wk = E.map(e => { const k = e.top, r = X.h[k] - X.l[k]; return r > 0 ? (e.s > 0 ? X.h[k] - Math.max(X.o[k], X.c[k]) : Math.min(X.o[k], X.c[k]) - X.l[k]) / r : NaN; });
  const back = E.map(e => { const tp = e.s > 0 ? X.h[e.top] : X.l[e.top], mv = e.s * (tp - X.c[e.i]); return mv > 0 ? e.s * (tp - X.c[e.end]) / mv * 100 : NaN; });
  L.push(`| ${f} | ${E.length} | ${med(pctA).toFixed(2)} % / ${avg(pctA).toFixed(2)} % | ${med(atrA).toFixed(2)} / ${avg(atrA).toFixed(2)} | ${q(atrA, 0.25).toFixed(2)} / ${q(atrA, 0.75).toFixed(2)} | ${med(dT)} / ${avg(dT).toFixed(1)} | ${avg(rsi).toFixed(0)} | ${avg(vol).toFixed(2)} | ${avg(wk).toFixed(2)} | ${med(back).toFixed(0)} % |`);
});
/* ---- 2. recherche du placement sur la calibration ---- */
const grid = []; for (const A of [0, 1, 1.5, 2, 3, 4]) for (const V of [0, 1.5, 2, 2.5]) for (const W of [0, 0.3, 0.5]) for (const R of [0, 60, 65, 70]) for (const conf of [0, 1]) for (const tg of ['moyenne', 0.382, 0.5]) grid.push({ A, V, W, R, conf, tg });
const base = (E) => S(E.map(e => sim(e, null, COST).tot));
const evalP = (E, p) => { const R = E.map(e => sim(e, p, COST)); return { tot: S(R.map(x => x.tot)), r2: S(R.filter(x => x.trig).map(x => x.r2)), trig: R.filter(x => x.trig).length / R.length, diff: S(R.map((x, k) => x.tot - sim(E[k], null, COST).tot)) }; };
const bc = base(CAL), bh = base(HOLD); let res = grid.map(p => Object.assign({ p }, evalP(CAL, p))).filter(r => r.trig >= 0.1);
res.sort((x, y) => y.tot.m - x.tot.m); const top = res.slice(0, 10);
const pTxt = (p) => `ampleur ≥ ${p.A} ATR, volume ≥ ${p.V}×, mèche ≥ ${p.W}, RSI ≥ ${p.R}${p.conf ? ', bougie opposée' : ''}, objectif ${p.tg === 'moyenne' ? 'moyenne des bandes' : 'retracement ' + p.tg * 100 + ' %'}`;
L.push(`\n## 2. Placement du trade retour cherché sur la calibration (${grid.length} placements essayés)\n`, `Continuation seule — calibration : **${f2(bc.m)} R** par épisode (t ${bc.t.toFixed(1)}, ${bc.n} épisodes) · hors échantillon : **${f2(bh.m)} R** (t ${bh.t.toFixed(1)}, ${bh.n} épisodes).\n`,
  '| Rang | Placement | Déclenché | Trade retour seul (calibration) | Double trade (calibration) | Écart vs continuation (calibration) | Double trade (hors échantillon) | Écart vs continuation (hors échantillon) | Trade retour seul (hors éch.) |', '|---|---|---|---|---|---|---|---|---|');
top.forEach((r, k) => { const h = evalP(HOLD, r.p); L.push(`| ${k + 1} | ${pTxt(r.p)} | ${(r.trig * 100).toFixed(0)} % | ${f2(r.r2.m)} R (t ${r.r2.t.toFixed(1)}) | ${f2(r.tot.m)} R | ${f2(r.diff.m)} R (t ${r.diff.t.toFixed(1)}) | ${f2(h.tot.m)} R | ${f2(h.diff.m)} R (t ${h.diff.t.toFixed(1)}) | ${f2(h.r2.m)} R (t ${h.r2.t.toFixed(1)}) |`); });
const betterCal = res.filter(r => r.diff.m > 0).length, retPos = res.filter(r => r.r2.m > 0 && r.r2.n >= 30).length;
L.push(`\nSur la calibration, **${betterCal}** placements sur ${res.length} (déclenchés au moins une fois sur 10) font mieux que la continuation seule ; **${retPos}** ont un trade retour gagnant en moyenne.`);
/* par marché, le meilleur placement de la calibration */
L.push('\n### Le meilleur placement de la calibration, marché par marché (hors échantillon)\n', '| Marché | Continuation seule | Double trade | Écart |', '|---|---|---|---|');
MK.forEach(f => { const H = HOLD.filter(e => e.X.f === f), b = base(H), d = evalP(H, top[0].p); L.push(`| ${f} | ${f2(b.m)} R (t ${b.t.toFixed(1)}) | ${f2(d.tot.m)} R (t ${d.tot.t.toFixed(1)}) | ${f2(d.diff.m)} R (t ${d.diff.t.toFixed(1)}) |`); });
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
