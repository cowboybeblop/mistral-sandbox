/* Autocritique de l'entrée pendant la bougie : 200 gagnants + 200 perdants par stratégie, regardés un par un par le script.
   Suite de docs/ENTREE_INTRABOUGIE.md, FAUSSES_CASSURES.md et CONTEXTE_ENTREE_LIVE.md.

   Population : stratégies du bot (★ 4h 65 × 2,9 ; ★ 1h 260 × 2,9, tous les filtres), entrée « 5 min sans condition »
   (1re clôture 5 min au-delà de la bande avec tous les filtres vrais sur la bougie provisoire), BTC + top 30 de chaque année,
   **2020-2025 seulement**. 2026 et les cryptos n° 31 à 100 ne sont PAS utilisés (réservés au test final).
   Seuls les trades vraiment entrés tôt (avant la clôture) sont étudiés.

   Boucle d'autocritique :
   1. Tirage au hasard (graine fixe) de 200 gagnants (R > 0) et 200 perdants (R ≤ 0) par stratégie = ÉCHANTILLON regardé.
      Les autres trades entrés tôt de 2020-2025 = CONTRÔLE, jamais regardés pour écrire les constats.
   2. Pour chaque trade : ce qu'on savait au moment d'entrer (≈ 30 mesures) + ce qui s'est passé ensuite (trajectoire 5 min),
      puis un diagnostic automatique (type de gagnant ou de perdant).
   3. Constats sur l'échantillon : mesures qui séparent gagnants et perdants, par tiers.
   4. Critique : chaque constat est revérifié sur le CONTRÔLE et année par année. Un constat qui ne tient pas est écarté.
   5. Hypothèses d'amélioration (non testées ici en portefeuille : ce sera l'étape suivante, sur les cryptos n° 31-100 et en direct).

   La synthèse en tête du document (« En bref », hypothèses) est écrite à la main dans study/autocritique_entree_live_synthese.md.
   Usage : node study/autocritique_entree_live.js <dossier 4h> <dossier 1h> <dossier 5m> <univers.json> [dossier de sortie CSV] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, D5, UF, OUTCSV] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const OUT = path.join(__dirname, '..', 'docs', 'AUTOCRITIQUE_ENTREE_LIVE.md');
const T0 = Date.UTC(2020, 0, 1) / 1000, Y26 = Date.UTC(2026, 0, 1) / 1000, YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 || r >= 30 ? 0 : r + 1; };
const STRATS = [{ nom: '4h', tf: 14400, dir: D4, P: 65, M: 2.9, maxB: 40, slA: 0.5, fresh: 25, minV: 0 }, { nom: '1h', tf: 3600, dir: D1, P: 260, M: 2.9, maxB: 160, slA: 2, fresh: 100, minV: 2 }];
const loadCsv = (f) => { const L = fs.readFileSync(f, 'utf8').trim().split('\n'), n = L.length, a = [0, 1, 2, 3, 4, 5, 6].map(() => new Float64Array(n)); let k = 0;
  for (let i = 0; i < n; i++) { const r = L[i].split(','); if (!(+r[4] > 0)) continue; for (let z = 0; z < 7; z++) a[z][k] = +(r[z] || 0); k++; }
  const [t, o, h, l, c, v, tb] = a.map(x => x.subarray(0, k)); return { t, o, h, l, c, v, tb, n: k }; };
const load5 = (sym) => { const f = path.join(D5, `${sym}-5m.csv`); return fs.existsSync(f) && fs.statSync(f).size > 1000 ? loadCsv(f) : null; };
const BTC5 = load5('BTCUSDT'), btcIdx = new Map(); for (let i = 0; i < BTC5.n; i++) btcIdx.set(BTC5.t[i], i);
/* BTC en bougies de la stratégie : position de BTC dans ses propres bandes au moment d'entrer */
const BTCH = {}; for (const S of STRATS) { const d = loadCsv(path.join(S.dir, `BTCUSDT-${S.nom}.csv`)), c = Array.from(d.c), B = ST.bands(c, S.P, S.M), m = new Map(); for (let i = 0; i < d.n; i++) m.set(d.t[i], i); BTCH[S.nom] = { d, B, m, A: ST.atr(Array.from(d.h), Array.from(d.l), c, 14) }; }

