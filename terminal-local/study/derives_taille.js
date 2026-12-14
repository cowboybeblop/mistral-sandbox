/* Règle F4 « risque selon la prime » (protocole : docs/DERIVES_PROTOCOLE.md, ajout du 14/12/2026, seuils figés avant tout jugement).
   Mêmes signaux que le bot (cassure de Bollinger 4h et 1h), risque 1 % si primeZ orientée ≤ 0,212, 0,5 % si ≥ 0,809, 0,75 % sinon.
   Comparée au bot (0,75 % partout) et à F3 (financement). Critère : MAR meilleur que le bot, pire baisse au plus 2 points au-dessus.
   Modes : validation (2024-2025 top 30, + 2022-2023 pour information) · final (2026 top 30 ; n° 31-100 2024-2026).
   Usage : node study/derives_taille.js <mode> <4h> <1h> <fut> <financement> [<4h 2026> <1h 2026> <4h n° 31-100> <1h n° 31-100>] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [MODE, D4, D1, FUT, FUND, D4b, D1b, D4c, D1c] = process.argv.slice(2), nn = (v) => v !== null && v !== undefined && Number.isFinite(v), D = (y) => Date.UTC(y, 0, 1) / 1000;
const Q1 = 0.212, Q2 = 0.809;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005;
const SETS = { validation: [{ nm: 'Sélection 2022-2023 (information : les seuils en viennent)', d4: D4, d1: D1, a: D(2022), b: D(2024), r0: 1, r1: 30, info: true }, { nm: 'Validation 2024-2025, top 30', d4: D4, d1: D1, a: D(2024), b: D(2026), r0: 1, r1: 30 }],
  final: [{ nm: 'Test final 2026, top 30', d4: D4b, d1: D1b, a: D(2026), b: D(2027), r0: 1, r1: 30 }, { nm: 'Test final n° 31-100, 2024-2026', d4: D4c, d1: D1c, a: D(2024), b: D(2027), r0: 31, r1: 100 }] }[MODE];
const MAP = new Map(fs.readFileSync(path.join(FUT, 'map.txt'), 'utf8').trim().split('\n').map(l => l.split(' ')).filter(x => x[1] && x[1] !== '-').map(x => [x[0], x[1]]));
const csv = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)) : [];
const lastLE = (arr, x) => { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (arr[m] <= x) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
function primeZ(P, T, s) { const j = lastLE(P.t, T - 3600); if (j < 720 || T - 3600 - P.t[j] > 3600) return null; let a = 0; for (let k = 0; k < 8; k++) a += P.c[j - k]; const p8 = a / 8; let m = 0, q = 0; for (let k = 0; k < 720; k++) { m += P.c[j - k]; q += P.c[j - k] ** 2; } m /= 720; const sd = Math.sqrt(Math.max(0, q / 720 - m * m)); return sd > 0 ? s * (p8 - m) / sd : null; }
function fund(F, T, s) { const j = lastLE(F.t, T); return j >= 0 && T - F.t[j] <= 9 * 3600 ? s * (F.r[j] - 0.0001) : null; }
const BOT = { '4h': { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0, TF: 14400 }, '1h': { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2, TF: 3600 } };
function trades(set, tf) {
  const dir = tf === '4h' ? set.d4 : set.d1, B = BOT[tf], out = []; if (!dir) return out;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(`-${tf}.csv`))) {
    const sym = f.split('-')[0], rows = csv(path.join(dir, f)).filter(x => x[4] > 0 && x[0] >= set.a - (tf === '4h' ? 400 : 150) * 86400 && x[0] < set.b + 30 * 86400); if (rows.length < 1200) continue;
    const okT = (t) => t >= set.a && t < set.b && (() => { const r = rankOf(sym, t); return r >= set.r0 && r <= set.r1; })(); if (!rows.some(x => okT(x[0]))) continue;
    const Pm = csv(path.join(FUT, 'premium', `${sym}-premium-1h.csv`)), P = { t: Pm.map(r => r[0]), c: Pm.map(r => r[4]) }, fs_ = MAP.get(sym), Fd = fs_ ? csv(path.join(FUND, `${fs_}-funding.csv`)) : [], F = { t: Fd.map(r => r[0]), r: Fd.map(r => r[1]) };
    const k = rows.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] }));
    for (const tr of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: 300, exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: B.fresh, minVolR: B.vol } })) {
      if (!okT(tr.tIn)) continue; const rk = rankOf(sym, tr.tIn), ret = tr.ret - 2 * (0.001 + slip(rk)), T = tr.tIn + B.TF, z = primeZ(P, T, tr.side), fr = fund(F, T, tr.side);
      out.push(Object.assign({}, tr, { sym, rank: rk, ret, R: ret / tr.stopDist, z, fr, y: new Date(tr.tIn * 1000).getUTCFullYear() })); }
  }
  return out;
}
const multF4 = (t) => !nn(t.z) ? 1 : t.z <= Q1 ? 1 / 0.75 : t.z >= Q2 ? 0.5 / 0.75 : 1, multF3 = (t) => !nn(t.fr) ? 1 : t.fr <= 0 ? 1 / 0.75 : 0.5 / 0.75;
function port(T, mf, a, b) { const P = ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T.map(t => Object.assign({}, t, { mult: mf(t) })) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats; const yrs = (b - a) / 31557600, ann = P.capital > 0 ? Math.pow(P.capital / 10000, 1 / yrs) - 1 : -1; return { ret: P.ret, dd: P.maxDD, mar: P.maxDD > 0 ? ann / P.maxDD : 0, n: P.n }; }
const pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2), mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const out = [], P_ = (x) => out.push(x), J = { mode: MODE, sets: [] };
P_(`# Règle F4 « risque selon la prime » — ${MODE === 'validation' ? 'validation 2024-2025' : 'test final (2026 et n° 31-100)'}\n`);
P_(`Protocole : \`DERIVES_PROTOCOLE.md\` (ajout du 14/12/2026). Script : \`study/derives_taille.js\`. Seuils figés sur 2022-2023 : primeZ orientée ≤ ${Q1} → risque 1 % ; ≥ ${Q2} → 0,5 % ; sinon 0,75 %. **Critère** : MAR meilleur que le bot, pire baisse au plus 2 points au-dessus. F3 (financement) est donnée pour comparaison.\n`);
P_('@@ENBREF@@\n');
for (const set of SETS) {
  P_(`## ${set.nm}\n\n| Stratégie | Trades | Données de prime | R moyen : prime basse · milieu · haute | Bot (0,75 %) | F4 prime | F3 financement | Verdict F4 |\n|---|---|---|---|---|---|---|---|`); const res = {};
  for (const tf of ['4h', '1h']) { const T = trades(set, tf); if (!T.length) { P_(`| ${tf} | 0 ||||||| `); continue; }
    const lo = T.filter(t => nn(t.z) && t.z <= Q1), hi = T.filter(t => nn(t.z) && t.z >= Q2), mid = T.filter(t => nn(t.z) && t.z > Q1 && t.z < Q2);
    const b = port(T, () => 1, set.a, set.b), f4 = port(T, multF4, set.a, set.b), hasF = T.filter(t => nn(t.fr)).length / T.length, f3 = hasF > 0.5 ? port(T, multF3, set.a, set.b) : null;
    const ok = f4.mar > b.mar && f4.dd <= b.dd + 0.02; res[tf] = { b, f4, f3, ok, n: T.length, cov: T.filter(t => nn(t.z)).length / T.length, lo: mean(lo.map(t => t.R)), mid: mean(mid.map(t => t.R)), hi: mean(hi.map(t => t.R)), nlo: lo.length, nmid: mid.length, nhi: hi.length };
    const r = (p) => p ? `${pc(p.ret)}, baisse ${(p.dd * 100).toFixed(0)} %, MAR ${p.mar.toFixed(2)}` : '— (financement indisponible)';
    P_(`| ${tf} | ${T.length} | ${(res[tf].cov * 100).toFixed(0)} % | ${f2(res[tf].lo)} (${lo.length}) · ${f2(res[tf].mid)} (${mid.length}) · ${f2(res[tf].hi)} (${hi.length}) | ${r(b)} | **${r(f4)}** | ${r(f3)} | ${set.info ? 'information' : ok ? '**passe**' : 'échoue'} |`); }
  P_(''); J.sets.push({ nm: set.nm, info: !!set.info, res });
}
const DOC = MODE === 'validation' ? 'DERIVES_VALIDATION.md' : 'DERIVES_FINAL.md';
let md = out.join('\n'); const SY = path.join(__dirname, 'derives_synthese.md'); if (fs.existsSync(SY)) { const m2 = fs.readFileSync(SY, 'utf8').match(new RegExp(`<!-- ${MODE} -->([\\s\\S]*?)<!-- /${MODE} -->`)); md = md.replace('@@ENBREF@@', m2 ? m2[1].trim() : ''); } else md = md.replace('@@ENBREF@@\n', '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC), md); fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC.replace('.md', '.json')), JSON.stringify(J, null, 1)); console.log('écrit', DOC);
