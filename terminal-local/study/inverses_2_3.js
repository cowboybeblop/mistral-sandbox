/* Deux nouveaux tours « prendre le problème à l'envers » (suite de PIEGE_RECASSE.md), entrées PENDANT la bougie, bougies 5 min.
   A — l'inverse du filtre anti-épuisement : le bot refuse une cassure parce que la bougie est énorme (> 2,5 ATR, mèche > 30 % ou volume > 4 ×).
       Or ces cassures étaient bonnes quand on entrait tôt (ENTREE_INTRABOUGIE.md). Au lieu de les jeter : ordre LIMITE sur la bande cassée
       (retest), valable 3 bougies (A1) ou 1 bougie (A2). Stop = entrée ∓ 1 ATR (4h) / 2 ATR (1h). Sortie comme le bot.
   B — l'inverse d'un trade perdant : quand un trade du bot touche son stop peu après l'entrée, la cassure a échoué ; on se retourne
       AU MOMENT où le stop est touché. B1 : stop touché en 5 bougies max ; B2 : n'importe quel stop. Stop du retournement = extrême atteint
       depuis l'entrée + 0,5 ATR ; objectif = clôture qui atteint la moyenne des bandes ; durée max comme le bot.
   GARDE-FOUS : règles et réglages ronds écrits AVANT le test ; retenue si moyenne > 0 au moins 5 années sur 6 (2020-2025) et pour les
   deux groupes ; 2026 = test final regardé une seule fois, seulement pour les règles retenues.
   Usage : node study/inverses_2_3.js <CSV 4h> <CSV 1h> <CSV 5m> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, D5, UF] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const OUT = path.join(__dirname, '..', 'docs', 'INVERSES_2_3.md'), YEARS = [2020, 2021, 2022, 2023, 2024, 2025], T0 = Date.UTC(2020, 0, 1) / 1000, Y26 = Date.UTC(2026, 0, 1) / 1000, END = Date.UTC(2026, 11, 1) / 1000;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 || r >= 30 ? 0 : r + 1; };
const STRATS = [{ nom: '4h', tf: 14400, dir: D4, P: 65, M: 2.9, maxB: 40, slA: 0.5, fresh: 25, minV: 0 }, { nom: '1h', tf: 3600, dir: D1, P: 260, M: 2.9, maxB: 160, slA: 2, fresh: 100, minV: 2 }];
const FEE = (rk) => 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003));
function load5(sym) { const f = path.join(D5, `${sym}-5m.csv`); if (!fs.existsSync(f)) return null; const L = fs.readFileSync(f, 'utf8').trim().split('\n'), n = L.length, t = new Float64Array(n), o = new Float64Array(n), h = new Float64Array(n), l = new Float64Array(n), c = new Float64Array(n), v = new Float64Array(n);
  for (let i = 0; i < n; i++) { const a = L[i].split(','); t[i] = +a[0]; o[i] = +a[1]; h[i] = +a[2]; l[i] = +a[3]; c[i] = +a[4]; v[i] = +a[5]; } return { t, o, h, l, c, v }; }
function loadTF(S, sym) { const raw = fs.readFileSync(path.join(S.dir, `${sym}-${S.nom}.csv`), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0); return raw.map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] })); }

/* trades du bot actuel (entrée à la clôture, moteur du logiciel) */
function base(S, sym, k) {
  return ST.trades(k, { period: S.P, mult: S.M, cost: 0, from: 300, exit: 'mid', maxBars: S.maxB, stopATR: S.slA, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: S.fresh, minVolR: S.minV } })
    .map(t => { const rk = rankOf(sym, t.tIn); if (!rk || t.tIn < T0) return null; const net = t.ret - FEE(rk); return { sym, rank: rk, tIn: t.tIn + S.tf, tOut: t.tOut + S.tf, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist, y: new Date(t.tIn * 1000).getUTCFullYear(), src: 'cassure' }; }).filter(Boolean);
}
/* fausses cassures prises à l'envers */
const prep = (S, k) => { const o = k.map(x => x.open), h = k.map(x => x.high), l = k.map(x => x.low), c = k.map(x => x.close), v = k.map(x => x.volume), tt = k.map(x => x.time), n = c.length;
  const A = ST.atr(h, l, c, 14), B = ST.bands(c, S.P, S.M), B20 = ST.bands(c, 20, 2), E = c.map(() => NaN), k2 = 2 / 201; { let e = NaN; for (let i = 0; i < n; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= 199) E[i] = e; } }
  const bw = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN); return { o, h, l, c, v, tt, n, A, B, B20, E, bw }; };
