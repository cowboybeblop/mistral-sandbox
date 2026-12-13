/* Backtest des 2 mesures qui ressortent du passage complet (protocole : docs/SCAN_SUITE_PROTOCOLE.md, figé avant le premier lancement).
   H1 (15 min) retournement avec Hull MA qui tourne · H2 (4h) continuation près de l'extrémité de la jambe.
   Modes : selection (2020-2023 ; calcule et fige les seuils S15 / S4 dans docs/SCAN_SUITE_SEUILS.json) · validation (2024-2025) · final (2026 top 30 + n° 31-100 2024-2026).
   Usage : node study/scan_suite.js <mode> <15m top 30> <4h top 30> [<15m 2026> <4h 2026> <15m n° 31-100> <4h n° 31-100>] */
'use strict';
const fs = require('fs'), path = require('path'), I = require('../app/indicators.js'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [MODE, D15, D4, D15b, D4b, D15c, D4c] = process.argv.slice(2), nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
let seed = 31337; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005, TAKER = 0.001, D = (y) => Date.UTC(y, 0, 1) / 1000;
const VUS15 = new Set(['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'DOGEUSDT', 'SOLUSDT', 'XRPUSDT']);
const SETS = { selection: [{ nm: 'Top 30, 2020-2023', d15: D15, d4: D4, a: D(2020), b: D(2024), r0: 1, r1: 30 }], validation: [{ nm: 'Top 30, 2024-2025', d15: D15, d4: D4, a: D(2024), b: D(2026), r0: 1, r1: 30 }],
  final: [{ nm: 'Top 30, 2026', d15: D15b, d4: D4b, a: D(2026), b: D(2027), r0: 1, r1: 30 }, { nm: 'N° 31-100, 2024-2026', d15: D15c, d4: D4c, a: D(2024), b: D(2027), r0: 31, r1: 100 }] }[MODE];
const SEUILS_F = path.join(__dirname, '..', 'docs', 'SCAN_SUITE_SEUILS.json');
const load = (dir, tf, set) => fs.readdirSync(dir).filter(f => f.endsWith(`-${tf}.csv`)).map(f => f.split('-')[0]);
function read(dir, sym, tf, set, padDays) { return fs.readFileSync(path.join(dir, `${sym}-${tf}.csv`), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[0] >= set.a - padDays * 86400 && x[0] < set.b + 30 * 86400 && x[4] > 0); }
function mk(rows, sym) { const m = { sym, t: rows.map(x => x[0]), o: rows.map(x => x[1]), h: rows.map(x => x[2]), l: rows.map(x => x[3]), c: rows.map(x => x[4]) }; m.n = m.c.length; m.A = I.atr(m.h, m.l, m.c, 14); return m; }
const okI = (m, i, set) => m.t[i] >= set.a && m.t[i] < set.b && (() => { const r = rankOf(m.sym, m.t[i]); return r >= set.r0 && r <= set.r1; })();
/* mesures */
const isExt = (m, i, s) => { let e = s > 0 ? Infinity : -Infinity; for (let q = i - 20; q < i; q++) e = s > 0 ? Math.min(e, m.l[q]) : Math.max(e, m.h[q]); return s * (e - (s > 0 ? m.l[i] : m.h[i])) > 0; };
const hmaSlope = (m, i, s) => nn(m.hma[i]) && nn(m.hma[i - 3]) && m.A[i] > 0 ? s * (m.hma[i] - m.hma[i - 3]) / m.A[i] : null;
function fibAt(m, i, s) { const Z = m.zzC; let lo = 0, hi = Z.length; while (lo < hi) { const md = (lo + hi) >> 1; if (Z[md].conf <= i) lo = md + 1; else hi = md; }   // Z trié par conf (croissant)
  for (let q = lo - 1; q >= 1; q--) { const p = Z[q]; if (s > 0 ? p.type === 'H' : p.type === 'L') { const A = Z[q - 1]; return (p.price - (s > 0 ? m.l[i] : m.h[i])) / (p.price - A.price); } } return null; }
/* trade au marché avec stop suiveur (bougies avant l'entrée comprises) */
function sim(m, i, s, sl0, trail, rk) {
  const entry = m.c[i]; if (!(s * (entry - sl0) > 0)) return null; let stop = sl0, x = null, j = i + 1;
  for (; j < m.n && j <= i + 64; j++) { if (s > 0 ? m.o[j] <= stop : m.o[j] >= stop) { x = m.o[j]; break; } if (s > 0 ? m.l[j] <= stop : m.h[j] >= stop) { x = stop; break; } if (j === i + 64) { x = m.c[j]; break; }
    let e = s > 0 ? Infinity : -Infinity; for (let q = j - trail + 1; q <= j; q++) e = s > 0 ? Math.min(e, m.l[q]) : Math.max(e, m.h[q]); if (s * (e - stop) > 0) stop = e; }
  if (x === null) return null; const sd = Math.abs(entry - sl0) / entry, ret = s * (x / entry - 1) - 2 * (TAKER + slip(rk)); return { i, j, s, stopDist: sd, ret, R: ret / sd, tIn: m.t[i], tOut: m.t[j], rank: rk, sym: m.sym };
}
const q = (a, p) => { const z = a.filter(nn).sort((x, y) => x - y); return z[Math.floor(p * (z.length - 1))]; };

/* ---------- seuils ---------- */
let SEUILS;
if (MODE === 'selection') {
  const v15 = [], v4 = []; const set = SETS[0];
  for (const sym of load(set.d15, '15m')) { const rows = read(set.d15, sym, '15m', set, 20); if (rows.length < 3000) continue; const m = mk(rows, sym); m.hma = I.hma(m.c, 21);
    for (let i = 300; i < m.n - 65; i++) { if (!okI(m, i, set)) continue; for (const s of [1, -1]) if (isExt(m, i, s)) { const v = hmaSlope(m, i, s); if (nn(v)) v15.push(v); } } }
  for (const sym of load(set.d4, '4h')) { const rows = read(set.d4, sym, '4h', set, 200); if (rows.length < 400) continue; const m = mk(rows, sym); m.zzC = I.zigzag(m.h, m.l, m.A.map(a => nn(a) ? 4 * a : null)).filter(p => !p.pending).sort((a, b) => a.conf - b.conf);
    for (let i = 300; i < m.n - 65; i++) { if (!okI(m, i, set)) continue; for (const s of [1, -1]) { const v = fibAt(m, i, s); if (nn(v)) v4.push(v); } } }
  SEUILS = { S15: q(v15, 2 / 3), S15med: q(v15, 0.5), S4: q(v4, 1 / 3), S4med: q(v4, 0.5), n15: v15.length, n4: v4.length, date: '2026-12-13', note: 'calculés sur 2020-2023, top 30 ; figés pour la validation et le test final' };
  fs.writeFileSync(SEUILS_F, JSON.stringify(SEUILS, null, 1)); console.log('seuils', SEUILS);
} else SEUILS = JSON.parse(fs.readFileSync(SEUILS_F, 'utf8'));

/* ---------- règles ---------- */
const RULES = [
  { nm: 'H1 — Retournement avec Hull MA qui tourne', tf: '15m', thr: SEUILS.S15, trail: 20, stopA: 0.5 }, { nm: 'H1 · stop suiveur 10 bougies', tf: '15m', thr: SEUILS.S15, trail: 10, stopA: 0.5 },
  { nm: 'H1 · stop 1 ATR', tf: '15m', thr: SEUILS.S15, trail: 20, stopA: 1 }, { nm: 'H1 · seuil = médiane', tf: '15m', thr: SEUILS.S15med, trail: 20, stopA: 0.5 },
  { nm: 'H2 — Continuation près de l’extrémité de la jambe', tf: '4h', thr: SEUILS.S4, trail: 20, stopA: 2 }, { nm: 'H2 · stop 3 ATR', tf: '4h', thr: SEUILS.S4, trail: 20, stopA: 3 },
  { nm: 'H2 · stop suiveur 10 bougies', tf: '4h', thr: SEUILS.S4, trail: 10, stopA: 2 }, { nm: 'H2 · seuil = médiane', tf: '4h', thr: SEUILS.S4med, trail: 20, stopA: 2 }];
const ONLY = MODE === 'selection' ? null : (process.env.SUITE_ONLY || '').split('|').filter(Boolean);
function runSet(set) {
  const res = {}; RULES.forEach(r => { if (!ONLY || ONLY.includes(r.nm)) res[r.nm] = { T: [], TW: [] }; });
  for (const tf of ['15m', '4h']) { const rules = RULES.filter(r => r.tf === tf && res[r.nm]); if (!rules.length) continue; const dir = tf === '15m' ? set.d15 : set.d4; if (!dir) continue;
    for (const sym of load(dir, tf)) { const rows = read(dir, sym, tf, set, tf === '15m' ? 20 : 200); if (rows.length < (tf === '15m' ? 3000 : 400)) continue; const m = mk(rows, sym);
      if (!m.t.some((t, i) => okI(m, i, set))) continue;
      if (tf === '15m') m.hma = I.hma(m.c, 21); else m.zzC = I.zigzag(m.h, m.l, m.A.map(a => nn(a) ? 4 * a : null)).filter(p => !p.pending).sort((a, b) => a.conf - b.conf);
      const pool = {}; if (tf === '15m') for (let i = 300; i < m.n - 65; i++) { if (!okI(m, i, set)) continue; for (const s of [1, -1]) if (isExt(m, i, s)) { const k = new Date(m.t[i] * 1000).getUTCFullYear() + ':' + s; (pool[k] = pool[k] || []).push(i); } }
      for (const r of rules) { let busy = -1;
        for (let i = 300; i < m.n - 1; i++) { if (i <= busy || !okI(m, i, set)) continue; const rk = rankOf(sym, m.t[i]);
          for (const s of [1, -1]) {
            let sig = false, sl = null;
            if (tf === '15m') { if (isExt(m, i, s)) { const v = hmaSlope(m, i, s); if (nn(v) && v >= r.thr) { sig = true; sl = (s > 0 ? m.l[i] : m.h[i]) - s * r.stopA * m.A[i]; } } }
            else { const f0 = fibAt(m, i, s), f1 = fibAt(m, i - 1, s); if (nn(f0) && nn(f1) && f0 < r.thr && f1 >= r.thr) { sig = true; sl = m.c[i] - s * r.stopA * m.A[i]; } }
            if (!sig) continue; const tr = sim(m, i, s, sl, r.trail, rk); if (!tr) continue; res[r.nm].T.push(tr); busy = tr.j;
            // témoin
            const kA = Math.abs(m.c[i] - sl) / m.A[i], y = new Date(m.t[i] * 1000).getUTCFullYear(); let i2 = -1;
            if (tf === '15m') { const P = pool[y + ':' + s]; if (P && P.length) i2 = P[Math.floor(rnd() * P.length)]; } else for (let k = 0; k < 50; k++) { const c = 300 + Math.floor(rnd() * (m.n - 366)); if (new Date(m.t[c] * 1000).getUTCFullYear() === y) { i2 = c; break; } }
            if (i2 > 0) { const tw = sim(m, i2, s, m.c[i2] - s * kA * m.A[i2], r.trail, rk); if (tw) res[r.nm].TW.push(tw); }
            break; } } }
      process.stdout.write('.'); } }
  return res;
}
/* ---------- statistiques ---------- */
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, tst = (a) => { if (a.length < 3) return 0; const mu = mean(a), sd = Math.sqrt(a.reduce((x, y) => x + (y - mu) ** 2, 0) / (a.length - 1)); return sd ? mu / sd * Math.sqrt(a.length) : 0; };
const pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x, d = 2) => (x >= 0 ? '+' : '') + x.toFixed(d);
function stats(T, TW) {
  const R = T.map(t => t.R), wk = new Map(), sem = {}, yrs = {}, coin = {}; T.forEach(t => { const w = Math.floor((t.tIn - 4 * 86400) / 604800); wk.set(w, (wk.get(w) || 0) + t.R); const d = new Date(t.tIn * 1000), k = d.getUTCFullYear() + (d.getUTCMonth() < 6 ? ' S1' : ' S2'); sem[k] = (sem[k] || 0) + t.R; (yrs[d.getUTCFullYear()] = yrs[d.getUTCFullYear()] || []).push(t.R); coin[t.sym] = (coin[t.sym] || 0) + t.R; });
  const tot = R.reduce((x, y) => x + y, 0), top = Object.entries(coin).sort((a, b) => b[1] - a[1])[0] || ['', 0], srt = R.slice().sort((a, b) => b - a);
  const P = ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }), yr = T.length ? (T.reduce((x, t) => Math.max(x, t.tOut), -Infinity) - T.reduce((x, t) => Math.min(x, t.tIn), Infinity)) / 31557600 : 1, ann = P.stats.capital > 0 ? Math.pow(P.stats.capital / 10000, 1 / Math.max(yr, 0.5)) - 1 : -1;
  return { n: T.length, win: T.filter(t => t.R > 0).length / (T.length || 1), avgR: mean(R), tTrade: tst(R), tWeek: tst([...wk.values()]), twin: mean(TW.map(t => t.R)), long: mean(T.filter(t => t.s > 0).map(t => t.R)), nL: T.filter(t => t.s > 0).length, short: mean(T.filter(t => t.s < 0).map(t => t.R)), nS: T.filter(t => t.s < 0).length,
    semPos: Object.values(sem).filter(x => x > 0).length, semN: Object.keys(sem).length, topCoin: top[0], topShare: tot > 0 ? top[1] / tot : null, noTop5: mean(srt.slice(Math.ceil(srt.length * 0.05))), ret: P.stats.ret, dd: P.stats.maxDD, mar: P.stats.maxDD > 0 ? ann / P.stats.maxDD : 0,
    years: Object.fromEntries(Object.entries(yrs).map(([y, a]) => [y, { n: a.length, R: mean(a) }])), sans6: mean(T.filter(t => !VUS15.has(t.sym)).map(t => t.R)), nSans6: T.filter(t => !VUS15.has(t.sym)).length };
}
function bollinger(set) { const T = []; if (!set.d4) return T; for (const sym of load(set.d4, '4h')) { const r = read(set.d4, sym, '4h', set, 200); if (r.length < 400) continue; const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] }));
  for (const t of ST.trades(k, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid', maxBars: 40, stopATR: 0.5, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: 25 } })) { if (t.tIn < set.a || t.tIn >= set.b) continue; const rk = rankOf(sym, t.tIn); if (!(rk >= set.r0 && rk <= set.r1)) continue; const ret = t.ret - 2 * (TAKER + slip(rk)); T.push(Object.assign({}, t, { sym, rank: rk, ret, R: ret / t.stopDist, s: t.side })); } } return T; }
const out = [], Pp = (x) => out.push(x), J = { mode: MODE, seuils: SEUILS, sets: [] };
Pp(`# Suite du passage complet sur les indicateurs — ${MODE === 'selection' ? 'sélection (2020-2023)' : MODE === 'validation' ? 'validation (2024-2025)' : 'test final (2026 et n° 31-100)'}\n`);
Pp(`Protocole figé avant le premier lancement : \`SCAN_SUITE_PROTOCOLE.md\`. Script : \`study/scan_suite.js\`. Seuils calculés sur 2020-2023 et figés (\`SCAN_SUITE_SEUILS.json\`) : **S15 = ${SEUILS.S15.toFixed(3)}** (pente HMA, tiers haut ; médiane ${SEUILS.S15med.toFixed(3)}), **S4 = ${SEUILS.S4.toFixed(3)}** (retracement, tiers bas ; médiane ${SEUILS.S4med.toFixed(3)}). t hebdo = t des sommes de R par semaine.\n`);
Pp('@@ENBREF@@\n');
for (const set of SETS) {
  const res = runSet(set), B = bollinger(set), SB = B.length ? stats(B, []) : null; console.log(`\n${set.nm}`);
  Pp(`## ${set.nm}\n\n| Règle | Trades | Gagnants | R moyen | t hebdo | t par trade | Témoin | Achats | Ventes | Sans les 6 déjà vus en 15 min | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Verdict |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|`);
  const rows = [];
  for (const [nm, { T, TW }] of Object.entries(res)) { if (!T.length) { Pp(`| ${nm} | 0 ||||||||||||||||`); continue; } const S = stats(T, TW), w = [];
    if (MODE === 'selection') { if (S.n < 300) w.push('< 300 trades'); if (!(S.avgR > 0 && S.tWeek >= 2)) w.push('R ou t hebdo insuffisant'); if (!(S.avgR - S.twin >= 0.1)) w.push('pas 0,1 R au-dessus du témoin'); if (!(S.ret > 0 && S.dd <= 0.3)) w.push('portefeuille');
      if (S.semPos < 6) w.push(`${S.semPos}/8 semestres`); if (S.topShare !== null && S.topShare > 0.3) w.push('une crypto > 30 %'); if (SB && !(S.noTop5 >= SB.noTop5)) w.push('plus fragile que le bot'); if (!(S.long > 0 && S.short > 0)) w.push('achats ou ventes négatifs'); }
    rows.push({ nm, S, w }); const ov = T.filter(t => B.some(b => b.sym === t.sym && b.s === t.s && Math.abs(b.tIn - t.tIn) <= 8 * 3600)).length / T.length;
    Pp(`| ${nm} | ${S.n} | ${(S.win * 100).toFixed(0)} % | **${f2(S.avgR)}** | ${S.tWeek.toFixed(1)} | ${S.tTrade.toFixed(1)} | ${f2(S.twin)} | ${f2(S.long)} (${S.nL}) | ${f2(S.short)} (${S.nS}) | ${f2(S.sans6)} (${S.nSans6}) | ${S.semPos}/${S.semN} | ${f2(S.noTop5)} | ${S.topCoin.replace('USDT', '')} ${S.topShare === null ? '' : (S.topShare * 100).toFixed(0) + ' %'} | ${pc(S.ret)} | ${(S.dd * 100).toFixed(0)} % | ${S.mar.toFixed(2)} | ${MODE === 'selection' ? (w.length ? 'non : ' + w.join(', ') : '**retenue**') : ''} |`);
    rows[rows.length - 1].ov = ov; }
  const YS = [...new Set(rows.flatMap(r => Object.keys(r.S.years)))].sort();
  Pp('\n**Par année (R moyen, trades)**\n\n| Règle | ' + YS.join(' | ') + ' |\n|---|' + YS.map(() => '---|').join('')); for (const r of rows) Pp(`| ${r.nm} | ${YS.map(y => r.S.years[y] ? `${f2(r.S.years[y].R)} (${r.S.years[y].n})` : '—').join(' | ')} |`);
  if (SB) { Pp(`\n**Référence : cassure de Bollinger 4h du bot** : ${SB.n} trades, ${f2(SB.avgR)} R (t hebdo ${SB.tWeek.toFixed(1)}), sans les 5 % meilleurs ${f2(SB.noTop5)} R, portefeuille ${pc(SB.ret)}, pire baisse ${(SB.dd * 100).toFixed(0)} %.\n`);
    Pp('| Règle | Trades en commun avec le bot | Portefeuille commun bot + règle (8 places) |\n|---|---|---|'); const b8 = ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: B }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 8, lev: 3, ws: 0.1 }).stats; Pp(`| *Bot seul, 8 places* | — | ${pc(b8.ret)}, pire baisse ${(b8.maxDD * 100).toFixed(0)} % |`);
    for (const r of rows) { const both = ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: B.concat(res[r.nm].T) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 8, lev: 3, ws: 0.1 }).stats; Pp(`| ${r.nm} | ${(r.ov * 100).toFixed(0)} % | ${pc(both.ret)}, pire baisse ${(both.maxDD * 100).toFixed(0)} % |`); } }
  Pp(''); J.sets.push({ nm: set.nm, bot: SB, rules: rows.map(r => ({ nm: r.nm, S: r.S, w: r.w })) });
}
const DOC = { selection: 'SCAN_SUITE_SELECTION.md', validation: 'SCAN_SUITE_VALIDATION.md', final: 'SCAN_SUITE_FINAL.md' }[MODE];
let md = out.join('\n'); const SY = path.join(__dirname, 'scan_suite_synthese.md'); if (fs.existsSync(SY)) { const m2 = fs.readFileSync(SY, 'utf8').match(new RegExp(`<!-- ${MODE} -->([\\s\\S]*?)<!-- /${MODE} -->`)); md = md.replace('@@ENBREF@@', m2 ? m2[1].trim() : ''); } else md = md.replace('@@ENBREF@@\n', '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC), md); fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC.replace('.md', '.json')), JSON.stringify(J, null, 1)); console.log('écrit', DOC);
