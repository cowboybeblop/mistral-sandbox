/* Compression puis cassure des bandes de Bollinger : la cassure qui sort d'une compression part-elle plus loin qu'une cassure ordinaire ?
   Événement : 1re clôture hors des bandes 20 × 2 (la précédente était dedans). On note, juste avant (bougie i−1), le rang de la largeur des bandes
   parmi ses 250 dernières valeurs (0 % = les bandes n'ont jamais été aussi serrées) et depuis combien de bougies elle est sous 20 %.
   Contrairement à study/bollinger_squeeze.js (une compression = un événement, à son début), ici chaque cassure compte, même après une fausse cassure.
   Mesures dans le sens de la cassure, entrée à la clôture de la cassure, stop initial de l'autre côté de la bougie + 0,5 ATR (= 1 R) :
     - excursion favorable maximale AVANT que le stop soit touché (en R et en %), sur 50 bougies ; part des cassures qui atteignent 3, 5, 10 R ;
     - trois façons de sortir (frais compris) : retour à la moyenne des bandes (règle actuelle), « laisser courir » (stop suiveur à 3 ATR sous le
       plus haut des clôtures, 100 bougies max), objectif fixe 3 R.
   Usage : node study/bollinger_compression_cassure.js <dossier des CSV SYMBOLE-1h.csv / SYMBOLE-4h.csv> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const DIR = process.argv[2], SPLIT = Date.UTC(2024, 6, 1) / 1000, OUT = path.join(__dirname, '..', 'docs', 'BOLLINGER_COMPRESSION_CASSURE.md');
const nn = Number.isFinite;
const BUCK = [['≤ 5 % (très serrées)', 0, 0.05], ['5 à 10 %', 0.05, 0.1], ['10 à 20 %', 0.1, 0.2], ['20 à 50 %', 0.2, 0.5], ['> 50 % (bandes larges, témoin)', 0.5, 1.01]];
function load(f) {
  const k = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] }));
  const qv = k.reduce((a, x) => a + x.close * x.volume, 0) / k.length * (f.includes('-4h') ? 6 : 24);
  return { f, tf: f.includes('-4h') ? '4h' : '1h', k, small: qv < 50e6 };
}
function events(X) {
  const k = X.k, o = k.map(x => x.open), h = k.map(x => x.high), l = k.map(x => x.low), c = k.map(x => x.close), n = c.length, A = ST.atr(h, l, c, 14), B = ST.bands(c, 20, 2);
  const bw = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN), cost = X.small ? 0.001 : 0.0005, rank = new Array(n).fill(NaN);
  for (let i = 270; i < n; i++) { let b = 0, m = 0; for (let q = i - 250; q < i; q++) if (nn(bw[q])) { m++; if (bw[q] < bw[i]) b++; } rank[i] = m ? b / m : NaN; }
  const out = []; let dur = 0;
  for (let i = 300; i < n - 101; i++) {
    dur = rank[i - 1] <= 0.2 ? dur + 1 : 0;
    if (!(A[i] > 0)) continue;
    const s = c[i] > B.up[i] && c[i - 1] <= B.up[i - 1] ? 1 : c[i] < B.lo[i] && c[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) continue;
    const px = c[i], sl = (s > 0 ? l[i] : h[i]) - s * 0.5 * A[i], R1 = Math.abs(px - sl) / px, Rof = (x) => (s * (x / px - 1) - 2 * cost) / R1;
    /* excursion favorable avant le stop (50 bougies) */
    let mfe = 0; for (let q = i + 1; q <= i + 50; q++) { if (s > 0 ? l[q] <= sl : h[q] >= sl) break; mfe = Math.max(mfe, s * ((s > 0 ? h[q] : l[q]) / px - 1)); }
    /* sortie 1 : retour à la moyenne (règle actuelle, 40 bougies) */
    let r1 = null; for (let q = i + 1; q <= i + 40 && r1 === null; q++) { if (s > 0 ? l[q] <= sl : h[q] >= sl) r1 = Rof(s > 0 ? Math.min(sl, o[q]) : Math.max(sl, o[q])); else if (s > 0 ? c[q] < B.mid[q] : c[q] > B.mid[q]) r1 = Rof(c[q]); } if (r1 === null) r1 = Rof(c[i + 40]);
    /* sortie 2 : laisser courir, stop suiveur 3 ATR sous la meilleure clôture (déplacé à la clôture), 100 bougies */
    let r2 = null, st = sl, best = px; for (let q = i + 1; q <= i + 100 && r2 === null; q++) { if (s > 0 ? l[q] <= st : h[q] >= st) { r2 = Rof(s > 0 ? Math.min(st, o[q]) : Math.max(st, o[q])); break; } best = s > 0 ? Math.max(best, c[q]) : Math.min(best, c[q]); const ns = best - s * 3 * A[q]; if (s * (ns - st) > 0) st = ns; } if (r2 === null) r2 = Rof(c[i + 100]);
    /* sortie 3 : objectif fixe 3 R (stop prioritaire dans la même bougie), 50 bougies */
    let r3 = null; const tp = px * (1 + s * 3 * R1); for (let q = i + 1; q <= i + 50 && r3 === null; q++) { if (s > 0 ? l[q] <= sl : h[q] >= sl) r3 = Rof(s > 0 ? Math.min(sl, o[q]) : Math.max(sl, o[q])); else if (s > 0 ? h[q] >= tp : l[q] <= tp) r3 = Rof(s > 0 ? Math.max(tp, o[q]) : Math.min(tp, o[q])); } if (r3 === null) r3 = Rof(c[i + 50]);
    out.push({ t: k[i].time, rank: rank[i - 1], dur, s, R1, mfeR: mfe / R1, mfeP: mfe, r1, r2, r3 });
  }
  return out;
}
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const med = (a) => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN, pc = (x) => (x * 100).toFixed(1) + ' %', sg = (v) => (v >= 0 ? '+' : '') + v.toFixed(2);
const fR = (v) => { const s = S(v); return s.n ? `${sg(s.m)} R (t ${s.t.toFixed(1)})` : '—'; };
const SER = fs.readdirSync(DIR).filter(f => /^[A-Z0-9]+-(1h|4h)\.csv$/.test(f)).map(load); SER.forEach(X => { X.ev = events(X); });
const L = ['# Compression puis cassure des bandes de Bollinger : quelle continuation ?\n',
  `Archives Binance spot, ${SER.length} séries (${[...new Set(SER.map(X => X.f.split('-')[0]))].join(', ')}). Petites cryptos (moins de 50 M$ par jour) : frais 0,1 % par côté ; grosses : 0,05 %. Script : \`study/bollinger_compression_cassure.js\`.\n`,
  'Chaque 1re clôture hors des bandes 20 × 2 est une cassure, classée selon l’étroitesse des bandes juste avant (rang de la largeur parmi les 250 dernières bougies). **1 R** = distance entre l’entrée (clôture de la cassure) et le stop initial (autre côté de la bougie de cassure + 0,5 ATR). « Avant le stop » : on mesure jusqu’où le prix est allé dans le sens de la cassure tant que le stop n’a pas été touché (50 bougies max).\n'];
