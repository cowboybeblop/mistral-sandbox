/* « L'inverse de l'inverse » : après un piège (fausse cassure), on attend que le prix repasse l'extrême du piège.
   Constat de study/fausse_cassure_inverse.js : prendre la fausse cassure à l'envers perd chaque année, car le prix
   revient presque toujours au-delà de l'extrême du piège. D'où cette idée, née de ce constat sur 2020-2025 (à dire honnêtement) :
   - piège = le bot aurait pu entrer pendant la bougie (tous les filtres OK à cet instant) mais la bougie a clôturé revenue dans la bande ;
   - on pose un ORDRE STOP sur l'extrême du piège (plus haut pour une cassure haute), valable 1 bougie (G1) ou 3 bougies (G2) ;
   - si le prix le touche, entrée immédiate PENDANT la bougie, dans le sens de la cassure ; si le stop est touché avant, ordre annulé ;
   - stop = autre extrême du piège ± le stop du bot (0,5 ATR en 4h, 2 ATR en 1h) ; sortie comme le bot (clôture qui repasse la moyenne, durée max).
   Mêmes garde-fous : réglages ronds fixés avant le test, retenue si moyenne > 0 au moins 5 années sur 6 (2020-2025) et pour les deux groupes ;
   2026 = test final, regardé une seule fois. Comme l'idée vient d'un constat sur 2020-2025, seul 2026 compte vraiment.
   Usage : node study/piege_recasse.js <CSV 4h> <CSV 1h> <CSV 5m> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, D5, UF] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const OUT = path.join(__dirname, '..', 'docs', 'PIEGE_RECASSE.md'), YEARS = [2020, 2021, 2022, 2023, 2024, 2025], T0 = Date.UTC(2020, 0, 1) / 1000, Y26 = Date.UTC(2026, 0, 1) / 1000, END = Date.UTC(2026, 11, 1) / 1000;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 || r >= 30 ? 0 : r + 1; };
const STRATS = [{ nom: '4h', tf: 14400, dir: D4, P: 65, M: 2.9, maxB: 40, slA: 0.5, fresh: 25, minV: 0 }, { nom: '1h', tf: 3600, dir: D1, P: 260, M: 2.9, maxB: 160, slA: 2, fresh: 100, minV: 2 }];
const MODES = [['G1 ordre sur l’extrême du piège, valable 1 bougie', 1], ['G2 ordre sur l’extrême du piège, valable 3 bougies', 3]];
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
function fade(S, sym, k, m5, N) {
  const o = k.map(x => x.open), h = k.map(x => x.high), l = k.map(x => x.low), c = k.map(x => x.close), v = k.map(x => x.volume), tt = k.map(x => x.time), n = c.length, TF = S.tf, P = S.P;
  const A = ST.atr(h, l, c, 14), B = ST.bands(c, P, S.M), E = c.map(() => NaN), k2 = 2 / 201; { let e = NaN; for (let i = 0; i < n; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= 199) E[i] = e; } }
  const pc = [0], pq = [0]; for (let i = 0; i < n; i++) { pc.push(pc[i] + c[i]); pq.push(pq[i] + c[i] * c[i]); }
  const bwid = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN), nSub = TF / 300, out = [];
  const band = (i, cp, p, m, w) => { const sw = pc[i] - pc[i - p + 1], sq = pq[i] - pq[i - p + 1], mid = (sw + cp) / p, sd = Math.sqrt(Math.max(0, (sq + cp * cp) / p - mid * mid)); return mid + w * m * sd; };
  let q0 = 0;
  for (let i = 300; i < n - 1; i++) {
    while (q0 < m5.t.length && m5.t[q0] < tt[i]) q0++; if (q0 >= m5.t.length) break;
    if (tt[i] < T0 || m5.t[q0] !== tt[i] || m5.t[q0 + nSub - 1] !== tt[i] + TF - 300) continue;
    if (!(A[i - 1] > 0) || !nn(B.up[i - 1])) continue;
    let okr = 0; for (let q = i - 251; q < i - 1; q++) if (nn(bwid[q])) { okr = 1; break; } if (!okr) continue;
    const rk = rankOf(sym, tt[i]); if (!rk) continue;
    const avg24 = v.slice(i - 24, i).reduce((a, b) => a + b, 0) / 24, sv19 = v.slice(i - 19, i).reduce((a, b) => a + b, 0);
    const trA = (H, L) => (A[i - 1] * 13 + Math.max(H - L, Math.abs(H - c[i - 1]), Math.abs(L - c[i - 1]))) / 14;
    const evalAt = (cp, H, L, V) => {   // le signal du bot, recalculé avec la bougie provisoire
      const Ap = trA(H, L), Ep = E[i - 1] + k2 * (cp - E[i - 1]), up = band(i, cp, P, S.M, 1), dn = band(i, cp, P, S.M, -1), s = cp > up && c[i - 1] <= B.up[i - 1] ? 1 : cp < dn && c[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) return 0;
      const b20 = band(i, cp, 20, 2, s), bnd = s > 0 ? up : dn, rg = H - L, wk = s > 0 ? H - Math.max(o[i], cp) : Math.min(o[i], cp) - L;
      for (let qq = Math.max(1, i - S.fresh); qq < i; qq++) if (s > 0 ? c[qq] > B.up[qq] : c[qq] < B.lo[qq]) return 0;
      return (!S.minV || V > S.minV * avg24) && !(rg > 0 && (rg / Ap > 2.5 || wk / rg > 0.3 || V > 4 * (sv19 + V) / 20)) && s * (bnd - (s > 0 ? B.up[i - 5] : B.lo[i - 5])) >= 0 && s * (cp - Ep) / Ap < 10 && s * (cp - b20) / Ap >= 0.3 && s * (cp - Ep) > 0 ? s : 0; };
    let hi = -Infinity, lo = Infinity, vs = 0, s = 0;
    for (let m = 0; m < nSub - 1 && !s; m++) { const q = q0 + m; hi = Math.max(hi, m5.h[q]); lo = Math.min(lo, m5.l[q]); vs += m5.v[q]; s = evalAt(m5.c[q], hi, lo, vs); }
    if (!s || !(s > 0 ? c[i] <= B.up[i] : c[i] >= B.lo[i])) continue;   // piège : le bot aurait pu entrer, la bougie a clôturé revenue dans la bande
    const level = s > 0 ? h[i] : l[i], sl = s > 0 ? l[i] - S.slA * A[i] : h[i] + S.slA * A[i];
    let entry = null, q = q0 + nSub;
    for (let jc = i + 1; jc <= Math.min(n - 2, i + N) && !entry; jc++) {
      while (q < m5.t.length && m5.t[q] < tt[jc]) q++; if (q >= m5.t.length || m5.t[q] !== tt[jc]) break;
      let dead = false;
      for (let z = q; z < q + nSub && z < m5.t.length; z++) {
        if (s > 0 ? m5.h[z] >= level : m5.l[z] <= level) { entry = { jc, z, px: s > 0 ? Math.max(level, m5.o[z]) : Math.min(level, m5.o[z]) }; break; }
        if (s > 0 ? m5.l[z] <= sl : m5.h[z] >= sl) { dead = true; break; } }   // le stop est touché avant : ordre annulé
      if (dead) break;
    }
    if (!entry) continue;
    const { jc, z, px } = entry, d = s; if (!(d * (px - sl) > 0)) continue;
    let x = null, j = jc, why = 'durée';
    for (let y = z; y < m5.t.length && m5.t[y] < tt[jc] + TF; y++) { if (d > 0 ? m5.l[y] <= sl : m5.h[y] >= sl) { x = d > 0 ? Math.min(sl, y === z ? px : m5.o[y]) : Math.max(sl, y === z ? px : m5.o[y]); why = 'stop'; break; } }
    if (x === null) for (j = jc + 1; j <= Math.min(n - 1, jc + S.maxB); j++) {
      if (d > 0 ? l[j] <= sl : h[j] >= sl) { x = d > 0 ? Math.min(sl, o[j]) : Math.max(sl, o[j]); why = 'stop'; break; }
      if (d * (c[j] - B.mid[j]) < 0) { x = c[j]; why = 'moyenne'; break; } }
    if (x === null) { j = Math.min(n - 1, jc + S.maxB); x = c[j]; }
    const net = d * (x / px - 1) - FEE(rk), stopDist = Math.abs(px - sl) / px;
    out.push({ sym, rank: rk, i, tIn: m5.t[z] + 300, tOut: why === 'stop' && j === jc ? tt[jc] + TF : tt[j] + TF, side: d, ret: net, stopDist, R: net / stopDist, why, y: new Date(tt[i] * 1000).getUTCFullYear(), src: 'piege' });
    i = j;
  }
  return out;
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—';
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T.filter(t => t.tIn >= a && t.tIn < b).sort((x, y) => x.tIn - y.tIn || x.rank - y.rank) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
const L = ['# Après un piège, entrer quand le prix repasse son extrême (ordre stop, pendant la bougie)\n', 'Voir l’en-tête du script `study/piege_recasse.js` pour la règle exacte. Idée née d’un constat sur 2020-2025 (`FAUSSE_CASSURE_INVERSE.md`) : seul le test 2026 est vraiment indépendant.\n'];
for (const S of STRATS) {
  const syms = fs.readdirSync(D5).map(f => f.split('-')[0]).filter(s => fs.existsSync(path.join(S.dir, `${s}-${S.nom}.csv`)));
  const BT = [], FT = MODES.map(() => []);
  for (const sym of syms) { const m5 = load5(sym), k = loadTF(S, sym); BT.push(...base(S, sym, k)); if (m5) MODES.forEach(([, N], q) => FT[q].push(...fade(S, sym, k, m5, N))); }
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
