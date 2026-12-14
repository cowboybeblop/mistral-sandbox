/* Prendre à l'envers les cassures que le bot refuse (protocole : docs/REFUSEES_PROTOCOLE.md, figé avant le premier lancement).
   E = refusées pour épuisement ; P = refusées parce que ce n'est pas la première cassure ; en 4h (65 × 2,9) et 1h (260 × 2,9).
   Règle : entrée dans le sens opposé à la clôture de la bougie de cassure, stop 0,5 ATR au-delà de son extrême, sortie à la clôture qui repasse la bande du milieu 20, ou après 20 bougies.
   Modes : selection (2020-2023) · validation (2024-2025, règles retenues) · final (2026 top 30 + n° 31-100 2024-2026).
   Usage : node study/refusees.js <mode> <4h> <1h> [<4h 2026> <1h 2026> <4h n° 31-100> <1h n° 31-100>] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [MODE, D4, D1, D4b, D1b, D4c, D1c] = process.argv.slice(2), D = (y) => Date.UTC(y, 0, 1) / 1000;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005;
const BOT = { '4h': { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }, '1h': { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 } };
const RULES = [['E-4h', 'E', '4h'], ['E-1h', 'E', '1h'], ['P-4h', 'P', '4h'], ['P-1h', 'P', '1h']];
const CHOIX_F = path.join(__dirname, '..', 'docs', 'REFUSEES_CHOIX.json');
const SETS = { selection: [{ nm: 'Sélection 2020-2023, top 30', d: { '4h': D4, '1h': D1 }, a: D(2020), b: D(2024), r0: 1, r1: 30 }], validation: [{ nm: 'Validation 2024-2025, top 30', d: { '4h': D4, '1h': D1 }, a: D(2024), b: D(2026), r0: 1, r1: 30 }],
  final: [{ nm: 'Test final 2026, top 30', d: { '4h': D4b, '1h': D1b }, a: D(2026), b: D(2027), r0: 1, r1: 30 }, { nm: 'Test final n° 31-100, 2024-2026', d: { '4h': D4c, '1h': D1c }, a: D(2024), b: D(2027), r0: 31, r1: 100 }] }[MODE];
const KEEP = MODE === 'selection' ? null : JSON.parse(fs.readFileSync(CHOIX_F, 'utf8')).retenues;
function runSet(set) {
  const out = {}; for (const [id] of RULES) if (!KEEP || KEEP.includes(id)) out[id] = { fade: [], follow: [] };
  for (const tf of ['4h', '1h']) { const rules = RULES.filter(([id, , t]) => t === tf && out[id]); if (!rules.length || !set.d[tf]) continue; const B0 = BOT[tf];
    for (const f of fs.readdirSync(set.d[tf]).filter(f => f.endsWith(`-${tf}.csv`))) {
      const sym = f.split('-')[0], rows = fs.readFileSync(path.join(set.d[tf], f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= set.a - (tf === '4h' ? 400 : 120) * 86400 && x[0] < set.b + 20 * 86400);
      if (rows.length < 1200 || !rows.some(x => x[0] >= set.a && x[0] < set.b && rankOf(sym, x[0]) >= set.r0 && rankOf(sym, x[0]) <= set.r1)) continue;
      const k = rows.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), o = rows.map(x => x[1]), h = rows.map(x => x[2]), l = rows.map(x => x[3]), c = rows.map(x => x[4]), v = rows.map(x => x[5]), n = c.length;
      const A = ST.atr(h, l, c, 14), B = ST.bands(c, B0.period, B0.mult), M20 = ST.bands(c, 20, 2).mid;
      const antiOk = (i, s) => { const rg = h[i] - l[i]; if (!(rg > 0)) return true; if (rg / A[i] > 2.5) return false; const wk = s > 0 ? h[i] - Math.max(o[i], c[i]) : Math.min(o[i], c[i]) - l[i]; if (wk / rg > 0.3) return false; if (i >= 20) { let sv = 0; for (let q = i - 19; q <= i; q++) sv += v[q]; if (v[i] > 4 * sv / 20) return false; } return true; };
      const notFirst = (i, s) => { for (let q = Math.max(1, i - B0.fresh); q < i; q++) if (s > 0 ? c[q] > B.up[q] : c[q] < B.lo[q]) return true; return false; };
      for (const [id, kind] of rules) {
        const pre = { minBeyond20: 0.3, trend200: true, trueBreak: true, minVolR: B0.vol, antiClimax: kind === 'P' };
        const T = ST.trades(k, { period: B0.period, mult: B0.mult, cost: 0, from: 300, exit: 'mid', maxBars: B0.maxBars, stopATR: B0.stopATR, pre, accept: kind === 'E' ? (i, s) => !antiOk(i, s) : (i, s) => notFirst(i, s) });
        let busy = -1;
        for (const t of T) { if (t.tIn < set.a || t.tIn >= set.b) continue; const rk = rankOf(sym, t.tIn); if (!(rk >= set.r0 && rk <= set.r1)) continue; const fee = 2 * (0.001 + slip(rk)), y = new Date(t.tIn * 1000).getUTCFullYear();
          out[id].follow.push({ sym, rank: rk, side: t.side, tIn: t.tIn, tOut: t.tOut, stopDist: t.stopDist, ret: t.ret - fee, R: (t.ret - fee) / t.stopDist, y });
          const i = t.i; if (i <= busy) continue; const s = -t.side, e = c[i], sl = (t.side > 0 ? h[i] : l[i]) - s * 0.5 * A[i]; if (!(s * (e - sl) > 0)) continue;
          let x = null, j = i + 1; for (; j < n && j <= i + 20; j++) { if (s > 0 ? o[j] <= sl : o[j] >= sl) { x = o[j]; break; } if (s > 0 ? l[j] <= sl : h[j] >= sl) { x = sl; break; } if (s * (c[j] - M20[j]) >= 0) { x = c[j]; break; } if (j === i + 20) { x = c[j]; break; } }
          if (x === null) continue; busy = j; const sd = Math.abs(e - sl) / e, ret = s * (x / e - 1) - fee;
          out[id].fade.push({ sym, rank: rk, side: s, tIn: t.tIn, tOut: rows[Math.min(j, n - 1)][0], stopDist: sd, ret, R: ret / sd, gR: (ret + fee) / sd, y }); }
      }
      process.stdout.write('.');
    } }
  return out;
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
function stats(T, a, b) { const P = ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats, yrs = (b - a) / 31557600, ann = P.capital > 0 ? Math.pow(P.capital / 10000, 1 / yrs) - 1 : -1;
  const W = new Map(); T.forEach(x => { const w = Math.floor((x.tIn - 4 * 86400) / 604800); W.set(w, (W.get(w) || 0) + x.R); }); const w = [...W.values()], wm = mean(w), ws = Math.sqrt(w.reduce((x, y) => x + (y - wm) ** 2, 0) / Math.max(1, w.length - 1));
  const yr = {}; T.forEach(x => (yr[x.y] = yr[x.y] || []).push(x.R));
  return { n: T.length, avgR: mean(T.map(x => x.R)), gR: T.length && T[0].gR !== undefined ? mean(T.map(x => x.gR)) : null, tWeek: ws ? wm / ws * Math.sqrt(w.length) : 0, ret: P.ret, dd: P.maxDD, mar: P.maxDD > 0 ? ann / P.maxDD : 0, win: T.filter(x => x.R > 0).length / (T.length || 1),
    years: Object.fromEntries(Object.entries(yr).map(([y, v]) => [y, mean(v)])) }; }
const out = [], P_ = (x) => out.push(x), J = { mode: MODE, sets: [] }, retenues = [];
P_(`# Prendre à l’envers les cassures que le bot refuse — ${MODE === 'selection' ? 'sélection 2020-2023' : MODE === 'validation' ? 'validation 2024-2025' : 'test final'}\n`);
P_('Protocole figé avant le premier lancement : `REFUSEES_PROTOCOLE.md`. Script : `study/refusees.js`. **E** = cassures refusées pour épuisement ; **P** = refusées parce que ce n’est pas la première cassure. **À l’envers** : entrée opposée à la clôture de la bougie de cassure, stop 0,5 ATR au-delà de son extrême, sortie au retour sur la bande du milieu 20 (20 bougies max). **Dans le sens** (information) : ce que ces cassures auraient donné avec les sorties du bot. Frais OKX.\n');
P_('@@ENBREF@@\n');
for (const set of SETS) { const R = runSet(set); P_(`## ${set.nm}\n\n| Règle | Trades | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | R par année | Dans le sens (info) : trades · R net | Verdict |\n|---|---|---|---|---|---|---|---|---|---|---|---|`);
  for (const [id] of RULES) { if (!R[id]) continue; const s = stats(R[id].fade, set.a, set.b), sf = stats(R[id].follow, set.a, set.b); let v = '';
    if (MODE === 'selection') { const ok = s.n >= 150 && s.avgR > 0 && s.tWeek >= 2 && Object.values(s.years).filter(x => x > 0).length >= 3 && s.ret > 0 && s.dd <= 0.30; if (ok) retenues.push(id); v = ok ? '**retenue**' : 'non'; }
    else if (MODE === 'validation') v = s.avgR > 0 && Object.values(s.years).every(x => x >= 0) && s.ret > 0 ? '**passe**' : 'échoue'; else v = s.avgR > 0 && s.ret > 0 ? '**passe**' : 'échoue';
    P_(`| ${id} à l’envers | ${s.n} | ${(s.win * 100).toFixed(0)} % | **${f2(s.avgR)}** | ${s.gR === null ? '—' : f2(s.gR)} | ${s.tWeek.toFixed(1)} | ${pc(s.ret)} | ${(s.dd * 100).toFixed(0)} % | ${s.mar.toFixed(2)} | ${Object.entries(s.years).map(([y, x]) => y.slice(2) + ' ' + f2(x)).join(' · ')} | ${sf.n} · ${f2(sf.avgR)} | ${v} |`);
    J.sets.push({ set: set.nm, id, fade: s, follow: { n: sf.n, avgR: sf.avgR, years: sf.years }, v }); }
  P_(''); }
if (MODE === 'selection') fs.writeFileSync(CHOIX_F, JSON.stringify({ retenues, date: '2026-12-14' }, null, 1));
const DOC = { selection: 'REFUSEES.md', validation: 'REFUSEES_VALIDATION.md', final: 'REFUSEES_FINAL.md' }[MODE];
let md = out.join('\n'); const SY = path.join(__dirname, 'refusees_synthese.md'); if (fs.existsSync(SY)) { const m2 = fs.readFileSync(SY, 'utf8').match(new RegExp(`<!-- ${MODE} -->([\\s\\S]*?)<!-- /${MODE} -->`)); md = md.replace('@@ENBREF@@', m2 ? m2[1].trim() : ''); } else md = md.replace('@@ENBREF@@\n', '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC), md); fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC.replace('.md', '.json')), JSON.stringify(J, null, 1)); console.log('\nécrit', DOC, MODE === 'selection' ? 'retenues ' + retenues.join(',') : '');
