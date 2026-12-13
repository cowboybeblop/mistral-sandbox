/* Anatomie des sorties de Bollinger et « double trade » :
   1. On suit la sortie (continuation) jusqu'au sommet, 2. au signal de sommet on clôture et on repart dans l'autre sens vers la moyenne des bandes.
   Usage : node study/bollinger_episodes.js <dossier des CSV> [frais % par côté = 0.05]

   Épisode : de la 1re clôture hors bande (sens s) jusqu'à la 1re clôture de l'autre côté de la moyenne des bandes (au plus 60 bougies).
   Sommet : plus haut (ou plus bas si s < 0) de l'épisode.
   Partie A — description : durée hors bande, délai du sommet, ampleur, Fibonacci (extension de la dernière jambe ZigZag), indicateurs au sommet
             comparés aux autres bougies de l'épisode.
   Partie B — signaux de sommet (causaux, connus à la clôture) et trades :
     « retour » seul : à la clôture du signal, trade inverse, objectif la moyenne des bandes, stop 0,5 ATR au-delà du sommet atteint, max 20 bougies ;
     « double trade » : trade 1 = continuation clôturé au signal (au lieu de la moyenne) + trade 2 = retour ci-dessus ;
     comparé à la continuation seule (sortie au passage de la moyenne) et à un témoin au hasard. */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js');
