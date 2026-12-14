/* Décompression avec entrée en direct pendant la bougie (protocole : docs/DECOMPRESSION_LIVE_PROTOCOLE.md, figé avant le premier lancement).
   Bougies 5 min → 15 min, 1h, 4h ; bougie en cours recalculée toutes les 5 min (prix provisoire) ; comparaison avec l'entrée à la clôture, sur les mêmes données.
   Modes : selection (2020-2023 top 30) · validation (2024-2025 top 30, versions retenues) · final (n° 31-100 2024-2026).
   Usage : node study/decompression_live.js <mode> <5m top 30 2020-2025> [<5m n° 31-100>] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [MODE, D5, D5c] = process.argv.slice(2), D = (y) => Date.UTC(y, 0, 1) / 1000, nn = Number.isFinite, K2 = 2 / 201;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005;
const TFS = [['15m', 900], ['1h', 3600], ['4h', 14400]], RULES = TFS.flatMap(([tf]) => [`direct ${tf}`, `clôture ${tf}`]);
const CHOIX_F = path.join(__dirname, '..', 'docs', 'DECOMPRESSION_LIVE_CHOIX.json');
const SETS = { selection: [{ nm: 'Sélection 2020-2023, top 30', dir: D5, a: D(2020), b: D(2024), r0: 1, r1: 30 }], validation: [{ nm: 'Validation 2024-2025, top 30', dir: D5, a: D(2024), b: D(2026), r0: 1, r1: 30 }],
  final: [{ nm: 'Test final n° 31-100, 2024-2026', dir: D5c, a: D(2024), b: D(2027), r0: 31, r1: 100 }] }[MODE];
const KEEP = MODE === 'selection' ? null : JSON.parse(fs.readFileSync(CHOIX_F, 'utf8')).retenues;
function runSet(set) {
  const out = Object.fromEntries(RULES.filter(r => !KEEP || KEEP.includes(r) || KEEP.includes(r.replace('clôture', 'direct'))).map(r => [r, []]));
  for (const f of fs.readdirSync(set.dir).filter(f => f.endsWith('-5m.csv'))) {
    const sym = f.split('-')[0], r5 = fs.readFileSync(path.join(set.dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= set.a - 110 * 86400 && x[0] < set.b + 20 * 86400);
    if (r5.length < 20000 || !r5.some(x => x[0] >= set.a && x[0] < set.b && rankOf(sym, x[0]) >= set.r0 && rankOf(sym, x[0]) <= set.r1)) continue;
    const t5 = r5.map(x => x[0]), o5 = r5.map(x => x[1]), h5 = r5.map(x => x[2]), l5 = r5.map(x => x[3]), c5 = r5.map(x => x[4]);
    for (const [tf, sec] of TFS) { if (!out[`direct ${tf}`] && !out[`clôture ${tf}`]) continue;
      const T = [], O = [], H = [], L = [], C = [], S0 = [], S1 = []; for (let k = 0; k < r5.length; k++) { const b = t5[k] - t5[k] % sec; if (!T.length || T[T.length - 1] !== b) { T.push(b); O.push(o5[k]); H.push(h5[k]); L.push(l5[k]); C.push(c5[k]); S0.push(k); S1.push(k); } else { const q = T.length - 1; H[q] = Math.max(H[q], h5[k]); L[q] = Math.min(L[q], l5[k]); C[q] = c5[k]; S1[q] = k; } }
      const n = C.length; if (n < 600) continue; const A = ST.atr(H, L, C, 14), B = ST.bands(C, 20, 2), E = new Array(n).fill(NaN); { let e = NaN; for (let i = 0; i < n; i++) { e = nn(e) ? e + K2 * (C[i] - e) : C[i]; if (i >= 199) E[i] = e; } }
      const w = C.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN), run = new Array(n).fill(0); for (let i = 270; i < n; i++) { let b = 0, m = 0; for (let q = i - 250; q < i; q++) if (nn(w[q])) { m++; if (w[q] < w[i]) b++; } run[i] = m && b / m <= 0.2 ? run[i - 1] + 1 : 0; }
      for (const mode of ['direct', 'clôture']) { const id = `${mode} ${tf}`; if (!out[id]) continue; let busy = -1; const used = new Set();
        for (let i = 280; i < n - 1; i++) { if (T[i] < set.a || T[i] >= set.b || S0[i] <= busy) continue; const rk = rankOf(sym, T[i]); if (!(rk >= set.r0 && rk <= set.r1)) continue;
          if (!(run[i - 2] >= 20 && w[i - 1] > w[i - 2] && A[i - 1] > 0)) continue; const ep = i - 2 - run[i - 2]; if (used.has(ep)) continue;
          let kE = -1, s = 0, e = 0, sl = 0, Aref = 0;
          if (mode === 'direct') { let sm = 0, sq = 0; for (let q = i - 19; q < i; q++) { sm += C[q]; sq += C[q] * C[q]; }
            for (let k = S0[i]; k <= S1[i]; k++) { const p = c5[k], mid = (sm + p) / 20, sd = Math.sqrt(Math.max(0, (sq + p * p) / 20 - mid * mid)), wp = 4 * sd / mid; if (!(wp > w[i - 1])) continue;
              const ss = Math.sign(p - mid), Ep = E[i - 1] + K2 * (p - E[i - 1]); if (!ss || !(Math.abs(p - mid) >= 0.25 * A[i - 1]) || !(ss * (p - C[i - 3]) > 0) || !(ss * (p - Ep) > 0)) continue;
              kE = k; s = ss; e = p; Aref = A[i - 1]; sl = (s > 0 ? mid - 2 * sd : mid + 2 * sd) - s * 0.5 * Aref; break; } }
          else { if (!(w[i] > w[i - 1])) continue; const ss = Math.sign(C[i] - B.mid[i]); if (!ss || !(Math.abs(C[i] - B.mid[i]) >= 0.25 * A[i]) || !(ss * (C[i] - C[i - 3]) > 0) || !(ss * (C[i] - E[i]) > 0)) continue;
            kE = S1[i]; s = ss; e = C[i]; Aref = A[i]; sl = (s > 0 ? B.lo[i] : B.up[i]) - s * 0.5 * A[i]; }
          if (kE < 0 || !(s * (e - sl) > 0)) continue; used.add(ep);
          // sortie sur les bougies 5 min ; stop suiveur mis à jour aux clôtures de l'unité
          let stop = sl, best = e, x = null, kx = -1; const last = Math.min(n - 1, i + 100);
          for (let k = kE + 1; k < r5.length && k <= S1[last]; k++) { if (s > 0 ? o5[k] <= stop : o5[k] >= stop) { x = o5[k]; kx = k; break; } if (s > 0 ? l5[k] <= stop : h5[k] >= stop) { x = stop; kx = k; break; }
            const jb = T.length && (t5[k] - t5[k] % sec); if (k === S1[last]) { x = c5[k]; kx = k; break; }
            if (k + 1 >= r5.length || (t5[k + 1] - t5[k + 1] % sec) !== jb) { const j = i + Math.round((jb - T[i]) / sec); if (j >= 0 && j < n && T[j] === jb) { best = s > 0 ? Math.max(best, C[j]) : Math.min(best, C[j]); const ns = best - s * 3 * A[j]; if (s * (ns - stop) > 0) stop = ns; } } }
          if (x === null) continue; busy = kx; const fee = 2 * (0.001 + slip(rk)), sd = Math.abs(e - sl) / e, ret = s * (x / e - 1) - fee;
          out[id].push({ sym, rank: rk, side: s, tIn: t5[kE], tOut: t5[kx], stopDist: sd, ret, R: ret / sd, gR: (ret + fee) / sd, y: new Date(t5[kE] * 1000).getUTCFullYear(), early: mode === 'direct' ? (t5[S1[i]] - t5[kE]) / 60 : 0 }); } } }
    process.stdout.write('.'); }
  return out;
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
function stats(T, a, b) { const P = ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats, yrs = (b - a) / 31557600, ann = P.capital > 0 ? Math.pow(P.capital / 10000, 1 / yrs) - 1 : -1;
  const W = new Map(); T.forEach(x => { const k = Math.floor((x.tIn - 4 * 86400) / 604800); W.set(k, (W.get(k) || 0) + x.R); }); const w = [...W.values()], wm = mean(w), ws = Math.sqrt(w.reduce((x, y) => x + (y - wm) ** 2, 0) / Math.max(1, w.length - 1));
  const yr = {}; T.forEach(x => (yr[x.y] = yr[x.y] || []).push(x.R)); const ea = T.map(x => x.early).sort((p, q) => p - q);
  return { n: T.length, avgR: mean(T.map(x => x.R)), gR: mean(T.map(x => x.gR)), tWeek: ws ? wm / ws * Math.sqrt(w.length) : 0, ret: P.ret, dd: P.maxDD, mar: P.maxDD > 0 ? ann / P.maxDD : 0, win: T.filter(x => x.R > 0).length / (T.length || 1),
    early: ea.length ? ea[ea.length >> 1] : 0, years: Object.fromEntries(Object.entries(yr).map(([y, v]) => [y, mean(v)])) }; }
const out = [], P_ = (x) => out.push(x), J = { mode: MODE, sets: [] }, retenues = [];
P_(`# Décompression avec entrée en direct pendant la bougie — ${MODE === 'selection' ? 'sélection 2020-2023' : MODE === 'validation' ? 'validation 2024-2025' : 'test final (n° 31-100)'}\n`);
P_('Protocole figé avant le premier lancement : `DECOMPRESSION_LIVE_PROTOCOLE.md`. Script : `study/decompression_live.js`. Règle D-tendance (décompression après ≥ 20 bougies de compression, sens de l’EMA 200, laisser courir), simulée sur bougies 5 min. **Direct** = entrée dès que la bougie en cours remplit les conditions ; **clôture** = entrée à la clôture de la bougie signal (référence). Frais OKX.\n');
P_('@@ENBREF@@\n');
for (const set of SETS) { const R = runSet(set); P_(`## ${set.nm}\n\n| Version | Trades | Gagnants | R net | R brut | t hebdo | Avance médiane sur la clôture | Portefeuille | Pire baisse | MAR | R par année | Verdict |\n|---|---|---|---|---|---|---|---|---|---|---|---|`);
  for (const id of RULES) { if (!R[id]) continue; const s = stats(R[id], set.a, set.b); let v = '';
    if (id.startsWith('clôture')) v = 'référence'; else if (MODE === 'selection') { const ok = s.n >= 150 && s.avgR > 0 && s.tWeek >= 2 && Object.values(s.years).filter(x => x > 0).length >= 3 && s.ret > 0 && s.dd <= 0.30; if (ok) retenues.push(id); v = ok ? '**retenue**' : 'non'; }
    else if (MODE === 'validation') v = s.avgR > 0 && Object.values(s.years).every(x => x >= 0) && s.ret > 0 ? '**passe**' : 'échoue'; else v = s.avgR > 0 && s.ret > 0 ? '**passe**' : 'échoue';
    P_(`| ${id} | ${s.n} | ${(s.win * 100).toFixed(0)} % | **${f2(s.avgR)}** | ${f2(s.gR)} | ${s.tWeek.toFixed(1)} | ${id.startsWith('direct') ? s.early.toFixed(0) + ' min' : '—'} | ${pc(s.ret)} | ${(s.dd * 100).toFixed(0)} % | ${s.mar.toFixed(2)} | ${Object.entries(s.years).map(([y, x]) => y.slice(2) + ' ' + f2(x)).join(' · ')} | ${v} |`);
    J.sets.push({ set: set.nm, id, s, v }); }
  P_(''); }
if (MODE === 'selection') fs.writeFileSync(CHOIX_F, JSON.stringify({ retenues, date: '2026-12-14' }, null, 1));
const DOC = { selection: 'DECOMPRESSION_LIVE.md', validation: 'DECOMPRESSION_LIVE_VALIDATION.md', final: 'DECOMPRESSION_LIVE_FINAL.md' }[MODE];
let md = out.join('\n'); const SY = path.join(__dirname, 'decompression_live_synthese.md'); if (fs.existsSync(SY)) { const m2 = fs.readFileSync(SY, 'utf8').match(new RegExp(`<!-- ${MODE} -->([\\s\\S]*?)<!-- /${MODE} -->`)); md = md.replace('@@ENBREF@@', m2 ? m2[1].trim() : ''); } else md = md.replace('@@ENBREF@@\n', '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC), md); fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC.replace('.md', '.json')), JSON.stringify(J, null, 1)); console.log('\nécrit', DOC, MODE === 'selection' ? 'retenues ' + retenues.join(' | ') : '');
