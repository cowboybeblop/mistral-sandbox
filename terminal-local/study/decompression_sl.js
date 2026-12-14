/* Décompression avec stop serré sur la bande médiane (protocole : docs/DECOMPRESSION_PROTOCOLE.md, ajout du 14/12/2026). Copie de study/decompression.js avec d'autres stops.
   Modes : selection (2020-2023) · validation (2024-2025, règles retenues) · final (2026 top 30 + n° 31-100 2024-2026).
   Usage : node study/decompression.js <mode> <4h> <1h> [<4h 2026> <1h 2026> <4h n° 31-100> <1h n° 31-100>] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [MODE, D4, D1, D15, D4b, D1b, D15b, D4c, D1c, D15c] = process.argv.slice(2), D = (y) => Date.UTC(y, 0, 1) / 1000, nn = Number.isFinite;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005;
const RULES = []; for (const tf of ['4h', '1h', '15m']) RULES.push({ id: `D-tendance ${tf}`, tf, kind: 'D', exit: 'courir', N: 20, trend: true, ref: true }, { id: `M1 ${tf}`, tf, kind: 'D', exit: 'courir', N: 20, trend: true, stopMid: true }, { id: `M2 ${tf}`, tf, kind: 'D', exit: 'mid', N: 20, trend: true, stopMid: true });
const CHOIX_F = path.join(__dirname, '..', 'docs', 'DECOMPRESSION_SL_CHOIX.json');
const SETS = { selection: [{ nm: 'Sélection 2020-2023, top 30', d: { '4h': D4, '1h': D1, '15m': D15 }, a: D(2020), b: D(2024), r0: 1, r1: 30 }], validation: [{ nm: 'Validation 2024-2025, top 30', d: { '4h': D4, '1h': D1, '15m': D15 }, a: D(2024), b: D(2026), r0: 1, r1: 30 }],
  final: [{ nm: 'Test final 2026, top 30', d: { '4h': D4b, '1h': D1b, '15m': D15b }, a: D(2026), b: D(2027), r0: 1, r1: 30 }, { nm: 'Test final n° 31-100, 2024-2026', d: { '4h': D4c, '1h': D1c, '15m': D15c }, a: D(2024), b: D(2027), r0: 31, r1: 100 }] }[MODE];
const KEEP = MODE === 'selection' ? null : JSON.parse(fs.readFileSync(CHOIX_F, 'utf8')).retenues;
function runSet(set) {
  const out = {}; for (const r of RULES) if (!KEEP || KEEP.includes(r.id)) out[r.id] = [];
  for (const tf of ['4h', '1h', '15m']) { const rules = RULES.filter(r => r.tf === tf && out[r.id]); if (!rules.length || !set.d[tf]) continue;
    for (const f of fs.readdirSync(set.d[tf]).filter(f => f.endsWith(`-${tf}.csv`))) {
      const sym = f.split('-')[0], rows = fs.readFileSync(path.join(set.d[tf], f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= set.a - (tf === '4h' ? 200 : tf === '1h' ? 60 : 20) * 86400 && x[0] < set.b + 30 * 86400);
      if (rows.length < (tf === '15m' ? 3000 : 800) || !rows.some(x => x[0] >= set.a && x[0] < set.b && rankOf(sym, x[0]) >= set.r0 && rankOf(sym, x[0]) <= set.r1)) continue;
      const t = rows.map(x => x[0]), o = rows.map(x => x[1]), h = rows.map(x => x[2]), l = rows.map(x => x[3]), c = rows.map(x => x[4]), n = c.length, A = ST.atr(h, l, c, 14), B = ST.bands(c, 20, 2);
      const E = new Array(n).fill(NaN); { const k2 = 2 / 201; let e = NaN; for (let i = 0; i < n; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= 199) E[i] = e; } }
      const w = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN), run = new Array(n).fill(0);
      for (let i = 270; i < n; i++) { let b = 0, m = 0; for (let q = i - 250; q < i; q++) if (nn(w[q])) { m++; if (w[q] < w[i]) b++; } const comp = m && b / m <= 0.2; run[i] = comp ? run[i - 1] + 1 : 0; }
      for (const r of rules) { let busy = -1; const used = new Set();
        for (let i = 280; i < n - 1; i++) { if (i <= busy || t[i] < set.a || t[i] >= set.b) continue; const rk = rankOf(sym, t[i]); if (!(rk >= set.r0 && rk <= set.r1) || !(A[i] > 0)) continue;
          let s = 0, sl = null;
          if (r.kind === 'D') { if (!(run[i - 2] >= r.N && w[i] > w[i - 1] && w[i - 1] > w[i - 2])) continue; const ep = i - 2 - run[i - 2]; if (used.has(ep)) continue;
            s = Math.sign(c[i] - B.mid[i]); if (!s || !(s * (c[i] - c[i - 3]) > 0) || !(Math.abs(c[i] - B.mid[i]) >= 0.25 * A[i])) continue; if (r.trend && !(s * (c[i] - E[i]) > 0)) continue;
            used.add(ep); sl = r.stopMid ? B.mid[i] : (s > 0 ? B.lo[i] : B.up[i]) - s * 0.5 * A[i]; }
          else { s = c[i] > B.up[i] && c[i - 1] <= B.up[i - 1] ? 1 : c[i] < B.lo[i] && c[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s || !(run[i - 1] >= r.N)) continue; sl = (s > 0 ? l[i] : h[i]) - s * 0.5 * A[i]; }
          if (!(s * (c[i] - sl) > 0)) continue; const e = c[i], maxB = 100; let stop = sl, best = e, x = null, j = i + 1;
          for (; j < n && j <= i + maxB; j++) { if (s > 0 ? o[j] <= stop : o[j] >= stop) { x = o[j]; break; } if (s > 0 ? l[j] <= stop : h[j] >= stop) { x = stop; break; }
            if (j === i + maxB) { x = c[j]; break; } if (r.exit === 'mid' && s * (B.mid[j] - stop) > 0) stop = B.mid[j];
            if (r.exit === 'courir') { best = s > 0 ? Math.max(best, c[j]) : Math.min(best, c[j]); const ns = best - s * 3 * A[j]; if (s * (ns - stop) > 0) stop = ns; } }
          if (x === null) continue; busy = j; const fee = 2 * (0.001 + slip(rk)), sd = Math.abs(e - sl) / e, ret = s * (x / e - 1) - fee;
          out[r.id].push({ sym, rank: rk, side: s, tIn: t[i], tOut: t[Math.min(j, n - 1)], stopDist: sd, ret, R: ret / sd, gR: (ret + fee) / sd, y: new Date(t[i] * 1000).getUTCFullYear() }); } }
      process.stdout.write('.'); } }
  return out;
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
function stats(T, a, b) { const P = ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats, yrs = (b - a) / 31557600, ann = P.capital > 0 ? Math.pow(P.capital / 10000, 1 / yrs) - 1 : -1;
  const W = new Map(); T.forEach(x => { const k = Math.floor((x.tIn - 4 * 86400) / 604800); W.set(k, (W.get(k) || 0) + x.R); }); const w = [...W.values()], wm = mean(w), ws = Math.sqrt(w.reduce((x, y) => x + (y - wm) ** 2, 0) / Math.max(1, w.length - 1));
  const yr = {}; T.forEach(x => (yr[x.y] = yr[x.y] || []).push(x.R)); const sd = T.map(x => x.stopDist).sort((p, q) => p - q);
  return { n: T.length, avgR: mean(T.map(x => x.R)), gR: mean(T.map(x => x.gR)), tWeek: ws ? wm / ws * Math.sqrt(w.length) : 0, ret: P.ret, dd: P.maxDD, mar: P.maxDD > 0 ? ann / P.maxDD : 0, win: T.filter(x => x.R > 0).length / (T.length || 1), stopMed: sd.length ? sd[sd.length >> 1] : 0,
    perWeek: T.length / ((b - a) / 604800), years: Object.fromEntries(Object.entries(yr).map(([y, v]) => [y, mean(v)])) }; }
const out = [], P_ = (x) => out.push(x), J = { mode: MODE, sets: [] }; let retenues = [];
P_(`# Décompression avec stop serré sur la bande médiane — ${MODE === 'selection' ? 'sélection 2020-2023' : MODE === 'validation' ? 'validation 2024-2025' : 'test final'}\n`);
P_('Protocole : `DECOMPRESSION_PROTOCOLE.md` (ajout du 14/12/2026, figé avant tout calcul). Script : `study/decompression_sl.js`. **M1** = stop initial sur la bande médiane puis stop suiveur 3 ATR ; **M2** = stop qui suit la bande médiane ; **D-tendance** = stop sur la bande opposée (référence). Bandes 20 × 2 ; longue compression = largeur dans les 20 % les plus serrées (250 dernières bougies) pendant 20 bougies ou plus. **D** = entrée au début de la décompression (la largeur augmente deux bougies de suite), dans le sens du mouvement ; **C** = entrée à la cassure qui suit la compression (référence). Frais OKX ; t hebdo = t des sommes de R par semaine.\n');
P_('@@ENBREF@@\n');
for (const set of SETS) { const R = runSet(set); P_(`## ${set.nm}\n\n| Règle | Trades | Par semaine | Gagnants | R net | R brut | t hebdo | Stop médian | Portefeuille | Pire baisse | MAR | R par année | Verdict |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|`);
  const S = {}; for (const r of RULES) if (R[r.id]) S[r.id] = stats(R[r.id], set.a, set.b);
  if (MODE === 'selection') for (const tf of ['4h', '1h', '15m']) { const cand = RULES.filter(r => r.tf === tf && !(tf === '4h' && r.ref)).filter(r => { const s = S[r.id];
      return s.n >= 150 && s.avgR > 0 && s.tWeek >= 2 && Object.values(s.years).filter(x => x > 0).length >= 3 && s.ret > 0 && s.dd <= 0.30; }).sort((p, q) => S[q.id].mar - S[p.id].mar); if (cand.length) retenues.push(cand[0].id); }
  for (const r of RULES) { const s = S[r.id]; if (!s) continue; let v = '';
    if (MODE === 'selection') v = retenues.includes(r.id) ? '**retenue**' : 'non'; else if (MODE === 'validation') v = s.avgR > 0 && Object.values(s.years).every(x => x >= 0) && s.ret > 0 ? '**passe**' : 'échoue'; else v = s.avgR > 0 && s.ret > 0 ? '**passe**' : 'échoue';
    P_(`| ${r.id} | ${s.n} | ${s.perWeek.toFixed(1)} | ${(s.win * 100).toFixed(0)} % | **${f2(s.avgR)}** | ${f2(s.gR)} | ${s.tWeek.toFixed(1)} | ${(s.stopMed * 100).toFixed(1)} % | ${pc(s.ret)} | ${(s.dd * 100).toFixed(0)} % | ${s.mar.toFixed(2)} | ${Object.entries(s.years).map(([y, x]) => y.slice(2) + ' ' + f2(x)).join(' · ')} | ${v} |`);
    J.sets.push({ set: set.nm, id: r.id, s, v }); }
  P_(''); }
if (MODE === 'selection') fs.writeFileSync(CHOIX_F, JSON.stringify({ retenues, date: '2026-12-14' }, null, 1));
const DOC = { selection: 'DECOMPRESSION_SL.md', validation: 'DECOMPRESSION_SL_VALIDATION.md', final: 'DECOMPRESSION_SL_FINAL.md' }[MODE];
let md = out.join('\n'); const SY = path.join(__dirname, 'decompression_sl_synthese.md'); if (fs.existsSync(SY)) { const m2 = fs.readFileSync(SY, 'utf8').match(new RegExp(`<!-- ${MODE} -->([\\s\\S]*?)<!-- /${MODE} -->`)); md = md.replace('@@ENBREF@@', m2 ? m2[1].trim() : ''); } else md = md.replace('@@ENBREF@@\n', '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC), md); fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC.replace('.md', '.json')), JSON.stringify(J, null, 1)); console.log('\nécrit', DOC, MODE === 'selection' ? 'retenues ' + retenues.join(' | ') : '');
