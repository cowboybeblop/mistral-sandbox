/* Recherche : les 3 scénarios du mode projection — cohérence réelle ou automatique, et peut-on prédire lequel se réalise ?
   Usage : node study/scenarios_research.js <dossier des CSV> [sortie.md]

   Reproduit le calcul du mode projection (proj_calc.js > analogs) avec les indicateurs actifs par défaut du terminal
   (EMA 20, EMA 50, RSI 14, MACD, delta agresseur) + Fibonacci (ZigZag 3 × ATR), K = 60 voisins, k-means en 3 groupes :
   haut, médian, bas. Version accélérée : les voisins sont cherchés dans les 20 000 bougies précédentes (le terminal n'en charge que 2 000).

   Questions
   1. Cohérence : la réalité ressemble-t-elle à l'un des 3 scénarios plus souvent qu'avec 3 scénarios « placebo »
      construits de la même façon mais à partir de 60 situations passées tirées AU HASARD (sans regarder les indicateurs) ?
   2. Sélection : le scénario le plus probable (part du groupe) est-il le bon plus souvent que la classe la plus fréquente ?
      Un sélecteur appris (régression logistique multinomiale, réentraînée en walk-forward sur les seules issues connues) fait-il mieux ?
   3. Sens : consensus des 3 scénarios, probabilité de hausse, sélecteur : justesse du sens à l'horizon.
   4. Trading en swing : entrée dans le sens du scénario prédit, stop large, objectif modeste, sortie à l'horizon ; frais 0,07 % par côté ;
      calibration avant le 1er juillet 2024, hors échantillon ensuite ; comparaison à des trades de sens tiré au hasard aux mêmes instants. */
'use strict';
const fs = require('fs'), path = require('path');
const IND = require('../app/indicators.js'), PC = require('../app/proj_calc.js');
const DIR = process.argv[2], OUT = process.argv[3] || path.join(__dirname, '..', 'docs', 'RECHERCHE_SCENARIOS.md');
const SPLIT = Date.UTC(2024, 6, 1) / 1000, K = 60, POOL = 20000, COST = 0.0007;
let seed = 11; const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

