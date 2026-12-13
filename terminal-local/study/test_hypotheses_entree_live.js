/* Test en portefeuille des hypothèses de docs/AUTOCRITIQUE_ENTREE_LIVE.md (entrée pendant la bougie).

   PROTOCOLE FIGÉ AVANT LE PREMIER LANCEMENT (13/12/2026) — rien ci-dessous n'a été ajusté après coup.
   Stratégies du bot (★ 4h 65 × 2,9 ; ★ 1h 260 × 2,9, tous les filtres), bougies 5 min Binance, frais OKX,
   portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %.
   « Tendance 7 j » = variation de la clôture précédente sur 7 jours (4h : 42 bougies, 1h : 168), dans le sens du trade, en %.
   « Tendance 7 j en ATR » = cette variation / (ATR % × √(nombre de bougies en 7 jours)) : un mouvement « normal » sur 7 jours vaut ≈ 1.

   Règles (« sinon clôture » = si la condition n'est pas vraie pendant la bougie, on garde l'entrée à la clôture du bot) :
     R0  Bot actuel : entrée à la clôture
     R1  Entrée tôt sans condition (1re clôture 5 min au-delà de la bande, tous les filtres vrais sur la bougie provisoire)
     H1  Entrée tôt si tendance 7 j ≤ 5 %, sinon clôture
     H1' Entrée tôt si tendance 7 j ≤ 10 %, sinon clôture
     H1c Entrée tôt si tendance 7 j en ATR ≤ 0,5, sinon clôture
     H1b Bot à la clôture, mais seulement si tendance 7 j ≤ 5 %
     H1+H1b Entrée tôt si tendance 7 j ≤ 5 %, et aucune entrée (ni tôt ni clôture) sinon
     H2  Entrée tôt si le volume de la bougie atteint déjà 1,5 bougie moyenne, sinon clôture (4h ; en 1h c'est R1)
     H1+H2 Entrée tôt si tendance 7 j ≤ 5 % ET volume ≥ 1,5, sinon clôture
     H3  H1 avec un stop de l'entrée tôt à au moins 2 ATR (4h) / 4 ATR (1h) du prix d'entrée
     H4  H1 en deux temps : moitié du risque tôt, l'autre moitié à la clôture si la bougie confirme (sinon clôture entière)

   Sélection (cryptos n° 1 à 30 de chaque année, 2020-2025) : une règle est retenue si, comparée au bot actuel R0, TOUT est vrai :
     C1 portefeuille 2020-2025 meilleur ; C2 pire baisse au plus 5 points de plus ;
     C3 total de R meilleur au moins 5 années sur 6 ; C4 au moins 9 semestres sur 12 avec une moyenne par trade > 0 ;
     C5 aucune crypto ne fait plus de 30 % du total de R ; C6 moyenne sans les 5 % meilleurs trades ≥ celle du bot ;
     C7 total de R > 0 pour BTC + top 10 et pour les n° 11 à 30.
   Test final (une seule fois, règles retenues seulement) : cryptos n° 31 à 100 de chaque année (jamais utilisées pour ce sujet),
     2020-2025, puis 2026 (janvier-novembre). Réussi si le portefeuille fait mieux que le bot sur ces cryptos avec une pire baisse
     au plus 5 points de plus, sur 2020-2025 ET sur 2026.

   Usage : node study/test_hypotheses_entree_live.js <dossier 4h> <dossier 1h> <dossier 5m> <univers.json> selection
           node study/test_hypotheses_entree_live.js <dossier 4h> <dossier 1h> <dossier 5m> <univers.json> final <règles retenues 4h,séparées par des virgules> <règles 1h> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, D5, UF, MODE, K4, K1] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const FINAL = MODE === 'final', R_LO = FINAL ? 31 : 1, R_HI = FINAL ? 100 : 30;
const T0 = Date.UTC(2020, 0, 1) / 1000, Y26 = Date.UTC(2026, 0, 1) / 1000, END = Date.UTC(2026, 11, 1) / 1000, YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
const OUT = path.join(__dirname, '..', 'docs', 'TEST_HYPOTHESES_ENTREE_LIVE.md'), JS = path.join(__dirname, '..', 'docs', 'TEST_HYPOTHESES_ENTREE_LIVE.json');
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym) + 1; return r >= R_LO && r <= R_HI ? r : 0; };
const STRATS = [{ nom: '4h', tf: 14400, dir: D4, P: 65, M: 2.9, maxB: 40, slA: 0.5, fresh: 25, minV: 0, n7: 42, minStop: 2 }, { nom: '1h', tf: 3600, dir: D1, P: 260, M: 2.9, maxB: 160, slA: 2, fresh: 100, minV: 2, n7: 168, minStop: 4 }];
const RULES = [
  ['R0', 'Bot actuel (clôture)', {}],
  ['R1', 'Entrée tôt sans condition', { early: () => true }],
  ['H1', 'Tôt si tendance 7 j ≤ 5 %, sinon clôture', { early: f => f.trend <= 5 }],
  ["H1'", 'Tôt si tendance 7 j ≤ 10 %, sinon clôture', { early: f => f.trend <= 10 }],
  ['H1c', 'Tôt si tendance 7 j ≤ 0,5 en ATR, sinon clôture', { early: f => f.trendZ <= 0.5 }],
  ['H1b', 'Clôture seulement si tendance 7 j ≤ 5 %', { close: f => f.trend <= 5 }],
  ['H1+H1b', 'Tôt si tendance 7 j ≤ 5 %, rien sinon', { early: f => f.trend <= 5, close: f => f.trend <= 5 }],
  ['H2', 'Tôt si volume déjà ≥ 1,5 bougie moyenne, sinon clôture', { early: f => f.volR >= 1.5 }],
  ['H1+H2', 'Tôt si tendance ≤ 5 % et volume ≥ 1,5, sinon clôture', { early: f => f.trend <= 5 && f.volR >= 1.5 }],
  ['H3', 'H1 + stop de l’entrée tôt plus large (≥ 2 ATR en 4h, 4 ATR en 1h)', { early: f => f.trend <= 5, wide: true }],
  ['H4', 'H1 en deux temps (moitié tôt, moitié à la clôture si confirmé)', { early: f => f.trend <= 5, half: true }]];
const FEE = (rk) => 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003));
const loadCsv = (f) => { const L = fs.readFileSync(f, 'utf8').trim().split('\n'), n = L.length, a = [0, 1, 2, 3, 4, 5].map(() => new Float64Array(n)); let k = 0;
  for (let i = 0; i < n; i++) { const r = L[i].split(','); if (!(+r[4] > 0)) continue; for (let z = 0; z < 6; z++) a[z][k] = +r[z]; k++; }
  const [t, o, h, l, c, v] = a.map(x => x.subarray(0, k)); return { t, o, h, l, c, v, n: k }; };

function prep(S, sym) {
  const d = loadCsv(path.join(S.dir, `${sym}-${S.nom}.csv`)), c = Array.from(d.c), n = d.n;
  const A = ST.atr(Array.from(d.h), Array.from(d.l), c, 14), B = ST.bands(c, S.P, S.M), E = c.map(() => NaN), k2 = 2 / 201; { let e = NaN; for (let i = 0; i < n; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= 199) E[i] = e; } }
  const pc = [0], pq = [0]; for (let i = 0; i < n; i++) { pc.push(pc[i] + c[i]); pq.push(pq[i] + c[i] * c[i]); }
  const bwid = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN);
  return { d, c, n, A, B, E, k2, pc, pq, bwid };
}

function run(S, sym, X, m5, rule) {
  const { d, c, n, A, B, E, k2, pc, pq, bwid } = X, { t: tt, o, h, l, v } = d, TF = S.tf, P = S.P, nSub = TF / 300, out = [];
  const band = (i, cp, p, m, w) => { const sw = pc[i] - pc[i - p + 1], sq = pq[i] - pq[i - p + 1], mid = (sw + cp) / p, sd = Math.sqrt(Math.max(0, (sq + cp * cp) / p - mid * mid)); return mid + w * m * sd; };
  let q0 = 0;
  for (let i = 300; i < n - 1; i++) {
    if (tt[i] < T0) continue; if (tt[i] >= END) break;
    while (q0 < m5.n && m5.t[q0] < tt[i]) q0++; if (q0 >= m5.n) break;
    if (m5.t[q0] !== tt[i] || m5.t[q0 + nSub - 1] !== tt[i] + TF - 300) continue;   // mêmes bougies pour toutes les règles (5 min complètes)
    if (!(A[i - 1] > 0) || !nn(B.up[i - 1])) continue;
    let okr = 0; for (let q = i - 251; q < i - 1; q++) if (nn(bwid[q])) { okr = 1; break; } if (!okr) continue;
    const rk = rankOf(sym, tt[i]); if (!rk) continue;
    let avg24 = 0; for (let z = i - 24; z < i; z++) avg24 += v[z]; avg24 /= 24; let sv19 = 0; for (let z = i - 19; z < i; z++) sv19 += v[z];
    const evalAt = (cp, H, L, V) => {
      const tr = Math.max(H - L, Math.abs(H - c[i - 1]), Math.abs(L - c[i - 1])), Ap = (A[i - 1] * 13 + tr) / 14, Ep = E[i - 1] + k2 * (cp - E[i - 1]);
      const up = band(i, cp, P, S.M, 1), dn = band(i, cp, P, S.M, -1), s = cp > up && c[i - 1] <= B.up[i - 1] ? 1 : cp < dn && c[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) return null;
      const b20 = band(i, cp, 20, 2, s), bnd = s > 0 ? up : dn, rg = H - L, wk = s > 0 ? H - Math.max(o[i], cp) : Math.min(o[i], cp) - L;
      for (let qq = Math.max(1, i - S.fresh); qq < i; qq++) if (s > 0 ? c[qq] > B.up[qq] : c[qq] < B.lo[qq]) return null;
      const pass = (!S.minV || V > S.minV * avg24) && !(rg > 0 && (rg / Ap > 2.5 || wk / rg > 0.3 || V > 4 * (sv19 + V) / 20))
        && s * (bnd - (s > 0 ? B.up[i - 5] : B.lo[i - 5])) >= 0 && s * (cp - Ep) / Ap < 10 && s * (cp - b20) / Ap >= 0.3 && s * (cp - Ep) > 0;
      if (!pass) return null; const sl0 = (s > 0 ? L : H) - s * S.slA * Ap; return s * (cp - sl0) > 0 ? { s, sl0, a: Ap } : null; };
    const feat = (s, V) => { const tr = s * (c[i - 1] / c[i - 1 - S.n7] - 1) * 100; return { trend: tr, trendZ: tr / (100 * A[i - 1] / c[i - 1] * Math.sqrt(S.n7)), volR: V / avg24 }; };
    /* sortie : stop vérifié en 5 min dans la bougie d'entrée (si entrée tôt), puis bougies suivantes ; sortie à la moyenne en clôture, durée max */
    const sim = (s, pE, sl, zFrom) => {
      for (let z = zFrom; z < q0 + nSub; z++) if (s > 0 ? m5.l[z] <= sl : m5.h[z] >= sl) return { x: s > 0 ? Math.min(sl, m5.o[z]) : Math.max(sl, m5.o[z]), j: i, inCandle: true };
      for (let j = i + 1; j <= Math.min(n - 1, i + S.maxB); j++) {
        if (s > 0 ? l[j] <= sl : h[j] >= sl) return { x: s > 0 ? Math.min(sl, o[j]) : Math.max(sl, o[j]), j };
        if (s > 0 ? c[j] < B.mid[j] : c[j] > B.mid[j]) return { x: c[j], j }; }
      const j = Math.min(n - 1, i + S.maxB); return { x: c[j], j }; };
    const rec = (s, pE, sl, r, tIn, mult, early) => { const net = s * (r.x / pE - 1) - FEE(rk), sd = Math.abs(pE - sl) / pE; return { sym, rank: rk, tIn, tOut: tt[r.j] + TF, side: s, ret: net, stopDist: sd, R: net / sd, mult, early, y: new Date(tt[i] * 1000).getUTCFullYear() }; };
    let hi = -Infinity, lo = Infinity, vs = 0, legs = [], jEnd = i;
    if (rule.early) for (let m = 0; m < nSub - 1; m++) {
      const q = q0 + m; hi = Math.max(hi, m5.h[q]); lo = Math.min(lo, m5.l[q]); vs += m5.v[q];
      const e = evalAt(m5.c[q], hi, lo, vs); if (!e || !rule.early(feat(e.s, vs))) continue;
      const px = m5.c[q]; let sl = e.sl0; if (rule.wide) sl = e.s > 0 ? Math.min(sl, px - S.minStop * e.a) : Math.max(sl, px + S.minStop * e.a);
      const r = sim(e.s, px, sl, q + 1); legs.push(rec(e.s, px, sl, r, m5.t[q] + 300, rule.half ? 0.5 : 1, true)); jEnd = r.j;
      if (rule.half && !r.inCandle) { const ec = evalAt(c[i], h[i], l[i], v[i]); if (ec && ec.s === e.s) { const r2 = sim(ec.s, c[i], ec.sl0, q0 + nSub); legs.push(rec(ec.s, c[i], ec.sl0, r2, tt[i] + TF, 0.5, false)); jEnd = Math.max(jEnd, r2.j); } }
      break;
    }
    if (!legs.length) { const e = evalAt(c[i], h[i], l[i], v[i]); if (e && (!rule.close || rule.close(feat(e.s, v[i])))) { const r = sim(e.s, c[i], e.sl0, q0 + nSub); legs.push(rec(e.s, c[i], e.sl0, r, tt[i] + TF, 1, false)); jEnd = r.j; } }
    out.push(...legs); if (legs.length) i = jEnd;
  }
  return out;
}

