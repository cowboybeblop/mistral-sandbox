/* Pourquoi nos stratégies perdent, et lesquelles gagneraient à l'envers (protocole : docs/INVERSION_PROTOCOLE.md, figé avant le premier lancement).
   Pour chaque stratégie : R net, R avant frais (brut), frais en R ; « inverse pure » = mêmes trades dans l'autre sens = −brut − frais.
   Candidate à l'inversion (2020-2023) : brut ≤ −(frais médians) − 0,1 R, t hebdo du brut ≤ −3, brut < 0 chaque année.
   Inverse réelle (candidates seulement) : mêmes entrées dans l'autre sens, stop à la même distance de l'autre côté, sortie au plus tard quand l'origine serait sortie.
   Modes : selection · validation (2024-2025) · final (2026 top 30 + n° 31-100 2024-2026).
   Usage : node study/inversion.js <mode> <15m 2019-2025> <4h 2019-2025> [<15m 2026> <4h 2026> <15m n° 31-100> <4h n° 31-100>] */
'use strict';
const fs = require('fs'), path = require('path'), I = require('../app/indicators.js'), ZC = require('../app/zones_calc.js'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [MODE, D15, D4, D15b, D4b, D15c, D4c] = process.argv.slice(2), nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005, TAKER = 0.001, MAKER = 0.0008, D = (y) => Date.UTC(y, 0, 1) / 1000;
const SETS = { selection: [{ nm: 'Top 30, 2020-2023', d15: D15, d4: D4, a: D(2020), b: D(2024), r0: 1, r1: 30 }], validation: [{ nm: 'Top 30, 2024-2025', d15: D15, d4: D4, a: D(2024), b: D(2026), r0: 1, r1: 30 }],
  final: [{ nm: 'Top 30, 2026', d15: D15b, d4: D4b, a: D(2026), b: D(2027), r0: 1, r1: 30 }, { nm: 'N° 31-100, 2024-2026', d15: D15c, d4: D4c, a: D(2024), b: D(2027), r0: 31, r1: 100 }] }[MODE];
const CAND_F = path.join(__dirname, '..', 'docs', 'INVERSION_CANDIDATS.json'), S15 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'SCAN_SUITE_SEUILS.json'), 'utf8')).S15;
const STRATS = [
  { id: 'S1', nm: 'Bollinger 15 min du bot « 15m expérimental » (130 × 2,9, stop 2 ATR, volume ≥ 2×)', tf: '15m' }, { id: 'S2', nm: 'Bollinger 15 min la plus active (65 × 2,5, stop 0,5 ATR)', tf: '15m' },
  { id: 'S3', nm: 'H1 — retournement avec Hull MA qui tourne', tf: '15m' }, { id: 'S4', nm: 'Bougie forte contre la tendance 15 min et 4h, jouée dans son sens', tf: '15m' },
  { id: 'S5', nm: 'ABCD en devenir, ordre limite en D', tf: '15m' }, { id: 'S6', nm: 'ABCD en devenir, ordre limite en D', tf: '1h' }, { id: 'S7', nm: 'R2 — rejet d’extrême avec volume', tf: '4h' }];
const CAND = MODE === 'selection' ? null : JSON.parse(fs.readFileSync(CAND_F, 'utf8')).ids;

function read(file, a, b, padDays) { return fs.readFileSync(file, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[0] >= a - padDays * 86400 && x[0] < b + 20 * 86400 && x[4] > 0); }
function mk(rows, sym) { const m = { sym, t: rows.map(x => x[0]), o: rows.map(x => x[1]), h: rows.map(x => x[2]), l: rows.map(x => x[3]), c: rows.map(x => x[4]), v: rows.map(x => x[5]) }; m.n = m.c.length; m.A = I.atr(m.h, m.l, m.c, 14); return m; }
function agg(m, sec) { const t = [], o = [], h = [], l = [], c = [], v = []; for (let i = 0; i < m.n; i++) { const b = m.t[i] - m.t[i] % sec; if (!t.length || t[t.length - 1] !== b) { t.push(b); o.push(m.o[i]); h.push(m.h[i]); l.push(m.l[i]); c.push(m.c[i]); v.push(m.v[i]); } else { const k = t.length - 1; h[k] = Math.max(h[k], m.h[i]); l[k] = Math.min(l[k], m.l[i]); c[k] = m.c[i]; v[k] += m.v[i]; } }
  const X = { sym: m.sym, t, o, h, l, c, v, n: t.length }; X.A = I.atr(h, l, c, 14); return X; }