function load(name) {
  const rows = fs.readFileSync(path.join(DIR, name + '.csv'), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)), n = rows.length;
  const X = { name, n, t: rows.map(r => r[0]), o: rows.map(r => r[1]), h: rows.map(r => r[2]), l: rows.map(r => r[3]), c: rows.map(r => r[4]), v: rows.map(r => r[5]), tbv: rows.map(r => r[6]) };
  X.atr = IND.atr(X.h, X.l, X.c, 14);
  const m = IND.macd(X.c, 12, 26, 9);
  const series = [{ arr: IND.ema(X.c, 20), overlay: true }, { arr: IND.ema(X.c, 50), overlay: true }, { arr: IND.rsi(X.c, 14), overlay: false }, { arr: m.line, overlay: false }, { arr: m.signal, overlay: false }, { arr: m.hist, overlay: false }, { arr: IND.deltaKlines(X.v, X.tbv), overlay: false }];
  const cols = PC.buildFeatures(series, X.c, X.atr).concat(PC.fibFeatures(X.h, X.l, X.c, X.atr, 3).cols);
  X.m = cols.length; X.F = new Float64Array(n * X.m).fill(NaN); X.ok = new Uint8Array(n);
  for (let i = 0; i < n; i++) { let ok = X.atr[i] > 0; for (let k = 0; k < X.m; k++) { const v = cols[k][i]; X.F[i * X.m + k] = v; if (!Number.isFinite(v)) ok = false; } X.ok[i] = ok ? 1 : 0; }
  return X;
}
/* k-means en 3 groupes : copie de proj_calc.js (initialisation sur les quantiles 17 / 50 / 83 % du mouvement final) */
function kmeans3(paths, order) {
  const Kn = paths.length, H = paths[0].length, cent = [0.17, 0.5, 0.83].map(q => paths[order[Math.min(Kn - 1, Math.floor(q * Kn))]].slice()); const lab = new Array(Kn).fill(0);
  const d2 = (a, b) => { let s = 0; for (let i = 0; i < H; i++) s += (a[i] - b[i]) ** 2; return s; };
  for (let it = 0; it < 20; it++) { let ch = false;
    for (let k = 0; k < Kn; k++) { let b = 0, bd = Infinity; for (let q = 0; q < 3; q++) { const d = d2(paths[k], cent[q]); if (d < bd) { bd = d; b = q; } } if (lab[k] !== b) { lab[k] = b; ch = true; } }
    for (let q = 0; q < 3; q++) { const mem = []; for (let k = 0; k < Kn; k++) if (lab[k] === q) mem.push(k); if (!mem.length) continue; for (let i = 0; i < H; i++) cent[q][i] = mem.reduce((s, k) => s + paths[k][i], 0) / mem.length; }
    if (!ch) break; }
  const sc = []; for (let q = 0; q < 3; q++) { const mem = []; for (let k = 0; k < Kn; k++) if (lab[k] === q) mem.push(k); if (!mem.length) continue;
    let best = mem[0], bd = Infinity; mem.forEach(k => { const d = d2(paths[k], cent[q]); if (d < bd) { bd = d; best = k; } }); sc.push({ prob: mem.length / Kn, term: cent[q][H - 1], path: paths[best] }); }
  sc.sort((a, b) => b.term - a.term);
  return sc;
}
const fwd = (X, j, H) => { const out = new Array(H); for (let t = 1; t <= H; t++) out[t - 1] = (X.c[j + t] - X.c[j]) / X.atr[j]; return out; };
/* scénarios au point i (comme analogs) et placebo (60 situations au hasard dans le même passé) */
function scenarios(X, i, H) {
  const m = X.m, lo = Math.max(60, i - POOL), hi = i - H; if (hi - lo < 500 || !X.ok[i]) return null;
  const mu = new Float64Array(m), sd = new Float64Array(m); let cnt = 0;
  for (let j = lo; j <= hi; j += 7) if (X.ok[j]) { cnt++; for (let k = 0; k < m; k++) { const v = X.F[j * m + k]; mu[k] += v; sd[k] += v * v; } }
  for (let k = 0; k < m; k++) { mu[k] /= cnt; sd[k] = Math.sqrt(Math.max(1e-12, sd[k] / cnt - mu[k] * mu[k])); }
  const z = (j, k) => Math.max(-4, Math.min(4, (X.F[j * m + k] - mu[k]) / sd[k])), q = Array.from({ length: m }, (_, k) => z(i, k));
  const bi = new Int32Array(K), bd = new Float64Array(K).fill(Infinity); let worst = Infinity, n = 0;
  const cand = [];
  for (let j = lo; j <= hi; j++) {
    if (!X.ok[j]) continue; cand.push(j); let s = 0; for (let k = 0; k < m; k++) { const u = z(j, k) - q[k]; s += u * u; if (s >= worst) break; } if (s >= worst) continue;
    let p = n < K ? n++ : K - 1; while (p > 0 && bd[p - 1] > s) { bd[p] = bd[p - 1]; bi[p] = bi[p - 1]; p--; } bd[p] = s; bi[p] = j; if (n === K) worst = bd[K - 1];
  }
  const build = (idx) => { const P = idx.map(j => fwd(X, j, H)), ord = P.map((_, k) => k).sort((a, b) => P[a][H - 1] - P[b][H - 1]); return { sc: kmeans3(P, ord), pUp: P.filter(p => p[H - 1] > 0).length / P.length, mean: P.reduce((s, p) => s + p[H - 1], 0) / P.length }; };
  const real = build(Array.from(bi)), plc = build(Array.from({ length: K }, () => cand[Math.floor(rng() * cand.length)]));
  real.dist = Math.sqrt(bd.reduce((s, v) => s + v, 0) / K);
  return { real, plc };
}
const rmse = (a, b) => Math.sqrt(a.reduce((s, v, t) => s + (v - b[t]) ** 2, 0) / a.length);
const label = (sc) => sc.length === 3 ? ['haut', 'médian', 'bas'] : sc.map((_, k) => 'g' + k);