/* ---- mesures ---- */
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, sum = (a) => a.reduce((x, y) => x + y, 0);
const f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—', f0 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(0) : '—';
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T.filter(t => t.tIn >= a && t.tIn < b).sort((x, y) => x.tIn - y.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
function measures(T, a, b) {
  const X = T.filter(t => t.tIn >= a && t.tIn < b), Rw = X.map(t => t.R * t.mult), tot = sum(Rw), so = Rw.slice().sort((x, y) => y - x);
  const top5 = sum(so.slice(0, Math.ceil(Rw.length * 0.05))), sem = {}; for (const t of X) { const d = new Date(t.tIn * 1000), k = d.getUTCFullYear() + (d.getUTCMonth() < 6 ? 'a' : 'b'); (sem[k] = sem[k] || []).push(t.R * t.mult); }
  const semM = Object.values(sem).map(mean), bys = {}; for (const t of X) bys[t.sym] = (bys[t.sym] || 0) + t.R * t.mult; const best = Math.max(...Object.values(bys)), bestSym = Object.keys(bys).find(k => bys[k] === best);
  const legs = X.length, nTr = X.filter(t => t.mult === 1 || t.early).length, wsum = sum(X.map(t => t.mult));
  return { n: nTr, legs, early: X.filter(t => t.early).length, mean: tot / wsum, tot, years: YEARS.map(y => sum(X.filter(t => t.y === y).map(t => t.R * t.mult))), semPos: semM.filter(v => v > 0).length, semN: semM.length,
    no5: (tot - top5) / wsum, bestShare: best / tot, bestSym, g1: sum(X.filter(t => t.rank <= 10 || (FINAL && t.rank <= 50)).map(t => t.R * t.mult)), g2: sum(X.filter(t => FINAL ? t.rank > 50 : t.rank > 10).map(t => t.R * t.mult)), win: X.filter(t => t.R > 0).length / X.length, pf: pf(T, a, b) };
}

const L = [], RES = {};
const syms5 = fs.readdirSync(D5).filter(f => f.endsWith('-5m.csv') && fs.statSync(path.join(D5, f)).size > 1000).map(f => f.split('-')[0]);
for (const S of STRATS) {
  const want = FINAL ? new Set(['R0', 'R1', ...((S.nom === '4h' ? K4 : K1) || '').split(',').filter(Boolean)]) : null;
  const rules = RULES.filter(r => !want || want.has(r[0])), T = rules.map(() => []);
  for (const sym of syms5) {
    if (sym === 'BTCUSDT' && FINAL) continue;
    const f = path.join(S.dir, `${sym}-${S.nom}.csv`); if (!fs.existsSync(f) || fs.statSync(f).size < 1000) continue;
    const X = prep(S, sym), m5 = loadCsv(path.join(D5, `${sym}-5m.csv`));
    rules.forEach(([, , r], k) => T[k].push(...run(S, sym, X, m5, r)));
  }
  RES[S.nom] = rules.map(([id, nm], k) => ({ id, nm, T: T[k] }));
  console.log(`[${S.nom}] ${syms5.length} cryptos`);
}

if (!FINAL) {
  L.push('# Test des hypothèses « entrée pendant la bougie » en portefeuille\n',
    'Hypothèses venues de `AUTOCRITIQUE_ENTREE_LIVE.md`. Script : `study/test_hypotheses_entree_live.js` (protocole, règles et seuils écrits dans son en-tête **avant** le premier lancement).\n',
    '**Sélection :** BTC + top 30 de chaque année, **2020-2025**, bougies 5 min Binance, frais OKX. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %. Une règle est retenue si, comparée au bot actuel, **tout** est vrai : C1 portefeuille meilleur · C2 pire baisse au plus +5 points · C3 total de R meilleur ≥ 5 années sur 6 · C4 ≥ 9 semestres sur 12 positifs · C5 aucune crypto > 30 % du total · C6 moyenne sans les 5 % meilleurs trades ≥ celle du bot · C7 BTC + top 10 et n° 11-30 positifs.\n',
    '**Test final :** les règles retenues, sur les cryptos **n° 31 à 100** (jamais utilisées pour ce sujet), 2020-2025 puis 2026.\n');
  const kept = {};
  for (const S of STRATS) {
    const rows = RES[S.nom].map(r => Object.assign(r, { m: measures(r.T, T0, Y26) })), b = rows[0].m; kept[S.nom] = [];
    L.push(`## Stratégie ${S.nom} — sélection 2020-2025\n`,
      '| Règle | Trades | dont tôt | Gagnants | Moy. R | Total R | ' + YEARS.join(' | ') + ' | Portefeuille | C1 | C2 | C3 | C4 semestres | C5 meilleure crypto | C6 sans 5 % meilleurs | C7 groupes | Retenue ? |',
      '|---|---|---|---|---|---|' + YEARS.map(() => '---').join('|') + '|---|---|---|---|---|---|---|---|---|');
    for (const r of rows) {
      const m = r.m, isB = r.id === 'R0', c1 = m.pf.ret > b.pf.ret, c2 = m.pf.maxDD <= b.pf.maxDD + 0.05, yb = m.years.filter((v, q) => v > b.years[q]).length, c3 = yb >= 5, c4 = m.semPos >= 9, c5 = m.bestShare <= 0.3, c6 = m.no5 >= b.no5, c7 = m.g1 > 0 && m.g2 > 0;
      const ok = !isB && r.id !== 'R1' && c1 && c2 && c3 && c4 && c5 && c6 && c7; if (ok) kept[S.nom].push(r.id); r.ok = ok;
      const mk = (x) => isB ? '' : x ? ' ✓' : ' ✗';
      L.push(`| **${r.id}** ${r.nm} | ${m.n} | ${m.early} | ${(m.win * 100).toFixed(0)} % | ${f2(m.mean)} | ${f0(m.tot)} | ${m.years.map(f0).join(' | ')} | ${fP(m.pf)} | ${mk(c1)} | ${mk(c2)} | ${isB ? '—' : yb + '/6' + mk(c3)} | ${m.semPos}/${m.semN}${isB ? '' : mk(c4)} | ${(m.bestShare * 100).toFixed(0)} % ${m.bestSym}${isB ? '' : mk(c5)} | ${f2(m.no5)}${isB ? '' : mk(c6)} | ${f0(m.g1)} / ${f0(m.g2)}${isB ? '' : mk(c7)} | ${isB || r.id === 'R1' ? '—' : ok ? '**oui**' : 'non'} |`);
      console.log(S.nom, r.id.padEnd(7), m.n, f2(m.mean), f0(m.tot), m.years.map(f0).join(' '), fP(m.pf), 'sem', m.semPos, 'best', (m.bestShare * 100).toFixed(0), 'no5', f2(m.no5), 'g', f0(m.g1), f0(m.g2), ok ? 'RETENUE' : '');
    }
    L.push('', `Retenues en ${S.nom} : ${kept[S.nom].length ? kept[S.nom].join(', ') : 'aucune'}.\n`);
  }
  fs.writeFileSync(OUT, L.join('\n') + '\n'); fs.writeFileSync(JS, JSON.stringify({ kept }, null, 1)); console.log('écrit', OUT, JSON.stringify(kept));
} else {
  const L2 = ['', '## Test final : cryptos n° 31 à 100 (regardé une seule fois)\n', 'Règles retenues à la sélection, comparées au bot actuel et à l’entrée tôt sans condition, sur les cryptos n° 31 à 100 de chaque année. Groupes : n° 31-50 / n° 51-100.\n'];
  for (const S of STRATS) {
    const rows = RES[S.nom]; if (rows.length <= 2 && !(S.nom === '4h' ? K4 : K1)) { L2.push(`**${S.nom}** : aucune règle retenue, rien à tester.\n`); continue; }
    L2.push(`### Stratégie ${S.nom}\n`, '| Règle | Trades 2020-25 | Moy. R | Total R | ' + YEARS.join(' | ') + ' | Semestres > 0 | Meilleure crypto | Sans 5 % meilleurs | n° 31-50 / 51-100 | Portefeuille 2020-2025 | Trades 2026 | Moy. R 2026 | Total R 2026 | Portefeuille 2026 |', '|---|---|---|---|' + YEARS.map(() => '---').join('|') + '|---|---|---|---|---|---|---|---|---|');
    for (const r of rows) { const m = measures(r.T, T0, Y26), z = measures(r.T, Y26, END);
      L2.push(`| **${r.id}** ${r.nm} | ${m.n} | ${f2(m.mean)} | ${f0(m.tot)} | ${m.years.map(f0).join(' | ')} | ${m.semPos}/${m.semN} | ${(m.bestShare * 100).toFixed(0)} % ${m.bestSym} | ${f2(m.no5)} | ${f0(m.g1)} / ${f0(m.g2)} | ${fP(m.pf)} | ${z.n} | ${f2(z.mean)} | ${f0(z.tot)} | ${fP(z.pf)} |`);
      console.log('FINAL', S.nom, r.id.padEnd(7), m.n, f2(m.mean), f0(m.tot), fP(m.pf), '| 2026', z.n, f2(z.mean), f0(z.tot), fP(z.pf)); }
    L2.push('');
  }
  fs.appendFileSync(OUT, L2.join('\n') + '\n'); console.log('ajouté à', OUT);
}
