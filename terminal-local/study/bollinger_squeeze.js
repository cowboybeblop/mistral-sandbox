/* Compression des bandes de Bollinger (« squeeze ») : annonce-t-elle un mouvement, peut-on en prévoir le sens, et est-ce tradable ?
   Comparaison petites cryptos (faible volume) / grosses cryptos.
   Usage : node study/bollinger_squeeze.js <dossier des CSV SYMBOLE-1h.csv / SYMBOLE-4h.csv> [frais % petites = 0.1] [frais % grosses = 0.05]

   Squeeze : la largeur des bandes (20 × 2, en % du prix) passe sous le centile p de ses 250 dernières valeurs (p = 5, 10 ou 20 %) ; on garde la 1re bougie
   de chaque compression (pas de nouvel événement tant que la largeur n'est pas repassée au-dessus du centile 50).
   1. Mouvement qui suit : plus grande amplitude (haut − bas) des 20 bougies suivantes, en ATR au moment du squeeze, comparée à des instants au hasard.
   2. Sens : quel côté des bandes est cassé en premier (1re clôture hors bande dans les 50 bougies) ; on teste plusieurs prédicteurs connus au moment du squeeze.
   3. Trades : (a) on attend la cassure après un squeeze et on suit (stop de l'autre côté de la bougie + 0,5 ATR, sortie au retour à la moyenne, 40 bougies max),
      comparé aux mêmes cassures sans squeeze ; (b) on anticipe à la clôture du squeeze dans le sens du prédicteur, stop au-delà de la bande opposée.
   Calibration avant juillet 2024 / après. */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const DIR = process.argv[2], COST_S = (+(process.argv[3] || 0.1)) / 100, COST_L = (+(process.argv[4] || 0.05)) / 100, SPLIT = Date.UTC(2024, 6, 1) / 1000, OUT = path.join(__dirname, '..', 'docs', 'BOLLINGER_SQUEEZE.md');
