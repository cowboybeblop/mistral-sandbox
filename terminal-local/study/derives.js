/* Données des contrats à terme (positions ouvertes, ratios long/short, prime, financement) — phase 1 (protocole : docs/DERIVES_PROTOCOLE.md, figé avant le premier lancement).
   Sélection 2022-2023, top 30. Chaque mesure est regardée dans les deux sens.
   Contexte 1 : bougies 4h au hasard, écart tiers haut − tiers bas du rendement à +16 bougies (ATR), t hebdo.
   Contexte 2 : trades de la cassure de Bollinger du bot (4h et 1h), écart de R entre tiers haut et tiers bas, t mensuel.
   Usage : node study/derives.js <4h> <1h> <dossier fut (metrics, premium, map.txt)> <dossier financement> */
'use strict';
const fs = require('fs'), path = require('path'), I = require('../app/indicators.js'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const [D4, D1, FUT, FUND] = process.argv.slice(2), nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
const A0 = Date.UTC(2022, 0, 1) / 1000, A1 = Date.UTC(2024, 0, 1) / 1000;
let seed = 2022; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : 0.0003;
const MAP = new Map(fs.readFileSync(path.join(FUT, 'map.txt'), 'utf8').trim().split('\n').map(l => l.split(' ')).filter(x => x[1] && x[1] !== '-').map(x => [x[0], x[1]]));
const KEYS = ['oi24', 'oi7j', 'oiZ', 'oiPrix', 'topComptes', 'topPositions', 'tousComptes', 'tousComptes24', 'preneurs', 'prime', 'primeZ', 'financement'];
const LIB = { oi24: 'Positions ouvertes : variation 24 h (%)', oi7j: 'Positions ouvertes : variation 7 jours (%)', oiZ: 'Positions ouvertes : écart à la moyenne 30 j (z)', oiPrix: 'Positions ouvertes × sens du prix (24 h)',
  topComptes: 'Gros traders : ratio long/short des comptes (log)', topPositions: 'Gros traders : ratio long/short des positions (log)', tousComptes: 'Tous les comptes : ratio long/short (log)', tousComptes24: 'Tous les comptes : variation 24 h du ratio',
  preneurs: 'Preneurs : volume acheteur / vendeur, 4 h (log)', prime: 'Prime perpétuel / indice, 8 h', primeZ: 'Prime : écart à la moyenne 30 j (z)', financement: 'Financement − 0,01 %' };
const ORIENT = new Set(['oiPrix', 'topComptes', 'topPositions', 'tousComptes', 'tousComptes24', 'preneurs', 'prime', 'primeZ', 'financement']);
/* ---------- chargement des données dérivées d'une crypto ---------- */
const csv = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(x => x === '' ? NaN : +x)) : [];
function loadDer(sym) {
  const fsym = MAP.get(sym); const M = csv(path.join(FUT, 'metrics', `${sym}-metrics.csv`)), Pm = csv(path.join(FUT, 'premium', `${sym}-premium-1h.csv`)), Fd = fsym ? csv(path.join(FUND, `${fsym}-funding.csv`)) : [];
  return { mt: M.map(r => r[0]), oi: M.map(r => r[1]), ta: M.map(r => r[3]), tp: M.map(r => r[4]), ga: M.map(r => r[5]), tk: M.map(r => r[6]), pt: Pm.map(r => r[0]), pc: Pm.map(r => r[4]), ft: Fd.map(r => r[0]), fr: Fd.map(r => r[1]) };
}
const lastLE = (arr, x) => { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (arr[m] <= x) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
function metricAt(d, key, T) { const j = lastLE(d.mt, T - 900); if (j < 0 || T - 900 - d.mt[j] > 3600) return null; const v = d[key][j]; return nn(v) && v > 0 ? v : null; }
function measures(d, T, s, ret24) {
  const F = {}, oi = metricAt(d, 'oi', T), oi1 = metricAt(d, 'oi', T - 86400), oi7 = metricAt(d, 'oi', T - 7 * 86400);
  F.oi24 = oi && oi1 ? 100 * (oi / oi1 - 1) : null; F.oi7j = oi && oi7 ? 100 * (oi / oi7 - 1) : null;
  { const S = []; for (let k = 1; k <= 180; k++) { const v = metricAt(d, 'oi', T - k * 14400); if (v) S.push(v); } if (oi && S.length > 60) { const mu = S.reduce((a, b) => a + b, 0) / S.length, sd = Math.sqrt(S.reduce((a, b) => a + (b - mu) ** 2, 0) / S.length); F.oiZ = sd > 0 ? (oi - mu) / sd : null; } else F.oiZ = null; }
  F.oiPrix = nn(F.oi24) && nn(ret24) ? s * Math.sign(ret24) * F.oi24 : null;
  const ta = metricAt(d, 'ta', T), tp = metricAt(d, 'tp', T), ga = metricAt(d, 'ga', T), ga1 = metricAt(d, 'ga', T - 86400);
  F.topComptes = ta ? s * Math.log(ta) : null; F.topPositions = tp ? s * Math.log(tp) : null; F.tousComptes = ga ? s * Math.log(ga) : null; F.tousComptes24 = ga && ga1 ? s * (Math.log(ga) - Math.log(ga1)) : null;
  { const S = []; for (let k = 0; k < 16; k++) { const v = metricAt(d, 'tk', T - k * 900); if (v) S.push(Math.log(v)); } F.preneurs = S.length >= 8 ? s * S.reduce((a, b) => a + b, 0) / S.length : null; }
  { const j = lastLE(d.pt, T - 3600); if (j >= 8 && T - 3600 - d.pt[j] <= 3600) { let a = 0; for (let k = 0; k < 8; k++) a += d.pc[j - k]; const p8 = a / 8; F.prime = s * p8;
      if (j >= 720) { let m = 0, q = 0; for (let k = 0; k < 720; k++) { m += d.pc[j - k]; q += d.pc[j - k] ** 2; } m /= 720; const sd = Math.sqrt(Math.max(0, q / 720 - m * m)); F.primeZ = sd > 0 ? s * (p8 - m) / sd : null; } else F.primeZ = null; } else { F.prime = null; F.primeZ = null; } }
  { const j = lastLE(d.ft, T); F.financement = j >= 0 && T - d.ft[j] <= 9 * 3600 ? s * (d.fr[j] - 0.0001) : null; }
  return KEYS.map(k => nn(F[k]) ? F[k] : NaN);
}
const rowsOf = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= A0 - 400 * 86400 && x[0] < A1 + 30 * 86400);
const BOT = { '4h': { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0, TF: 14400 }, '1h': { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2, TF: 3600 } };
const C1 = [], C2 = { '4h': [], '1h': [] }; let nSym = 0;
for (const f of fs.readdirSync(D4).filter(f => f.endsWith('-4h.csv'))) {
  const sym = f.split('-')[0]; if (!MAP.has(sym)) continue; const r4 = rowsOf(path.join(D4, f)); if (r4.length < 600) continue;
  const okT = (t) => t >= A0 && t < A1 && (() => { const r = rankOf(sym, t); return r && r <= 30; })(); if (!r4.some(x => okT(x[0]))) continue;
  const d = loadDer(sym); if (!d.mt.length) continue; nSym++;
  const t = r4.map(x => x[0]), h = r4.map(x => x[2]), l = r4.map(x => x[3]), c = r4.map(x => x[4]), A = I.atr(h, l, c, 14);
  // contexte 1
  for (let i = 300; i < c.length - 65; i++) { if (!okT(t[i]) || !(A[i - 1] > 0)) continue; const T = t[i] + 14400, ret24 = c[i] / c[i - 6] - 1;
    for (const s of [1, -1]) { if (rnd() > 0.15) continue; const F = measures(d, T, s, ret24); if (F.every(x => !Number.isFinite(x))) continue;
      C1.push({ s, F, f16: s * (c[i + 16] - c[i]) / A[i - 1], f64: s * (c[i + 64] - c[i]) / A[i - 1], fee: 2 * (0.001 + slip(rankOf(sym, t[i]))) * c[i] / A[i - 1], y: new Date(t[i] * 1000).getUTCFullYear(), wk: Math.floor((t[i] - 4 * 86400) / 604800) }); } }
  // contexte 2 : trades du bot
  for (const tf of ['4h', '1h']) { const rows = tf === '4h' ? r4 : (fs.existsSync(path.join(D1, `${sym}-1h.csv`)) ? rowsOf(path.join(D1, `${sym}-1h.csv`)) : []); if (rows.length < 1500) continue;
    const B = BOT[tf], k = rows.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), cc = rows.map(x => x[4]), idx = new Map(rows.map((x, i) => [x[0], i]));
    for (const tr of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: 300, exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: B.fresh, minVolR: B.vol } })) {
      if (!okT(tr.tIn)) continue; const i = idx.get(tr.tIn), rk = rankOf(sym, tr.tIn), net = tr.ret - 2 * (0.001 + slip(rk)), n24 = Math.round(86400 / B.TF);
      C2[tf].push({ s: tr.side, R: net / tr.stopDist, F: measures(d, tr.tIn + B.TF, tr.side, i >= n24 ? cc[i] / cc[i - n24] - 1 : null), y: new Date(tr.tIn * 1000).getUTCFullYear(), mo: new Date(tr.tIn * 1000).toISOString().slice(0, 7), sym }); } }
  process.stdout.write('.');
}
console.log(`\n${nSym} cryptos ; contexte 1 : ${C1.length} ; trades 4h : ${C2['4h'].length}, 1h : ${C2['1h'].length}`);
/* ---------- analyse ---------- */
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, tst = (a) => { if (a.length < 4) return NaN; const m = mean(a), sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); return sd ? m / sd * Math.sqrt(a.length) : NaN; };
function terc(Z, fi) { const v = Z.map(z => z.F[fi]).filter(Number.isFinite).sort((a, b) => a - b); if (v.length < 150) return null; return { q1: v[Math.floor(v.length / 3)], q2: v[Math.floor(2 * v.length / 3)], cov: v.length / Z.length }; }
function spread(Z, fi, val, grp, th) { const top = Z.filter(z => Number.isFinite(z.F[fi]) && z.F[fi] >= th.q2), bot = Z.filter(z => Number.isFinite(z.F[fi]) && z.F[fi] <= th.q1); const sp = (A, B) => mean(A.map(val)) - mean(B.map(val));
  const G = new Map(); top.forEach(z => (G.get(grp(z)) || G.set(grp(z), { a: [], b: [] }).get(grp(z))).a.push(val(z))); bot.forEach(z => (G.get(grp(z)) || G.set(grp(z), { a: [], b: [] }).get(grp(z))).b.push(val(z)));
  const dif = [...G.values()].filter(g => g.a.length && g.b.length).map(g => mean(g.a) - mean(g.b));
  return { sp: sp(top, bot), t: tst(dif), yrs: [2022, 2023].map(y => sp(top.filter(z => z.y === y), bot.filter(z => z.y === y))), sides: [1, -1].map(s => sp(top.filter(z => z.s === s), bot.filter(z => z.s === s))), nTop: top.length, nBot: bot.length, mTop: mean(top.map(val)), mBot: mean(bot.map(val)) }; }