function run(S, sym, m5) {
  const d = loadCsv(path.join(S.dir, `${sym}-${S.nom}.csv`)), { t: tt, o, h, l, v, tb } = d, c = Array.from(d.c), n = d.n, TF = S.tf, P = S.P;
  const A = ST.atr(Array.from(h), Array.from(l), c, 14), B = ST.bands(c, P, S.M), E = c.map(() => NaN), k2 = 2 / 201; { let e = NaN; for (let i = 0; i < n; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= 199) E[i] = e; } }
  const pc = [0], pq = [0]; for (let i = 0; i < n; i++) { pc.push(pc[i] + c[i]); pq.push(pq[i] + c[i] * c[i]); }
  const bwid = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN), nSub = TF / 300, out = [];
  const band = (i, cp, p, m, w) => { const sw = pc[i] - pc[i - p + 1], sq = pq[i] - pq[i - p + 1], mid = (sw + cp) / p, sd = Math.sqrt(Math.max(0, (sq + cp * cp) / p - mid * mid)); return mid + w * m * sd; };
  const BH = BTCH[S.nom];
  let q0 = 0;
  for (let i = 300; i < n - 1; i++) {
    if (tt[i] < T0) continue; if (tt[i] >= Y26) break;
    while (q0 < m5.n && m5.t[q0] < tt[i]) q0++; if (q0 >= m5.n) break;
    if (m5.t[q0] !== tt[i] || m5.t[q0 + nSub - 1] !== tt[i] + TF - 300) continue;
    if (!(A[i - 1] > 0) || !nn(B.up[i - 1])) continue;
    let okr = 0; for (let q = i - 251; q < i - 1; q++) if (nn(bwid[q])) { okr = 1; break; } if (!okr) continue;
    const rk = rankOf(sym, tt[i]); if (!rk) continue;
    let avg24 = 0; for (let z = i - 24; z < i; z++) avg24 += v[z]; avg24 /= 24; let sv19 = 0; for (let z = i - 19; z < i; z++) sv19 += v[z];
    /* même évaluation que le moteur (bougie provisoire), en renvoyant aussi pourquoi elle est refusée */
    const evalAt = (cp, H, L, V) => {
      const tr = Math.max(H - L, Math.abs(H - c[i - 1]), Math.abs(L - c[i - 1])), Ap = (A[i - 1] * 13 + tr) / 14, Ep = E[i - 1] + k2 * (cp - E[i - 1]);
      const up = band(i, cp, P, S.M, 1), dn = band(i, cp, P, S.M, -1), s = cp > up && c[i - 1] <= B.up[i - 1] ? 1 : cp < dn && c[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) return { ok: false, why: 'dedans' };
      const b20 = band(i, cp, 20, 2, s), bnd = s > 0 ? up : dn, rg = H - L, wk = s > 0 ? H - Math.max(o[i], cp) : Math.min(o[i], cp) - L;
      for (let qq = Math.max(1, i - S.fresh); qq < i; qq++) if (s > 0 ? c[qq] > B.up[qq] : c[qq] < B.lo[qq]) return { ok: false, why: 'pas première' };
      const why = S.minV && !(V > S.minV * avg24) ? 'volume faible' : rg > 0 && rg / Ap > 2.5 ? 'bougie trop grande' : rg > 0 && wk / rg > 0.3 ? 'mèche' : V > 4 * (sv19 + V) / 20 ? 'volume extrême'
        : !(s * (bnd - (s > 0 ? B.up[i - 5] : B.lo[i - 5])) >= 0) ? 'bande à contresens' : !(s * (cp - Ep) / Ap < 10) ? 'trop loin EMA' : !(s * (cp - b20) / Ap >= 0.3) ? 'pas franche' : !(s * (cp - Ep) > 0) ? 'contre EMA 200' : '';
      if (why) return { ok: false, why, s };
      const sl0 = (s > 0 ? L : H) - s * S.slA * Ap; return s * (cp - sl0) > 0 ? { ok: true, s, sl0, a: Ap, bnd, b20, Ep, rg, wk } : { ok: false, why: 'stop' }; };
    let hi = -Infinity, lo = Infinity, vs = 0, tbs = 0, entry = null;
    for (let m = 0; m < nSub; m++) {
      const q = q0 + m; hi = Math.max(hi, m5.h[q]); lo = Math.min(lo, m5.l[q]); vs += m5.v[q]; tbs += m5.tb[q];
      const last = m === nSub - 1; if (last) break;   // on n'étudie que les entrées AVANT la clôture
      const e = evalAt(m5.c[q], hi, lo, vs); if (!e.ok) continue;
      entry = Object.assign({ m, px: m5.c[q], hi, lo, vs, tbs }, e); break;
    }
    if (!entry) continue;
    const { m, s, px, sl0, a: Ap } = entry, R1 = Math.abs(px - sl0);   // 1 R en prix
    /* ---- ce qu'on sait au moment d'entrer ---- */
    const q = q0 + m, rg5 = m5.h[q] - m5.l[q]; let sp = 0; for (let z = q - 12; z < q; z++) sp += m5.v[z]; sp /= 12;
    const bq = btcIdx.get(tt[i]), bn = btcIdx.get(m5.t[q]);
    let hiN = -Infinity, loN = Infinity; for (let z = i - 100; z < i; z++) { hiN = Math.max(hiN, h[z]); loN = Math.min(loN, l[z]); }
    let touches = 0; for (let z = i - S.fresh; z < i; z++) if (s > 0 ? h[z] > B.up[z] : l[z] < B.lo[z]) touches++;
    let bwr = 0, bwc = 0; for (let z = i - 250; z < i; z++) if (nn(bwid[z])) { bwc++; if (bwid[z] < bwid[i - 1]) bwr++; }
    let atrM = 0; for (let z = i - 100; z < i; z++) atrM += A[z] / c[z]; atrM /= 100;
    let tbN = 0, vN = 0; for (let z = q - 3; z <= q; z++) { tbN += m5.tb[z]; vN += m5.v[z]; }
    let mom3 = s * (m5.c[q] - m5.c[q - 3]) / Ap;
    let tbPrev = 0, vPrev = 0; for (let z = i - 6; z < i; z++) { tbPrev += tb[z]; vPrev += v[z]; }
    const bh = BH.m.get(tt[i] - TF), btcZ = bh !== undefined && nn(BH.B.mid[bh]) ? (BH.d.c[bh] - BH.B.mid[bh]) / ((BH.B.up[bh] - BH.B.mid[bh]) || 1) : 0;
    const dt = new Date(m5.t[q] * 1000);
    const F = {
      dep: s * (px - entry.bnd) / Ap,                         // dépassement de la bande (ATR)
      frac: (m + 1) / nSub,                                   // part de la bougie écoulée
      volR: entry.vs / avg24,                                 // volume déjà fait / bougie moyenne
      tbr: entry.vs > 0 ? (s > 0 ? entry.tbs / entry.vs : 1 - entry.tbs / entry.vs) : 0.5,   // part des achats agressifs dans le sens du trade (depuis l'ouverture)
      tbr20: vN > 0 ? (s > 0 ? tbN / vN : 1 - tbN / vN) : 0.5,   // idem sur les 20 dernières minutes
      tbPrev: vPrev > 0 ? (s > 0 ? tbPrev / vPrev : 1 - tbPrev / vPrev) : 0.5,   // idem sur les 6 bougies d'avant
      btc: sym === 'BTCUSDT' ? NaN : (bq !== undefined && bn !== undefined ? s * (BTC5.c[bn] / BTC5.o[bq] - 1) * 100 : NaN),   // % de BTC dans le sens du trade depuis l'ouverture
      btcZ: sym === 'BTCUSDT' ? NaN : s * btcZ,               // BTC dans ses bandes (bougie précédente), dans le sens du trade (1 = sur la bande)
      pos5: rg5 > 0 ? (s > 0 ? (m5.c[q] - m5.l[q]) / rg5 : (m5.h[q] - m5.c[q]) / rg5) : 0.5,
      spike: sp > 0 ? m5.v[q] / sp : 0,                       // volume 5 min / 12 précédentes
      appr: s * ((s > 0 ? B.up[i - 1] : B.lo[i - 1]) - c[i - 1]) / A[i - 1],   // distance à la bande à la clôture précédente
      rgA: entry.rg / Ap,                                     // taille de la bougie provisoire (ATR) — refus à 2,5
      wkR: entry.rg > 0 ? entry.wk / entry.rg : 0,            // mèche contre le trade — refus à 0,3
      gapOpen: s * (px - o[i]) / Ap,                          // chemin fait depuis l'ouverture (ATR)
      stopA: R1 / Ap,                                         // distance du stop (ATR)
      stopP: R1 / px * 100,                                   // distance du stop (%)
      hiBrk: s * (px - (s > 0 ? hiN : loN)) / Ap,             // au-delà (> 0) ou en deçà (< 0) du plus haut / bas des 100 bougies (ATR)
      touches,                                                // mèches au-delà de la bande sur la période « première cassure »
      bwPct: bwc ? bwr / bwc : NaN,                           // largeur des bandes : rang sur 250 bougies (0 = la plus serrée)
      atrRel: (A[i - 1] / c[i - 1]) / atrM,                   // volatilité actuelle / moyenne des 100 bougies
      ema: s * (px - entry.Ep) / Ap,                          // distance à l'EMA 200 (ATR)
      trend: NaN,                                             // % sur 7 jours dans le sens du trade (calculé ci-dessous)
      mom3,                                                   // élan des 15 dernières minutes (ATR)
      hour: dt.getUTCHours(), wkend: (dt.getUTCDay() === 0 || dt.getUTCDay() === 6) ? 1 : 0,
      rank: rk,
    };
    F.trend = s * (c[i - 1] / c[Math.max(0, i - (TF === 14400 ? 42 : 168))] - 1) * 100;
    /* ---- la suite : trajectoire en 5 min ---- */
    let x = null, j = i, why = 'durée', mfe = 0, mae = 0, back = -1, backBand = -1, mfe1 = 0, mae1 = 0, mfeIn = 0, maeIn = 0, stopIn = false;
    let hi2 = entry.hi, lo2 = entry.lo, vs2 = entry.vs, pc5 = []; // provisoire jusqu'à la clôture
    for (let z = q + 1; z < q0 + nSub; z++) {
      const fav = s > 0 ? (m5.h[z] - px) / R1 : (px - m5.l[z]) / R1, adv = s > 0 ? (px - m5.l[z]) / R1 : (m5.h[z] - px) / R1;
      if (s > 0 ? m5.l[z] <= sl0 : m5.h[z] >= sl0) { x = s > 0 ? Math.min(sl0, m5.o[z]) : Math.max(sl0, m5.o[z]); why = 'stop'; stopIn = true; maeIn = Math.max(maeIn, 1); break; }
      mfeIn = Math.max(mfeIn, fav); maeIn = Math.max(maeIn, adv);
      if (z - q <= 3) { mfe1 = Math.max(mfe1, fav); mae1 = Math.max(mae1, adv); }
      hi2 = Math.max(hi2, m5.h[z]); lo2 = Math.min(lo2, m5.l[z]);
      const bz = band(i, m5.c[z], P, S.M, s); if (back < 0 && (s > 0 ? m5.c[z] <= bz : m5.c[z] >= bz)) back = z - q;   // 1re clôture 5 min revenue dans la bande provisoire
      if (backBand < 0 && (s > 0 ? m5.c[z] <= entry.bnd : m5.c[z] >= entry.bnd)) backBand = z - q;    // sous le niveau de bande vu à l'entrée
    }
    const atClose = stopIn ? { ok: false, why: 'stoppé avant' } : evalAt(c[i], h[i], l[i], v[i]);   // sert aussi aux variantes
    const fausse = s > 0 ? c[i] <= B.up[i] : c[i] >= B.lo[i];
    mfe = mfeIn; mae = maeIn;
    if (x === null) for (j = i + 1; j <= Math.min(n - 1, i + S.maxB); j++) {
      mfe = Math.max(mfe, s > 0 ? (h[j] - px) / R1 : (px - l[j]) / R1);
      if (s > 0 ? l[j] <= sl0 : h[j] >= sl0) { x = s > 0 ? Math.min(sl0, o[j]) : Math.max(sl0, o[j]); why = 'stop'; mae = Math.max(mae, 1); break; }
      mae = Math.max(mae, s > 0 ? (px - l[j]) / R1 : (h[j] - px) / R1);
      if (s > 0 ? c[j] < B.mid[j] : c[j] > B.mid[j]) { x = c[j]; why = 'moyenne'; break; } }
    if (x === null) { j = Math.min(n - 1, i + S.maxB); x = c[j]; }
    const fee = 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003)), net = s * (x / px - 1) - fee, stopDist = R1 / px;
    /* variantes de gestion, trade par trade (sans portefeuille, sans ré-entrée) : R en unités de risque */
    const sim = (pE, sl, zFrom, mode) => {
      for (let z = zFrom; z < q0 + nSub; z++) {
        if (s > 0 ? m5.l[z] <= sl : m5.h[z] >= sl) return s * ((s > 0 ? Math.min(sl, m5.o[z]) : Math.max(sl, m5.o[z])) / pE - 1);
        if (mode === 'bande' && (s > 0 ? m5.c[z] <= band(i, m5.c[z], P, S.M, 1) : m5.c[z] >= band(i, m5.c[z], P, S.M, -1))) return s * (m5.c[z] / pE - 1);
        if (mode === 'niveau' && (s > 0 ? m5.c[z] <= entry.bnd : m5.c[z] >= entry.bnd)) return s * (m5.c[z] / pE - 1);
      }
      if (mode === 'nonconf' && !atClose.ok) return s * (c[i] / pE - 1);
      if (mode === 'meche' && atClose.why === 'mèche') return s * (c[i] / pE - 1);
      if (mode === 'mecheFausse' && (atClose.why === 'mèche' || fausse)) return s * (c[i] / pE - 1);
      if (mode === 'perte' && s * (c[i] - pE) / R1 <= -0.5) return s * (c[i] / pE - 1);
      for (let jj = i + 1; jj <= Math.min(n - 1, i + S.maxB); jj++) {
        if (s > 0 ? l[jj] <= sl : h[jj] >= sl) return s * ((s > 0 ? Math.min(sl, o[jj]) : Math.max(sl, o[jj])) / pE - 1);
        if (s > 0 ? c[jj] < B.mid[jj] : c[jj] > B.mid[jj]) return s * (c[jj] / pE - 1); }
      return s * (c[Math.min(n - 1, i + S.maxB)] / pE - 1); };
    const RR = (r, pE, sl) => (r - fee) / (Math.abs(pE - sl) / pE);
    const V = { tot: net / stopDist };
    V.bande = RR(sim(px, sl0, q + 1, 'bande'), px, sl0);                 // sortie à la 1re clôture 5 min revenue dans la bande provisoire
    V.niveau = RR(sim(px, sl0, q + 1, 'niveau'), px, sl0);               // sortie à la 1re clôture 5 min sous le niveau de bande vu à l'entrée
    const slB = entry.bnd - s * 0.25 * Ap; V.stopBande = s * (px - slB) > 0 ? RR(sim(px, slB, q + 1, ''), px, slB) : V.tot;   // stop sur la bande − 0,25 ATR
    V.nonconf = RR(sim(px, sl0, q + 1, 'nonconf'), px, sl0);             // sortie à la clôture si la bougie ne confirme pas
    V.cloture = atClose.ok ? RR(sim(c[i], atClose.sl0, q0 + nSub, ''), c[i], atClose.sl0) : 0;   // bot actuel : entrée à la clôture seulement
    V.moitie = 0.5 * V.tot + 0.5 * V.cloture;
    for (const md of ['meche', 'mecheFausse', 'perte']) V[md] = RR(sim(px, sl0, q + 1, md), px, sl0);                            // moitié tôt + moitié à la clôture si elle confirme
    /* clôture de la bougie d'entrée, en R (où en était le trade à la clôture) */
    const rClose = stopIn ? -1 : s * (c[i] - px) / R1;
    out.push({ sym, rank: rk, i, tIn: m5.t[q] + 300, side: s, px, sl0, R: net / stopDist, why, bars: j - i, y: new Date(tt[i] * 1000).getUTCFullYear(), F, V,
      P: { mfe, mae, mfe1, mae1, mfeIn, maeIn, back, backBand, stopIn, fausse, closeOk: atClose.ok, closeWhy: atClose.ok ? 'confirmé' : atClose.why, rClose } });
    i = j;
  }
  return out;
}

