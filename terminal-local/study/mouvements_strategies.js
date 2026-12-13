/* Étude des 1000 + 1000 mouvements — phase 2 : règles botables R1-R4 (protocole : docs/MOUVEMENTS_PROTOCOLE.md, règles figées avant ce script).
   Modes : selection (2020-2023, top 30) · validation (2024-2025, top 30, une seule fois) · final (2026 top 30 + n° 31-100 2024-2026, une seule fois).
   Usage : node study/mouvements_strategies.js <mode> <dossier CSV 4h top 30 2019-2025> [<dossier 2026 top 30> <dossier n° 31-100>] */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [MODE, D30, D26, D31] = process.argv.slice(2), nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
let seed = 777; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005, FEE = 0.001;
const D = (y, m = 0) => Date.UTC(y, m, 1) / 1000;
const SETS = { selection: [{ nm: 'Top 30, 2020-2023', dir: D30, a: D(2020), b: D(2024), r0: 1, r1: 30 }],
  validation: [{ nm: 'Top 30, 2024-2025', dir: D30, a: D(2024), b: D(2026), r0: 1, r1: 30 }],
  final: [{ nm: 'Top 30, 2026', dir: D26, a: D(2026), b: D(2027), r0: 1, r1: 30 }, { nm: 'N° 31-100, 2024-2026', dir: D31, a: D(2024), b: D(2027), r0: 31, r1: 100 }] }[MODE];
if (!SETS) throw new Error('mode : selection | validation | final');

function load(dir, a, b, r0, r1) {
  const out = []; let btc = null;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('-4h.csv'));
  for (const f of files) {
    const sym = f.split('-')[0], r = fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0);
    if (r.length < 400) continue;
    const t = r.map(x => x[0]);
    const isBtc = sym === 'BTCUSDT';
    if (!isBtc && !t.some(x => x >= a && x < b && rankOf(sym, x) >= r0 && rankOf(sym, x) <= r1)) continue;
    const o = r.map(x => x[1]), h = r.map(x => x[2]), l = r.map(x => x[3]), c = r.map(x => x[4]), v = r.map(x => x[5]), cs = r.map(x => ({ o: x[1], h: x[2], l: x[3], c: x[4] }));
    const m = { sym, t, o, h, l, c, v, n: c.length, A: IND.atr(h, l, c, 14), e200: IND.ema(c, 200), e50: IND.ema(c, 50), vs: IND.sma(v, 20), k: r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })) };
    const endOf = (z) => { for (let j = z.f + 1; j < m.n; j++) if (z.dir > 0 ? c[j] < z.bot : c[j] > z.top) return j; return m.n; };
    m.zones = IND.fvgZones(cs, 0.3).concat(IND.orderBlocks(cs, 1.5)).map(z => Object.assign(z, { end: endOf(z) }));
    m.zz = IND.zigzag(h, l, m.A.map(x => nn(x) ? 4 * x : null));
    if (isBtc) btc = m;
    if (!isBtc || t.some(x => x >= a && x < b && rankOf(sym, x) >= r0 && rankOf(sym, x) <= r1)) out.push(m);
  }
  if (!btc) { const f = [D30, D26].filter(Boolean).map(d => path.join(d, 'BTCUSDT-4h.csv')).find(p => fs.existsSync(p)); if (f) { const r = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)); const c = r.map(x => x[4]); btc = { t: r.map(x => x[0]), c, e200: IND.ema(c, 200) }; } }
  if (btc) { btc.idx = new Map(btc.t.map((x, i) => [x, i])); }
  return { M: out, btc };
}

/* ---------- règles ---------- */
const ext20 = (m, i, s) => { let e = s > 0 ? Infinity : -Infinity; for (let q = i - 20; q < i; q++) e = s > 0 ? Math.min(e, m.l[q]) : Math.max(e, m.h[q]); return e; };   // extrême contre s (plus bas pour un achat)
const far20 = (m, i, s) => { let e = s > 0 ? -Infinity : Infinity; for (let q = i - 20; q < i; q++) e = s > 0 ? Math.max(e, m.h[q]) : Math.min(e, m.l[q]); return e; };  // extrême dans le sens s
const sideEma = (m, i, s) => s * (m.c[i] - m.e200[i]) > 0;
function lastLeg(m, i, s) { for (let q = m.zz.length - 1; q >= 1; q--) { const p = m.zz[q]; if (p.pending || !(p.conf <= i)) continue; if (s > 0 ? p.type === 'H' : p.type === 'L') return { A: m.zz[q - 1], B: p }; } return null; }
function sigR1(o) { return (m, i, s) => { if (o.longOnly && s < 0) return null; const a = m.A[i - 1], body = s * (m.c[i] - m.o[i]), rg = m.h[i] - m.l[i]; if (!(body >= (o.body || 3) * a && body <= 6 * a)) return null;
  if ((s > 0 ? m.h[i] - m.c[i] : m.c[i] - m.l[i]) > 0.2 * rg) return null; if (!(s * (m.c[i] - far20(m, i, s)) > 0)) return null; if (!sideEma(m, i, s)) return null;
  return { sl: o.stopLow ? (s > 0 ? m.l[i] : m.h[i]) : (m.o[i] + m.c[i]) / 2 }; }; }
