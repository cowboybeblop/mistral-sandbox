/* Reconnaître une fausse cassure AU MOMENT d'entrer (entrée pendant la bougie, bougies 5 min).
   Suite de docs/ENTREE_INTRABOUGIE.md : entrer dès que le prix passe la bande attrape mieux les vraies cassures,
   mais aussi beaucoup de fausses (revenues dans la bande à la clôture).
   Règle testée : « on entre tôt SEULEMENT si la condition H est vraie ; sinon on attend la clôture comme le bot actuel ».

   GARDE-FOUS (fixés avant tout test, comme pour la 3e autocritique) :
   - 7 hypothèses écrites ci-dessous AVANT de lancer les tests, seuils ronds, jamais ajustés après.
   - Sélection sur 2020-2025 seulement : une règle est retenue si, comparée à l'entrée à la clôture,
     le total de R est meilleur au moins 5 années sur 6 ET pour les deux groupes (BTC + top 10, n° 11 à 30).
   - 2026 = test final, regardé une seule fois, seulement pour les règles retenues (et leur combinaison).
   Hypothèses (mesurées sur la bougie 5 min qui vient de clôturer, avec la bougie 4h / 1h provisoire) :
   H1 dépassement : le prix est au moins 0,5 ATR au-delà de la bande (une fausse cassure ne fait que l'effleurer)
   H2 volume : le volume depuis l'ouverture de la bougie atteint déjà la moyenne d'une bougie complète (24 précédentes)
   H3 moment : au moins la moitié de la bougie est écoulée (moins de temps pour revenir dans la bande)
   H4 BTC : BTC va dans le même sens depuis l'ouverture de la bougie (pour BTC lui-même : toujours vrai)
   H5 bougie 5 min forte : elle clôture dans les 30 % de son extrême, dans le sens du trade
   H6 pic de volume 5 min : volume de la bougie 5 min ≥ 3 × la moyenne des 12 précédentes
   H7 approche : la bougie précédente avait déjà clôturé à moins de 1 ATR de la bande (pression, pas un saut isolé)
   Usage : node study/fausses_cassures.js <CSV 4h> <CSV 1h> <CSV 5m> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, D5, UF] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const OUT = path.join(__dirname, '..', 'docs', 'FAUSSES_CASSURES.md'), YEARS = [2020, 2021, 2022, 2023, 2024, 2025], Y26 = Date.UTC(2026, 0, 1) / 1000, END = Date.UTC(2026, 11, 1) / 1000;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 || r >= 30 ? 0 : r + 1; };
const STRATS = [{ nom: '4h', tf: 14400, dir: D4, P: 65, M: 2.9, maxB: 40, slA: 0.5, fresh: 25, minV: 0 }, { nom: '1h', tf: 3600, dir: D1, P: 260, M: 2.9, maxB: 160, slA: 2, fresh: 100, minV: 2 }];
const HYP = [
  ['H1 dépassement ≥ 0,5 ATR', f => f.dep >= 0.5], ['H2 volume de la bougie déjà ≥ 1 bougie moyenne', f => f.volR >= 1], ['H3 moitié de la bougie écoulée', f => f.frac >= 0.5],
  ['H4 BTC dans le même sens', f => f.btc >= 0], ['H5 bougie 5 min forte (clôture dans les 30 % de son extrême)', f => f.pos5 >= 0.7], ['H6 pic de volume 5 min ≥ 3 ×', f => f.spike >= 3],
  ['H7 approche : clôture précédente à moins de 1 ATR de la bande', f => f.appr <= 1]];
function load5(sym) { const f = path.join(D5, `${sym}-5m.csv`); if (!fs.existsSync(f)) return null; const L = fs.readFileSync(f, 'utf8').trim().split('\n'), n = L.length, t = new Float64Array(n), o = new Float64Array(n), h = new Float64Array(n), l = new Float64Array(n), c = new Float64Array(n), v = new Float64Array(n);
  for (let i = 0; i < n; i++) { const a = L[i].split(','); t[i] = +a[0]; o[i] = +a[1]; h[i] = +a[2]; l[i] = +a[3]; c[i] = +a[4]; v[i] = +a[5]; } return { t, o, h, l, c, v }; }
const BTC5 = load5('BTCUSDT'), btcIdx = new Map(); for (let i = 0; i < BTC5.t.length; i++) btcIdx.set(BTC5.t[i], i);

/* rules : tableau de fonctions (f) => bool ; null = clôture seulement ; 'tout' = entrée dès la 1re clôture 5 min */
function run(S, sym, m5, rule) {
  const raw = fs.readFileSync(path.join(S.dir, `${sym}-${S.nom}.csv`), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0);
  const o = raw.map(r => r[1]), h = raw.map(r => r[2]), l = raw.map(r => r[3]), c = raw.map(r => r[4]), v = raw.map(r => r[5]), tt = raw.map(r => r[0]), n = c.length, TF = S.tf, P = S.P;
  const A = ST.atr(h, l, c, 14), B = ST.bands(c, P, S.M), E = c.map(() => NaN), k2 = 2 / 201; { let e = NaN; for (let i = 0; i < n; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= 199) E[i] = e; } }
  const pc = [0], pq = [0]; for (let i = 0; i < n; i++) { pc.push(pc[i] + c[i]); pq.push(pq[i] + c[i] * c[i]); }
  const bwid = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN), nSub = TF / 300, out = [];
  const band = (i, cp, p, m, w) => { const sw = pc[i] - pc[i - p + 1], sq = pq[i] - pq[i - p + 1], mid = (sw + cp) / p, sd = Math.sqrt(Math.max(0, (sq + cp * cp) / p - mid * mid)); return mid + w * m * sd; };
  let q0 = 0;
  for (let i = 300; i < n - 1; i++) {
    while (q0 < m5.t.length && m5.t[q0] < tt[i]) q0++; if (q0 >= m5.t.length) break;
    if (m5.t[q0] !== tt[i] || m5.t[q0 + nSub - 1] !== tt[i] + TF - 300) continue;
    if (!(A[i - 1] > 0) || !nn(B.up[i - 1])) continue;
    let okr = 0; for (let q = i - 251; q < i - 1; q++) if (nn(bwid[q])) { okr = 1; break; } if (!okr) continue;
    const rk = rankOf(sym, tt[i]); if (!rk) continue;
    const avg24 = v.slice(i - 24, i).reduce((a, b) => a + b, 0) / 24, sv19 = v.slice(i - 19, i).reduce((a, b) => a + b, 0);
    const evalAt = (cp, H, L, V) => {
      const tr = Math.max(H - L, Math.abs(H - c[i - 1]), Math.abs(L - c[i - 1])), Ap = (A[i - 1] * 13 + tr) / 14, Ep = E[i - 1] + k2 * (cp - E[i - 1]);
      const up = band(i, cp, P, S.M, 1), dn = band(i, cp, P, S.M, -1), s = cp > up && c[i - 1] <= B.up[i - 1] ? 1 : cp < dn && c[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) return null;
      const b20 = band(i, cp, 20, 2, s), bnd = s > 0 ? up : dn, rg = H - L, wk = s > 0 ? H - Math.max(o[i], cp) : Math.min(o[i], cp) - L;
      for (let qq = Math.max(1, i - S.fresh); qq < i; qq++) if (s > 0 ? c[qq] > B.up[qq] : c[qq] < B.lo[qq]) return null;
      const pass = (!S.minV || V > S.minV * avg24) && !(rg > 0 && (rg / Ap > 2.5 || wk / rg > 0.3 || V > 4 * (sv19 + V) / 20))
        && s * (bnd - (s > 0 ? B.up[i - 5] : B.lo[i - 5])) >= 0 && s * (cp - Ep) / Ap < 10 && s * (cp - b20) / Ap >= 0.3 && s * (cp - Ep) > 0;
      if (!pass) return null; const sl0 = (s > 0 ? L : H) - s * S.slA * Ap; return s * (cp - sl0) > 0 ? { s, sl0, a: Ap, bnd } : null; };
    let hi = -Infinity, lo = Infinity, vs = 0, entry = null;
    for (let m = 0; m < nSub; m++) {
      const q = q0 + m; hi = Math.max(hi, m5.h[q]); lo = Math.min(lo, m5.l[q]); vs += m5.v[q];
      const last = m === nSub - 1, cp = last ? c[i] : m5.c[q], e = last ? evalAt(c[i], h[i], l[i], v[i]) : (rule ? evalAt(cp, hi, lo, vs) : null);
      if (!e) continue;
      if (last) { entry = Object.assign({ m, px: cp, early: false }, e); break; }
      const s = e.s, rg5 = m5.h[q] - m5.l[q], bq = btcIdx.get(tt[i]), bn = btcIdx.get(m5.t[q]);
      let sp = 0; for (let z = q - 12; z < q; z++) sp += m5.v[z]; sp /= 12;
      const f = { dep: s * (cp - e.bnd) / e.a, volR: vs / avg24, frac: (m + 1) / nSub, btc: sym === 'BTCUSDT' ? 1 : (bq !== undefined && bn !== undefined ? s * (BTC5.c[bn] / BTC5.o[bq] - 1) : 0),
        pos5: rg5 > 0 ? (s > 0 ? (m5.c[q] - m5.l[q]) / rg5 : (m5.h[q] - m5.c[q]) / rg5) : 0.5, spike: sp > 0 ? m5.v[q] / sp : 0, appr: s * ((s > 0 ? B.up[i - 1] : B.lo[i - 1]) - c[i - 1]) / A[i - 1] };
      if (rule === 'tout' || rule.every(r => r(f))) { entry = Object.assign({ m, px: cp, early: true, f }, e); break; }
    }
    if (!entry) continue;
    const { m, s, px, sl0 } = entry; let x = null, j = i, why = 'durée';
    for (let q = q0 + m + 1; q < q0 + nSub; q++) if (s > 0 ? m5.l[q] <= sl0 : m5.h[q] >= sl0) { x = s > 0 ? Math.min(sl0, m5.o[q]) : Math.max(sl0, m5.o[q]); why = 'stop'; break; }
    if (x === null) for (j = i + 1; j <= Math.min(n - 1, i + S.maxB); j++) {
      if (s > 0 ? l[j] <= sl0 : h[j] >= sl0) { x = s > 0 ? Math.min(sl0, o[j]) : Math.max(sl0, o[j]); why = 'stop'; break; }
      if (s > 0 ? c[j] < B.mid[j] : c[j] > B.mid[j]) { x = c[j]; why = 'moyenne'; break; } }
    if (x === null) { j = Math.min(n - 1, i + S.maxB); x = c[j]; }
    const net = s * (x / px - 1) - 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003)), stopDist = Math.abs(px - sl0) / px;
    out.push({ sym, rank: rk, i, tIn: tt[i] + (m + 1) * 300, tOut: why === 'stop' && j === i ? tt[i] + TF : tt[j] + TF, side: s, ret: net, stopDist, R: net / stopDist, early: entry.early, fausse: s > 0 ? c[i] <= B.up[i] : c[i] >= B.lo[i], y: new Date(tt[i] * 1000).getUTCFullYear() });
    i = j;
  }
  return out;
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, sum = (a) => a.reduce((x, y) => x + y, 0), f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—', f0 = (x) => (x >= 0 ? '+' : '') + x.toFixed(0);
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T.filter(t => t.tIn >= a && t.tIn < b).sort((x, y) => x.tIn - y.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
const L = ['# Reconnaître une fausse cassure au moment d’entrer\n',
  'Suite de `ENTREE_INTRABOUGIE.md`. Règle testée : **on entre dès qu’une bougie 5 min clôture au-delà du seuil SEULEMENT si la condition est vraie ; sinon on attend la clôture comme le bot actuel.** Stratégies du bot (★ 4h et ★ 1h, tous les filtres), BTC + top 30 de chaque année, **2020 → novembre 2026**, bougies 5 min Binance (103 cryptos), frais OKX. Script : `study/fausses_cassures.js`.\n',
  '**Garde-fous :** 7 hypothèses écrites avant les tests, seuils ronds jamais ajustés. Une règle est retenue seulement si, **comparée à l’entrée à la clôture**, le total de R est meilleur **au moins 5 années sur 6** (2020-2025) **et** pour les deux groupes (BTC + top 10, n° 11 à 30). **2026 = test final**, regardé une seule fois.\n'];
const RES = {};
for (const S of STRATS) {
  const syms = fs.readdirSync(D5).map(f => f.split('-')[0]).filter(s => fs.existsSync(path.join(S.dir, `${s}-${S.nom}.csv`)));
  const V = [['Entrée à la clôture (bot actuel)', null], ['Entrée dès 5 min, sans condition', 'tout'], ...HYP.map(([nm, r]) => [nm, [r]])];
  const T = V.map(() => []);
  for (const sym of syms) { const m5 = load5(sym); if (!m5) continue; V.forEach(([, r], k) => T[k].push(...run(S, sym, m5, r))); }
  RES[S.nom] = { V, T, syms };
  const base = T[0], byY = (X) => YEARS.map(y => sum(X.filter(t => t.y === y).map(t => t.R))), grp = (X, a, b) => sum(X.filter(t => t.tIn < Y26 && t.rank >= a && t.rank <= b).map(t => t.R));
  const bY = byY(base), g1 = grp(base, 1, 10), g2 = grp(base, 11, 30);
  L.push(`## Stratégie ${S.nom}\n`, 'Total de R par année (2026 masqué pendant la sélection) :\n', '| Règle | Trades 2020-25 | dont entrés tôt | dont fausses cassures | Moyenne | ' + YEARS.join(' | ') + ' | Années meilleures | BTC + top 10 | n° 11-30 | Portefeuille 2020-2025 | Retenue ? |', '|---|---|---|---|---|' + YEARS.map(() => '---').join('|') + '|---|---|---|---|---|');
  S.kept = [];
  V.forEach(([nm, r], k) => { const X = T[k].filter(t => t.tIn < Y26), y = byY(T[k]), a = grp(T[k], 1, 10), b = grp(T[k], 11, 30), better = y.filter((v, q) => v > bY[q]).length, ok = k >= 2 && better >= 5 && a > g1 && b > g2; if (ok) S.kept.push(k);
    L.push(`| ${nm} | ${X.length} | ${X.filter(t => t.early).length} | ${X.filter(t => t.early && t.fausse).length} | ${f2(mean(X.map(t => t.R)))} | ${y.map(f0).join(' | ')} | ${k ? better + '/6' : '—'} | ${f0(a)} | ${f0(b)} | ${fP(pf(T[k], 0, Y26))} | ${k < 2 ? '—' : ok ? '**oui**' : 'non'} |`);
    console.log(S.nom, nm, X.length, f2(mean(X.map(t => t.R))), y.map(f0).join(' '), better, f0(a), f0(b), fP(pf(T[k], 0, Y26)), ok ? 'OUI' : ''); });
  L.push('');
}
/* TEST FINAL 2026 — une seule fois, pour les règles retenues */
L.push('## Test final 2026 (regardé une seule fois)\n');
for (const S of STRATS) {
  const { V, T, syms } = RES[S.nom], same = (k) => T[k].length === T[1].length && T[k].every((t, q) => t.tIn === T[1][q].tIn && t.sym === T[1][q].sym);
  const kept = S.kept.filter(k => !same(k)), dup = S.kept.filter(k => same(k));
  if (!S.kept.length) { L.push(`**${S.nom}** : aucune règle retenue, rien à tester en 2026. Pour mémoire, 2026 : clôture ${f0(sum(T[0].filter(t => t.tIn >= Y26).map(t => t.R)))} R (${fP(pf(T[0], Y26, END))}) ; entrée dès 5 min sans condition ${f0(sum(T[1].filter(t => t.tIn >= Y26).map(t => t.R)))} R (${fP(pf(T[1], Y26, END))}).\n`); continue; }
  const rows = [[0, V[0][0], T[0]], [1, V[1][0], T[1]], ...kept.map(k => [k, V[k][0], T[k]])];
  if (kept.length > 1) { const rule = kept.map(k => V[k][1][0]), X = []; for (const sym of syms) { const m5 = load5(sym); if (m5) X.push(...run(S, sym, m5, rule)); } rows.push([-1, 'Combinaison : ' + kept.map(k => V[k][0].split(' ')[0]).join(' + '), X]); }
  if (dup.length) L.push(`**${S.nom}** : ${dup.map(k => V[k][0].split(' ')[0]).join(', ')} donne exactement les mêmes trades que « sans condition » (le filtre volume ×2 de la 1h l’impose déjà) : écartée.\n`);
  L.push(`**Stratégie ${S.nom}**\n`, '| Règle | Trades 2026 | Gagnants | Moyenne | Total R | Portefeuille 2026 | Portefeuille 2020 → nov. 2026 |', '|---|---|---|---|---|---|---|');
  for (const [, nm, X] of rows) { const Z = X.filter(t => t.tIn >= Y26); L.push(`| ${nm} | ${Z.length} | ${(Z.filter(t => t.R > 0).length / Z.length * 100).toFixed(0)} % | ${f2(mean(Z.map(t => t.R)))} | ${f0(sum(Z.map(t => t.R)))} | ${fP(pf(X, Y26, END))} | ${fP(pf(X, 0, END))} |`); console.log('2026', S.nom, nm, Z.length, f2(mean(Z.map(t => t.R))), f0(sum(Z.map(t => t.R))), fP(pf(X, Y26, END)), fP(pf(X, 0, END))); }
  L.push('');
}
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('écrit');
module.exports = { RES };