/* ---- outils ---- */
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, sum = (a) => a.reduce((x, y) => x + y, 0);
const med = (a) => { const z = a.filter(nn).sort((x, y) => x - y); return z.length ? z[Math.floor(z.length / 2)] : NaN; };
const qtl = (a, p) => { const z = a.filter(nn).sort((x, y) => x - y); return z[Math.min(z.length - 1, Math.floor(p * z.length))]; };
const f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—', f1 = (x) => nn(x) ? x.toFixed(1) : '—', pc = (x) => nn(x) ? (x * 100).toFixed(0) + ' %' : '—', f0 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(0) : '—';
let seed = 20261213; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = (Z, k) => { const z = Z.slice(), o = []; while (o.length < k && z.length) o.push(z.splice(Math.floor(rnd() * z.length), 1)[0]); return o; };

/* diagnostic automatique d'un trade */
function diag(t) {
  const p = t.P, big = t.R >= 3;
  if (t.R > 0) {
    if (p.fausse) return 'G4 gagnant malgré une fausse cassure à la clôture';
    if (!p.closeOk) return 'G3 refusé à la clôture (' + p.closeWhy + ')';
    return big ? 'G1 confirmé à la clôture — gros gain (≥ 3 R)' : 'G2 confirmé à la clôture — gain < 3 R';
  }
  if (p.stopIn) return p.back >= 0 && p.back <= 3 ? 'P1 rejet éclair : revenu dans la bande en ≤ 15 min puis stoppé dans la bougie' : 'P2 stoppé dans la bougie d’entrée';
  if (p.fausse) return p.mfeIn >= 0.5 ? 'P3 fausse cassure après un départ ≥ 0,5 R' : 'P4 fausse cassure sans départ (< 0,5 R)';
  if (!p.closeOk) return 'P5 refusé à la clôture (' + p.closeWhy + ') puis perdu';
  return p.mfe >= 1 ? 'P6 confirmé — ≥ 1 R atteint puis rendu' : 'P7 confirmé à la clôture puis perdu sans jamais décoller';
}