function sigR2(o) { return (m, i, s, ctx) => { const a = m.A[i - 1], e = ext20(m, i, s), lowS = s > 0 ? m.l[i] : m.h[i]; if (!(s * (e - lowS) > 0 && s * (m.c[i] - e) > 0)) return null;
  const rg = m.h[i] - m.l[i] || 1e-12, wick = (s > 0 ? Math.min(m.o[i], m.c[i]) - m.l[i] : m.h[i] - Math.max(m.o[i], m.c[i])) / rg; if (wick < (o.wick || 0.5)) return null;
  if (!o.noVol && !(m.vs[i - 1] > 0 && m.v[i] / m.vs[i - 1] >= (o.vol || 2))) return null;
  if (o.trend && !sideEma(m, i, s)) return null;
  if (o.btc) { const bi = ctx.btc && ctx.btc.idx.get(m.t[i]); if (bi === undefined || !(s * (ctx.btc.c[bi] - ctx.btc.e200[bi]) > 0)) return null; }
  return { sl: lowS - s * 0.2 * a }; }; }
function sigR4(o) { return (m, i, s) => { const a = m.A[i - 1]; if (!(s * (m.e50[i] - m.e200[i]) > 0 && sideEma(m, i, s))) return null; if (!(s * (m.c[i] - m.o[i]) > 0)) return null;
  const rg = m.h[i] - m.l[i] || 1e-12, wick = (s > 0 ? m.o[i] - m.l[i] : m.h[i] - m.o[i]) / rg; if (wick < 0.4) return null;
  const lowS = s > 0 ? m.l[i] : m.h[i];
  const zone = !o.fibOnly && m.zones.some(z => z.dir === s && z.f < i && z.f >= i - 150 && z.end >= i && m.l[i] <= z.top && m.h[i] >= z.bot);
  let fib = false; if (!o.zoneOnly) { const lg = lastLeg(m, i, s); if (lg) { const r = (lg.B.price - lowS) / (lg.B.price - lg.A.price); fib = r >= 0.5 && r <= 0.786; } }
  if (!(zone || fib)) return null; return { sl: lowS - s * 0.5 * a }; }; }
const RULES = [
  ['R1', 'R1 — Bougie forte dans la tendance', sigR1({}), {}], ['R1', 'R1 · corps ≥ 2,5 ATR', sigR1({ body: 2.5 }), {}], ['R1', 'R1 · stop au bas de la bougie', sigR1({ stopLow: true }), {}], ['R1', 'R1 · stop suiveur 20 bougies', sigR1({}), { trail: 20 }], ['R1', 'R1 achats · stop au bas de la bougie', sigR1({ stopLow: true, longOnly: true }), {}],   // ajout (3) du protocole : jugée seulement en test final
  ['R2', 'R2 — Rejet d’extrême avec volume', sigR2({}), {}], ['R2', 'R2 · mèche ≥ 40 %', sigR2({ wick: 0.4 }), {}], ['R2', 'R2 · volume ≥ 1,5×', sigR2({ vol: 1.5 }), {}], ['R2', 'R2 · stop suiveur 20 bougies', sigR2({}), { trail: 20 }],
  ['R3', 'R3 — Rejet d’extrême dans la tendance', sigR2({ trend: true }), {}], ['R3', 'R3 · sans condition de volume', sigR2({ trend: true, noVol: true }), {}], ['R3', 'R3 · stop suiveur 20 bougies', sigR2({ trend: true }), { trail: 20 }], ['R3', 'R3 · + BTC du bon côté', sigR2({ trend: true, btc: true }), {}],
  ['R4', 'R4 — Rebond sur zone dans la tendance', sigR4({}), {}], ['R4', 'R4 · FVG/OB seulement', sigR4({ zoneOnly: true }), {}], ['R4', 'R4 · Fibonacci seulement', sigR4({ fibOnly: true }), {}], ['R4', 'R4 · stop suiveur 20 bougies', sigR4({}), { trail: 20 }]];

