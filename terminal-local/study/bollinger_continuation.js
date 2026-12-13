/* Trader l'« effet inverse » de Bollinger : à la 1re clôture hors des bandes, on suit le mouvement (continuation).
   Plusieurs façons de sortir, résultat année par année, comparé à un témoin (même sorties, entrées à des instants tirés au hasard,
   même proportion d'achats et de ventes). Frais 0,02 % par côté. Stop et objectif évalués sur les bougies (stop d'abord).
   Usage : node study/bollinger_continuation.js <dossier des CSV> */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js');
const DIR = process.argv[2], COST = (+(process.argv[3] || 0.02)) / 100, OUT = path.join(__dirname, '..', 'docs', process.argv[3] ? `BOLLINGER_CONTINUATION_frais${process.argv[3]}.md` : 'BOLLINGER_CONTINUATION.md');
let seed = 9; const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const load = (f) => { const r = fs.readFileSync(path.join(DIR, f + '.csv'), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)); const X = { t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]) }; X.n = X.c.length; X.atr = IND.atr(X.h, X.l, X.c, 14); return X; };
/* sorties : stop initial sous l'autre côté de la bougie de sortie (− 0,5 ATR) ; puis selon la règle */
const EXITS = {
  'Sortie au bout de 10 bougies': { hold: 10 },
  'Stop suiveur 2 ATR (à la clôture), max 40 bougies': { trail: 2, hold: 40 },
  'Stop suiveur 1 ATR (à la clôture), max 40 bougies': { trail: 1, hold: 40 },
  'Sortie quand le prix repasse la moyenne des bandes, max 40': { mid: true, hold: 40 },
  'Objectif 2 ATR / stop 1 ATR': { tp: 2, sl: 1, hold: 40 }
};
function trade(X, i, s, ex, mid) {
  const px = X.c[i], a = X.atr[i]; let sl = ex.sl ? px - s * ex.sl * a : (s > 0 ? X.l[i] : X.h[i]) - s * 0.5 * a; const tp = ex.tp ? px + s * ex.tp * a : 0; let best = px;
  for (let k = i + 1; k <= Math.min(X.n - 1, i + ex.hold); k++) {
    if (s > 0 ? X.l[k] <= sl : X.h[k] >= sl) return fin(s > 0 ? Math.min(sl, X.o[k]) : Math.max(sl, X.o[k]), k);
    if (tp && (s > 0 ? X.h[k] >= tp : X.l[k] <= tp)) return fin(tp, k);
    best = s > 0 ? Math.max(best, X.h[k]) : Math.min(best, X.l[k]);
    if (ex.trail) { const v = best - s * ex.trail * a; if (s * (v - sl) > 0) sl = v; if (s > 0 ? X.c[k] <= sl : X.c[k] >= sl) return fin(X.c[k], k); }
    if (ex.mid && mid[k] && (s > 0 ? X.c[k] < mid[k] : X.c[k] > mid[k])) return fin(X.c[k], k);
  }
  return fin(X.c[Math.min(X.n - 1, i + ex.hold)], Math.min(X.n - 1, i + ex.hold));
  function fin(x, k) { return { t: X.t[i], end: k, ret: s * (x / px - 1) - 2 * COST, R: (s * (x / px - 1) - 2 * COST) / (a / px) }; }
}
const st = (T) => { const n = T.length; if (!n) return null; const m = T.reduce((a, x) => a + x.R, 0) / n, sd = Math.sqrt(T.reduce((a, x) => a + (x.R - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0, win: T.filter(x => x.ret > 0).length / n, tot: T.reduce((a, x) => a + x.ret, 0) }; };
const L = ['# Bollinger : trader la continuation (l’« effet inverse »)\n', `Entrée à la 1re clôture hors des bandes, dans le sens de la sortie ; un trade à la fois ; frais ${(COST * 100).toFixed(2).replace('.', ',')} % par côté. Espérance en R = en ATR à l’entrée. *Témoin* : mêmes sorties, entrées à des instants tirés au hasard avec la même proportion d’achats et de ventes (retire la tendance de fond). Script : study/bollinger_continuation.js.\n`];
for (const f of ['BTCUSDT-4h', 'ETHUSDT-4h', 'BTCUSDT-1h', 'ETHUSDT-1h', 'BTCUSDT-15m'].filter(f => fs.existsSync(path.join(DIR, f + '.csv')))) {
  const X = load(f); L.push(`\n## ${f}\n`);
  for (const m of [2, 2.5, 3]) {
    const b = IND.bbands(X.c, 20, m), E = [];
    for (let i = 130; i < X.n - 41; i++) { if (!(X.atr[i] > 0) || !Number.isFinite(b.up[i - 1])) continue; if (X.c[i] > b.up[i] && X.c[i - 1] <= b.up[i - 1]) E.push([i, 1]); if (X.c[i] < b.lo[i] && X.c[i - 1] >= b.lo[i - 1]) E.push([i, -1]); }
    const years = [...new Set(X.t.map(t => new Date(t * 1000).getUTCFullYear()))].filter(y => y >= 2019);
    L.push(`### Bandes 20 × ${m} (${E.length} sorties des bandes)\n`, `| Sortie | Tout : trades · gagnants · espérance · t | Témoin | ${years.join(' | ')} |`, '|---|---|---|' + years.map(() => '---|').join(''));
    for (const [nm, ex] of Object.entries(EXITS)) {
      const T = [], W = []; let busy = -1; E.forEach(([i, s]) => { if (i <= busy) return; const r = trade(X, i, s, ex, b.mid); T.push(r); busy = r.end; });
      const up = T.length ? E.filter(e => e[1] > 0).length / E.length : 0.5; for (let q = 0; q < T.length * 3; q++) { const i = 130 + Math.floor(rng() * (X.n - 200)); if (X.atr[i] > 0) W.push(trade(X, i, rng() < up ? 1 : -1, ex, b.mid)); }
      const a = st(T), w = st(W), fy = (y) => { const s = st(T.filter(x => new Date(x.t * 1000).getUTCFullYear() === y)); return s ? `${s.m >= 0 ? '+' : ''}${s.m.toFixed(2)} (${s.n})` : '—'; };
      L.push(`| ${nm} | ${a.n} · ${(a.win * 100).toFixed(0)} % · ${a.m >= 0 ? '+' : ''}${a.m.toFixed(3)} R · t ${a.t.toFixed(2)} | ${w.m >= 0 ? '+' : ''}${w.m.toFixed(3)} R | ${years.map(fy).join(' | ')} |`);
    }
  }
}
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