const idx5 = (m5, t, from) => { let q = from || 0; while (q < m5.t.length && m5.t[q] < t) q++; return q < m5.t.length && m5.t[q] === t ? q : -1; };
/* gestion commune après une entrée pendant la bougie jc (bougie 5 min z) ; d = sens ; exit 'bot' (repasse la moyenne contre nous) ou 'cible' (atteint la moyenne) */
function manage(S, X, m5, jc, z, d, px, sl, exit) {
  const { o, h, l, c, tt, n, B } = X; let x = null, j = jc, why = 'durée';
  for (let y = z; y < m5.t.length && m5.t[y] < tt[jc] + S.tf; y++) if (d > 0 ? m5.l[y] <= sl : m5.h[y] >= sl) { x = d > 0 ? Math.min(sl, y === z ? px : m5.o[y]) : Math.max(sl, y === z ? px : m5.o[y]); why = 'stop'; break; }
  if (x === null) for (j = jc + 1; j <= Math.min(n - 1, jc + S.maxB); j++) {
    if (d > 0 ? l[j] <= sl : h[j] >= sl) { x = d > 0 ? Math.min(sl, o[j]) : Math.max(sl, o[j]); why = 'stop'; break; }
    if (exit === 'bot' ? d * (c[j] - B.mid[j]) < 0 : d * (c[j] - B.mid[j]) >= 0) { x = c[j]; why = 'moyenne'; break; } }
  if (x === null) { j = Math.min(n - 1, jc + S.maxB); x = c[j]; }
  return { j, x, why, tOut: why === 'stop' && j === jc ? tt[jc] + S.tf : tt[j] + S.tf };
}
function rec(sym, rk, tIn, d, px, sl, r, i0time) { const net = d * (r.x / px - 1) - FEE(rk), stopDist = Math.abs(px - sl) / px; return { sym, rank: rk, tIn, tOut: r.tOut, side: d, ret: net, stopDist, R: net / stopDist, why: r.why, y: new Date(i0time * 1000).getUTCFullYear() }; }
function stratA(S, sym, k, m5, valid) {
  const X = prep(S, k), { o, h, l, c, v, tt, n, A, B, B20, E, bw } = X, out = [];
  for (let i = 300; i < n - 2; i++) {
    if (tt[i] < T0 || !(A[i] > 0) || !nn(B.up[i - 1])) continue; let okr = 0; for (let q = i - 251; q < i - 1; q++) if (nn(bw[q])) { okr = 1; break; } if (!okr) continue;
    const rk = rankOf(sym, tt[i]); if (!rk) continue;
    const s = c[i] > B.up[i] && c[i - 1] <= B.up[i - 1] ? 1 : c[i] < B.lo[i] && c[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) continue;
    let fr = true; for (let q = Math.max(1, i - S.fresh); q < i; q++) if (s > 0 ? c[q] > B.up[q] : c[q] < B.lo[q]) { fr = false; break; } if (!fr) continue;
    if (S.minV && !(v[i] > S.minV * v.slice(i - 24, i).reduce((a, b) => a + b, 0) / 24)) continue;
    if (!(s * ((s > 0 ? B.up[i] : B.lo[i]) - (s > 0 ? B.up[i - 5] : B.lo[i - 5])) >= 0 && s * (c[i] - E[i]) / A[i] < 10)) continue;
    if (!(s * (c[i] - (s > 0 ? B20.up[i] : B20.lo[i])) / A[i] >= 0.3) || !(s * (c[i] - E[i]) > 0)) continue;
    const rg = h[i] - l[i], wk = s > 0 ? h[i] - Math.max(o[i], c[i]) : Math.min(o[i], c[i]) - l[i], sv = v.slice(i - 19, i + 1).reduce((a, b) => a + b, 0);
    const acFail = rg > 0 && (rg / A[i] > 2.5 || wk / rg > 0.3 || v[i] > 4 * sv / 20); if (!acFail) continue;   // le bot l'a refusée UNIQUEMENT pour épuisement
    const level = s > 0 ? B.up[i] : B.lo[i]; let ent = null, q = -1;
    for (let jc = i + 1; jc <= Math.min(n - 2, i + valid) && !ent; jc++) { q = idx5(m5, tt[jc], q < 0 ? 0 : q); if (q < 0) break;
      for (let z = q; z < m5.t.length && m5.t[z] < tt[jc] + S.tf; z++) if (s > 0 ? m5.l[z] <= level : m5.h[z] >= level) { ent = { jc, z, px: s > 0 ? Math.min(level, m5.o[z]) : Math.max(level, m5.o[z]) }; break; } }
    if (!ent) continue;
    const sl = ent.px - s * Math.max(1, S.slA) * A[i], r = manage(S, X, m5, ent.jc, ent.z, s, ent.px, sl, 'bot');
    out.push(rec(sym, rk, m5.t[ent.z] + 300, s, ent.px, sl, r, tt[i])); i = r.j;
  }
  return out;
}
function stratB(S, sym, k, m5, maxAge) {
  const X = prep(S, k), { h, l, tt, A, B } = X, out = []; let busy = 0, q = 0;
  const T = ST.trades(k, { period: S.P, mult: S.M, cost: 0, from: 300, exit: 'mid', maxBars: S.maxB, stopATR: S.slA, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: S.fresh, minVolR: S.minV } });
  for (const t of T) {
    if (t.tIn < T0 || t.why !== 'stop' || t.j - t.i > maxAge || t.j < busy) continue; const rk = rankOf(sym, t.tIn); if (!rk) continue;
    const s = t.side, d = -s, j = t.j; q = idx5(m5, tt[j], q); if (q < 0) { q = 0; continue; }
    let z = -1; for (let y = q; y < m5.t.length && m5.t[y] < tt[j] + S.tf; y++) if (s > 0 ? m5.l[y] <= t.sl : m5.h[y] >= t.sl) { z = y; break; } if (z < 0) continue;
    const px = t.exit; let ext = s > 0 ? -Infinity : Infinity; for (let y = t.i; y <= j; y++) ext = s > 0 ? Math.max(ext, h[y]) : Math.min(ext, l[y]);
    const sl = ext + s * 0.5 * A[t.i]; if (!(d * (px - sl) > 0) || d * (px - B.mid[j - 1]) >= 0) continue;   // pas de place jusqu'à la moyenne
    const r = manage(S, X, m5, j, z, d, px, sl, 'cible'); out.push(rec(sym, rk, m5.t[z] + 300, d, px, sl, r, tt[t.i])); busy = r.j;
  }
  return out;
}
const MODES = [['A1 retest de la bande après une bougie d’épuisement (ordre 3 bougies)', (S, s, k, m) => stratA(S, s, k, m, 3)], ['A2 retest (ordre 1 bougie)', (S, s, k, m) => stratA(S, s, k, m, 1)],
  ['B1 retournement quand le bot est stoppé en ≤ 5 bougies', (S, s, k, m) => stratB(S, s, k, m, 5)], ['B2 retournement après n’importe quel stop du bot', (S, s, k, m) => stratB(S, s, k, m, 1e9)]];
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—';
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T.filter(t => t.tIn >= a && t.tIn < b).sort((x, y) => x.tIn - y.tIn || x.rank - y.rank) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
const L = ['# Deux autres tours « à l’envers » : retest après épuisement, retournement après échec\n', 'Règles exactes et garde-fous : en-tête de `study/inverses_2_3.js`. Bougies 5 min, BTC + top 30 de chaque année, 2020 → nov. 2026, frais OKX.\n'];
for (const S of STRATS) {
  const syms = fs.readdirSync(D5).map(f => f.split('-')[0]).filter(s => fs.existsSync(path.join(S.dir, `${s}-${S.nom}.csv`)));
  const BT = [], FT = MODES.map(() => []);
  for (const sym of syms) { const m5 = load5(sym), k = loadTF(S, sym); BT.push(...base(S, sym, k)); if (m5) MODES.forEach(([, f], q) => FT[q].push(...f(S, sym, k, m5))); }
  const yr = (T) => YEARS.map(y => mean(T.filter(t => t.y === y).map(t => t.R))), g = (T, a, b) => mean(T.filter(t => t.tIn < Y26 && t.rank >= a && t.rank <= b).map(t => t.R));
  L.push(`## ${S.nom}\n`, '| Entrée | Trades 2020-25 | Gagnants | Moyenne | ' + YEARS.join(' | ') + ' | Années > 0 | BTC + top 10 | n° 11-30 | Seule (portefeuille 2020-25) | Avec le bot actuel (2020-25) | Retenue ? |', '|---|---|---|---|' + YEARS.map(() => '---').join('|') + '|---|---|---|---|---|---|');
  const bb = BT.filter(t => t.tIn < Y26);
  L.push(`| Bot actuel (cassure, clôture) | ${bb.length} | ${(bb.filter(t => t.R > 0).length / bb.length * 100).toFixed(0)} % | ${f2(mean(bb.map(t => t.R)))} | ${yr(BT).map(f2).join(' | ')} | — | ${f2(g(BT, 1, 10))} | ${f2(g(BT, 11, 30))} | ${fP(pf(BT, 0, Y26))} | — | — |`);
  const kept = [];
  MODES.forEach(([nm], q) => { const T = FT[q], X = T.filter(t => t.tIn < Y26), y = yr(T), pos = y.filter(v => v > 0).length, a = g(T, 1, 10), b = g(T, 11, 30), ok = pos >= 5 && a > 0 && b > 0; if (ok) kept.push(q);
    L.push(`| ${nm} | ${X.length} | ${(X.filter(t => t.R > 0).length / X.length * 100).toFixed(0)} % | ${f2(mean(X.map(t => t.R)))} | ${y.map(f2).join(' | ')} | ${pos}/6 | ${f2(a)} | ${f2(b)} | ${fP(pf(T, 0, Y26))} | ${fP(pf(BT.concat(T), 0, Y26))} | ${ok ? '**oui**' : 'non'} |`);
    console.log(S.nom, nm, X.length, f2(mean(X.map(t => t.R))), y.map(f2).join(' '), pos, f2(a), f2(b), fP(pf(T, 0, Y26)), fP(pf(BT.concat(T), 0, Y26)), ok ? 'OUI' : ''); });
  console.log(S.nom, 'bot actuel', bb.length, f2(mean(bb.map(t => t.R))), fP(pf(BT, 0, Y26)));
  L.push('', `**Test final 2026 — ${S.nom}**\n`);
  if (!kept.length) L.push('Aucune façon retenue : rien à tester en 2026.\n');
  else { L.push('| Entrée | Trades 2026 | Gagnants | Moyenne | Seule (2026) | Bot actuel seul (2026) | Bot actuel + inverse (2026) | Bot actuel + inverse (2020 → nov. 2026) |', '|---|---|---|---|---|---|---|---|');
    for (const q of kept) { const T = FT[q], Z = T.filter(t => t.tIn >= Y26); L.push(`| ${MODES[q][0]} | ${Z.length} | ${(Z.filter(t => t.R > 0).length / Z.length * 100).toFixed(0)} % | ${f2(mean(Z.map(t => t.R)))} | ${fP(pf(T, Y26, END))} | ${fP(pf(BT, Y26, END))} | ${fP(pf(BT.concat(T), Y26, END))} | ${fP(pf(BT.concat(T), 0, END))} (seul : ${fP(pf(BT, 0, END))}) |`);
      console.log('2026', S.nom, MODES[q][0], Z.length, f2(mean(Z.map(t => t.R))), fP(pf(T, Y26, END)), fP(pf(BT, Y26, END)), fP(pf(BT.concat(T), Y26, END))); }
    L.push(''); }
}
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('écrit');