/* ---------- simulation d'un trade ---------- */
function sim(m, i, s, sl0, trail, maxB, rk) {
  const entry = m.c[i]; if (!(s * (entry - sl0) > 0)) return null; let stop = sl0, x = null, j = i + 1, why = '';
  for (; j < m.n && j <= i + maxB; j++) {
    if (s > 0 ? m.o[j] <= stop : m.o[j] >= stop) { x = m.o[j]; why = 'stop (ouverture)'; break; }
    if (s > 0 ? m.l[j] <= stop : m.h[j] >= stop) { x = stop; why = 'stop'; break; }
    if (j === i + maxB) { x = m.c[j]; why = 'durée max'; break; }
    let e = s > 0 ? Infinity : -Infinity; for (let q = j - trail + 1; q <= j; q++) e = s > 0 ? Math.min(e, m.l[q]) : Math.max(e, m.h[q]);
    if (s * (e - stop) > 0) stop = e;   // plus bas des `trail` dernières bougies (y compris avant l'entrée), comme écrit dans le protocole
  }
  if (x === null) return null;   // pas encore fini (fin des données)
  const stopDist = Math.abs(entry - sl0) / entry, ret = s * (x / entry - 1) - 2 * (FEE + slip(rk));
  return { i, j, s, entry, exit: x, why, stopDist, ret, R: ret / stopDist, tIn: m.t[i], tOut: m.t[j], rank: rk, sym: m.sym };
}
function runRule(set, fn, ex) {
  const T = [], TW = [], trail = ex.trail || 10;
  for (const m of set.M) { let busy = -1;
    for (let i = 300; i < m.n - 1; i++) { const ti = m.t[i]; if (ti < set.a || ti >= set.b) continue; const rk = rankOf(m.sym, ti); if (!(rk >= set.r0 && rk <= set.r1)) continue; if (i <= busy) continue;
      for (const s of [1, -1]) { const g = fn(m, i, s, set); if (!g) continue; const tr = sim(m, i, s, g.sl, trail, 60, rk); if (!tr) continue; T.push(tr); busy = tr.j;
        // jumeau au hasard : même crypto, instant décalé de 10 à 50 bougies, même sens, même stop en ATR, même sortie
        // jumeau (correction du protocole n° 2) : bougie au hasard, même crypto, même année, même condition de tendance, même sens, même stop en ATR, même sortie
        { const y = new Date(ti * 1000).getUTCFullYear(), kA = Math.abs(m.c[i] - g.sl) / m.A[i]; for (let k = 0; k < 60; k++) { const i2 = 300 + Math.floor(rnd() * (m.n - 302)); if (new Date(m.t[i2] * 1000).getUTCFullYear() !== y) continue; if (ex.trendTwin && !sideEma(m, i2, s)) continue; const tw = sim(m, i2, s, m.c[i2] - s * kA * m.A[i2], trail, 60, rk); if (tw) TW.push(tw); break; } }
        break; } } }
  return { T, TW };
}