const nn = Number.isFinite; let seed = 3; const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const sma = (a, p) => { const o = new Array(a.length).fill(NaN); let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= p) s -= a[i - p]; if (i >= p - 1) o[i] = s / p; } return o; };
function rsi(c, p) { const o = new Array(c.length).fill(NaN); let g = 0, l = 0; for (let i = 1; i < c.length; i++) { const d = c[i] - c[i - 1]; if (i <= p) { g += Math.max(d, 0) / p; l += Math.max(-d, 0) / p; } else { g = (g * (p - 1) + Math.max(d, 0)) / p; l = (l * (p - 1) + Math.max(-d, 0)) / p; } if (i >= p) o[i] = l ? 100 - 100 / (1 + g / l) : 100; } return o; }
function load(f) {
  const r = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0);
  const X = { f, t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]), v: r.map(x => x[5]), tb: r.map(x => x[6]) }; X.n = X.c.length;
  X.atr = ST.atr(X.h, X.l, X.c, 14); X.B = ST.bands(X.c, 20, 2); X.bw = X.c.map((_, i) => nn(X.B.up[i]) ? (X.B.up[i] - X.B.lo[i]) / X.B.mid[i] : NaN); X.s50 = sma(X.c, 50); X.rsi = rsi(X.c, 14);
  X.qv = X.c.reduce((s, c, i) => s + c * X.v[i], 0) / X.n * (f.includes('-4h') ? 6 : 24);   // volume moyen en $ par jour
  return X;
}
/* centile glissant de la largeur (250 bougies) : rang de bw[i] parmi les 250 précédentes */
function pct(X, i) { let below = 0, n = 0; for (let k = i - 250; k < i; k++) if (nn(X.bw[k])) { n++; if (X.bw[k] < X.bw[i]) below++; } return n ? below / n : NaN; }
function squeezes(X, p) {
  const E = []; let armed = true;
  for (let i = 300; i < X.n - 61; i++) { if (!nn(X.bw[i]) || !(X.atr[i] > 0)) continue; const q = pct(X, i); if (q > 0.5) armed = true; if (armed && q <= p) { E.push(i); armed = false; } }
  return E;
}
function firstBreak(X, i) { for (let k = i + 1; k <= Math.min(X.n - 1, i + 50); k++) { if (X.c[k] > X.B.up[k]) return { k, s: 1 }; if (X.c[k] < X.B.lo[k]) return { k, s: -1 }; } return null; }
const PRED = {
  'Tendance : clôture au-dessus de la SMA 50': (X, i) => Math.sign(X.c[i] - X.s50[i]),
  'Pente de la SMA 50 (10 bougies)': (X, i) => Math.sign(X.s50[i] - X.s50[i - 10]),
  'Position dans les bandes (%B > 50 %)': (X, i) => Math.sign(X.c[i] - X.B.mid[i]),
  'RSI 14 > 50': (X, i) => Math.sign(X.rsi[i] - 50),
  'Mouvement des 20 bougies précédentes': (X, i) => Math.sign(X.c[i] - X.c[i - 20]),
  'Flux acheteur pendant la compression (10 bougies)': (X, i) => { let b = 0, v = 0; for (let k = i - 9; k <= i; k++) { b += X.tb[k]; v += X.v[k]; } return v > 0 ? Math.sign(b / v - 0.5) : 0; },
  'Volume en baisse puis bougie verte': (X, i) => Math.sign(X.c[i] - X.o[i])
};
function contTrade(X, i, s, cost) {   // continuation depuis la clôture i dans le sens s
  const px = X.c[i], a = X.atr[i], sl = (s > 0 ? X.l[i] : X.h[i]) - s * 0.5 * a;
  for (let k = i + 1; k <= Math.min(X.n - 1, i + 40); k++) { if (s > 0 ? X.l[k] <= sl : X.h[k] >= sl) return (s * ((s > 0 ? Math.min(sl, X.o[k]) : Math.max(sl, X.o[k])) / px - 1) - 2 * cost) / (a / px); if (s > 0 ? X.c[k] < X.B.mid[k] : X.c[k] > X.B.mid[k]) return (s * (X.c[k] / px - 1) - 2 * cost) / (a / px); }
  return (s * (X.c[Math.min(X.n - 1, i + 40)] / px - 1) - 2 * cost) / (a / px);
}
function anticipTrade(X, i, s, cost) {   // entrée à la clôture du squeeze ; stop 0,5 ATR au-delà de la bande opposée ; une fois la cassure faite dans notre sens, sortie au retour à la moyenne
  const px = X.c[i], a = X.atr[i], sl = (s > 0 ? X.B.lo[i] : X.B.up[i]) - s * 0.5 * a; let broke = false;
  for (let k = i + 1; k <= Math.min(X.n - 1, i + 60); k++) {
    if (s > 0 ? X.l[k] <= sl : X.h[k] >= sl) return (s * ((s > 0 ? Math.min(sl, X.o[k]) : Math.max(sl, X.o[k])) / px - 1) - 2 * cost) / (a / px);
    if (s > 0 ? X.c[k] > X.B.up[k] : X.c[k] < X.B.lo[k]) broke = true;
    if (s > 0 ? X.c[k] < X.B.lo[k] : X.c[k] > X.B.up[k]) return (s * (X.c[k] / px - 1) - 2 * cost) / (a / px);   // cassure dans l'autre sens : on sort
    if (broke && (s > 0 ? X.c[k] < X.B.mid[k] : X.c[k] > X.B.mid[k])) return (s * (X.c[k] / px - 1) - 2 * cost) / (a / px);
  }
  return (s * (X.c[Math.min(X.n - 1, i + 60)] / px - 1) - 2 * cost) / (a / px);
}
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (s) => s.n ? `${s.n} · ${(s.m >= 0 ? '+' : '') + s.m.toFixed(3)} R · t ${s.t.toFixed(1)}` : '—', pc = (v) => (v * 100).toFixed(1) + ' %';
/* ---------- programme ---------- */
const files = fs.readdirSync(DIR).filter(f => /^[A-Z0-9]+-(1h|4h)\.csv$/.test(f));
const DATA = files.map(load), SMALL_LIMIT = 50e6;   // moins de 50 M$ échangés par jour en moyenne = « faible volume »
const L = ['# Compression des bandes de Bollinger (squeeze)\n', `Archives Binance spot, ${DATA.length} séries. *Faible volume* : moins de 50 M$ échangés par jour en moyenne (${DATA.filter(X => X.qv < SMALL_LIMIT).map(X => X.f.replace('.csv', '')).filter(f => f.endsWith('1h')).map(f => f.replace('-1h', '')).join(', ')}) ; *gros volume* : les autres. Frais + glissement : ${(COST_S * 100).toFixed(2)} % par côté sur les petites, ${(COST_L * 100).toFixed(2)} % sur les grosses. Script : \`study/bollinger_squeeze.js\`.\n`];
for (const tf of ['1h', '4h']) for (const P of [0.05, 0.1, 0.2]) {
  const groups = { 'Faible volume': DATA.filter(X => X.f.endsWith(tf + '.csv') && X.qv < SMALL_LIMIT), 'Gros volume': DATA.filter(X => X.f.endsWith(tf + '.csv') && X.qv >= SMALL_LIMIT) };
  L.push(`\n## ${tf} — squeeze = largeur sous le centile ${P * 100} % de ses 250 dernières valeurs\n`);
  const rowsA = [], rowsB = [], rowsC = [];
  for (const [g, XS] of Object.entries(groups)) {
    if (!XS.length) continue; const cost = g === 'Faible volume' ? COST_S : COST_L;
    let ev = [], ampS = [], ampR = [], brk = 0, nB = 0; const pr = {}; Object.keys(PRED).forEach(k => pr[k] = { cal: [0, 0], hold: [0, 0] });
    const ctl = {}, antiR = {}; Object.keys(PRED).forEach(k => { ctl[k] = [0, 0]; antiR[k] = { cal: [], hold: [] }; });
    const tradeSq = { cal: [], hold: [] }, tradeAll = { cal: [], hold: [] }, anti = {}; Object.keys(PRED).forEach(k => anti[k] = { cal: [], hold: [] });
    XS.forEach(X => {
      const E = squeezes(X, P), Eset = new Set();
      E.forEach(i => {
        const per = X.t[i] < SPLIT ? 'cal' : 'hold', a = X.atr[i]; let hi = -Infinity, lo = Infinity; for (let k = i + 1; k <= i + 20; k++) { hi = Math.max(hi, X.h[k]); lo = Math.min(lo, X.l[k]); } ampS.push((hi - lo) / a);
        const j = 300 + Math.floor(rng() * (X.n - 400)); if (X.atr[j] > 0) { let h2 = -Infinity, l2 = Infinity; for (let k = j + 1; k <= j + 20; k++) { h2 = Math.max(h2, X.h[k]); l2 = Math.min(l2, X.l[k]); } ampR.push((h2 - l2) / X.atr[j]); }
        const b = firstBreak(X, i); nB++; if (!b) return; brk++; Eset.add(b.k);
        Object.entries(PRED).forEach(([k, fn]) => { const s = fn(X, i); if (!s) return; pr[k][per][1]++; if (s === b.s) pr[k][per][0]++; anti[k][per].push(anticipTrade(X, i, s, cost)); });
        tradeSq[per].push(contTrade(X, b.k, b.s, cost));
        /* témoin : un instant pris au hasard dans la même série, hors compression (centile > 50 %) */
        for (let tries = 0; tries < 20; tries++) { const r = 300 + Math.floor(rng() * (X.n - 400)); if (!(X.atr[r] > 0) || !(pct(X, r) > 0.5)) continue; const br = firstBreak(X, r); if (!br) break; const pr2 = X.t[r] < SPLIT ? 'cal' : 'hold';
          Object.entries(PRED).forEach(([k, fn]) => { const s = fn(X, r); if (!s) return; ctl[k][1]++; if (s === br.s) ctl[k][0]++; antiR[k][pr2].push(anticipTrade(X, r, s, cost)); }); break; }
      });
      for (let i = 300; i < X.n - 41; i++) { if (!(X.atr[i] > 0) || !nn(X.B.up[i - 1]) || Eset.has(i)) continue; const s = X.c[i] > X.B.up[i] && X.c[i - 1] <= X.B.up[i - 1] ? 1 : X.c[i] < X.B.lo[i] && X.c[i - 1] >= X.B.lo[i - 1] ? -1 : 0; if (s) tradeAll[X.t[i] < SPLIT ? 'cal' : 'hold'].push(contTrade(X, i, s, cost)); }
      ev = ev.concat(E);
    });
    const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
    rowsA.push(`| ${g} | ${ampS.length} | ${med(ampS).toFixed(2)} ATR | ${med(ampR).toFixed(2)} ATR | ×${(med(ampS) / med(ampR)).toFixed(2)} | ${pc(brk / nB)} |`);
    Object.keys(PRED).forEach(k => { const c = pr[k].cal, h = pr[k].hold, ci = (x) => x[1] ? 1.96 * Math.sqrt((x[0] / x[1]) * (1 - x[0] / x[1]) / x[1]) : 0;
      rowsB.push(`| ${g} | ${k} | ${c[1] ? pc(c[0] / c[1]) + ' ± ' + (ci(c) * 100).toFixed(1) : '—'} (${c[1]}) | ${h[1] ? pc(h[0] / h[1]) + ' ± ' + (ci(h) * 100).toFixed(1) : '—'} (${h[1]}) | ${ctl[k][1] ? pc(ctl[k][0] / ctl[k][1]) : '—'} | ${fR(S(anti[k].cal))} | ${fR(S(anti[k].hold))} | ${fR(S(antiR[k].cal.concat(antiR[k].hold)))} |`); });
    rowsC.push(`| ${g} | ${fR(S(tradeSq.cal))} | ${fR(S(tradeSq.hold))} | ${fR(S(tradeAll.cal))} | ${fR(S(tradeAll.hold))} |`);
  }
  L.push('### 1. Un mouvement suit-il ?\n', '| Groupe | Squeezes | Amplitude des 20 bougies suivantes (médiane) | Instants au hasard | Rapport | Cassure d’un côté dans les 50 bougies |', '|---|---|---|---|---|---|', ...rowsA);
  L.push('\n### 2. Peut-on prévoir le côté de la cassure ?\n', '*Part des squeezes où le prédicteur annonçait le bon côté (± intervalle à 95 %), avant juillet 2024 puis après ; et le trade « anticipé » (entrée au squeeze dans le sens du prédicteur). Le témoin applique le même prédicteur à des instants au hasard hors compression : s’il fait aussi bien, ce n’est pas la compression qui informe.*\n', '| Groupe | Prédicteur | Bon côté, calibration | Bon côté, après | Témoin hors compression | Trade anticipé, calibration | Trade anticipé, après | Même trade hors compression (toute la période) |', '|---|---|---|---|---|---|---|---|', ...rowsB);
  L.push('\n### 3. Attendre la cassure puis suivre\n', '| Groupe | Cassure après squeeze : calibration | après | Toutes les autres cassures : calibration | après |', '|---|---|---|---|---|', ...rowsC);
}
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
