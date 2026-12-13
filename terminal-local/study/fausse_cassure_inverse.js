/* L'inverse des fausses cassures : les trader dans l'autre sens.
   Le bot aurait pu entrer pendant la bougie (le prix passe la bande, tous les filtres OK à cet instant),
   puis le prix revient DANS la bande : c'est un piège. On prend le sens opposé, vers la moyenne des bandes.
   Bougies 5 min Binance, BTC + top 30 de chaque année, 2020 → novembre 2026, frais OKX.

   GARDE-FOUS (fixés avant tout test) :
   - 3 façons d'entrer écrites avant les tests, mêmes réglages partout, seuils ronds jamais ajustés :
     F1 clôture : la bougie clôture revenue dans la bande → vente (ou achat) à la clôture
     F2 retour 5 min : première clôture 5 min revenue dans la bande → entrée tout de suite (pendant la bougie)
     F3 retour 10 min : 2 clôtures 5 min de suite revenues dans la bande → entrée tout de suite
     Stop : au-delà de l'extrême atteint par la fausse cassure + 0,5 ATR (vérifié en 5 min dans la bougie d'entrée).
     Sortie : clôture qui atteint la moyenne des bandes (objectif), stop, ou durée max (40 bougies en 4h, 160 en 1h).
   - Retenue si, sur 2020-2025, la moyenne par trade après frais est positive au moins 5 années sur 6
     ET pour les deux groupes (BTC + top 10, n° 11 à 30).
   - 2026 = test final, regardé une seule fois, seulement pour les façons retenues.
   Usage : node study/fausse_cassure_inverse.js <CSV 4h> <CSV 1h> <CSV 5m> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, D5, UF] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const OUT = path.join(__dirname, '..', 'docs', 'FAUSSE_CASSURE_INVERSE.md'), YEARS = [2020, 2021, 2022, 2023, 2024, 2025], T0 = Date.UTC(2020, 0, 1) / 1000, Y26 = Date.UTC(2026, 0, 1) / 1000, END = Date.UTC(2026, 11, 1) / 1000;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 || r >= 30 ? 0 : r + 1; };
const STRATS = [{ nom: '4h', tf: 14400, dir: D4, P: 65, M: 2.9, maxB: 40, slA: 0.5, fresh: 25, minV: 0 }, { nom: '1h', tf: 3600, dir: D1, P: 260, M: 2.9, maxB: 160, slA: 2, fresh: 100, minV: 2 }];
const MODES = [['F1 clôture revenue dans la bande', 0], ['F2 retour : 1re clôture 5 min dans la bande', 1], ['F3 retour : 2 clôtures 5 min de suite dans la bande', 2]];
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
    let hi = -Infinity, lo = Infinity, vs = 0, s = 0, run = 0, entry = null;
    for (let m = 0; m < nSub; m++) {
      const q = q0 + m, last = m === nSub - 1; hi = Math.max(hi, m5.h[q]); lo = Math.min(lo, m5.l[q]); vs += m5.v[q];
      const cp = last ? c[i] : m5.c[q], H = last ? h[i] : hi, L = last ? l[i] : lo;
      if (!s) { if (!last) s = evalAt(cp, H, L, last ? v[i] : vs); continue; }   // déclencheur : le bot aurait pu entrer pendant la bougie
      const dedans = s > 0 ? cp <= band(i, cp, P, S.M, 1) : cp >= band(i, cp, P, S.M, -1);
      run = dedans ? run + 1 : 0;
      if (N === 0 ? (last && dedans) : run >= N) { const d = -s, Ap = trA(H, L), sl = (s > 0 ? H : L) + s * 0.5 * Ap; entry = { m, d, px: cp, sl }; break; }
    }
    if (!entry) continue;
    const { m, d, px, sl } = entry; if (!(d * (px - sl) > 0)) continue;
    let x = null, j = i, why = 'durée';
    for (let q = q0 + m + 1; q < q0 + nSub; q++) if (d > 0 ? m5.l[q] <= sl : m5.h[q] >= sl) { x = d > 0 ? Math.min(sl, m5.o[q]) : Math.max(sl, m5.o[q]); why = 'stop'; break; }
    if (x === null) for (j = i + 1; j <= Math.min(n - 1, i + S.maxB); j++) {
      if (d > 0 ? l[j] <= sl : h[j] >= sl) { x = d > 0 ? Math.min(sl, o[j]) : Math.max(sl, o[j]); why = 'stop'; break; }
      if (d * (c[j] - B.mid[j]) >= 0) { x = c[j]; why = 'moyenne'; break; } }
    if (x === null) { j = Math.min(n - 1, i + S.maxB); x = c[j]; }
    const net = d * (x / px - 1) - FEE(rk), stopDist = Math.abs(px - sl) / px;
    out.push({ sym, rank: rk, i, tIn: tt[i] + (m + 1) * 300, tOut: why === 'stop' && j === i ? tt[i] + TF : tt[j] + TF, side: d, ret: net, stopDist, R: net / stopDist, why, y: new Date(tt[i] * 1000).getUTCFullYear(), src: 'inverse' });
    i = j;
  }
  return out;
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—';
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T.filter(t => t.tIn >= a && t.tIn < b).sort((x, y) => x.tIn - y.tIn || x.rank - y.rank) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
const L = ['# L’inverse des fausses cassures : les trader dans l’autre sens\n',
  'Idée : quand le prix passe la bande pendant la bougie (le bot aurait pu entrer, tous les filtres OK à cet instant) puis **revient dans la bande**, c’est un piège. On prend le **sens opposé**, vers la moyenne des bandes. Entrée possible **pendant la bougie** (F2, F3) : c’est ce qui donnerait plus de rythme. Bougies 5 min Binance, BTC + top 30 de chaque année, 2020 → novembre 2026, frais OKX. Script : `study/fausse_cassure_inverse.js`.\n',
  'Réglages identiques partout : stop au-delà de l’extrême de la fausse cassure + 0,5 ATR ; sortie quand une clôture atteint la moyenne des bandes ; durée max 40 bougies (4h) / 160 (1h).\n',
  '**Garde-fous :** 3 façons d’entrer écrites avant les tests, rien d’ajusté ensuite. Retenue si la moyenne par trade après frais est positive **au moins 5 années sur 6** (2020-2025) **et** pour les deux groupes. **2026 = test final**, regardé une seule fois.\n'];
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
