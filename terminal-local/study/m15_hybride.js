/* 15 minutes « hybride » : entrées sur les cassures rapides, sorties sur l'enveloppe lente 1040 × 2 (protocole : docs/M15_HYBRIDE_PROTOCOLE.md, figé avant le premier lancement).
   Sélection 2020-2023 (top 30) des variantes V1-V4, choix par la règle fixée, puis vérification UNE fois de la variante choisie.
   Usage : node study/m15_hybride.js <15m 2019-2025> <15m 2026 top 30> <15m n° 31-100> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [D15, D26, D31] = process.argv.slice(2), D = (y) => Date.UTC(y, 0, 1) / 1000, nn = Number.isFinite;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005;
const TF = process.env.HYB_TF || '15m', H1 = TF === '1h';   // HYB_TF=1h : même étude en 1h (docs/H1_HYBRIDE_PROTOCOLE.md)
const SLOWP = H1 ? 260 : 1040, MAXB = H1 ? 325 : 1300, FROM = H1 ? 300 : 1100, DOC = H1 ? 'H1_HYBRIDE' : 'M15_HYBRIDE';
const FAST = H1 ? { a: { period: 65, mult: 2.9, maxBars: 40, stopATR: 2, fresh: 25, vol: 2 }, b: { period: 20, mult: 2.5, maxBars: 12, stopATR: 0.5, fresh: 8, vol: 0 } }
  : { a: { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 50, vol: 2 }, b: { period: 65, mult: 2.5, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 } };
const VAR = [{ id: 'V1', nm: `V1 — entrée ${H1 ? '65' : '130'} × 2,9 (volume ≥ 2×), stop et sortie sur la bande lente opposée`, fast: 'a', stop: 'slow', exit: 'slowBand' },
  { id: 'V2', nm: `V2 — entrée ${H1 ? '65' : '130'} × 2,9 (volume ≥ 2×), stop 2 ATR, sortie à la bande du milieu lente`, fast: 'a', stop: 'atr', exit: 'slowMid' },
  { id: 'V3', nm: 'V3 — comme V1, seulement dans le sens de la bande du milieu lente', fast: 'a', stop: 'slow', exit: 'slowBand', trend: true },
  { id: 'V4', nm: `V4 — entrée ${H1 ? '20' : '65'} × 2,5 (volume libre), stop et sortie sur la bande lente opposée`, fast: 'b', stop: 'slow', exit: 'slowBand' }];
function runSet(dir, a, b, r0, r1, vars) {
  const T = Object.fromEntries(vars.map(v => [v.id, []]));
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(`-${TF}.csv`))) {
    const sym = f.split('-')[0], rows = fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= a - 20 * 86400 && x[0] < b + 15 * 86400);
    if (rows.length < (H1 ? 1200 : 3000) || !rows.some(x => x[0] >= a && x[0] < b && rankOf(sym, x[0]) >= r0 && rankOf(sym, x[0]) <= r1)) continue;
    const k = rows.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), o = rows.map(x => x[1]), h = rows.map(x => x[2]), l = rows.map(x => x[3]), c = rows.map(x => x[4]), n = c.length;
    const A = ST.atr(h, l, c, 14), SB = ST.bands(c, SLOWP, 2), idx = new Map(rows.map((x, i) => [x[0], i])), sig = {};
    for (const [key, F] of Object.entries(FAST)) if (vars.some(v => v.fast === key)) sig[key] = ST.trades(k, { period: F.period, mult: F.mult, cost: 0, from: FROM, exit: 'mid', maxBars: F.maxBars, stopATR: F.stopATR, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: F.fresh, minVolR: F.vol } }).map(t => ({ i: idx.get(t.tIn), s: t.side })).filter(e => e.i !== undefined);
    for (const v of vars) { let busy = -1;
      for (const e of sig[v.fast]) { const i = e.i, s = e.s; if (i <= busy || !(rows[i][0] >= a && rows[i][0] < b)) continue; const rk = rankOf(sym, rows[i][0]); if (!(rk >= r0 && rk <= r1)) continue;
        if (!nn(SB.mid[i])) continue; if (v.trend && !(s * (c[i] - SB.mid[i]) > 0)) continue;
        const sl = v.stop === 'slow' ? (s > 0 ? SB.lo[i] : SB.up[i]) : (s > 0 ? l[i] : h[i]) - s * 2 * A[i]; if (!(s * (c[i] - sl) > 0)) continue;
        let x = null, j = i + 1, why = 'durée';
        for (; j < n && j <= i + MAXB; j++) { if (s > 0 ? o[j] <= sl : o[j] >= sl) { x = o[j]; why = 'stop'; break; } if (s > 0 ? l[j] <= sl : h[j] >= sl) { x = sl; why = 'stop'; break; }
          if (v.exit === 'slowBand' && (s > 0 ? c[j] < SB.lo[j] : c[j] > SB.up[j])) { x = c[j]; why = 'bande lente opposée'; break; }
          if (v.exit === 'slowMid' && s * (c[j] - SB.mid[j]) < 0) { x = c[j]; why = 'milieu lent'; break; }
          if (j === i + MAXB) { x = c[j]; break; } }
        if (x === null) continue; busy = j; const sd = Math.abs(c[i] - sl) / c[i], fee = 2 * (0.001 + slip(rk)), ret = s * (x / c[i] - 1) - fee;
        T[v.id].push({ sym, rank: rk, side: s, tIn: rows[i][0], tOut: rows[Math.min(j, n - 1)][0], stopDist: sd, ret, R: ret / sd, gR: (ret + fee) / sd, why }); } }
    process.stdout.write('.');
  }
  return T;
}
function stats(T, a, b) {
  const P = ST.portfolio([{ sym: '', tf: '15m', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats, yrs = (b - a) / 31557600, ann = P.capital > 0 ? Math.pow(P.capital / 10000, 1 / yrs) - 1 : -1;
  const R = T.map(t => t.R), m = R.length ? R.reduce((x, y) => x + y, 0) / R.length : 0, W = new Map(); T.forEach(t => { const w = Math.floor((t.tIn - 4 * 86400) / 604800); W.set(w, (W.get(w) || 0) + t.R); });
  const w = [...W.values()], wm = w.reduce((x, y) => x + y, 0) / (w.length || 1), ws = Math.sqrt(w.reduce((x, y) => x + (y - wm) ** 2, 0) / Math.max(1, w.length - 1)), med = (z) => { const q = z.slice().sort((x, y) => x - y); return q.length ? q[q.length >> 1] : 0; };
  const yr = {}; T.forEach(t => { const y = new Date(t.tIn * 1000).getUTCFullYear(); (yr[y] = yr[y] || []).push(t.R); });
  return { n: T.length, perDay: T.length / ((b - a) / 86400), avgR: m, gR: T.length ? T.reduce((x, t) => x + t.gR, 0) / T.length : 0, tWeek: ws ? wm / ws * Math.sqrt(w.length) : 0, ret: P.ret, dd: P.maxDD, mar: P.maxDD > 0 ? ann / P.maxDD : 0, win: T.filter(t => t.R > 0).length / (T.length || 1),
    stopMed: med(T.map(t => t.stopDist)), durMed: med(T.map(t => (t.tOut - t.tIn) / 3600)), years: Object.fromEntries(Object.entries(yr).map(([y, v]) => [y, v.reduce((x, z) => x + z, 0) / v.length])) };
}
const pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
const row = (nm, s) => `| ${nm} | ${s.n} | ${s.perDay.toFixed(1)} | ${(s.win * 100).toFixed(0)} % | **${f2(s.avgR)}** | ${f2(s.gR)} | ${s.tWeek.toFixed(1)} | ${pc(s.ret)} | ${(s.dd * 100).toFixed(0)} % | ${s.mar.toFixed(2)} | ${(s.stopMed * 100).toFixed(1)} % | ${s.durMed.toFixed(0)} h | ${Object.entries(s.years).map(([y, v]) => y.slice(2) + ' ' + f2(v)).join(' · ')} |`;
const HEAD = '| | Trades | Par jour | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | Stop médian | Durée médiane | R net par année |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|';
// sélection
const sa = D(2020), sb = D(2024), SEL = runSet(D15, sa, sb, 1, 30, VAR), S = VAR.map(v => Object.assign({ v }, stats(SEL[v.id], sa, sb)));
S.forEach(s => s.ok = s.n >= 300 && s.avgR > 0 && s.tWeek >= 2 && s.ret > 0 && s.dd <= 0.30);
const ok = S.filter(s => s.ok).sort((x, y) => y.mar - x.mar), best = ok[0] || null;
const out = []; const P = (x) => out.push(x);
P(`# ${H1 ? '1h' : '15 minutes'} « hybride » : entrées rapides, sorties sur l’enveloppe lente ${SLOWP} × 2\n`); P(`Protocole figé avant le premier lancement : \`${DOC}_PROTOCOLE.md\`.`); P(' Script : `study/m15_hybride.js`. Frais OKX ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3. t hebdo = t des sommes de R par semaine.\n'); P('@@ENBREF@@\n');
P('## Sélection 2020-2023 (top 30)\n'); P(HEAD); S.forEach(s => P(row(s.v.nm + (s === best ? ' **(choisie)**' : ''), s)));
P(`\n**${ok.length} variante(s) admissible(s)** (≥ 300 trades, R > 0 avec t hebdo ≥ 2, portefeuille positif avec pire baisse ≤ 30 %).${best ? ' Choisie : **' + best.v.id + '**.' : (H1 ? ' Aucune : pas de vérification, rien ne change dans le bot.' : ' Aucune : pas de vérification, le bot reprend l’ancien système 15 min.')}\n`);
const J = { sel: S.map(s => ({ id: s.v.id, n: s.n, avgR: s.avgR, tWeek: s.tWeek, ret: s.ret, dd: s.dd, mar: s.mar, ok: s.ok })), best: best ? best.v.id : null };
if (best) { const V = [['2024-2025, top 30', D15, D(2024), D(2026), 1, 30], ['2026, top 30', D26, D(2026), D(2027), 1, 30], ['N° 31-100, 2024-2026', D31, D(2024), D(2027), 31, 100]].map(([nm, dir, a, b, r0, r1]) => ({ nm, s: stats(runSet(dir, a, b, r0, r1, [best.v])[best.v.id], a, b) }));
  const pass = V.every(x => x.s.avgR > 0 && x.s.ret > 0); J.verif = V.map(x => ({ nm: x.nm, avgR: x.s.avgR, ret: x.s.ret, dd: x.s.dd })); J.pass = pass;
  P(`## Vérification de ${best.v.id} (une seule fois)\n`); P(HEAD); P(row('Sélection 2020-2023', best)); V.forEach(x => P(row(x.nm, x.s))); P(`\n**Verdict : ${pass ? (H1 ? 'passe — elle devient l’onglet expérimental « 1h hybride »' : 'passe — la variante remplace « 15m expérimental v2 » dans le bot') : (H1 ? 'échoue — rien ne change dans le bot' : 'échoue — le bot reprend l’ancien système 15 min')}.**\n`);
  if (H1) { // comparaison avec la stratégie 1h actuelle du bot (260 × 2,9, sortie au milieu, stop 2 ATR, volume ≥ 2×)
    const ref = (dir, a, b, r0, r1) => { const T = []; for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-1h.csv'))) { const sym = f.split('-')[0], rows = fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= a - 20 * 86400 && x[0] < b + 15 * 86400); if (rows.length < 1200) continue;
      for (const t of ST.trades(rows.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), { period: 260, mult: 2.9, cost: 0, from: 300, exit: 'mid', maxBars: 160, stopATR: 2, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: 100, minVolR: 2 } })) { if (t.tIn < a || t.tIn >= b) continue; const rk = rankOf(sym, t.tIn); if (!(rk >= r0 && rk <= r1)) continue; const fee = 2 * (0.001 + slip(rk)); T.push({ sym, rank: rk, side: t.side, tIn: t.tIn, tOut: t.tOut, stopDist: t.stopDist, ret: t.ret - fee, R: (t.ret - fee) / t.stopDist, gR: t.ret / t.stopDist }); } } return stats(T, a, b); };
    P('**Pour comparaison : la stratégie 1h actuelle du bot (260 × 2,9) sur les mêmes ensembles**\n'); P(HEAD); P(row('Sélection 2020-2023', ref(D15, sa, sb, 1, 30))); [['2024-2025, top 30', D15, D(2024), D(2026), 1, 30], ['2026, top 30', D26, D(2026), D(2027), 1, 30], ['N° 31-100, 2024-2026', D31, D(2024), D(2027), 31, 100]].forEach(([nm, dir, a, b, r0, r1]) => P(row(nm, ref(dir, a, b, r0, r1)))); P(''); } }
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC + '.json'), JSON.stringify(J, null, 1));
let md = out.join('\n'); const SY = path.join(__dirname, DOC.toLowerCase() + '_synthese.md'); md = md.replace('@@ENBREF@@\n', fs.existsSync(SY) ? fs.readFileSync(SY, 'utf8').trim() + '\n' : '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', DOC + '.md'), md); console.log('\nchoisie', J.best, 'passe', J.pass);
