/* Stratégies en 15 minutes : la stratégie Bollinger, des stratégies connues (web / littérature) et des filtres pris dans les indicateurs du logiciel.
   Données : archives Binance spot 15m (BTC, ETH, SOL, BNB, XRP, DOGE), 2023-01 → 2026-11. Calibration : 2023-2024 ; vérification : 2025-2026.
   Deux niveaux de frais par côté : 0,05 % (ordres au marché + glissement) et 0,02 % (ordres limites).
   Stratégies :
     B1 Bollinger continuation 20 × 2,5, sortie à la moyenne · B2 zone 65 × 2,9 · B3 longue compression (20 × 2, ≥ 80 bougies = 20 h, laisser courir)
     D  Donchian / « tortues » : clôture au-delà du plus haut (bas) des 55 dernières bougies, stop 2 ATR, sortie au plus bas (haut) des 20 dernières
     C  RSI(2) de Connors : achat si RSI(2) < 5 au-dessus de la SMA 200, vente si > 95 en dessous ; sortie à la clôture au-delà de la SMA 5 ; stop 3 ATR
     T  TTM Squeeze : bandes de Bollinger (20, 2) dans les Keltner (20, 1,5) pendant ≥ 6 bougies puis sortie ; sens = clôture vs SMA 20 ; stop 1,5 ATR, suiveur 2 ATR
     M  Momentum intrajournalier (Shen, Urquhart & Wang 2022) : le rendement de 00:00-00:30 UTC donne le sens du trade de 23:30-24:00 UTC
     O  Cassure de session : plage asiatique 00:00-08:00 UTC ; 1re clôture hors plage entre 08:00 et 16:00 → entrée, stop au milieu de la plage, sortie à 24:00
   Filtres (indicateurs du logiciel, lus à la bougie d'entrée) appliqués aux stratégies de cassure.
   Usage : node study/strategie_15m.js <dossier des CSV SYMBOLE-15m.csv> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const DIR = process.argv[2], SPLIT = Date.UTC(2025, 0, 1) / 1000, OUT = path.join(__dirname, '..', 'docs', 'STRATEGIE_15M.md'), nn = Number.isFinite;
const ema = (a, p) => { const o = new Array(a.length).fill(NaN), k = 2 / (p + 1); let e = NaN; for (let i = 0; i < a.length; i++) { e = nn(e) ? e + k * (a[i] - e) : a[i]; if (i >= p - 1) o[i] = e; } return o; };
const sma = (a, p) => { const o = new Array(a.length).fill(NaN); let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= p) s -= a[i - p]; if (i >= p - 1) o[i] = s / p; } return o; };
function rsi(c, p) { const o = new Array(c.length).fill(NaN); let g = 0, l = 0; for (let i = 1; i < c.length; i++) { const d = c[i] - c[i - 1]; if (i <= p) { g += Math.max(d, 0) / p; l += Math.max(-d, 0) / p; } else { g = (g * (p - 1) + Math.max(d, 0)) / p; l = (l * (p - 1) + Math.max(-d, 0)) / p; } if (i >= p) o[i] = l ? 100 - 100 / (1 + g / l) : 100; } return o; }
function adx(h, l, c, p) { const n = c.length, o = new Array(n).fill(NaN); let tr = 0, pd = 0, md = 0, ax = NaN; const dx = [];
  for (let i = 1; i < n; i++) { const t = Math.max(h[i] - l[i], Math.abs(h[i] - c[i - 1]), Math.abs(l[i] - c[i - 1])), u = h[i] - h[i - 1], d = l[i - 1] - l[i], P = u > d && u > 0 ? u : 0, M = d > u && d > 0 ? d : 0;
    tr = i <= p ? tr + t : tr - tr / p + t; pd = i <= p ? pd + P : pd - pd / p + P; md = i <= p ? md + M : md - md / p + M;
    if (i >= p) { const di1 = 100 * pd / tr, di2 = 100 * md / tr, x = di1 + di2 ? 100 * Math.abs(di1 - di2) / (di1 + di2) : 0; ax = nn(ax) ? (ax * (p - 1) + x) / p : x; o[i] = ax; } } return o; }
function load(f, folder) {
  const r = fs.readFileSync(path.join(folder || DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0);
  const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5], tbv: x[6] }));
  const X = { sym: f.split('-')[0], k, t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]), v: r.map(x => x[5]), tb: r.map(x => x[6]) }; X.n = X.c.length;
  X.A = ST.atr(X.h, X.l, X.c, 14); X.e800 = ema(X.c, 800); X.s200 = sma(X.c, 200); X.s20 = sma(X.c, 20); X.s5 = sma(X.c, 5); X.r2 = rsi(X.c, 2); X.r14 = rsi(X.c, 14); X.adx = adx(X.h, X.l, X.c, 14); X.v20 = sma(X.v, 20);
  const e12 = ema(X.c, 12), e26 = ema(X.c, 26), m = X.c.map((_, i) => e12[i] - e26[i]), sg = ema(m.map(x => nn(x) ? x : 0), 9); X.macd = m.map((x, i) => x - sg[i]);
  X.vwap = new Array(X.n).fill(NaN); let pv = 0, vv = 0, day = -1; for (let i = 0; i < X.n; i++) { const d = Math.floor(X.t[i] / 86400); if (d !== day) { day = d; pv = 0; vv = 0; } const tp = (X.h[i] + X.l[i] + X.c[i]) / 3; pv += tp * X.v[i]; vv += X.v[i]; X.vwap[i] = vv ? pv / vv : X.c[i]; }
  /* Supertrend (10, 3) : 1 haussier, −1 baissier */
  X.st = new Array(X.n).fill(0); let up = NaN, dn = NaN, dir = 1; for (let i = 1; i < X.n; i++) { const a = X.A[i]; if (!nn(a)) continue; const mid = (X.h[i] + X.l[i]) / 2, bu = mid - 3 * a, bd = mid + 3 * a; up = nn(up) && X.c[i - 1] > up ? Math.max(bu, up) : bu; dn = nn(dn) && X.c[i - 1] < dn ? Math.min(bd, dn) : bd; if (X.c[i] > dn) dir = 1; else if (X.c[i] < up) dir = -1; X.st[i] = dir; }
  /* rang de l'ATR en % parmi les 960 dernières bougies (10 jours) */
  X.atrRank = new Array(X.n).fill(NaN); const ap = X.A.map((a, i) => a / X.c[i]); for (let i = 1000; i < X.n; i += 1) { let b = 0, m2 = 0; for (let q = i - 960; q < i; q += 4) { m2++; if (ap[q] < ap[i]) b++; } X.atrRank[i] = b / m2; }
  return X;
}
/* ---------- stratégies (renvoient des trades { i, side, R, ret, tIn } ; R = rendement net ÷ risque initial) ---------- */
function exitLoop(X, i, s, sl0, cost, maxBars, step) {   // step(q, st) → { exit: prix } ou { stop: nouveau stop } ou rien
  const px = X.c[i], R1 = Math.abs(px - sl0) / px; let sl = sl0;
  for (let q = i + 1; q <= Math.min(X.n - 1, i + maxBars); q++) {
    if (s > 0 ? X.l[q] <= sl : X.h[q] >= sl) { const x = s > 0 ? Math.min(sl, X.o[q]) : Math.max(sl, X.o[q]); return { j: q, ret: s * (x / px - 1) - 2 * cost, R1 }; }
    const r = step ? step(q, sl) : null; if (r && r.exit) return { j: q, ret: s * (X.c[q] / px - 1) - 2 * cost, R1 }; if (r && nn(r.stop) && s * (r.stop - sl) > 0) sl = r.stop;
  }
  const q = Math.min(X.n - 1, i + maxBars); return { j: q, ret: s * (X.c[q] / px - 1) - 2 * cost, R1 };
}
const mk = (X, i, s, e) => ({ i, side: s, tIn: X.t[i], ret: e.ret, R: e.ret / e.R1, R1: e.R1, j: e.j });
const S_ = {
  B1: (X, cost) => ST.trades(X.k, { period: 20, mult: 2.5, cost, from: 1000, exit: 'mid' }).map(t => Object.assign({}, t, { ret: t.ret - 2 * cost })),
  B2: (X, cost) => ST.trades(X.k, { period: 65, mult: 2.9, cost, from: 1000, exit: 'mid' }).map(t => Object.assign({}, t, { ret: t.ret - 2 * cost })),
  B3: (X, cost) => ST.trades(X.k, { period: 20, mult: 2, cost, from: 1000, exit: 'trail', pre: { minDur: 80 } }).map(t => Object.assign({}, t, { ret: t.ret - 2 * cost })),
  D: (X, cost) => { const out = []; for (let i = 1000; i < X.n - 1; i++) { let hh = -Infinity, ll = Infinity; for (let q = i - 55; q < i; q++) { hh = Math.max(hh, X.h[q]); ll = Math.min(ll, X.l[q]); }
    const s = X.c[i] > hh ? 1 : X.c[i] < ll ? -1 : 0; if (!s || !(X.A[i] > 0)) continue;
    const e = exitLoop(X, i, s, X.c[i] - s * 2 * X.A[i], cost, 400, (q) => { let a = Infinity, b = -Infinity; for (let z = q - 20; z < q; z++) { a = Math.min(a, X.l[z]); b = Math.max(b, X.h[z]); } return { stop: s > 0 ? a : b }; });
    out.push(mk(X, i, s, e)); i = e.j; } return out; },
  C: (X, cost) => { const out = []; for (let i = 1000; i < X.n - 1; i++) { const s = X.r2[i] < 5 && X.c[i] > X.s200[i] ? 1 : X.r2[i] > 95 && X.c[i] < X.s200[i] ? -1 : 0; if (!s || !(X.A[i] > 0)) continue;
    const e = exitLoop(X, i, s, X.c[i] - s * 3 * X.A[i], cost, 50, (q) => (s > 0 ? X.c[q] > X.s5[q] : X.c[q] < X.s5[q]) ? { exit: 1 } : null); out.push(mk(X, i, s, e)); i = e.j; } return out; },
  T: (X, cost) => { const B = ST.bands(X.c, 20, 2), out = []; let inside = 0; for (let i = 1000; i < X.n - 1; i++) { const kcU = X.s20[i] + 1.5 * X.A[i], kcL = X.s20[i] - 1.5 * X.A[i], sq = B.up[i] < kcU && B.lo[i] > kcL;
    if (sq) { inside++; continue; } const was = inside; inside = 0; if (was < 6) continue; const s = Math.sign(X.c[i] - X.s20[i]); if (!s || !(X.A[i] > 0)) continue;
    let best = X.c[i]; const e = exitLoop(X, i, s, X.c[i] - s * 1.5 * X.A[i], cost, 100, (q) => { best = s > 0 ? Math.max(best, X.c[q]) : Math.min(best, X.c[q]); return { stop: best - s * 2 * X.A[q] }; }); out.push(mk(X, i, s, e)); i = e.j; } return out; },
  M: (X, cost) => { const out = []; for (let i = 1000; i < X.n - 2; i++) { const sec = X.t[i] % 86400; if (sec !== 23 * 3600 + 15 * 60) continue;   // clôture de la bougie 23:15-23:30 → entrée à 23:30
    const d0 = X.t[i] - sec, a = X.t.indexOf(d0, Math.max(0, i - 100)), b = a + 1; if (a < 0 || X.t[b] !== d0 + 900) continue; const r1 = X.c[b] / X.o[a] - 1, s = Math.sign(r1); if (!s) continue;
    const ret = s * (X.c[i + 2] / X.c[i] - 1) - 2 * cost, R1 = X.A[i] / X.c[i]; out.push({ i, side: s, tIn: X.t[i], ret, R: ret / R1, j: i + 2 }); } return out; },
  O: (X, cost) => { const out = []; let day = -1, hi = -Infinity, lo = Infinity, done = false; for (let i = 1000; i < X.n - 1; i++) { const d = Math.floor(X.t[i] / 86400), sec = X.t[i] % 86400; if (d !== day) { day = d; hi = -Infinity; lo = Infinity; done = false; }
    if (sec < 8 * 3600) { hi = Math.max(hi, X.h[i]); lo = Math.min(lo, X.l[i]); continue; } if (done || sec >= 16 * 3600 || !nn(hi)) continue; const s = X.c[i] > hi ? 1 : X.c[i] < lo ? -1 : 0; if (!s) continue; done = true;
    const end = (d + 1) * 86400 - 900, e = exitLoop(X, i, s, (hi + lo) / 2, cost, 70, (q) => X.t[q] >= end ? { exit: 1 } : null); if (!(s * (X.c[i] - (hi + lo) / 2) > 0)) continue; out.push(mk(X, i, s, e)); } return out; }
};
const NAMES = { B1: 'Bollinger continuation 20 × 2,5 (sortie à la moyenne)', B2: 'Bollinger zone 65 × 2,9', B3: 'Longue compression (≥ 80 bougies = 20 h), laisser courir', D: 'Donchian 55 / 20 (« tortues »)', C: 'RSI(2) de Connors (retour à la moyenne)', T: 'TTM Squeeze', M: 'Momentum intrajournalier (Shen et al. 2022)', O: 'Cassure de la session asiatique à Londres' };
/* ---------- filtres (indicateurs du logiciel) ---------- */
const FILT = {
  'Tendance de fond (prix du côté de l’EMA 800 = EMA 50 en 4h)': (X, i, s) => s * (X.c[i] - X.e800[i]) > 0,
  'Volume de la bougie > 1,5 × moyenne 20': (X, i) => X.v[i] > 1.5 * X.v20[i],
  'ADX 14 > 25 (tendance forte)': (X, i) => X.adx[i] > 25,
  'ADX 14 < 20 (pas de tendance)': (X, i) => X.adx[i] < 20,
  'RSI 14 dans le sens (> 50 achat)': (X, i, s) => s * (X.r14[i] - 50) > 0,
  'MACD (histogramme) dans le sens': (X, i, s) => s * X.macd[i] > 0,
  'Flux acheteur de la bougie dans le sens (> 55 %)': (X, i, s) => X.v[i] > 0 && s * (X.tb[i] / X.v[i] - 0.5) > 0.05,
  'Prix du bon côté du VWAP du jour': (X, i, s) => s * (X.c[i] - X.vwap[i]) > 0,
  'Supertrend (10, 3) dans le sens': (X, i, s) => X.st[i] === s,
  'Volatilité haute (ATR % au-dessus de sa médiane 10 j)': (X, i) => X.atrRank[i] > 0.5,
  'Volatilité basse (ATR % sous sa médiane 10 j)': (X, i) => X.atrRank[i] < 0.5,
  'Session Asie (00-08 h UTC)': (X, i) => X.t[i] % 86400 < 8 * 3600,
  'Session Europe (08-13 h UTC)': (X, i) => { const h = X.t[i] % 86400 / 3600; return h >= 8 && h < 13; },
  'Session États-Unis (13-21 h UTC)': (X, i) => { const h = X.t[i] % 86400 / 3600; return h >= 13 && h < 21; },
  'Hors week-end': (X, i) => { const d = new Date(X.t[i] * 1000).getUTCDay(); return d !== 0 && d !== 6; }
};
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} R <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
const fBp = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + (s.m * 1e4).toFixed(1)} pb` : '—'; };
module.exports = { load, exitLoop, mk, S_, NAMES, FILT };
if (require.main === module) main();
function main() {
const SER = fs.readdirSync(DIR).filter(f => /-15m\.csv$/.test(f)).map(f => { const X = load(f); process.stderr.write(X.sym + ' '); return X; }); process.stderr.write('\n');
const L = ['# Stratégies en 15 minutes : Bollinger, stratégies connues et filtres d’indicateurs\n',
  `Archives Binance spot 15m : ${SER.map(X => X.sym).join(', ')}, de janvier 2023 à novembre 2026. **Calibration : 2023-2024 ; vérification : 2025-2026.** R = résultat net de frais ÷ risque initial du trade (pour le momentum intrajournalier, ÷ 1 ATR). « pb » = résultat moyen par trade en points de base (0,01 %), frais compris. Script : \`study/strategie_15m.js\`.\n`];
