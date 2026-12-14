/* Repêchage annoncé : règle 4h à contre-courant du ratio long/short de tous les comptes (protocole : docs/DERIVES_PROTOCOLE.md, ajout (2) du 14/12/2026).
   Achat quand ln(ratio) a baissé d'au moins 0,0584 en 24 h (franchissement), vente quand il a monté d'autant ; stop 3 ATR ; sortie après 16 bougies 4h.
   Modes : validation (2022-2023 pour information + 2024-2025) · final (2026 top 30 + n° 31-100 2024-2026).
   Usage : node study/derives_ls.js <mode> <4h> <fut> [<4h 2026> <4h n° 31-100>] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [MODE, D4, FUT, D4b, D4c] = process.argv.slice(2), nn = Number.isFinite, D = (y) => Date.UTC(y, 0, 1) / 1000, TH = 0.0584;
let seed = 5; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005;
const SETS = { validation: [{ nm: '2022-2023, top 30 (information : la règle en vient)', dir: D4, a: D(2022), b: D(2024), r0: 1, r1: 30, info: true }, { nm: 'Validation 2024-2025, top 30', dir: D4, a: D(2024), b: D(2026), r0: 1, r1: 30, val: true }],
  final: [{ nm: 'Test final 2026, top 30', dir: D4b, a: D(2026), b: D(2027), r0: 1, r1: 30 }, { nm: 'Test final n° 31-100, 2024-2026', dir: D4c, a: D(2024), b: D(2027), r0: 31, r1: 100 }] }[MODE];
const lastLE = (arr, x) => { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (arr[m] <= x) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
function lsAt(M, T) { const j = lastLE(M.t, T - 900); if (j < 0 || T - 900 - M.t[j] > 3600) return null; const v = M.ls[j]; return nn(v) && v > 0 ? v : null; }
function sim(c, h, l, o, A, i, s) { const e = c[i], sl = e - s * 3 * A[i]; let x = null, j = i + 1; for (; j < c.length && j <= i + 16; j++) { if (s > 0 ? o[j] <= sl : o[j] >= sl) { x = o[j]; break; } if (s > 0 ? l[j] <= sl : h[j] >= sl) { x = sl; break; } if (j === i + 16) { x = c[j]; break; } } return x === null ? null : { j, x, sd: Math.abs(e - sl) / e }; }
function runSet(set) {
  const T = [], TW = [];
  for (const f of fs.readdirSync(set.dir).filter(f => f.endsWith('-4h.csv'))) {
    const sym = f.split('-')[0], mf = path.join(FUT, 'metrics', `${sym}-metrics.csv`); if (!fs.existsSync(mf)) continue;
    const rows = fs.readFileSync(path.join(set.dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= set.a - 100 * 86400 && x[0] < set.b + 10 * 86400); if (rows.length < 300) continue;
    const okT = (t) => t >= set.a && t < set.b && (() => { const r = rankOf(sym, t); return r >= set.r0 && r <= set.r1; })(); if (!rows.some(x => okT(x[0]))) continue;
    const Mr = fs.readFileSync(mf, 'utf8').trim().split('\n').map(l => l.split(',')), M = { t: Mr.map(r => +r[0]), ls: Mr.map(r => r[5] === '' ? NaN : +r[5]) };
    const t = rows.map(x => x[0]), o = rows.map(x => x[1]), h = rows.map(x => x[2]), l = rows.map(x => x[3]), c = rows.map(x => x[4]), A = ST.atr(h, l, c, 14);
    const d = t.map(ti => { const T0 = ti + 14400, a = lsAt(M, T0), b = lsAt(M, T0 - 86400); return a && b ? Math.log(a) - Math.log(b) : null; });
    let busy = -1;
    for (let i = 20; i < c.length - 1; i++) { if (i <= busy || !okT(t[i]) || !(A[i] > 0) || !nn(d[i]) || !nn(d[i - 1])) continue;
      const s = d[i] <= -TH && !(d[i - 1] <= -TH) ? 1 : d[i] >= TH && !(d[i - 1] >= TH) ? -1 : 0; if (!s) continue;
      const r = sim(c, h, l, o, A, i, s); if (!r) continue; busy = r.j; const rk = rankOf(sym, t[i]), fee = 2 * (0.001 + slip(rk)), ret = s * (r.x / c[i] - 1) - fee;
      T.push({ sym, rank: rk, side: s, tIn: t[i], tOut: t[r.j], stopDist: r.sd, ret, R: ret / r.sd, gR: (ret + fee) / r.sd, y: new Date(t[i] * 1000).getUTCFullYear() });
      for (let k = 0; k < 40; k++) { const i2 = 20 + Math.floor(rnd() * (c.length - 40)); if (new Date(t[i2] * 1000).getUTCFullYear() !== new Date(t[i] * 1000).getUTCFullYear() || !(A[i2] > 0)) continue; const r2 = sim(c, h, l, o, A, i2, s); if (r2) TW.push({ R: (s * (r2.x / c[i2] - 1) - fee) / r2.sd }); break; } }
    process.stdout.write('.');
  }
  return { T, TW };
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
function stats(T, a, b) { const P = ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats, yrs = (b - a) / 31557600, ann = P.capital > 0 ? Math.pow(P.capital / 10000, 1 / yrs) - 1 : -1;
  const W = new Map(); T.forEach(x => { const w = Math.floor((x.tIn - 4 * 86400) / 604800); W.set(w, (W.get(w) || 0) + x.R); }); const w = [...W.values()], wm = mean(w), ws = Math.sqrt(w.reduce((x, y) => x + (y - wm) ** 2, 0) / Math.max(1, w.length - 1));
  const yr = {}; T.forEach(x => (yr[x.y] = yr[x.y] || []).push(x.R));
  return { n: T.length, avgR: mean(T.map(x => x.R)), gR: mean(T.map(x => x.gR)), tWeek: ws ? wm / ws * Math.sqrt(w.length) : 0, ret: P.ret, dd: P.maxDD, mar: P.maxDD > 0 ? ann / P.maxDD : 0, win: T.filter(x => x.R > 0).length / (T.length || 1),
    long: mean(T.filter(x => x.side > 0).map(x => x.R)), short: mean(T.filter(x => x.side < 0).map(x => x.R)), years: Object.fromEntries(Object.entries(yr).map(([y, v]) => [y, mean(v)])) }; }
const out = [], P_ = (x) => out.push(x), J = { mode: MODE, sets: [] };
P_(`# À contre-courant du ratio long/short (repêchage annoncé) — ${MODE === 'validation' ? 'validation 2024-2025' : 'test final'}\n`);
P_('Protocole : `DERIVES_PROTOCOLE.md`, ajout (2) du 14/12/2026, figé avant tout jugement. Script : `study/derives_ls.js`. Achat quand le ratio long/short de tous les comptes a baissé de 6 % ou plus en 24 h (la foule est devenue plus vendeuse), vente dans le cas inverse ; stop 3 ATR ; sortie après 16 bougies 4h. Frais OKX. Unité R = 3 ATR.\n');
P_('@@ENBREF@@\n');
P_('| Ensemble | Trades | Gagnants | R net | R brut | t hebdo | Témoin au hasard | Achats | Ventes | Portefeuille | Pire baisse | MAR | R par année | Verdict |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
let allPass = true;
for (const set of SETS) { const { T, TW } = runSet(set), s = stats(T, set.a, set.b), tw = mean(TW.map(x => x.R));
  const pass = set.val ? (s.avgR > 0 && Object.values(s.years).every(v => v >= 0) && s.ret > 0 && s.dd <= 0.30) : (s.avgR > 0 && s.ret > 0); if (!set.info) allPass = allPass && pass;
  P_(`| ${set.nm} | ${s.n} | ${(s.win * 100).toFixed(0)} % | **${f2(s.avgR)}** | ${f2(s.gR)} | ${s.tWeek.toFixed(1)} | ${f2(tw)} | ${f2(s.long)} | ${f2(s.short)} | ${pc(s.ret)} | ${(s.dd * 100).toFixed(0)} % | ${s.mar.toFixed(2)} | ${Object.entries(s.years).map(([y, v]) => y + ' ' + f2(v)).join(' · ')} | ${set.info ? 'information' : pass ? '**passe**' : 'échoue'} |`);
  J.sets.push({ nm: set.nm, s, tw, pass }); }
J.pass = allPass;
const DOC = MODE === 'validation' ? 'DERIVES_LS_VALIDATION.md' : 'DERIVES_LS_FINAL.md';
let md = out.join('\n'); const SY = path.join(__dirname, 'derives_ls_synthese.md'); if (fs.existsSync(SY)) { const m2 = fs.readFileSync(SY, 'utf8').match(new RegExp(`<!-- ${MODE} -->([\\s\\S]*?)<!-- /${MODE} -->`)); md = md.replace('@@ENBREF@@', m2 ? m2[1].trim() : ''); } else md = md.replace('@@ENBREF@@\n', '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC), md); fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC.replace('.md', '.json')), JSON.stringify(J, null, 1)); console.log('\nécrit', DOC, 'passe', allPass);