/* mesures étudiées : [clé, libellé, sens attendu inconnu] */
const FEATS = [
  ['dep', 'Dépassement de la bande à l’entrée (ATR)'], ['frac', 'Part de la bougie écoulée'], ['volR', 'Volume déjà fait / bougie moyenne'],
  ['tbr', 'Achats agressifs dans le sens du trade depuis l’ouverture'], ['tbr20', 'Achats agressifs dans le sens, 20 dernières min'], ['tbPrev', 'Achats agressifs dans le sens, 6 bougies d’avant'],
  ['btc', 'BTC depuis l’ouverture, dans le sens du trade (%)'], ['btcZ', 'BTC dans ses bandes, dans le sens du trade'],
  ['pos5', 'Clôture de la bougie 5 min dans son range'], ['spike', 'Pic de volume 5 min'], ['appr', 'Distance à la bande à la clôture précédente (ATR)'],
  ['rgA', 'Taille de la bougie provisoire (ATR)'], ['wkR', 'Mèche contre le trade (part du range)'], ['gapOpen', 'Chemin depuis l’ouverture (ATR)'],
  ['stopA', 'Distance du stop (ATR)'], ['stopP', 'Distance du stop (%)'], ['hiBrk', 'Au-delà du plus haut/bas de 100 bougies (ATR)'], ['touches', 'Mèches au-delà de la bande avant'],
  ['bwPct', 'Largeur des bandes (rang sur 250 bougies)'], ['atrRel', 'Volatilité / sa moyenne 100 bougies'], ['ema', 'Distance à l’EMA 200 (ATR)'],
  ['trend', 'Tendance 7 jours dans le sens du trade (%)'], ['mom3', 'Élan des 15 dernières min (ATR)'], ['hour', 'Heure UTC'], ['wkend', 'Week-end'], ['rank', 'Rang de la crypto']];