/* régression logistique multinomiale (3 classes), descente de gradient avec L2 */
function fitMN(Xs, ys, d) {
  const W = Array.from({ length: 3 }, () => new Float64Array(d + 1)), n = Xs.length, lr = 0.5, l2 = 1e-3;
  for (let it = 0; it < 150; it++) {
    const G = Array.from({ length: 3 }, () => new Float64Array(d + 1));
    for (let s = 0; s < n; s++) { const x = Xs[s], p = probMN(W, x); for (let c = 0; c < 3; c++) { const e = p[c] - (ys[s] === c ? 1 : 0); G[c][d] += e; for (let k = 0; k < d; k++) G[c][k] += e * x[k]; } }
    for (let c = 0; c < 3; c++) for (let k = 0; k <= d; k++) W[c][k] -= lr * (G[c][k] / n + (k < d ? l2 * W[c][k] : 0));
  }
  return W;
}
function probMN(W, x) { const d = x.length, s = W.map(w => { let v = w[d]; for (let k = 0; k < d; k++) v += w[k] * x[k]; return v; }), mx = Math.max(...s), e = s.map(v => Math.exp(v - mx)), S = e[0] + e[1] + e[2]; return e.map(v => v / S); }

function study(X, H, stride) {
  const pts = [], start = Math.max(3000, 60 + 600);
  for (let i = start; i + H < X.n; i += stride) {
    const r = scenarios(X, i, H); if (!r || r.real.sc.length < 3 || r.plc.sc.length < 3) continue;
    const real = fwd(X, i, H), e = r.real.sc.map(s => rmse(s.path, real)), ep = r.plc.sc.map(s => rmse(s.path, real)), best = e.indexOf(Math.min(...e));
    const S = r.real.sc, wm = S.reduce((s, x) => s + x.prob * x.term, 0);
    const meta = [S[0].prob, S[1].prob, S[2].prob, S[0].term, S[1].term, S[2].term, r.real.pUp - r.plc.pUp, wm, S[0].term - S[2].term, r.real.dist, X.F[i * X.m + 2], (X.c[i] - X.c[i - 5]) / X.atr[i], (X.c[i] - X.c[i - 20]) / X.atr[i]];
    pts.push({ i, t: X.t[i], best, e: Math.min(...e), ep: Math.min(...ep), inR: real[H - 1] <= S[0].term + 1e-9 && real[H - 1] >= S[2].term - 1e-9, inP: real[H - 1] <= r.plc.sc[0].term && real[H - 1] >= r.plc.sc[2].term,
      maxP: S.map(s => s.prob).indexOf(Math.max(...S.map(s => s.prob))), pUp: r.real.pUp, pUpP: r.plc.pUp, wm, cons: S.every(s => s.term > 0) ? 1 : S.every(s => s.term < 0) ? -1 : 0, consP: r.plc.sc.every(s => s.term > 0) ? 1 : r.plc.sc.every(s => s.term < 0) ? -1 : 0, y: real[H - 1], meta, a: X.atr[i], c: X.c[i] });
  }
  /* sélecteur en walk-forward : réentraîné tous les 500 points sur les points dont l'issue est connue (j + H ≤ i) */
  const d = pts[0].meta.length; let W = null, mu = null, sd = null, lastFit = -1;
  for (let q = 0; q < pts.length; q++) {
    const P = pts[q];
    if (q - lastFit >= 500 || W === null) {
      const train = pts.slice(0, q).filter(x => x.i + H <= P.i).slice(-15000);
      if (train.length >= 800) {
        mu = new Array(d).fill(0); sd = new Array(d).fill(0); train.forEach(x => x.meta.forEach((v, k) => mu[k] += v / train.length)); train.forEach(x => x.meta.forEach((v, k) => sd[k] += (v - mu[k]) ** 2 / train.length)); sd = sd.map(v => Math.sqrt(v) || 1);
        const Z = (x) => x.meta.map((v, k) => Math.max(-5, Math.min(5, (v - mu[k]) / sd[k])));
        W = fitMN(train.map(Z), train.map(x => x.best), d); lastFit = q; P.Z = Z;
      }
    }
    if (W) { const z = P.meta.map((v, k) => Math.max(-5, Math.min(5, (v - mu[k]) / sd[k]))); P.ps = probMN(W, z); P.sel = P.ps.indexOf(Math.max(...P.ps)); }
  }
  return pts;
}
function auc(sc, y) { const pos = [], neg = []; sc.forEach((s, k) => (y[k] ? pos : neg).push(s)); if (!pos.length || !neg.length) return NaN; const all = sc.map((s, k) => [s, y[k]]).sort((a, b) => a[0] - b[0]); let r = 0, rk = 0; for (let k = 0; k < all.length;) { let j = k; while (j < all.length && all[j][0] === all[k][0]) j++; const avg = (k + j + 1) / 2; for (let q = k; q < j; q++) if (all[q][1]) r += avg; k = j; } return (r - pos.length * (pos.length + 1) / 2) / (pos.length * neg.length); }
function evalPts(L) {
  const n = L.length, f = (fn) => L.filter(fn).length / (n || 1), cls = [0, 1, 2].map(c => f(x => x.best === c)), maj = Math.max(...cls);
  const sel = L.filter(x => x.sel !== undefined), cons = L.filter(x => x.cons), consP = L.filter(x => x.consP);
  return {
    n, rm: L.reduce((s, x) => s + x.e, 0) / n, rmP: L.reduce((s, x) => s + x.ep, 0) / n, inR: f(x => x.inR), inP: f(x => x.inP), cls, maj,
    maxP: f(x => x.maxP === x.best), selAcc: sel.length ? sel.filter(x => x.sel === x.best).length / sel.length : NaN, nSel: sel.length,
    up: f(x => x.y > 0), aucPUp: auc(L.map(x => x.pUp), L.map(x => x.y > 0)), aucPUpP: auc(L.map(x => x.pUpP), L.map(x => x.y > 0)), aucWm: auc(L.map(x => x.wm), L.map(x => x.y > 0)),
    aucSel: sel.length ? auc(sel.map(x => x.ps[0] - x.ps[2]), sel.map(x => x.y > 0)) : NaN,
    consF: cons.length / n, consHit: cons.length ? cons.filter(x => Math.sign(x.y) === x.cons).length / cons.length : NaN, consPF: consP.length / n, consPHit: consP.length ? consP.filter(x => Math.sign(x.y) === x.consP).length / consP.length : NaN
  };
}
/* backtest swing : un trade à la fois ; signal évalué aux points échantillonnés */
function backtest(X, L, H, p, randomSide) {
  const T = []; let busyUntil = -1;
  for (const P of L) {
    if (P.i <= busyUntil) continue; let side = 0;
    if (p.rule === 'consensus') side = P.cons; else if (p.rule === 'sélecteur' && P.ps) { const s = P.ps[0] - P.ps[2]; side = Math.abs(s) >= p.thr ? Math.sign(s) : 0; } else if (p.rule === 'moyenne pondérée') side = Math.abs(P.wm) >= p.thr ? Math.sign(P.wm) : 0;
    if (!side) continue; if (randomSide) side = randomSide() < 0.5 ? 1 : -1;
    const e = X.c[P.i], a = P.a, st = e - side * p.sl * a, tg = e + side * p.tp * a; let k = P.i + 1, x = null, why = 'durée';
    for (; k <= Math.min(X.n - 1, P.i + H); k++) { if (side > 0 ? X.l[k] <= st : X.h[k] >= st) { x = side > 0 ? Math.min(st, X.o[k]) : Math.max(st, X.o[k]); why = 'stop'; break; } if (side > 0 ? X.h[k] >= tg : X.l[k] <= tg) { x = side > 0 ? Math.max(tg, X.o[k]) : Math.min(tg, X.o[k]); why = 'objectif'; break; } }
    if (x === null) { k = Math.min(X.n - 1, P.i + H); x = X.c[k]; }
    const ret = side * (x / e - 1) - 2 * COST; T.push({ t: P.t, ret, R: ret / (p.sl * a / e), why }); busyUntil = k;
  }
  const n = T.length, m = n ? T.reduce((s, x) => s + x.ret, 0) / n : 0, sd = n > 1 ? Math.sqrt(T.reduce((s, x) => s + (x.ret - m) ** 2, 0) / (n - 1)) : 0;
  return { n, win: n ? T.filter(x => x.ret > 0).length / n : 0, avgR: n ? T.reduce((s, x) => s + x.R, 0) / n : 0, tot: T.reduce((s, x) => s + x.ret, 0), t: sd > 0 ? m / sd * Math.sqrt(n) : 0, tp: n ? T.filter(x => x.why === 'objectif').length / n : 0 };
}