for (const tf of ['4h', '1h']) for (const g of [['Grosses cryptos', false], ['Petites cryptos', true]]) {
  const E = [].concat(...SER.filter(X => X.tf === tf && X.small === g[1]).map(X => X.ev)); if (!E.length) continue;
  L.push(`\n## ${g[0]}, ${tf}\n`, '| Bandes juste avant la cassure | Cassures | Stop initial (médiane) | Va le plus loin avant le stop (médiane) | Atteint 3 R | Atteint 5 R | Atteint 10 R | Mouvement médian avant le stop | Sortie à la moyenne : avant 2024-07 → après | Laisser courir : avant → après | Objectif 3 R : avant → après |', '|---|---|---|---|---|---|---|---|---|---|---|');
  for (const [nm, a, b] of BUCK) {
    const Z = E.filter(e => e.rank >= a && e.rank < b), cal = Z.filter(e => e.t < SPLIT), hol = Z.filter(e => e.t >= SPLIT);
    L.push(`| ${nm} | ${Z.length} | ${pc(med(Z.map(e => e.R1)))} | ${med(Z.map(e => e.mfeR)).toFixed(2)} R | ${pc(Z.filter(e => e.mfeR >= 3).length / Z.length)} | ${pc(Z.filter(e => e.mfeR >= 5).length / Z.length)} | ${pc(Z.filter(e => e.mfeR >= 10).length / Z.length)} | ${pc(med(Z.map(e => e.mfeP)))} | ${fR(cal.map(e => e.r1))} → ${fR(hol.map(e => e.r1))} | ${fR(cal.map(e => e.r2))} → ${fR(hol.map(e => e.r2))} | ${fR(cal.map(e => e.r3))} → ${fR(hol.map(e => e.r3))} |`);
  }
  const Z = E.filter(e => e.rank < 0.2 && e.dur >= 20), cal = Z.filter(e => e.t < SPLIT), hol = Z.filter(e => e.t >= SPLIT);
  if (Z.length) L.push(`| Longue compression (≥ 20 bougies sous 20 %) | ${Z.length} | ${pc(med(Z.map(e => e.R1)))} | ${med(Z.map(e => e.mfeR)).toFixed(2)} R | ${pc(Z.filter(e => e.mfeR >= 3).length / Z.length)} | ${pc(Z.filter(e => e.mfeR >= 5).length / Z.length)} | ${pc(Z.filter(e => e.mfeR >= 10).length / Z.length)} | ${pc(med(Z.map(e => e.mfeP)))} | ${fR(cal.map(e => e.r1))} → ${fR(hol.map(e => e.r1))} | ${fR(cal.map(e => e.r2))} → ${fR(hol.map(e => e.r2))} | ${fR(cal.map(e => e.r3))} → ${fR(hol.map(e => e.r3))} |`);
}
/* robustesse : durée de la compression avant la cassure (bandes sous 20 % pendant au moins d bougies) */
L.push('\n## Robustesse : durée de la compression avant la cassure\n', '*Cassures dont les bandes étaient sous le rang 20 % depuis au moins d bougies. Sortie à la moyenne des bandes et « laisser courir » ; avant juillet 2024 → après (t, nombre).*\n', '| Groupe | d ≥ 0 | d ≥ 10 | d ≥ 20 | d ≥ 30 | d ≥ 40 |', '|---|---|---|---|---|---|');
const fT = (v) => { const s = S(v); return s.n ? `${sg(s.m)} (t ${s.t.toFixed(1)}, ${s.n})` : '—'; };
for (const tf of ['4h', '1h']) for (const g of [['grosses', false], ['petites', true]]) {
  const E = [].concat(...SER.filter(X => X.tf === tf && X.small === g[1]).map(X => X.ev));
  for (const [ex, key] of [['moyenne', 'r1'], ['courir', 'r2']]) L.push(`| ${g[0]} ${tf}, sortie ${ex} | ` + [0, 10, 20, 30, 40].map(d => { const Z = E.filter(e => e.rank < 0.2 && e.dur >= d); return `${fT(Z.filter(e => e.t < SPLIT).map(e => e[key]))} → ${fT(Z.filter(e => e.t >= SPLIT).map(e => e[key]))}`; }).join(' | ') + ' |');
}
{ const Z = [].concat(...SER.filter(X => X.tf === '4h' && !X.small).map(X => X.ev.map(e => Object.assign({ sym: X.f.split('-')[0] }, e)))).filter(e => e.rank < 0.2 && e.dur >= 20), by = {};
  Z.forEach(e => (by[e.sym] = by[e.sym] || []).push(e.r1));
  L.push('\n**Grosses cryptos 4h, longue compression (≥ 20 bougies), sortie à la moyenne, par crypto :** ' + Object.entries(by).map(([k, v]) => `${k} ${fT(v)}`).join(' · ') + `. **Par sens :** cassures vers le haut ${fT(Z.filter(e => e.s > 0).map(e => e.r1))}, vers le bas ${fT(Z.filter(e => e.s < 0).map(e => e.r1))}.`); }
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