const f2 = (x, d = 2) => Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(d) : '—', sg = (x) => !Number.isFinite(x) ? '?' : x > 0 ? '+' : '−';
const fee4 = (() => { const z = C1.map(c => c.fee).sort((a, b) => a - b); return z[z.length >> 1]; })();
const out = [], P = (x) => out.push(x), J = { fee4, rows: [] };
P('# Données des contrats à terme : positions ouvertes, ratios long/short, prime — phase 1 (sélection 2022-2023)\n');
P(`Protocole figé avant le premier lancement : \`DERIVES_PROTOCOLE.md\`. Script : \`study/derives.js\`. Données : \`DONNEES_DERIVES.md\`. Top 30, 2022-2023, ${nSym} cryptos. Mesures **orientées dans le sens du trade** sauf mention. Chaque mesure est lue dans les deux sens : un écart négatif signifie que le tiers haut fait **moins bien** (on prendrait alors la mesure à l’envers).\n`);
P(`Contexte 1 : ${C1.length} bougies 4h au hasard ; coût médian d’un aller-retour : ${fee4.toFixed(2)} ATR 4h. Contexte 2 : ${C2['4h'].length} trades de la cassure 4h du bot et ${C2['1h'].length} trades de la 1h.\n`);
P('@@ENBREF@@\n');
P('| Mesure | Couverture | **Contexte 1** : écart +16 (ATR) | t hebdo | 2022 · 2023 | achats · ventes | écart +64 (info) | **Bot 4h** : écart (R) | t mensuel | 2022 · 2023 | achats · ventes | **Bot 1h** : écart (R) | t mensuel | 2022 · 2023 | achats · ventes | Ressort ? |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
KEYS.forEach((k, fi) => {
  const th1 = terc(C1, fi), a = th1 ? spread(C1, fi, z => z.f16, z => z.wk, th1) : null, a64 = th1 ? spread(C1, fi, z => z.f64, z => z.wk, th1) : null;
  const res = { k, cov: th1 ? th1.cov : 0, c1: a, th1 }; const ok1 = a && Math.abs(a.t) >= 3 && a.yrs.every(x => sg(x) === sg(a.sp)) && a.sides.every(x => sg(x) === sg(a.sp)) && Math.abs(a.sp) >= fee4 + 0.1;
  const c2 = {}; let ok2 = []; for (const tf of ['4h', '1h']) { const th = terc(C2[tf], fi); const b = th ? spread(C2[tf], fi, z => z.R, z => z.mo, th) : null; c2[tf] = { th, b }; if (b && Math.abs(b.t) >= 2.5 && b.yrs.every(x => sg(x) === sg(b.sp)) && b.sides.every(x => sg(x) === sg(b.sp)) && Math.abs(b.sp) >= 0.3) ok2.push(tf); }
  res.c2 = c2; res.ok1 = !!ok1; res.ok2 = ok2; J.rows.push(res);
  const c = (z) => z ? `${f2(z.sp)} | ${f2(z.t, 1)} | ${z.yrs.map(sg).join(' · ')} | ${z.sides.map(sg).join(' · ')}` : '— | — | — | —';
  P(`| ${LIB[k]}${ORIENT.has(k) ? '' : ' *(non orientée)*'} | ${(res.cov * 100).toFixed(0)} % | ${c(a)} | ${a64 ? f2(a64.sp) : '—'} | ${c(c2['4h'].b)} | ${c(c2['1h'].b)} | ${ok1 || ok2.length ? '**OUI** (' + [ok1 ? 'contexte 1' : '', ...ok2.map(x => 'bot ' + x)].filter(Boolean).join(', ') + ')' : 'non'} |`);
});
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'DERIVES.json'), JSON.stringify(J, null, 1));
let md = out.join('\n'); const SY = path.join(__dirname, 'derives_synthese.md'); if (fs.existsSync(SY)) { const m2 = fs.readFileSync(SY, 'utf8').match(/<!-- selection -->([\s\S]*?)<!-- \/selection -->/); md = md.replace('@@ENBREF@@', m2 ? m2[1].trim() : ''); } else md = md.replace('@@ENBREF@@\n', '');
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'DERIVES.md'), md); console.log('écrit');