/* trade au marché avec stop suiveur ; renvoie aussi le chemin nécessaire à l'inverse réelle */
function simMarket(m, i, s, sl0, trail, maxB) {
  const entry = m.c[i]; if (!(s * (entry - sl0) > 0)) return null; let stop = sl0, x = null, j = i + 1, why = '';
  for (; j < m.n && j <= i + maxB; j++) { if (s > 0 ? m.o[j] <= stop : m.o[j] >= stop) { x = m.o[j]; why = 'stop'; break; } if (s > 0 ? m.l[j] <= stop : m.h[j] >= stop) { x = stop; why = 'stop'; break; } if (j === i + maxB) { x = m.c[j]; why = 'durée'; break; }
    let e = s > 0 ? Infinity : -Infinity; for (let q = j - trail + 1; q <= j; q++) e = s > 0 ? Math.min(e, m.l[q]) : Math.max(e, m.h[q]); if (s * (e - stop) > 0) stop = e; }
  if (x === null) return null; return { i, j, s, entry, exit: x, stopDist: Math.abs(entry - sl0) / entry, why, entryMaker: false, exitMaker: false };
}
/* inverse réelle : entrée dans l'autre sens au même prix, stop à la même distance de l'autre côté, sortie au plus tard quand l'origine serait sortie */
function inverse(m, T) {
  const s = -T.s, e = T.entry, sl = e - s * T.stopDist * e; let x = null, j = T.i + 1, why = '';
  for (; j <= T.j && j < m.n; j++) { if (s > 0 ? m.o[j] <= sl : m.o[j] >= sl) { x = m.o[j]; why = 'stop'; break; } if (s > 0 ? m.l[j] <= sl : m.h[j] >= sl) { x = sl; why = 'stop'; break; } if (j === T.j) { x = T.exit; why = 'sortie de l’origine'; break; } }
  if (x === null) return null; return { i: T.i, j, s, entry: e, exit: x, stopDist: T.stopDist, why, entryMaker: false, exitMaker: false };
}
const isExt = (m, i, s) => { let e = s > 0 ? Infinity : -Infinity; for (let q = i - 20; q < i; q++) e = s > 0 ? Math.min(e, m.l[q]) : Math.max(e, m.h[q]); return { ok: s * (e - (s > 0 ? m.l[i] : m.h[i])) > 0, e }; };
function signals(id, m, okI) {
  const out = [];
  if (id === 'S1' || id === 'S2') { const g = id === 'S1' ? { period: 130, mult: 2.9, stopATR: 2, vol: 2 } : { period: 65, mult: 2.5, stopATR: 0.5, vol: 0 };
    const k = m.t.map((t, i) => ({ time: t, open: m.o[i], high: m.h[i], low: m.l[i], close: m.c[i], volume: m.v[i] })), idx = new Map(m.t.map((t, i) => [t, i]));
    for (const t of ST.trades(k, { period: g.period, mult: g.mult, cost: 0, from: 300, exit: 'mid', maxBars: Math.round(0.62 * g.period), stopATR: g.stopATR, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: Math.round(0.385 * g.period), minVolR: g.vol } })) {
      const i = idx.get(t.tIn), j = idx.get(t.tOut); if (i === undefined || j === undefined || !okI(i)) continue; out.push({ i, j, s: t.side, entry: t.entry, exit: t.exit, stopDist: t.stopDist, why: t.why, grossOverride: t.ret, entryMaker: false, exitMaker: false }); } return out; }
  if (id === 'S3') { m.hma = m.hma || I.hma(m.c, 21); let busy = -1; for (let i = 300; i < m.n - 1; i++) { if (i <= busy || !okI(i)) continue; for (const s of [1, -1]) { if (!isExt(m, i, s).ok) continue; const v = nn(m.hma[i - 3]) ? s * (m.hma[i] - m.hma[i - 3]) / m.A[i] : null; if (!(nn(v) && v >= S15)) continue;
      const T = simMarket(m, i, s, (s > 0 ? m.l[i] : m.h[i]) - s * 0.5 * m.A[i], 20, 64); if (T) { out.push(T); busy = T.j; } break; } } return out; }
  if (id === 'S4') { m.e200 = m.e200 || I.ema(m.c, 200); if (!m.tr4) { const X = agg(m, 14400), E = I.ema(X.c, 200), ix = new Map(X.t.map((x, i) => [x, i])); m.tr4 = m.t.map(ti => { const j = ix.get(ti + 900 - (ti + 900) % 14400 - 14400); return j === undefined || j < 200 ? 0 : Math.sign(X.c[j] - E[j]); }); }
    let busy = -1; for (let i = 300; i < m.n - 1; i++) { if (i <= busy || !okI(i)) continue; const a = m.A[i - 1], body = m.c[i] - m.o[i], s = Math.sign(body) || 1; if (!(Math.abs(body) >= 3 * a && Math.abs(body) <= 6 * a)) continue;
      if (!(s * (m.c[i] - m.e200[i]) < 0 && m.tr4[i] === -s)) continue; const T = simMarket(m, i, s, s > 0 ? m.l[i] : m.h[i], 20, 64); if (T) { out.push(T); busy = T.j; } } return out; }
  if (id === 'S5' || id === 'S6') { const P = I.zigzag(m.h, m.l, m.A.map(a => nn(a) ? 3 * a : null)).filter(p => !p.pending).map(p => ({ i: p.i, price: p.price, conf: p.conf })); let busy = -1;
    for (let k = 0; k + 2 < P.length; k++) { const A = P[k].price, B = P[k + 1].price, C = P[k + 2].price, s = Math.sign(B - A), AB = Math.abs(B - A), cC = P[k + 2].conf; if (!AB || s * (C - A) <= 0 || !nn(cC) || cC <= busy || !okI(cC)) continue;
      const bc = Math.abs(C - B) / AB; if (!(bc >= 0.382 * 0.9 && bc <= 0.886 * 1.1)) continue; const Dp = C + s * AB, stop = Dp + s * 0.272 * AB, tgt = Dp - s * 0.618 * AB, wait = Math.max(8, 2 * (P[k + 2].i - P[k].i)); if (s * (Dp - m.c[cC]) <= 0) continue;
      let fill = -1; for (let j = cC + 1; j < m.n && j <= cC + wait; j++) { if (s * (C - (s > 0 ? m.l[j] : m.h[j])) > 0) break; if (s > 0 ? m.h[j] > Dp : m.l[j] < Dp) { fill = j; break; } } if (fill < 0) continue;
      let x = null, why = '', j = fill; for (; j < m.n && j <= fill + 64; j++) { const hs = s > 0 ? m.h[j] >= stop : m.l[j] <= stop, ht = j > fill && (s > 0 ? m.l[j] < tgt : m.h[j] > tgt); if (hs) { x = stop; why = 'stop'; break; } if (ht) { x = tgt; why = 'objectif'; break; } if (j === fill + 64) { x = m.c[j]; why = 'durée'; break; } }
      if (x === null) continue; out.push({ i: fill, j, s: -s, entry: Dp, exit: x, stopDist: Math.abs(stop - Dp) / Dp, why, entryMaker: true, exitMaker: why === 'objectif' }); busy = j; } return out; }
  if (id === 'S7') { m.vs = m.vs || I.sma(m.v, 20); let busy = -1; for (let i = 300; i < m.n - 1; i++) { if (i <= busy || !okI(i)) continue; for (const s of [1, -1]) { const X = isExt(m, i, s), lowS = s > 0 ? m.l[i] : m.h[i]; if (!(X.ok && s * (m.c[i] - X.e) > 0)) continue;
      const rg = m.h[i] - m.l[i] || 1e-12, wick = (s > 0 ? Math.min(m.o[i], m.c[i]) - m.l[i] : m.h[i] - Math.max(m.o[i], m.c[i])) / rg; if (wick < 0.5 || !(m.vs[i - 1] > 0 && m.v[i] / m.vs[i - 1] >= 2)) continue;
      const T = simMarket(m, i, s, lowS - s * 0.2 * m.A[i - 1], 10, 60); if (T) { out.push(T); busy = T.j; } break; } } return out; }
  return out;
}
function finish(T, m, rk) { const gross = T.grossOverride ?? T.s * (T.exit / T.entry - 1), fee = (T.entryMaker ? MAKER : TAKER + slip(rk)) + (T.exitMaker ? MAKER : TAKER + slip(rk)), net = gross - fee;
  return { s: T.s, sym: m.sym, rank: rk, tIn: m.t[T.i], tOut: m.t[Math.min(T.j, m.n - 1)], stopDist: T.stopDist, gross, fee, ret: net, R: net / T.stopDist, gR: gross / T.stopDist, fR: fee / T.stopDist, why: T.why, y: new Date(m.t[T.i] * 1000).getUTCFullYear(), wk: Math.floor((m.t[T.i] - 4 * 86400) / 604800) }; }