/* séparation gagnants / perdants : différence de rang (AUC) */
const auc = (W, L) => { let s = 0, k = 0; for (const a of W) for (const b of L) { if (!nn(a) || !nn(b)) continue; s += a > b ? 1 : a === b ? 0.5 : 0; k++; } return k ? s / k : NaN; };

const L = ['# Autocritique de l’entrée pendant la bougie : 200 gagnants et 200 perdants\n',
  'Suite de `ENTREE_INTRABOUGIE.md`, `FAUSSES_CASSURES.md` et `CONTEXTE_ENTREE_LIVE.md`. Script : `study/autocritique_entree_live.js`.\n',
  '**Population :** stratégies du bot (★ 4h et ★ 1h, tous les filtres), entrée dès la 1re clôture 5 min au-delà de la bande (bougie provisoire), **seuls les trades entrés avant la clôture**. BTC + top 30 de chaque année, **2020-2025 uniquement**, frais OKX. **2026 et les cryptos n° 31 à 100 ne sont pas utilisés** (données 2026 même pas téléchargées).\n',
  '**Boucle :** (1) tirage de 200 gagnants et 200 perdants par stratégie (graine fixe) = l’échantillon regardé ; (2) diagnostic de chaque trade ; (3) constats sur l’échantillon ; (4) chaque constat est revérifié sur **tous les autres trades 2020-2025 jamais regardés** (contrôle) et année par année ; (5) hypothèses. Aucune règle n’est testée en portefeuille ici.\n'];
{ const fz = path.join(__dirname, 'autocritique_entree_live_synthese.md'); if (fs.existsSync(fz)) L.push(fs.readFileSync(fz, 'utf8')); }   // synthèse écrite à la main
const CSV = ['strat,sym,rank,tIn,side,R,why,bars,diag,' + FEATS.map(f => f[0]).join(',') + ',mfe,mae,mfe1,mae1,mfeIn,maeIn,back,backBand,stopIn,fausse,closeOk,closeWhy,rClose,V_cloture,V_nonconf,V_bande,V_niveau,V_stopBande,V_moitie'];
const RES = {};
for (const S of STRATS) {
  const syms = fs.readdirSync(D5).map(f => f.split('-')[0]).filter(s => fs.existsSync(path.join(S.dir, `${s}-${S.nom}.csv`)) && fs.statSync(path.join(S.dir, `${s}-${S.nom}.csv`)).size > 1000);
  const T = []; for (const sym of syms) { const m5 = load5(sym); if (m5) T.push(...run(S, sym, m5)); }
  T.sort((a, b) => a.tIn - b.tIn); T.forEach(t => t.d = diag(t));
  const Wall = T.filter(t => t.R > 0), Lall = T.filter(t => t.R <= 0);
  const W = pick(Wall, 200), Lo = pick(Lall, 200), SMP = new Set([...W, ...Lo]), CTL = T.filter(t => !SMP.has(t));
  RES[S.nom] = { T, W, Lo, CTL };
  console.log(`[${S.nom}] ${T.length} trades entrés tôt 2020-2025 · ${Wall.length} gagnants · ${Lall.length} perdants · moyenne ${f2(mean(T.map(t => t.R)))} R`);
  for (const t of [...W, ...Lo]) CSV.push([S.nom, t.sym, t.rank, new Date(t.tIn * 1000).toISOString().slice(0, 16), t.side, t.R.toFixed(3), t.why, t.bars, '"' + t.d + '"', ...FEATS.map(f => nn(t.F[f[0]]) ? +t.F[f[0]].toFixed(4) : ''), ...['mfe', 'mae', 'mfe1', 'mae1', 'mfeIn', 'maeIn'].map(k => t.P[k].toFixed(3)), t.P.back, t.P.backBand, +t.P.stopIn, +t.P.fausse, +t.P.closeOk, t.P.closeWhy, t.P.rClose.toFixed(3), ...['cloture', 'nonconf', 'bande', 'niveau', 'stopBande', 'moitie'].map(k => t.V[k].toFixed(3))].join(','));

  L.push(`## Stratégie ${S.nom}\n`, `Population : **${T.length} trades entrés tôt** en 2020-2025 (${pc(Wall.length / T.length)} gagnants, moyenne **${f2(mean(T.map(t => t.R)))} R**, total ${f0(sum(T.map(t => t.R)))} R). Échantillon : 200 gagnants (moyenne ${f2(mean(W.map(t => t.R)))} R) + 200 perdants (moyenne ${f2(mean(Lo.map(t => t.R)))} R). Contrôle : ${CTL.length} trades.\n`);

  /* 1. diagnostic */
  const types = (X, all) => { const m = new Map(); for (const t of X) { const k = t.d.split(' (')[0]; const e = m.get(k) || { n: 0, R: [], sub: new Map() }; e.n++; e.R.push(t.R); const sub = (t.d.match(/\(([^)]*)\)/) || [])[1]; if (sub) e.sub.set(sub, (e.sub.get(sub) || 0) + 1); m.set(k, e); } return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])); };
  L.push('### 1. Diagnostic des 400 trades\n', '| Type | Échantillon | Moyenne (R) | Part dans toute la population 2020-2025 | Détail |', '|---|---|---|---|---|');
  const allTypes = new Map(types(T)); for (const [k, e] of types([...W, ...Lo])) { const a = allTypes.get(k); L.push(`| ${k} | ${e.n} | ${f2(mean(e.R))} | ${pc(a.n / T.length)} (moy. ${f2(mean(a.R))}) | ${[...e.sub.entries()].sort((x, y) => y[1] - x[1]).map(([s, n]) => `${s} ${n}`).join(', ')} |`); }
  L.push('');
  /* trajectoire : ce qu'une gestion après entrée aurait vu */
  const share = (X, f) => pc(X.filter(f).length / X.length);
  L.push('### 2. Trajectoire après l’entrée (échantillon)\n', '| Mesure | 200 gagnants | 200 perdants | Contrôle gagnants | Contrôle perdants |', '|---|---|---|---|---|');
  const CW = CTL.filter(t => t.R > 0), CL = CTL.filter(t => t.R <= 0);
  const rows = [
    ['Stoppé dans la bougie d’entrée', t => t.P.stopIn], ['Clôture de la bougie revenue dans la bande (fausse cassure)', t => t.P.fausse], ['Bougie confirmée à la clôture (tous filtres)', t => t.P.closeOk],
    ['Une clôture 5 min revient dans la bande provisoire avant la clôture', t => t.P.back >= 0], ['… dans les 15 premières minutes', t => t.P.back >= 0 && t.P.back <= 3],
    ['Une clôture 5 min revient sous le niveau de bande vu à l’entrée', t => t.P.backBand >= 0], ['MFE 15 premières min ≥ 0,5 R', t => t.P.mfe1 >= 0.5], ['MAE 15 premières min ≥ 0,5 R', t => t.P.mae1 >= 0.5],
    ['À la clôture de la bougie : trade ≥ 0 R', t => t.P.rClose >= 0], ['À la clôture de la bougie : trade ≤ −0,5 R', t => t.P.rClose <= -0.5], ['MFE totale ≥ 1 R', t => t.P.mfe >= 1], ['MFE totale ≥ 2 R', t => t.P.mfe >= 2]];
  for (const [nm, f] of rows) L.push(`| ${nm} | ${share(W, f)} | ${share(Lo, f)} | ${share(CW, f)} | ${share(CL, f)} |`);
  L.push('', `Médianes, gagnants / perdants : MFE dans la bougie d’entrée ${f2(med(W.map(t => t.P.mfeIn)))} / ${f2(med(Lo.map(t => t.P.mfeIn)))} R ; MAE dans la bougie ${f2(med(W.map(t => t.P.maeIn)))} / ${f2(med(Lo.map(t => t.P.maeIn)))} R ; position à la clôture ${f2(med(W.map(t => t.P.rClose)))} / ${f2(med(Lo.map(t => t.P.rClose)))} R.\n`);

  /* 3. mesures à l'entrée : séparation sur l'échantillon puis contrôle */
  L.push('### 3. Ce qu’on savait au moment d’entrer : qu’est-ce qui sépare gagnants et perdants ?\n',
    'AUC = probabilité qu’un gagnant tiré au hasard ait une valeur plus haute qu’un perdant (0,50 = aucune séparation ; > 0,55 ou < 0,45 = un début de signal). Tiers calculés sur l’échantillon, puis appliqués tels quels au contrôle. « Moy. R » = moyenne par trade de tous les trades du tiers.\n',
    '| Mesure | Médiane G / P | AUC échantillon | AUC contrôle | Tiers bas : moy. R éch. / contrôle | Tiers milieu | Tiers haut | Tient ? |', '|---|---|---|---|---|---|---|---|');
  const SM = [...W, ...Lo], feats = [];
  for (const [k, nm] of FEATS) {
    const a1 = auc(W.map(t => t.F[k]), Lo.map(t => t.F[k])), a2 = auc(CW.map(t => t.F[k]), CL.map(t => t.F[k]));
    const c1 = qtl(SM.map(t => t.F[k]), 1 / 3), c2 = qtl(SM.map(t => t.F[k]), 2 / 3), tier = (X, z) => X.filter(t => nn(t.F[k]) && (z === 0 ? t.F[k] <= c1 : z === 1 ? t.F[k] > c1 && t.F[k] <= c2 : t.F[k] > c2));
    const cell = (z) => `${f2(mean(tier(SM, z).map(t => t.R)))} / ${f2(mean(tier(CTL, z).map(t => t.R)))}`;
    const holds = nn(a1) && nn(a2) && Math.abs(a1 - 0.5) >= 0.05 && Math.sign(a1 - 0.5) === Math.sign(a2 - 0.5) && Math.abs(a2 - 0.5) >= 0.03;
    feats.push({ k, nm, a1, a2, holds, c1, c2 });
    L.push(`| ${nm} | ${f2(med(W.map(t => t.F[k])))} / ${f2(med(Lo.map(t => t.F[k])))} | ${nn(a1) ? a1.toFixed(2) : '—'} | ${nn(a2) ? a2.toFixed(2) : '—'} | ${cell(0)} | ${cell(1)} | ${cell(2)} | ${holds ? '**oui**' : Math.abs(a1 - 0.5) >= 0.05 ? 'non (contrôle)' : '—'} |`);
  }
  L.push('');
  /* 4. stabilité par année des constats qui tiennent : moyenne R tiers haut − tiers bas, par année (population entière) */
  const kept = feats.filter(f => f.holds).sort((a, b) => Math.abs(b.a2 - 0.5) - Math.abs(a.a2 - 0.5));
  if (kept.length) {
    L.push('### 4. Les constats qui tiennent sur le contrôle : stables d’une année à l’autre ?\n', 'Écart de moyenne par trade entre le **meilleur** et le **pire** tiers (seuils de l’échantillon), sur toute la population, année par année. Positif = le constat va dans le bon sens cette année-là.\n',
      '| Mesure | Bon côté | ' + YEARS.join(' | ') + ' | Années dans le bon sens |', '|---|---|' + YEARS.map(() => '---').join('|') + '|---|');
    for (const f of kept) {
      const hiGood = f.a2 > 0.5, good = (t) => hiGood ? t.F[f.k] > f.c2 : t.F[f.k] <= f.c1, bad = (t) => hiGood ? t.F[f.k] <= f.c1 : t.F[f.k] > f.c2;
      const ys = YEARS.map(y => { const X = T.filter(t => t.y === y && nn(t.F[f.k])); return mean(X.filter(good).map(t => t.R)) - mean(X.filter(bad).map(t => t.R)); });
      f.years = ys.filter(x => x > 0).length; f.hiGood = hiGood;
      L.push(`| ${f.nm} | ${hiGood ? 'haut (> ' + f2(f.c2) + ')' : 'bas (≤ ' + f2(f.c1) + ')'} | ${ys.map(f2).join(' | ')} | ${f.years}/6 |`);
    }
    L.push('');
  }
  S.kept = kept;
  /* 5. premier chiffrage des pistes de gestion (trade par trade) */
  const VARS = [['tot', 'Entrée tôt, gestion actuelle'], ['cloture', 'Bot actuel : entrée à la clôture seulement (0 si pas confirmé)'], ['nonconf', 'Entrée tôt + sortie à la clôture si non confirmé'],
    ['bande', 'Entrée tôt + sortie dès une clôture 5 min revenue dans la bande'], ['niveau', 'Entrée tôt + sortie dès une clôture 5 min sous le niveau de bande vu à l’entrée'],
    ['stopBande', 'Entrée tôt, stop sur la bande − 0,25 ATR'], ['moitie', 'Moitié tôt + moitié à la clôture si confirmé']];
  L.push('### 5. Premier chiffrage des pistes de gestion (trade par trade)\n', 'Mêmes signaux, R en unités de risque, **sans portefeuille et sans ré-entrée** : c’est un tri, pas un test. Total R sur les 200 gagnants, les 200 perdants, le contrôle, puis toute la population par année.\n',
    '| Variante | 200 gagnants | 200 perdants | Échantillon | Contrôle | ' + YEARS.join(' | ') + ' | Années > entrée tôt |', '|---|---|---|---|---|' + YEARS.map(() => '---').join('|') + '|---|');
  const yT = (k) => YEARS.map(y => sum(T.filter(t => t.y === y).map(t => t.V[k])));
  const base = yT('tot');
  for (const [k, nm] of VARS) { const ys = yT(k); L.push(`| ${nm} | ${f0(sum(W.map(t => t.V[k])))} | ${f0(sum(Lo.map(t => t.V[k])))} | ${f0(sum(SM.map(t => t.V[k])))} | ${f0(sum(CTL.map(t => t.V[k])))} | ${ys.map(f0).join(' | ')} | ${k === 'tot' ? '—' : ys.filter((v, q) => v > base[q]).length + '/6'} |`); }
  L.push('');
  /* 6. deuxième tour : règles tirées du diagnostic, seuils ronds fixés avant ce calcul */
  const R2 = [
    ['Entrée tôt, gestion actuelle', t => t.V.tot], ['Bot actuel (clôture seulement)', t => t.V.cloture],
    ['M1 à la clôture : sortie si refus « mèche »', t => t.V.meche], ['M2 à la clôture : sortie si refus « mèche » ou fausse cassure', t => t.V.mecheFausse],
    ['M3 à la clôture : sortie si le trade est à −0,5 R ou pire', t => t.V.perte],
    ['E1 tôt seulement si volume déjà ≥ 1,5 bougie moyenne (sinon clôture)', t => t.F.volR >= 1.5 ? t.V.tot : t.V.cloture],
    ['E2 tôt seulement si tendance 7 j dans le sens ≤ 5 % (sinon clôture)', t => t.F.trend <= 5 ? t.V.tot : t.V.cloture],
    ['E3 tôt seulement si bougie provisoire ≥ 1,5 ATR (sinon clôture)', t => t.F.rgA >= 1.5 ? t.V.tot : t.V.cloture]];
  L.push('### 6. Deuxième tour : règles tirées du diagnostic\n', 'Seuils ronds fixés avant ce calcul. Toujours trade par trade (sans portefeuille ni ré-entrée), sur **toute** la population 2020-2025. « E » = filtre à l’entrée (sinon on attend la clôture comme le bot) ; « M » = gestion à la clôture de la bougie d’entrée. Comparaison avec l’entrée tôt sans règle.\n',
    '| Règle | Trades | Moy. R | Total R | Contrôle seul | ' + YEARS.join(' | ') + ' | Années > entrée tôt | Années > bot (clôture) | BTC + top 10 | n° 11-30 |', '|---|---|---|---|---|' + YEARS.map(() => '---').join('|') + '|---|---|---|---|');
  const yc = YEARS.map(y => sum(T.filter(t => t.y === y).map(R2[1][1])));
  const yb = YEARS.map(y => sum(T.filter(t => t.y === y).map(R2[0][1]))), g1 = sum(T.filter(t => t.rank <= 10).map(R2[0][1])), g2 = sum(T.filter(t => t.rank > 10).map(R2[0][1]));
  for (const [nm, f] of R2) { const ys = YEARS.map(y => sum(T.filter(t => t.y === y).map(f))), a = sum(T.filter(t => t.rank <= 10).map(f)), b = sum(T.filter(t => t.rank > 10).map(f));
    const nTr = T.filter(t => f(t) !== 0).length;
    L.push(`| ${nm} | ${nTr} | ${f2(sum(T.map(f)) / nTr)} | ${f0(sum(T.map(f)))} | ${f0(sum(CTL.map(f)))} | ${ys.map(f0).join(' | ')} | ${nm.startsWith('Entrée') ? '—' : ys.filter((v, q) => v > yb[q]).length + '/6'} | ${nm.startsWith('Bot') ? '—' : ys.filter((v, q) => v > yc[q]).length + '/6'} | ${f0(a)}${nm.startsWith('Entrée') ? '' : a > g1 ? ' ✓' : ''} | ${f0(b)}${nm.startsWith('Entrée') ? '' : b > g2 ? ' ✓' : ''} |`); }
  L.push('');
}
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('écrit', OUT);
if (OUTCSV) { fs.writeFileSync(path.join(OUTCSV, 'echantillon_autocritique.csv'), CSV.join('\n') + '\n'); console.log('csv écrit'); }
module.exports = { RES, FEATS };
