/* Classement de tous les trades des 4 stratégies selon leur sortie, comparée au TP parfait (docs/TP_PARFAIT.md). Exploration descriptive.
   Familles (dans cet ordre) : 1 jamais en gain ; 2 petit gain (< 1 R) puis stop ; 3 gros gain (≥ 1 R) rendu jusqu'au stop ; 4 sorti trop tôt (le prix a continué
   d'au moins 1 R après la sortie) ; 5 gain en partie rendu (sortie < 50 % du meilleur gain) ; 6 bien capté (≥ 50 % du meilleur gain).
   Usage : DATA=<dossier> node study/classement_sorties.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad', nn = Number.isFinite;
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = s => Date.parse(s) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const STRATS = [['4h', '4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', '1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['1h expérimentale', '1h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0, climaxVol: 0 }], ['15m expérimental', '15m', { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2 }]];
const load = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0).map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })) : [];
const merge = (...L) => { const m = new Map(); for (const a of L) for (const x of a) m.set(x.time, x); return [...m.values()].sort((a, b) => a.time - b.time); };
const ema = (c, p) => { const o = new Array(c.length).fill(NaN), k2 = 2 / (p + 1); let e = NaN; for (let i = 0; i < c.length; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= p - 1) o[i] = e; } return o; };
const B4 = merge(load(`${S}/data/4h/BTCUSDT-4h.csv`), load(`${S}/d26/4h/BTCUSDT-4h.csv`)), B4c = B4.map(x => x.close), B4e = ema(B4c, 200);
const HAUS = B4.map((x, i) => i >= 180 && nn(B4e[i]) && B4c[i] > B4e[i] && B4c[i] / B4c[i - 180] - 1 > 0.05);
const haussierAt = tC => { let lo = 0, hi = B4.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (B4[m].time + 14400 <= tC) { r = m; lo = m + 1; } else hi = m - 1; } return r >= 0 && HAUS[r]; };
const FAM = ['1. Jamais en gain', '2. Petit gain (< 1 R) puis stop', '3. Gros gain (≥ 1 R) rendu jusqu\'au stop', '4. Sorti trop tôt (le prix a continué ≥ 1 R)', '5. Gain en partie rendu (< 50 % du meilleur)', '6. Bien capté (≥ 50 % du meilleur)'];
const FEAT = [['achat', t => t.side > 0 ? 1 : 0], ['BTC haussier', t => t.haus ? 1 : 0], ['taille bougie de cassure (ATR)', t => t.f.rg], ['distance à l\'EMA 200 (ATR)', t => t.f.de], ['volume / moyenne 20', t => t.f.vr],
  ['largeur des bandes (rang sur 250)', t => t.f.wr], ['distance du stop (%)', t => 100 * t.stopDist], ['rang de la crypto', t => t.rank]];
const OUT = [], say = x => { OUT.push(x); console.log(x); };
const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN, med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };
for (const [nm, tf, B] of STRATS) {
  const T = [], TF = tf === '4h' ? 14400 : tf === '1h' ? 3600 : 900;
  const files = [...new Set([...(fs.existsSync(`${S}/data/${tf}`) ? fs.readdirSync(`${S}/data/${tf}`) : []), ...fs.readdirSync(tf === '15m' ? `${S}/fut/spot15` : `${S}/d26/${tf}`)])].filter(f => f.endsWith('-' + tf + '.csv'));
  for (const f of files) {
    const sym = f.split('-')[0], k = merge(load(`${S}/data/${tf}/${f}`), load(`${tf === '15m' ? S + '/fut/spot15' : S + '/d26/' + tf}/${f}`)); if (k.length < 600) continue;
    const c = k.map(x => x.close), A = ST.atr(k.map(x => x.high), k.map(x => x.low), c, 14), E = ema(c, 200), BB = ST.bands(c, B.period, B.mult);
    const w = c.map((_, i) => (BB.up[i] - BB.lo[i]) / BB.mid[i]);
    for (const t of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, climaxVol: B.climaxVol, trueBreak: true, fresh: B.fresh, minVolR: B.vol } })) {
      if (t.tIn < D('2020-01-01') || t.tIn >= D('2027-01-01')) continue; const q = rk(sym, t.tIn); if (!(q >= 1 && q <= 30)) continue;
      const s = t.side, i = t.i, px = c[i], R1 = px * t.stopDist, fee = 2 * (0.001 + slip(q)), feeR = fee / t.stopDist;
      // meilleur prix avant le stop dans la durée max ; continuation après la sortie du bot (jusqu'à 2 × la durée max depuis l'entrée)
      let best = px, jb = i; for (let j = i + 1; j <= Math.min(k.length - 1, i + B.maxBars); j++) { const b = k[j]; if (s > 0 ? b.low <= t.sl : b.high >= t.sl) break; const p = s > 0 ? b.high : b.low; if (s * (p - best) > 0) { best = p; jb = j; } }
      let after = t.exit; for (let j = t.j + 1; j <= Math.min(k.length - 1, i + 2 * B.maxBars); j++) { const p = s > 0 ? k[j].high : k[j].low; if (s * (p - after) > 0) after = p; }
      const mfeR = s * (best - px) / R1 - feeR, R = (t.ret - fee) / t.stopDist, contR = s * (after - t.exit) / R1, stop = /^stop/.test(t.why);
      const fam = mfeR <= 0 ? 0 : stop && mfeR < 1 ? 1 : stop ? 2 : contR >= 1 ? 3 : R < 0.5 * mfeR ? 4 : 5;
      let sv = 0; for (let q2 = i - 19; q2 <= i; q2++) sv += k[q2].volume;
      let wr = 0, wn = 0; for (let q2 = i - 250; q2 < i; q2++) if (nn(w[q2])) { wn++; if (w[q2] < w[i - 1]) wr++; }
      T.push({ side: s, rank: q, stopDist: t.stopDist, R, mfeR, contR, fam, barsMfe: jb - i, haus: haussierAt(t.tIn + TF), f: { rg: (k[i].high - k[i].low) / A[i], de: s * (c[i] - E[i]) / A[i], vr: k[i].volume / (sv / 20), wr: wn ? wr / wn : NaN } });
    }
  }
  say(`\n## ${nm} — ${T.length} trades (top 30, 2020 → novembre 2026)\n`);
  say('| Famille | Part des trades | R moyen du bot | Meilleur gain moyen (R) | Somme des R du bot | Ce que le TP parfait aurait donné (somme des R) |\n|---|---|---|---|---|---|');
  FAM.forEach((lab, fi) => { const L = T.filter(t => t.fam === fi); say(`| ${lab} | ${Math.round(100 * L.length / T.length)} % | ${mean(L.map(t => t.R)).toFixed(2)} | ${mean(L.map(t => t.mfeR)).toFixed(2)} | ${L.reduce((s, t) => s + t.R, 0).toFixed(0)} | ${L.reduce((s, t) => s + Math.max(t.mfeR, t.R), 0).toFixed(0)} |`); });
  say(`\nMeilleur gain atteint (avant le stop, frais déduits) : ≥ 0,5 R ${Math.round(100 * T.filter(t => t.mfeR >= 0.5).length / T.length)} % · ≥ 1 R ${Math.round(100 * T.filter(t => t.mfeR >= 1).length / T.length)} % · ≥ 2 R ${Math.round(100 * T.filter(t => t.mfeR >= 2).length / T.length)} % · ≥ 3 R ${Math.round(100 * T.filter(t => t.mfeR >= 3).length / T.length)} % · ≥ 5 R ${Math.round(100 * T.filter(t => t.mfeR >= 5).length / T.length)} %. Il est atteint en médiane après ${med(T.filter(t => t.mfeR > 0).map(t => t.barsMfe))} bougies (durée max ${B.maxBars}).`);
  // objectif fixe théorique : si le meilleur gain atteint x R, on sort à x R ; sinon le trade finit comme celui du bot (borne haute : ignore l'ordre dans une bougie)
  say('\nObjectif fixe en R (le trade sort à x R s\'il l\'atteint avant le stop, sinon comme le bot) : ' + [0.5, 1, 1.5, 2, 3, 5].map(x => `${String(x).replace('.', ',')} R → ${mean(T.map(t => t.mfeR >= x ? x : t.R)).toFixed(2)} R`).join(' · ') + ` (bot : ${mean(T.map(t => t.R)).toFixed(2)} R).`);
  say('\nCe qui distingue les familles au moment de l\'entrée (moyennes) :\n\n| Mesure à l\'entrée | ' + FAM.map(f => f.split('.')[0] + '.' + f.split('.')[1].split('(')[0]).join(' | ') + ' |\n|---|' + FAM.map(() => '---|').join(''));
  for (const [lab, fn] of FEAT) say(`| ${lab} | ` + FAM.map((_, fi) => { const v = mean(T.filter(t => t.fam === fi).map(fn).filter(nn)); return lab === 'achat' || lab === 'BTC haussier' ? Math.round(100 * v) + ' %' : v.toFixed(2).replace('.', ','); }).join(' | ') + ' |');
}
fs.writeFileSync(S + '/classement_sorties.md', OUT.join('\n') + '\n');