/* ---------- statistiques ---------- */
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, tstat = (a) => { if (a.length < 3) return 0; const m = mean(a), sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); return sd ? m / sd * Math.sqrt(a.length) : 0; };
const pc = (x, d = 0) => (x >= 0 ? '+' : '') + (x * 100).toFixed(d) + ' %', f2 = (x, d = 2) => (x >= 0 ? '+' : '') + x.toFixed(d);
function stats(T, TW) {
  const R = T.map(t => t.R), sem = {}; T.forEach(t => { const d = new Date(t.tIn * 1000), k = d.getUTCFullYear() + (d.getUTCMonth() < 6 ? ' S1' : ' S2'); sem[k] = (sem[k] || 0) + t.R; });
  const years = {}; T.forEach(t => { const y = new Date(t.tIn * 1000).getUTCFullYear(); (years[y] = years[y] || []).push(t.R); });
  const byCoin = {}; T.forEach(t => byCoin[t.sym] = (byCoin[t.sym] || 0) + t.R); const tot = R.reduce((x, y) => x + y, 0), topCoin = Object.entries(byCoin).sort((a, b) => b[1] - a[1])[0] || ['', 0];
  const sorted = R.slice().sort((a, b) => b - a), cut = sorted.slice(Math.ceil(sorted.length * 0.05));
  const P = ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 });
  const yrs = (Math.max(...T.map(t => t.tOut)) - Math.min(...T.map(t => t.tIn))) / (365.25 * 86400), ann = P.stats.capital > 0 ? Math.pow(P.stats.capital / 10000, 1 / Math.max(yrs, 0.5)) - 1 : -1;
  return { n: T.length, win: T.filter(t => t.R > 0).length / (T.length || 1), avgR: mean(R), t: tstat(R), twin: mean(TW.map(t => t.R)), nTwin: TW.length, semPos: Object.values(sem).filter(x => x > 0).length, semN: Object.keys(sem).length,
    long: mean(T.filter(t => t.s > 0).map(t => t.R)), nLong: T.filter(t => t.s > 0).length, short: mean(T.filter(t => t.s < 0).map(t => t.R)), nShort: T.filter(t => t.s < 0).length,
    topCoin: topCoin[0], topShare: tot > 0 ? topCoin[1] / tot : null, noTop5: mean(cut), ret: P.stats.ret, dd: P.stats.maxDD, mar: P.stats.maxDD > 0 ? ann / P.stats.maxDD : 0, years: Object.fromEntries(Object.entries(years).map(([y, a]) => [y, { n: a.length, R: mean(a) }])), medBars: (() => { const z = T.map(t => t.j - t.i).sort((a, b) => a - b); return z[z.length >> 1]; })() };
}
function verdictSel(S, SB) {
  const why = []; if (S.n < 300) why.push('< 300 trades'); if (!(S.avgR > 0 && S.t >= 2)) why.push('R ou t insuffisant'); if (!(S.avgR - S.twin >= 0.1)) why.push('pas 0,1 R au-dessus du hasard');
  if (!(S.ret > 0 && S.dd <= 0.30)) why.push('portefeuille'); if (S.semPos < 6) why.push(`${S.semPos}/8 semestres`); if (S.topShare !== null && S.topShare > 0.3) why.push('une crypto > 30 %'); if (!(S.noTop5 >= (SB ? SB.noTop5 : 0))) why.push('plus fragile que le bot sans les 5 % meilleurs');
  if (S.nLong && S.nShort && !(S.long > 0 && S.short > 0)) why.push('longs ou shorts négatifs'); return why;
}