const SETS = [['BTCUSDT-4h', '4h', 1], ['BTCUSDT-1h', '1h', 3], ['ETHUSDT-1h', '1h ETH', 3], ['BTCUSDT-15m', '15m', 12]];
const HS = [5, 10, 20];
const md = [], P1 = (v) => (v * 100).toFixed(1) + ' %', d = (s) => new Date(s * 1000).toISOString().slice(0, 10);
const all = [];
for (const [file, tfl, stride] of SETS) {
  if (!fs.existsSync(path.join(DIR, file + '.csv'))) continue;
  const X = load(file);
  for (const H of HS) {
    const t0 = Date.now(), L = study(X, H, stride), cal = L.filter(x => x.t < SPLIT), hold = L.filter(x => x.t >= SPLIT);
    const grid = []; for (const rule of ['consensus', 'sélecteur', 'moyenne pondérée']) for (const thr of rule === 'consensus' ? [0] : rule === 'sélecteur' ? [0.1, 0.2, 0.3] : [0.2, 0.5, 1]) for (const sl of [1.5, 2.5, 4]) for (const tp of [1, 1.5, 2.5]) grid.push({ rule, thr, sl, tp });
    let best = null, bs = -Infinity; grid.forEach(p => { const r = backtest(X, cal, H, p); if (r.n >= 40 && r.t > bs) { bs = r.t; best = p; } });
    const bh = best ? backtest(X, hold, H, best) : null, bc = best ? backtest(X, cal, H, best) : null;
    let rnd = null; if (best) { const R = []; for (let q = 0; q < 200; q++) R.push(backtest(X, hold, H, best, rng).tot); R.sort((a, b) => a - b); rnd = { med: R[100], pct: R.filter(v => v < bh.tot).length / R.length }; }
    const def = { rule: 'consensus', thr: 0, sl: 2.5, tp: 1.5 }, dh = backtest(X, hold, H, def), dc = backtest(X, cal, H, def);
    all.push({ file, tfl, H, n: L.length, cal: evalPts(cal), hold: evalPts(hold), best, bc, bh, rnd, dc, dh });
    console.error(`${file} H=${H} : ${L.length} points, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
}
fs.writeFileSync(OUT.replace(/\.md$/, '.json'), JSON.stringify(all));
md.push('# Les 3 scénarios du mode projection : cohérence, sélection, trading en swing\n');
md.push(`Archives Binance spot. Reproduction du calcul du mode projection (indicateurs par défaut + Fibonacci, 60 voisins, 3 groupes). Résultats **hors échantillon** (à partir du ${d(SPLIT)}) sauf mention contraire. Généré par \`study/scenarios_research.js\`.\n`);
md.push('## 1. Cohérence : la réalité ressemble-t-elle à l’un des 3 scénarios ?\n');
md.push('*Placebo* : 3 scénarios construits exactement de la même façon, mais à partir de 60 situations passées tirées au hasard, sans regarder les indicateurs.\n');
md.push('| Marché | Horizon | Points | Erreur du scénario le plus proche (ATR) | idem placebo | Réalité entre le scénario haut et le bas | idem placebo |'); md.push('|---|---|---|---|---|---|---|');
all.forEach(r => md.push(`| ${r.tfl} | ${r.H} | ${r.hold.n} | ${r.hold.rm.toFixed(2)} | ${r.hold.rmP.toFixed(2)} | ${P1(r.hold.inR)} | ${P1(r.hold.inP)} |`));
md.push('\n## 2. Lequel se réalise ?\n');
md.push('| Marché | Horizon | Haut / médian / bas le plus proche | Le plus probable est le bon | Sélecteur appris | Toujours parier sur la classe la plus fréquente |'); md.push('|---|---|---|---|---|---|');
all.forEach(r => md.push(`| ${r.tfl} | ${r.H} | ${r.hold.cls.map(v => (v * 100).toFixed(0)).join(' / ')} % | ${P1(r.hold.maxP)} | ${P1(r.hold.selAcc)} | ${P1(r.hold.maj)} |`));
md.push('\n## 3. Le sens à l’horizon\n');
md.push('AUC : 0,5 = hasard, 0,55 = faible mais exploitable si les frais sont petits devant le mouvement, ≥ 0,6 = fort. *Consensus* = les 3 scénarios finissent du même côté.\n');
md.push('| Marché | Horizon | Hausse réelle | AUC prob. de hausse | AUC placebo | AUC moyenne pondérée | AUC sélecteur | Consensus : fréquence → sens juste | Placebo : fréquence → sens juste |'); md.push('|---|---|---|---|---|---|---|---|---|');
all.forEach(r => { const h = r.hold; md.push(`| ${r.tfl} | ${r.H} | ${P1(h.up)} | ${h.aucPUp.toFixed(3)} | ${h.aucPUpP.toFixed(3)} | ${h.aucWm.toFixed(3)} | ${h.aucSel.toFixed(3)} | ${P1(h.consF)} → ${P1(h.consHit)} | ${P1(h.consPF)} → ${P1(h.consPHit)} |`); });
md.push('\n## 4. Trading en swing dans le sens du scénario\n');
md.push('Un trade à la fois, entrée à la clôture, stop large et objectif modeste en ATR, sortie à l’horizon ; frais + glissement 0,07 % par côté. *Par défaut* : consensus des 3 scénarios, stop 2,5 ATR, objectif 1,5 ATR (fixé à l’avance). *Optimisée* : meilleure règle de la calibration (consensus, sélecteur ou moyenne pondérée × seuils × stop × objectif).\n');
const fb = (b) => !b || !b.n ? '—' : `${b.n} · ${(b.win * 100).toFixed(0)} % gagnants · ${b.avgR >= 0 ? '+' : ''}${b.avgR.toFixed(3)} R · total ${(b.tot * 100).toFixed(1)} % · t ${b.t.toFixed(2)}`;
md.push('| Marché | Horizon | Par défaut, calibration | Par défaut, hors échantillon | Règle optimisée | Optimisée, calibration | Optimisée, hors échantillon | Hasard (même instants) : médiane, part battue |'); md.push('|---|---|---|---|---|---|---|---|');
all.forEach(r => md.push(`| ${r.tfl} | ${r.H} | ${fb(r.dc)} | ${fb(r.dh)} | ${r.best ? `${r.best.rule}${r.best.thr ? ' ≥ ' + r.best.thr : ''}, stop ${r.best.sl}, obj. ${r.best.tp} ATR` : '—'} | ${fb(r.bc)} | ${fb(r.bh)} | ${r.rnd ? (r.rnd.med * 100).toFixed(1) + ' %, ' + P1(r.rnd.pct) : '—'} |`));
fs.writeFileSync(OUT, md.join('\n') + '\n');
console.error('rapport : ' + OUT);
