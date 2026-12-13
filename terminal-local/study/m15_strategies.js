/* Étude des mouvements en 15 minutes — phase 2 : règles botables (protocole : docs/M15_PROTOCOLE.md, règles figées dans l'ajout daté AVANT ce script).
   Modes : selection (2020-2023 top 30) · validation (2024-2025 top 30) · final (2026 top 30 + n° 31-100 2024-2026), chacun lancé une seule fois.
   Usage : node study/m15_strategies.js <mode> <dossier 15m top 30 2019-2025> <dossier 4h top 30 2019-2025> [<dossier 15m 2026 top 30> <dossier 4h 2026> <dossier 15m n° 31-100> <dossier 4h n° 31-100>] */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), ZC = require('../app/zones_calc.js'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [MODE, D15, D4, D15_26, D4_26, D15_31, D4_31] = process.argv.slice(2), nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
let seed = 4242; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005, TAKER = 0.001, MAKER = 0.0008, D = (y, m = 0) => Date.UTC(y, m, 1) / 1000;
const SETS = { selection: [{ nm: 'Top 30, 2020-2023', d15: D15, d4: D4, a: D(2020), b: D(2024), r0: 1, r1: 30 }],
  validation: [{ nm: 'Top 30, 2024-2025', d15: D15, d4: D4, a: D(2024), b: D(2026), r0: 1, r1: 30 }],
  final: [{ nm: 'Top 30, 2026', d15: D15_26, d4: D4_26, a: D(2026), b: D(2027), r0: 1, r1: 30 }, { nm: 'N° 31-100, 2024-2026', d15: D15_31, d4: D4_31, a: D(2024), b: D(2027), r0: 31, r1: 100 }] }[MODE];
if (!SETS) throw new Error('mode : selection | validation | final');

/* ---------- règles (voir l'ajout daté du protocole) ---------- */
const RULES = require('./m15_regles.js');

function prep(rows, sym) {
  const m = { sym, t: rows.map(x => x[0]), o: rows.map(x => x[1]), h: rows.map(x => x[2]), l: rows.map(x => x[3]), c: rows.map(x => x[4]), v: rows.map(x => x[5]) }; m.n = m.c.length;
  m.A = IND.atr(m.h, m.l, m.c, 14); m.e200 = IND.ema(m.c, 200); m.vs = IND.sma(m.v, 20);
  // tendance 4h : dernière bougie 4h CLOSE à la clôture de la bougie 15 min i (agrégée à partir des 15 min)
  const T = [], C = []; for (let i = 0; i < m.n; i++) { const b = m.t[i] - m.t[i] % 14400; if (!T.length || T[T.length - 1] !== b) { T.push(b); C.push(m.c[i]); } else C[C.length - 1] = m.c[i]; }
  const E = IND.ema(C, 200), idx = new Map(T.map((x, i) => [x, i]));
  m.tr4 = m.t.map(ti => { const b = ti + 900 - (ti + 900) % 14400 - 14400, j = idx.get(b); return j === undefined || j < 200 ? 0 : Math.sign(C[j] - E[j]); });
  m.pat = new Map(); IND.patterns(rows.map(x => ({ open: x[1], high: x[2], low: x[3], close: x[4] }))).forEach(p => { if (p.dir) (m.pat.get(p.i) || m.pat.set(p.i, []).get(p.i)).push(p.dir); });
  m.zz = IND.zigzag(m.h, m.l, m.A.map(a => nn(a) ? 3 * a : null)); m.P = m.zz.filter(p => !p.pending).map(p => ({ i: p.i, price: p.price, conf: p.conf }));
  return m;
}
/* trade au marché : entrée à la clôture de i, stop initial sl0, stop suiveur sur `trail` bougies (y compris avant l'entrée), sortie forcée après maxB bougies */
function simMarket(m, i, s, sl0, trail, maxB, rk) {
  const entry = m.c[i]; if (!(s * (entry - sl0) > 0)) return null; let stop = sl0, x = null, j = i + 1, why = '';
  for (; j < m.n && j <= i + maxB; j++) {
    if (s > 0 ? m.o[j] <= stop : m.o[j] >= stop) { x = m.o[j]; why = 'stop'; break; }
    if (s > 0 ? m.l[j] <= stop : m.h[j] >= stop) { x = stop; why = 'stop'; break; }
    if (j === i + maxB) { x = m.c[j]; why = 'durée'; break; }
    let e = s > 0 ? Infinity : -Infinity; for (let q = j - trail + 1; q <= j; q++) e = s > 0 ? Math.min(e, m.l[q]) : Math.max(e, m.h[q]); if (s * (e - stop) > 0) stop = e;
  }
  if (x === null) return null; const stopDist = Math.abs(entry - sl0) / entry, ret = s * (x / entry - 1) - 2 * (TAKER + slip(rk));
  return { i, j, s, stopDist, ret, R: ret / stopDist, tIn: m.t[i], tOut: m.t[j], rank: rk, sym: m.sym, why };
}
/* ordre limite (A2) : posé à la clôture de i0 au prix lim, valable jusqu'à i0 + wait, annulé si `cancel(j)` ; exécuté seulement si le prix DÉPASSE lim ; stop / objectif */
function simLimit(m, i0, s, lim, stop, tgt, wait, cancel, rk) {
  let fill = -1; for (let j = i0 + 1; j < m.n && j <= i0 + wait; j++) { if (cancel(j)) return null; if (s > 0 ? m.l[j] < lim : m.h[j] > lim) { fill = j; break; } } if (fill < 0) return null;
  let x = null, why = ''; for (let j = fill; j < m.n && j <= fill + 64; j++) { const hs = s > 0 ? m.l[j] <= stop : m.h[j] >= stop, ht = j > fill && (s > 0 ? m.h[j] > tgt : m.l[j] < tgt);
    if (hs) { x = stop; why = 'stop'; break; } if (ht) { x = tgt; why = 'objectif'; break; } if (j === fill + 64) { x = m.c[j]; why = 'durée'; } }
  if (x === null) return null; const stopDist = Math.abs(stop - lim) / lim, ret = s * (x / lim - 1) - MAKER - (why === 'objectif' ? MAKER : TAKER + slip(rk));
  return { i: fill, j: fill, s, stopDist, ret, R: ret / stopDist, tIn: m.t[fill], tOut: m.t[Math.min(m.n - 1, fill + 64)], rank: rk, sym: m.sym, why };
}

/* ---------- statistiques (comme study/mouvements_strategies.js) ---------- */
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, tstat = (a) => { if (a.length < 3) return 0; const mu = mean(a), sd = Math.sqrt(a.reduce((x, y) => x + (y - mu) ** 2, 0) / (a.length - 1)); return sd ? mu / sd * Math.sqrt(a.length) : 0; };
const pc = (x, d = 0) => (x >= 0 ? '+' : '') + (x * 100).toFixed(d) + ' %', f2 = (x, d = 2) => (x >= 0 ? '+' : '') + x.toFixed(d);
function stats(T, TW) {
  const R = T.map(t => t.R), sem = {}; T.forEach(t => { const d = new Date(t.tIn * 1000), k = d.getUTCFullYear() + (d.getUTCMonth() < 6 ? ' S1' : ' S2'); sem[k] = (sem[k] || 0) + t.R; });
  const years = {}; T.forEach(t => { const y = new Date(t.tIn * 1000).getUTCFullYear(); (years[y] = years[y] || []).push(t.R); });
  const byCoin = {}; T.forEach(t => byCoin[t.sym] = (byCoin[t.sym] || 0) + t.R); const tot = R.reduce((x, y) => x + y, 0), top = Object.entries(byCoin).sort((a, b) => b[1] - a[1])[0] || ['', 0];
  const sorted = R.slice().sort((a, b) => b - a), cut = sorted.slice(Math.ceil(sorted.length * 0.05));
  const P = ST.portfolio([{ sym: '', tf: '15m', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 });
  const yrs = T.length ? (Math.max(...T.map(t => t.tOut)) - Math.min(...T.map(t => t.tIn))) / (365.25 * 86400) : 1, ann = P.stats.capital > 0 ? Math.pow(P.stats.capital / 10000, 1 / Math.max(yrs, 0.5)) - 1 : -1;
  return { n: T.length, win: T.filter(t => t.R > 0).length / (T.length || 1), avgR: mean(R), t: tstat(R), twin: mean(TW.map(t => t.R)), nTwin: TW.length, semPos: Object.values(sem).filter(x => x > 0).length, semN: Object.keys(sem).length,
    long: mean(T.filter(t => t.s > 0).map(t => t.R)), nLong: T.filter(t => t.s > 0).length, short: mean(T.filter(t => t.s < 0).map(t => t.R)), nShort: T.filter(t => t.s < 0).length,
    topCoin: top[0], topShare: tot > 0 ? top[1] / tot : null, noTop5: mean(cut), ret: P.stats.ret, dd: P.stats.maxDD, mar: P.stats.maxDD > 0 ? ann / P.stats.maxDD : 0,
    years: Object.fromEntries(Object.entries(years).map(([y, a]) => [y, { n: a.length, R: mean(a) }])), feeR: mean(T.map(t => 2 * (TAKER + slip(t.rank)) / t.stopDist)) };
}
function verdictSel(S, SB) {
  const why = []; if (S.n < 300) why.push('< 300 trades'); if (!(S.avgR > 0 && S.t >= 2)) why.push('R ou t insuffisant'); if (!(S.avgR - S.twin >= 0.1)) why.push('pas 0,1 R au-dessus du hasard');
  if (!(S.ret > 0 && S.dd <= 0.30)) why.push('portefeuille'); if (S.semPos < 6) why.push(`${S.semPos}/8 semestres`); if (S.topShare !== null && S.topShare > 0.3) why.push('une crypto > 30 %');
  if (!(S.noTop5 >= (SB ? SB.noTop5 : 0))) why.push('plus fragile que le bot sans les 5 % meilleurs'); if (S.nLong && S.nShort && !(S.long > 0 && S.short > 0)) why.push('longs ou shorts négatifs'); return why;
}
function bollinger4h(set) {   // référence : cassure de Bollinger 4h du bot, même période et même univers
  const T = []; for (const f of fs.readdirSync(set.d4).filter(f => f.endsWith('-4h.csv'))) { const sym = f.split('-')[0], r = fs.readFileSync(path.join(set.d4, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0); if (r.length < 400) continue;
    const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] }));
    for (const t of ST.trades(k, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid', maxBars: 40, stopATR: 0.5, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: 25 } })) {
      if (t.tIn < set.a || t.tIn >= set.b) continue; const rk = rankOf(sym, t.tIn); if (!(rk >= set.r0 && rk <= set.r1)) continue; const ret = t.ret - 2 * (0.001 + slip(rk)); T.push(Object.assign({}, t, { sym, rank: rk, ret, R: ret / t.stopDist, s: t.side })); } }
  return T;
}