/* ---------- cassure de Bollinger 4h du bot (information : recouvrement et portefeuille commun) ---------- */
function bollinger(set) {
  const T = []; for (const m of set.M) for (const t of ST.trades(m.k, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid', maxBars: 40, stopATR: 0.5, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: 25 } })) {
    if (t.tIn < set.a || t.tIn >= set.b) continue; const rk = rankOf(m.sym, t.tIn); if (!(rk >= set.r0 && rk <= set.r1)) continue; const ret = t.ret - 2 * (FEE + slip(rk)); T.push(Object.assign({}, t, { sym: m.sym, rank: rk, ret, R: ret / t.stopDist, s: t.side })); }
  return T;
}

/* ---------- rapport ---------- */
const out = [], P = (x) => out.push(x), JS = { mode: MODE, sets: [] };
P(`# Mouvements — phase 2 : règles botables — ${MODE === 'selection' ? 'sélection (2020-2023)' : MODE === 'validation' ? 'validation (2024-2025)' : 'test final (2026 et n° 31-100)'}\n`);
P('Protocole et règles figés avant ce lancement : `MOUVEMENTS_PROTOCOLE.md`. Script : `study/mouvements_strategies.js`. Bougies 4h, frais OKX 0,1 % par côté + glissement, entrée à la clôture, stop suiveur sur 10 bougies (sauf mention), 60 bougies max. Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3.\n');
P('@@ENBREF@@\n');
for (const set of SETS) {
  const L = load(set.dir, set.a, set.b, set.r0, set.r1); Object.assign(set, L);
  console.log(`${set.nm} : ${set.M.length} cryptos`);
  P(`## ${set.nm} (${set.M.length} cryptos)\n`);
  P('| Règle | Trades | Gagnants | R moyen | t | Hasard (jumeau) | Longs | Shorts | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Durée méd. | Verdict |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  const B = bollinger(set), SB = B.length ? stats(B, []) : null, res = [];
  for (const [fam, nm, fn, ex] of RULES) {
    if (MODE === 'selection' && nm.startsWith('R1 achats')) continue;   // née de la validation : jamais jugée en sélection
    if (MODE !== 'selection' && nm !== (process.env.MV_ONLY || 'R1 · stop au bas de la bougie')) continue;   // validation et final : seulement la règle retenue en sélection
    const { T, TW } = runRule(set, fn, Object.assign({ trendTwin: fam !== 'R2' }, ex)); if (!T.length) { P(`| ${nm} | 0 | | | | | | | | | | | | | | |`); continue; }
    const S = stats(T, TW), why = MODE === 'selection' ? verdictSel(S, SB) : [];
    const ov = T.filter(t => B.some(b => b.sym === t.sym && b.s === t.s && Math.abs(b.tIn - t.tIn) <= 2 * 14400)).length / T.length;
    const both = B.length ? ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: B.concat(T) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 8, lev: 3, ws: 0.1 }).stats : null;
    res.push({ fam, nm, S, why, ov, both: both ? { ret: both.ret, dd: both.maxDD } : null });
    const verdict = MODE === 'selection' ? (why.length ? 'non : ' + why.join(', ') : '**retenue**') : '';
    P(`| ${nm} | ${S.n} | ${(S.win * 100).toFixed(0)} % | **${f2(S.avgR)}** | ${S.t.toFixed(1)} | ${f2(S.twin)} | ${f2(S.long)} (${S.nLong}) | ${f2(S.short)} (${S.nShort}) | ${S.semPos}/${S.semN} | ${f2(S.noTop5)} | ${S.topCoin.replace('USDT', '')} ${S.topShare === null ? '' : (S.topShare * 100).toFixed(0) + ' %'} | ${pc(S.ret)} | ${(S.dd * 100).toFixed(0)} % | ${S.mar.toFixed(2)} | ${S.medBars} | ${verdict} |`);
  }
  P('\n**Par année (R moyen, nombre de trades)**\n\n| Règle | ' + [...new Set(res.flatMap(r => Object.keys(r.S.years)))].sort().join(' | ') + ' |\n|---|' + [...new Set(res.flatMap(r => Object.keys(r.S.years)))].map(() => '---|').join(''));
  const YS = [...new Set(res.flatMap(r => Object.keys(r.S.years)))].sort();
  for (const r of res) P(`| ${r.nm} | ${YS.map(y => r.S.years[y] ? `${f2(r.S.years[y].R)} (${r.S.years[y].n})` : '—').join(' | ')} |`);
  if (SB) { P(`\n**Information : la cassure de Bollinger 4h du bot sur la même période** : ${SB.n} trades, ${f2(SB.avgR)} R (t ${SB.t.toFixed(1)}), sans les 5 % meilleurs ${f2(SB.noTop5)} R, portefeuille ${pc(SB.ret)}, pire baisse ${(SB.dd * 100).toFixed(0)} %.\n`);
    P('| Règle | Trades en commun avec le bot (± 2 bougies) | Portefeuille commun bot + règle (8 places) |\n|---|---|---|');
    const b8 = ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: B }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 8, lev: 3, ws: 0.1 }).stats;
    P(`| *Bot seul, 8 places* | — | ${pc(b8.ret)}, pire baisse ${(b8.maxDD * 100).toFixed(0)} % |`);
    for (const r of res) P(`| ${r.nm} | ${(r.ov * 100).toFixed(0)} % | ${r.both ? pc(r.both.ret) + ', pire baisse ' + (r.both.dd * 100).toFixed(0) + ' %' : '—'} |`); }
  P('');
  JS.sets.push({ nm: set.nm, bot: SB, rules: res });
}
const DOC = { selection: 'MOUVEMENTS_STRATEGIES.md', validation: 'MOUVEMENTS_VALIDATION.md', final: 'MOUVEMENTS_FINAL.md' }[MODE];
let md = out.join('\n'); const SY = path.join(__dirname, 'mouvements_strategies_synthese.md');
if (fs.existsSync(SY)) { const S = fs.readFileSync(SY, 'utf8'), m2 = S.match(new RegExp(`<!-- ${MODE} -->([\\s\\S]*?)<!-- /${MODE} -->`)); md = md.replace('@@ENBREF@@', m2 ? m2[1].trim() : ''); } else md = md.replace('@@ENBREF@@\n', '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC), md); fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC.replace('.md', '.json')), JSON.stringify(JS, null, 1));
console.log('écrit', DOC);