/* ---------- passage ---------- */
function runSet(set) {
  const R = {}, INV = {}; for (const S of STRATS) { if (CAND && !CAND.includes(S.id)) continue; R[S.id] = []; INV[S.id] = []; }
  const need15 = STRATS.some(S => R[S.id] && S.tf !== '4h'), need4 = !!R.S7;
  if (need15 && set.d15) for (const f of fs.readdirSync(set.d15).filter(f => f.endsWith('-15m.csv'))) {
    const sym = f.split('-')[0], rows = read(path.join(set.d15, f), set.a, set.b, 40); if (rows.length < 4000) continue; const m = mk(rows, sym);
    const ok = (X) => (i) => X.t[i] >= set.a && X.t[i] < set.b && (() => { const r = rankOf(sym, X.t[i]); return r >= set.r0 && r <= set.r1; })(); if (!m.t.some((t, i) => ok(m)(i))) continue;
    const H1 = R.S6 ? agg(m, 3600) : null;
    for (const S of STRATS) { if (!R[S.id] || S.tf === '4h') continue; const X = S.tf === '1h' ? H1 : m; for (const T of signals(S.id, X, ok(X))) { const rk = rankOf(sym, X.t[T.i]); R[S.id].push(finish(T, X, rk)); const iv = inverse(X, T); if (iv) INV[S.id].push(finish(iv, X, rk)); } }
    process.stdout.write('.'); }
  if (need4 && set.d4) for (const f of fs.readdirSync(set.d4).filter(f => f.endsWith('-4h.csv'))) {
    const sym = f.split('-')[0], rows = read(path.join(set.d4, f), set.a, set.b, 250); if (rows.length < 400) continue; const m = mk(rows, sym);
    const ok = (i) => m.t[i] >= set.a && m.t[i] < set.b && (() => { const r = rankOf(sym, m.t[i]); return r >= set.r0 && r <= set.r1; })(); if (!m.t.some((t, i) => ok(i))) continue;
    for (const T of signals('S7', m, ok)) { const rk = rankOf(sym, m.t[T.i]); R.S7.push(finish(T, m, rk)); const iv = inverse(m, T); if (iv) INV.S7.push(finish(iv, m, rk)); } }
  return { R, INV };
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, med = (a) => { const z = a.slice().sort((x, y) => x - y); return z.length ? z[z.length >> 1] : 0; };
const tW = (T, k) => { const W = new Map(); T.forEach(t => W.set(t.wk, (W.get(t.wk) || 0) + t[k])); const a = [...W.values()]; if (a.length < 3) return 0; const mu = mean(a), sd = Math.sqrt(a.reduce((x, y) => x + (y - mu) ** 2, 0) / (a.length - 1)); return sd ? mu / sd * Math.sqrt(a.length) : 0; };
const f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2), pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %';
const port = (T) => { const P = ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats; return P; };
const out = [], P = (x) => out.push(x), J = { mode: MODE, sets: [] };
P(`# Pourquoi nos stratégies perdent, et lesquelles gagneraient à l’envers — ${MODE === 'selection' ? 'décomposition et sélection (2020-2023)' : MODE === 'validation' ? 'validation des inverses (2024-2025)' : 'test final des inverses (2026 et n° 31-100)'}\n`);
P('Protocole figé avant le premier lancement : `INVERSION_PROTOCOLE.md`. Script : `study/inversion.js`. **Brut** = résultat avant les frais OKX (pour S1 et S2, le moteur du bot compte déjà 0,02 % de glissement à l’entrée). **Frais** = aller-retour (0,1 % par côté au marché + glissement ; 0,08 % pour un ordre limite). Unité R = distance du stop de la stratégie d’origine. **Inverse pure** = mêmes trades dans l’autre sens = − brut − frais. **Inverse réelle** = mêmes entrées dans l’autre sens, stop à la même distance de l’autre côté, sortie au plus tard quand l’origine serait sortie.\n');
P('@@ENBREF@@\n');
for (const set of SETS) {
  const { R, INV } = runSet(set); console.log(`\n${set.nm}`); const rows = [];
  P(`## ${set.nm}\n\n| N° | Stratégie | Unité | Trades | R net | R brut | Frais (R, méd.) | t hebdo du brut | Brut par année | Sorties au stop | Inverse pure (R net) | Inverse réelle (R net) | Inverse réelle : t hebdo | Inverse réelle : portefeuille | Candidate ? |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|`);
  for (const S of STRATS) { const T = R[S.id]; if (!T) continue; if (!T.length) { P(`| ${S.id} | ${S.nm} | ${S.tf} | 0 |||||||||||| `); continue; }
    const g = mean(T.map(t => t.gR)), fm = med(T.map(t => t.fR)), tg = tW(T, 'gR'), yrs = {}; T.forEach(t => (yrs[t.y] = yrs[t.y] || []).push(t.gR)); const ym = Object.fromEntries(Object.entries(yrs).map(([y, a]) => [y, mean(a)]));
    const IV = INV[S.id], ivR = mean(IV.map(t => t.R)), ivT = tW(IV, 'R'), ivP = IV.length ? port(IV) : null, pure = mean(T.map(t => -t.gR - t.fR));
    const cand = MODE === 'selection' ? (g <= -fm - 0.1 && tg <= -3 && Object.values(ym).every(x => x < 0)) : null;
    const ivY = {}; IV.forEach(t => (ivY[t.y] = ivY[t.y] || []).push(t.R));
    rows.push({ id: S.id, n: T.length, net: mean(T.map(t => t.R)), g, fm, tg, ym, pure, ivR, ivT, ivRet: ivP ? ivP.ret : null, ivDD: ivP ? ivP.maxDD : null, ivY: Object.fromEntries(Object.entries(ivY).map(([y, a]) => [y, mean(a)])), cand, ivN: IV.length });
    P(`| ${S.id} | ${S.nm} | ${S.tf} | ${T.length} | ${f2(mean(T.map(t => t.R)))} | **${f2(g)}** | ${fm.toFixed(2)} | ${tg.toFixed(1)} | ${Object.entries(ym).map(([y, x]) => y.slice(2) + ' ' + f2(x)).join(' · ')} | ${(T.filter(t => t.why === 'stop').length / T.length * 100).toFixed(0)} % | ${f2(pure)} | **${f2(ivR)}** | ${ivT.toFixed(1)} | ${ivP ? pc(ivP.ret) + ', baisse ' + (ivP.maxDD * 100).toFixed(0) + ' %' : '—'} | ${MODE === 'selection' ? (cand ? '**OUI**' : 'non') : ''} |`); }
  if (MODE !== 'selection') { P('\n**Inverses réelles par année (R net)** : ' + rows.map(r => `${r.id} : ` + Object.entries(r.ivY).map(([y, x]) => `${y} ${f2(x)}`).join(' · ')).join(' ; ') + '\n'); }
  P(''); J.sets.push({ nm: set.nm, rows });
}
if (MODE === 'selection') { const ids = J.sets[0].rows.filter(r => r.cand).map(r => r.id); fs.writeFileSync(CAND_F, JSON.stringify({ ids, date: '2026-12-13', note: 'candidates à l’inversion selon le critère du protocole, sur 2020-2023' }, null, 1)); console.log('candidates', ids); }
const DOC = { selection: 'INVERSION.md', validation: 'INVERSION_VALIDATION.md', final: 'INVERSION_FINAL.md' }[MODE];
let md = out.join('\n'); const SY = path.join(__dirname, 'inversion_synthese.md'); if (fs.existsSync(SY)) { const m2 = fs.readFileSync(SY, 'utf8').match(new RegExp(`<!-- ${MODE} -->([\\s\\S]*?)<!-- /${MODE} -->`)); md = md.replace('@@ENBREF@@', m2 ? m2[1].trim() : ''); } else md = md.replace('@@ENBREF@@\n', '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC), md); fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC.replace('.md', '.json')), JSON.stringify(J, null, 1)); console.log('écrit', DOC);