/* ---------- lancement ---------- */
const only = process.env.M15_ONLY ? process.env.M15_ONLY.split('|') : null;
const out = [], P = (x) => out.push(x), JS = { mode: MODE, sets: [] };
P(`# Étude 15 minutes — phase 2 : règles botables — ${MODE === 'selection' ? 'sélection (2020-2023)' : MODE === 'validation' ? 'validation (2024-2025)' : 'test final (2026 et n° 31-100)'}\n`);
P('Protocole et règles figés avant ce lancement : `M15_PROTOCOLE.md` (ajout daté). Script : `study/m15_strategies.js`, règles : `study/m15_regles.js`. Bougies 15 min ; frais OKX taker 0,1 % + glissement (maker 0,08 % pour les ordres limites) ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3.\n');
P('@@ENBREF@@\n');
for (const set of SETS) {
  const res = {}, TW = {}; for (const r of RULES) { if (MODE !== 'selection' && only && !only.includes(r.nm)) continue; if (MODE === 'selection' && r.finalOnly) continue; res[r.nm] = []; TW[r.nm] = []; }
  let nSym = 0;
  for (const f of fs.readdirSync(set.d15).filter(f => f.endsWith('-15m.csv'))) {
    const sym = f.split('-')[0], rows = fs.readFileSync(path.join(set.d15, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[0] >= set.a - 120 * 86400 && x[0] < set.b + 5 * 86400 && x[4] > 0);
    if (rows.length < 3000 || !rows.some(x => x[0] >= set.a && x[0] < set.b && rankOf(sym, x[0]) >= set.r0 && rankOf(sym, x[0]) <= set.r1)) continue;
    const m = prep(rows, sym); nSym++;
    const okI = (i) => m.t[i] >= set.a && m.t[i] < set.b && (() => { const r = rankOf(sym, m.t[i]); return r >= set.r0 && r <= set.r1; })();
    for (const r of RULES) { if (!res[r.nm]) continue; const T = r.run(m, okI, { simMarket, simLimit, rankOf, nn, rnd, ZC, IND });
      res[r.nm].push(...T.trades); TW[r.nm].push(...T.twins); }
  }
  console.log(`${set.nm} : ${nSym} cryptos`);
  const B = bollinger4h(set), SB = B.length ? stats(B, []) : null;
  P(`## ${set.nm} (${nSym} cryptos)\n`);
  P('| Règle | Trades | Gagnants | R moyen | t | Frais (R) | Hasard (jumeau) | Longs | Shorts | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Verdict |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  const rows = [];
  for (const [nm, T] of Object.entries(res)) { if (!T.length) { P(`| ${nm} | 0 |||||||||||||||`); continue; }
    const S = stats(T, TW[nm]), why = MODE === 'selection' ? verdictSel(S, SB) : []; rows.push({ nm, S, why });
    P(`| ${nm} | ${S.n} | ${(S.win * 100).toFixed(0)} % | **${f2(S.avgR)}** | ${S.t.toFixed(1)} | ${S.feeR.toFixed(2)} | ${f2(S.twin)} | ${f2(S.long)} (${S.nLong}) | ${f2(S.short)} (${S.nShort}) | ${S.semPos}/${S.semN} | ${f2(S.noTop5)} | ${S.topCoin.replace('USDT', '')} ${S.topShare === null ? '' : (S.topShare * 100).toFixed(0) + ' %'} | ${pc(S.ret)} | ${(S.dd * 100).toFixed(0)} % | ${S.mar.toFixed(2)} | ${MODE === 'selection' ? (S && why.length ? 'non : ' + why.join(', ') : '**retenue**') : ''} |`); }
  const YS = [...new Set(rows.flatMap(r => Object.keys(r.S.years)))].sort();
  P('\n**Par année (R moyen, trades)**\n\n| Règle | ' + YS.join(' | ') + ' |\n|---|' + YS.map(() => '---|').join(''));
  for (const r of rows) P(`| ${r.nm} | ${YS.map(y => r.S.years[y] ? `${f2(r.S.years[y].R)} (${r.S.years[y].n})` : '—').join(' | ')} |`);
  if (SB) P(`\n**Référence : cassure de Bollinger 4h du bot sur la même période** : ${SB.n} trades, ${f2(SB.avgR)} R (t ${SB.t.toFixed(1)}), sans les 5 % meilleurs ${f2(SB.noTop5)} R, portefeuille ${pc(SB.ret)}, pire baisse ${(SB.dd * 100).toFixed(0)} %.\n`);
  JS.sets.push({ nm: set.nm, bot: SB, rules: rows });
}
const DOC = { selection: 'M15_STRATEGIES.md', validation: 'M15_VALIDATION.md', final: 'M15_FINAL.md' }[MODE];
let md = out.join('\n'); const SY = path.join(__dirname, 'm15_strategies_synthese.md');
if (fs.existsSync(SY)) { const S = fs.readFileSync(SY, 'utf8'), m2 = S.match(new RegExp(`<!-- ${MODE} -->([\\s\\S]*?)<!-- /${MODE} -->`)); md = md.replace('@@ENBREF@@', m2 ? m2[1].trim() : ''); } else md = md.replace('@@ENBREF@@\n', '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC), md); fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC.replace('.md', '.json')), JSON.stringify(JS, null, 1));
console.log('écrit', DOC);