const DIR = process.argv[2], COST = (+(process.argv[3] || 0.05)) / 100, OUT = path.join(__dirname, '..', 'docs', 'BOLLINGER_EPISODES.md');
let seed = 5; const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const nn = Number.isFinite;
function load(f) {
  const r = fs.readFileSync(path.join(DIR, f + '.csv'), 'utf8').trim().split('\n').map(l => l.split(',').map(Number));
  const X = { t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]), v: r.map(x => x[5]) }; X.n = X.c.length;
  X.atr = IND.atr(X.h, X.l, X.c, 14); X.rsi = IND.rsi(X.c, 14); const m = IND.macd(X.c, 12, 26, 9); X.hist = m.hist; X.vsma = IND.sma(X.v, 20);
  X.zz = IND.zigzag(X.h, X.l, X.atr.map(v => nn(v) ? 3 * v : null)).filter(p => !p.pending && p.conf !== undefined);
  return X;
}
const FIB = [1, 1.272, 1.414, 1.618, 2, 2.618];
/* dernière jambe ZigZag confirmée avant i, dans le sens s : A (départ) → B (arrivée) */
function lastLeg(X, i, s) { let a = null, b = null; for (let k = X.zz.length - 1; k > 0; k--) { const p = X.zz[k]; if (p.conf > i) continue; const q = X.zz[k - 1]; if (s > 0 ? (q.type === 'L' && p.type === 'H') : (q.type === 'H' && p.type === 'L')) { a = q.price; b = p.price; break; } } return a === null ? null : { a, b }; }
function episodes(X, mult) {
  const bb = IND.bbands(X.c, 20, mult), E = [];
  for (let i = 130; i < X.n - 62; i++) {
    if (!(X.atr[i] > 0) || !nn(bb.up[i - 1])) continue;
    const s = X.c[i] > bb.up[i] && X.c[i - 1] <= bb.up[i - 1] ? 1 : X.c[i] < bb.lo[i] && X.c[i - 1] >= bb.lo[i - 1] ? -1 : 0; if (!s) continue;
    let end = Math.min(X.n - 1, i + 60), top = i, out = 0, stillOut = true;
    for (let k = i + 1; k <= Math.min(X.n - 1, i + 60); k++) { if (s > 0 ? X.h[k] > X.h[top] : X.l[k] < X.l[top]) top = k; if (s > 0 ? X.c[k] < bb.mid[k] : X.c[k] > bb.mid[k]) { end = k; break; } }
    for (let k = i; k <= end; k++) { const o = s > 0 ? X.c[k] > bb.up[k] : X.c[k] < bb.lo[k]; if (o && stillOut) out++; else stillOut = false; }
    E.push({ i, s, end, top, out, bb });
    i = end;   // épisodes sans chevauchement
  }
  return { E, bb };
}
const med = (a) => { const s = a.filter(nn).slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; }, mean = (a) => { const b = a.filter(nn); return b.reduce((x, y) => x + y, 0) / (b.length || 1); };
const pc = (v) => (v * 100).toFixed(0) + ' %', f2 = (v) => (v >= 0 ? '+' : '') + v.toFixed(2);
/* ---------- partie B : signaux de sommet ---------- */
const SIGNALS = {
  'Re-entrée dans les bandes (clôture de nouveau à l’intérieur)': (X, e, k) => { const bb = e.bb; return e.s > 0 ? X.c[k] < bb.up[k] && X.c[k - 1] >= bb.up[k - 1] : X.c[k] > bb.lo[k] && X.c[k - 1] <= bb.lo[k - 1]; },
  'Bougie de retournement (couleur opposée, mèche ≥ 50 % côté sommet)': (X, e, k) => { const r = X.h[k] - X.l[k]; if (!(r > 0)) return false; return e.s > 0 ? X.c[k] < X.o[k] && (X.h[k] - Math.max(X.o[k], X.c[k])) / r >= 0.5 : X.c[k] > X.o[k] && (Math.min(X.o[k], X.c[k]) - X.l[k]) / r >= 0.5; },
  'RSI repasse sous 70 (au-dessus de 30 pour une baisse)': (X, e, k) => e.s > 0 ? X.rsi[k] < 70 && X.rsi[k - 1] >= 70 : X.rsi[k] > 30 && X.rsi[k - 1] <= 30,
  'Histogramme MACD qui se retourne (2 baisses de suite)': (X, e, k) => e.s > 0 ? X.hist[k] < X.hist[k - 1] && X.hist[k - 1] < X.hist[k - 2] : X.hist[k] > X.hist[k - 1] && X.hist[k - 1] > X.hist[k - 2],
  'Recul de 1 ATR depuis le meilleur prix (clôture)': (X, e, k, best) => e.s > 0 ? X.c[k] <= best - X.atr[e.i] : X.c[k] >= best + X.atr[e.i],
  'Bougie de climax (volume ≥ 2 × la moyenne et mèche côté sommet ≥ 40 %)': (X, e, k) => { const r = X.h[k] - X.l[k]; if (!(r > 0) || !(X.v[k] >= 2 * X.vsma[k])) return false; return (e.s > 0 ? X.h[k] - Math.max(X.o[k], X.c[k]) : Math.min(X.o[k], X.c[k]) - X.l[k]) / r >= 0.4; },
  'Extension Fibonacci 1,618 atteinte puis clôture en recul': (X, e, k, best, leg) => { if (!leg) return false; const lvl = leg.a + (leg.b - leg.a) * 1.618; return e.s > 0 ? best >= lvl && X.c[k] < X.o[k] : best <= lvl && X.c[k] > X.o[k]; }
};
function run(X, e, cost, sigFn) {
  /* trade 1 : continuation, clôturé au signal (ou au passage de la moyenne / stop) ; trade 2 : retour vers la moyenne depuis le signal */
  const s = e.s, bb = e.bb, px = X.c[e.i], a = X.atr[e.i], stop1 = (s > 0 ? X.l[e.i] : X.h[e.i]) - s * 0.5 * a, leg = lastLeg(X, e.i, s); let best = px, t1 = null, sigK = -1;
  for (let k = e.i + 1; k <= Math.min(X.n - 1, e.i + 40); k++) {
    if (s > 0 ? X.l[k] <= stop1 : X.h[k] >= stop1) { t1 = { x: s > 0 ? Math.min(stop1, X.o[k]) : Math.max(stop1, X.o[k]), k, why: 'stop' }; break; }
    best = s > 0 ? Math.max(best, X.h[k]) : Math.min(best, X.l[k]);
    if (sigFn && k >= e.i + 1 && sigFn(X, e, k, best, leg) && s * (X.c[k] - px) > 0) { t1 = { x: X.c[k], k, why: 'signal' }; sigK = k; break; }
    if (s > 0 ? X.c[k] < bb.mid[k] : X.c[k] > bb.mid[k]) { t1 = { x: X.c[k], k, why: 'moyenne' }; break; }
  }
  if (!t1) { const k = Math.min(X.n - 1, e.i + 40); t1 = { x: X.c[k], k, why: 'durée' }; }
  const r1 = (s * (t1.x / px - 1) - 2 * cost) / (a / px);
  let r2 = null;
  if (sigK > 0) {   // trade 2 : sens inverse, objectif la moyenne des bandes au moment du signal, stop au-delà du meilleur prix
    const q = -s, p2 = X.c[sigK], tg = bb.mid[sigK], st2 = best + s * 0.5 * a;
    if (q * (tg - p2) > 0) { let x = null; for (let k = sigK + 1; k <= Math.min(X.n - 1, sigK + 20) && x === null; k++) { if (q > 0 ? X.l[k] <= st2 : X.h[k] >= st2) x = q > 0 ? Math.min(st2, X.o[k]) : Math.max(st2, X.o[k]); else if (q > 0 ? X.h[k] >= tg : X.l[k] <= tg) x = tg; }
      if (x === null) x = X.c[Math.min(X.n - 1, sigK + 20)]; r2 = (q * (x / p2 - 1) - 2 * cost) / (a / px); }
  }
  return { r1, r2, t: X.t[e.i], why: t1.why };
}
const S = (v) => { const a = v.filter(nn), n = a.length; if (!n) return { n: 0, m: NaN, t: 0, win: NaN }; const m = a.reduce((x, y) => x + y, 0) / n, sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0, win: a.filter(x => x > 0).length / n }; };
const fS = (s) => s.n ? `${s.n} · ${pc(s.win)} · ${f2(s.m)} R · t ${s.t.toFixed(1)}` : '—';
const L = ['# Anatomie des sorties de Bollinger et « double trade »\n', `Frais ${(COST * 100).toFixed(2).replace('.', ',')} % par côté. Gains en R = ATR à l’entrée. Script : \`study/bollinger_episodes.js\`.\n`];
for (const f of ['BTCUSDT-4h', 'ETHUSDT-4h', 'BTCUSDT-1h', 'ETHUSDT-1h'].filter(f => fs.existsSync(path.join(DIR, f + '.csv')))) {
  const X = load(f);
  for (const mult of [2, 2.5]) {
    const { E } = episodes(X, mult); if (E.length < 30) continue;
    L.push(`\n## ${f} — bandes 20 × ${mult} (${E.length} épisodes)\n`);
    /* ---- A. description ---- */
    const dTop = E.map(e => e.top - e.i), dur = E.map(e => e.end - e.i), amp = E.map(e => e.s * ((e.s > 0 ? X.h[e.top] : X.l[e.top]) - X.c[e.i]) / X.atr[e.i]);
    const topBeyond = E.map(e => e.s * ((e.s > 0 ? X.h[e.top] : X.l[e.top]) - (e.s > 0 ? e.bb.up[e.top] : e.bb.lo[e.top])) / X.atr[e.i]);
    const hist = (arr, cuts) => cuts.map((c, k) => `${k ? cuts[k - 1] + '–' : '≤ '}${c}${k ? '' : ''} : ${pc(arr.filter(x => (k ? x > cuts[k - 1] : true) && x <= c).length / arr.length)}`).join(' · ') + ` · > ${cuts[cuts.length - 1]} : ${pc(arr.filter(x => x > cuts[cuts.length - 1]).length / arr.length)}`;
    L.push('### A. Ce qui se passe après la sortie\n',
      `- Clôtures consécutives hors bande : médiane **${med(E.map(e => e.out))}** (${hist(E.map(e => e.out), [1, 2, 3, 5])}).`,
      `- Le sommet arrive au bout de : médiane **${med(dTop)}** bougie(s) (${hist(dTop, [0, 1, 2, 4, 8])}). 0 = la bougie de sortie était déjà le sommet.`,
      `- Ampleur du sommet depuis la clôture de sortie : médiane **${med(amp).toFixed(2)} ATR**, moyenne ${mean(amp).toFixed(2)} ATR (${hist(amp.map(x => +x.toFixed(2)), [0.25, 0.5, 1, 2, 4])}).`,
      `- Au sommet, le prix dépasse la bande de : médiane ${med(topBeyond).toFixed(2)} ATR.`,
      `- Durée jusqu’au retour de l’autre côté de la moyenne : médiane ${med(dur)} bougies.`);
    /* Fibonacci : extension de la dernière jambe au sommet, comparée aux autres extrêmes de bougie de l'épisode */
    const near = (r) => FIB.some(F => Math.abs(r - F) <= 0.05), fibTop = [], fibOther = [];
    E.forEach(e => { const leg = lastLeg(X, e.i, e.s); if (!leg || leg.b === leg.a) return; const ext = (p) => (p - leg.a) / (leg.b - leg.a);
      fibTop.push(ext(e.s > 0 ? X.h[e.top] : X.l[e.top])); for (let k = e.i; k <= e.end; k++) if (k !== e.top) fibOther.push(ext(e.s > 0 ? X.h[k] : X.l[k])); });
    const fr = (a) => a.filter(r => r > 0.8 && r < 3).length ? a.filter(r => r > 0.8 && r < 3 && near(r)).length / a.filter(r => r > 0.8 && r < 3).length : NaN;
    L.push(`- **Fibonacci** (extension de la dernière jambe ZigZag 3 ATR) : sommets à ±0,05 d’un niveau (1 ; 1,272 ; 1,414 ; 1,618 ; 2 ; 2,618) : **${pc(fr(fibTop))}**, contre ${pc(fr(fibOther))} pour les autres extrêmes de bougie des mêmes épisodes. Extension médiane au sommet : ${med(fibTop).toFixed(2)}.`);
    /* indicateurs au sommet vs autres bougies de l'épisode */
    const ind = (fn) => { const a = [], b = []; E.forEach(e => { for (let k = e.i; k <= e.end; k++) (k === e.top ? a : b).push(fn(e, k)); }); return [mean(a), mean(b)]; };
    const rows = [['RSI 14 (vu dans le sens du mouvement)', (e, k) => e.s > 0 ? X.rsi[k] : 100 - X.rsi[k]], ['Volume / moyenne 20', (e, k) => X.v[k] / X.vsma[k]], ['Mèche côté sommet / amplitude', (e, k) => { const r = X.h[k] - X.l[k]; return r > 0 ? (e.s > 0 ? X.h[k] - Math.max(X.o[k], X.c[k]) : Math.min(X.o[k], X.c[k]) - X.l[k]) / r : NaN; }], ['Distance à la bande (ATR)', (e, k) => e.s * (X.c[k] - (e.s > 0 ? e.bb.up[k] : e.bb.lo[k])) / X.atr[k]], ['Histogramme MACD (sens du mouvement, / ATR)', (e, k) => e.s * X.hist[k] / X.atr[k]]];
    L.push('\n| Indicateur | À la bougie du sommet | Autres bougies de l’épisode |', '|---|---|---|');
    rows.forEach(([nm, fn]) => { const [a, b] = ind(fn); L.push(`| ${nm} | ${a.toFixed(2)} | ${b.toFixed(2)} |`); });
    /* ---- B. trades ---- */
    const base = E.map(e => run(X, e, COST, null)), r1base = S(base.map(x => x.r1));
    const tw = []; E.forEach(e => { for (let q = 0; q < 2; q++) { const j = 150 + Math.floor(rng() * (X.n - 220)); if (X.atr[j] > 0) { const ee = Object.assign({}, e, { i: j, s: rng() < 0.5 ? 1 : -1 }); tw.push(run(X, ee, COST, null).r1); } } });
    L.push('\n### B. Trades\n', `Continuation seule (sortie au passage de la moyenne) : **${fS(r1base)}** · témoin (entrées au hasard) : ${fS(S(tw))}\n`,
      '| Signal de sommet | Trade 1 clôturé au signal | Trade 2 « retour vers la moyenne » seul | Double trade (1 + 2) par épisode | Double trade − continuation seule | Avant 2024-07 / après (double) |', '|---|---|---|---|---|---|');
    for (const [nm, fn] of Object.entries(SIGNALS)) {
      const R = E.map(e => run(X, e, COST, fn)), r1 = S(R.map(x => x.r1)), r2 = S(R.map(x => x.r2)), dbl = R.map(x => x.r1 + (x.r2 || 0)), diff = dbl.map((v, k) => v - base[k].r1);
      const cut = Date.UTC(2024, 6, 1) / 1000, sp = (fl) => S(dbl.filter((_, k) => fl(R[k].t)));
      L.push(`| ${nm} | ${fS(r1)} | ${fS(r2)} | ${fS(S(dbl))} | ${f2(mean(diff))} R (t ${S(diff).t.toFixed(1)}) | ${f2(sp(t => t < cut).m)} / ${f2(sp(t => t >= cut).m)} R |`);
    }
  }
}
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