const RES = {};
L.push('## 1. Les stratégies telles quelles\n', '| Stratégie | Frais 0,05 % par côté : 2023-2024 | 2025-2026 | moyenne par trade | Frais 0,02 % (ordres limites) : 2023-2024 | 2025-2026 | moyenne par trade |', '|---|---|---|---|---|---|---|');
for (const key of Object.keys(S_)) { const row = [];
  for (const cost of [0.0005, 0.0002]) { const T = [].concat(...SER.map(X => S_[key](X, cost).map(t => Object.assign({ X }, t)))); RES[key + cost] = T; row.push(fR(T.filter(t => t.tIn < SPLIT).map(t => t.R)), fR(T.filter(t => t.tIn >= SPLIT).map(t => t.R)), fBp(T.map(t => t.ret))); }
  L.push(`| ${NAMES[key]} | ${row.join(' | ')} |`); process.stderr.write(key + ' ');
}
/* filtres : sur les stratégies de cassure (frais 0,05 %) */
for (const key of ['B1', 'B2', 'D', 'T', 'O']) {
  const T = RES[key + 0.0005]; L.push(`\n## 2. Filtres sur « ${NAMES[key]} » (frais 0,05 %)\n`, '| Filtre (lu à la bougie d’entrée) | Trades gardés : 2023-2024 | 2025-2026 | Trades écartés : 2023-2024 | 2025-2026 |', '|---|---|---|---|---|',
    `| *Aucun* | ${fR(T.filter(t => t.tIn < SPLIT).map(t => t.R))} | ${fR(T.filter(t => t.tIn >= SPLIT).map(t => t.R))} | | |`);
  const sc = [];
  for (const [fn, f] of Object.entries(FILT)) { const K = T.filter(t => f(t.X, t.i, t.side)), D = T.filter(t => !f(t.X, t.i, t.side));
    const kc = S(K.filter(t => t.tIn < SPLIT).map(t => t.R)), kh = S(K.filter(t => t.tIn >= SPLIT).map(t => t.R)); sc.push({ fn, f, kc, kh });
    L.push(`| ${fn} | ${fR(K.filter(t => t.tIn < SPLIT).map(t => t.R))} | ${fR(K.filter(t => t.tIn >= SPLIT).map(t => t.R))} | ${fR(D.filter(t => t.tIn < SPLIT).map(t => t.R))} | ${fR(D.filter(t => t.tIn >= SPLIT).map(t => t.R))} |`); }
  /* combinaison des 2 meilleurs filtres choisis sur la calibration seulement */
  const top = sc.filter(x => x.kc.n >= 100).sort((a, b) => b.kc.m - a.kc.m).slice(0, 2);
  if (top.length === 2) { const K = T.filter(t => top[0].f(t.X, t.i, t.side) && top[1].f(t.X, t.i, t.side));
    L.push(`| **Les 2 meilleurs sur 2023-2024 : « ${top[0].fn} » + « ${top[1].fn} »** | ${fR(K.filter(t => t.tIn < SPLIT).map(t => t.R))} | **${fR(K.filter(t => t.tIn >= SPLIT).map(t => t.R))}** | | |`); }
}
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
}
