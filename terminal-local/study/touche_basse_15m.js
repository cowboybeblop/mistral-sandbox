/* Touche de la bande basse de Bollinger 20 × 2 en 15 min — phase 1 (observation, 2020-2023). Protocole : docs/TOUCHE_BASSE_15M_PROTOCOLE.md (figé avant le premier lancement).
   1. Toutes les « premières touches » (plus bas ≤ bande basse, aucune touche sur les 10 bougies d'avant), top 30 de chaque année.
   2. Ce qui suit (32 bougies) : rebond à la moyenne / continuation 1 ATR sous le plus bas / rien ; variations en ATR ; témoin au hasard.
   3. Valeur de tous les indicateurs du terminal à la clôture de la bougie de touche ; AUC rebonds contre continuations.
   4. Galerie de 100 touches (25 par année, au plus 3 par crypto) : page HTML, une carte par touche (graphique + panneau de contexte).
   Usage : node study/touche_basse_15m.js <dossier CSV 15m> <fichier JSON de sortie> <fichier HTML galerie> */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), U = require('./univers_top100.json');
const [DIR, OUTJ, OUTH] = process.argv.slice(2);
const Y0 = Date.UTC(2020, 0, 1) / 1000, Y1 = Date.UTC(2024, 0, 1) / 1000, H = 32, PRE = 60, POST = 40;
const nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
let seed = 20261214; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : 0.0003, TAKER = 0.001;
const yearOf = (t) => new Date(t * 1000).getUTCFullYear();

function load(sym) {
  const f = path.join(DIR, sym + '-15m.csv'); if (!fs.existsSync(f)) return null;
  const r = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] < Y1 + 86400 * 3);
  const m = { sym, t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]), v: r.map(x => x[5]), tb: r.map(x => x[6]) }; m.n = m.c.length; return m;
}
function agg(m, sec) {
  const t = [], o = [], h = [], l = [], c = [], v = []; for (let i = 0; i < m.n; i++) { const b = m.t[i] - m.t[i] % sec; if (!t.length || t[t.length - 1] !== b) { t.push(b); o.push(m.o[i]); h.push(m.h[i]); l.push(m.l[i]); c.push(m.c[i]); v.push(m.v[i]); } else { const k = t.length - 1; h[k] = Math.max(h[k], m.h[i]); l[k] = Math.min(l[k], m.l[i]); c[k] = m.c[i]; v[k] += m.v[i]; } }
  const X = { t, o, h, l, c, v, n: t.length, idx: new Map(t.map((x, i) => [x, i])) }; X.e200 = IND.ema(c, 200); X.bb = IND.bbands(c, 20, 2); X.rsi = IND.rsi(c, 14); X.st = IND.supertrend(h, l, c, 10, 3).dir;
  X.at = (ti) => { const b = ti + 900 - (ti + 900) % sec - sec, j = X.idx.get(b); return j === undefined ? -1 : j; }; return X;
}
function prep(m, btc) {
  const { h, l, c, v, t, o } = m;
  m.A = IND.atr(h, l, c, 14); m.bb = IND.bbands(c, 20, 2); m.e50 = IND.ema(c, 50); m.e200 = IND.ema(c, 200); m.rsi = IND.rsi(c, 14);
  m.srsi = IND.stochRsi(c, 14, 14, 3, 3); m.sto = IND.stoch(h, l, c, 14, 3, 3); m.macd = IND.macd(c, 12, 26, 9); m.cci = IND.cci(h, l, c, 20); m.wr = IND.willr(h, l, c, 14);
  m.roc = IND.roc(c, 10); m.ao = IND.ao(h, l); m.mfi = IND.mfi(h, l, c, v, 14); m.adx = IND.adx(h, l, c, 14); m.aroon = IND.aroon(h, l, 25); m.obv = IND.obv(c, v);
  m.cmf = IND.cmf(h, l, c, v, 20); m.force = IND.force(c, v, 13); m.vwap = IND.vwapDaily(t, h, l, c, v); m.st = IND.supertrend(h, l, c, 10, 3); m.psar = IND.psar(h, l, 0.02, 0.2);
  m.ichi = IND.ichimoku(h, l, c, 9, 26, 52, 26); m.kc = IND.keltner(h, l, c, 20, 2); m.dc = IND.donchian(h, l, 20); m.pv = IND.pivotsDaily(t, h, l, c); m.z = IND.zscore(c, 20); m.vs = IND.sma(v, 20);
  m.bwp = new Array(m.n).fill(null); { const bw = m.bb.bw; for (let i = 300; i < m.n; i++) { let b = 0, k = 0; for (let q = i - 250; q < i; q += 5) if (nn(bw[q])) { k++; if (bw[q] < bw[i]) b++; } m.bwp[i] = k ? b / k : null; } }
  m.zz = IND.zigzag(h, l, m.A.map(a => nn(a) ? 3 * a : null)).filter(p => !p.pending);
  const cs = m.c.map((_, i) => ({ o: o[i], h: h[i], l: l[i], c: c[i] })), endOf = (z) => { for (let j = z.f + 1; j < m.n; j++) if (z.dir > 0 ? c[j] < z.bot : c[j] > z.top) return j; return m.n; };
  m.zones = IND.fvgZones(cs, 0.3).concat(IND.orderBlocks(cs, 1.5)).map(z => Object.assign(z, { end: endOf(z) }));
  m.pat = {}; IND.patterns(m.c.map((_, i) => ({ open: o[i], high: h[i], low: l[i], close: c[i] }))).forEach(p => (m.pat[p.i] = m.pat[p.i] || []).push(p));
  m.vpcs = m.c.map((_, i) => ({ low: l[i], high: h[i], volume: v[i], tbv: m.tb[i] }));
  m.H1 = agg(m, 3600); m.H4 = agg(m, 14400);
  if (btc) { m.bi = t.map(x => { const j = btc.idx.get(x); return j === undefined ? -1 : j; });
    const la = IND.logret(c), lb = m.bi.map((j, i) => j > 0 && i > 0 && m.bi[i - 1] === j - 1 ? Math.log(btc.c[j] / btc.c[j - 1]) : 0); m.corr = IND.rollingCorr(la.map(x => nn(x) ? x : 0), lb, 96); }
  return m;
}
const sess = (t) => { const hr = new Date(t * 1000).getUTCHours(); return hr < 8 ? 'Asie' : hr < 13 ? 'Europe' : hr < 21 ? 'États-Unis' : 'soir'; };
const JOURS = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];
/* tous les indicateurs à la clôture de la bougie i (rien après i) */
function feat(m, i, btc) {
  const { h, l, c, o, v, t } = m, A = m.A[i], F = {}, rng = h[i] - l[i];
  const minOf = (arr, a, b) => { let x = Infinity; for (let q = a; q <= b; q++) if (nn(arr[q])) x = Math.min(x, arr[q]); return x; };
  // bougie
  F.corps_atr = (c[i] - o[i]) / A; F.meche_basse = rng > 0 ? (Math.min(o[i], c[i]) - l[i]) / rng : 0; F.meche_haute = rng > 0 ? (h[i] - Math.max(o[i], c[i])) / rng : 0; F.taille_atr = rng / A;
  F.depasse_atr = (m.bb.lo[i] - l[i]) / A; F.cloture_hors = c[i] < m.bb.lo[i] ? 1 : 0; F.pb = m.bb.pb[i];
  const pats = (m.pat[i] || []); F.chandelier = pats.length ? pats.map(p => p.name + (p.dir > 0 ? ' ↑' : p.dir < 0 ? ' ↓' : '')).join(', ') : 'aucun'; F.chand_hausse = pats.some(p => p.dir > 0) ? 1 : 0;
  F.baisse_bougies = 0; for (let q = i; q > i - 12 && c[q] < o[q]; q--) F.baisse_bougies++;
  // tendance
  F.dist_e200 = (c[i] - m.e200[i]) / A; F.dist_e50 = (c[i] - m.e50[i]) / A; F.e50_sur_e200 = m.e50[i] > m.e200[i] ? 1 : 0; F.pente_e200 = (m.e200[i] - m.e200[i - 20]) / A;
  F.pente_moy = (m.bb.mid[i] - m.bb.mid[i - 10]) / A; F.supertrend = m.st.dir[i]; F.psar_dessous = m.psar[i] < c[i] ? 1 : 0;
  const sA = m.ichi.spanA[i], sB = m.ichi.spanB[i]; F.ichimoku = !nn(sA) || !nn(sB) ? 'nd' : c[i] > Math.max(sA, sB) ? 'au-dessus du nuage' : c[i] < Math.min(sA, sB) ? 'sous le nuage' : 'dans le nuage';
  F.tenkan_kijun = m.ichi.tenkan[i] > m.ichi.kijun[i] ? 1 : 0; F.adx = m.adx.adx[i]; F.di_diff = m.adx.pdi[i] - m.adx.mdi[i]; F.aroon_up = m.aroon.up[i]; F.aroon_dn = m.aroon.dn[i];
  F.var_24h = 100 * (c[i] / c[i - 96] - 1); F.var_7j = i >= 672 ? 100 * (c[i] / c[i - 672] - 1) : null; F.var_4h = 100 * (c[i] / c[i - 16] - 1);
  // momentum
  F.rsi = m.rsi[i]; F.srsi_k = m.srsi.k[i]; F.srsi_d = m.srsi.d[i]; F.stoch_k = m.sto.k[i]; F.macd_hist = m.macd.hist[i] / A; F.macd_ligne = m.macd.line[i] / A; F.macd_hist_monte = m.macd.hist[i] > m.macd.hist[i - 1] ? 1 : 0;
  F.cci = m.cci[i]; F.willr = m.wr[i]; F.roc10 = m.roc[i]; F.ao = m.ao[i] / A; F.mfi = m.mfi[i]; F.zscore = m.z[i];
  F.div_rsi = (l[i] <= minOf(l, i - 20, i - 1) && m.rsi[i] > minOf(m.rsi, i - 20, i - 1) + 3) ? 1 : 0;
  F.nouveau_bas_20 = l[i] <= minOf(l, i - 20, i - 1) ? 1 : 0; F.nouveau_bas_100 = l[i] <= minOf(l, i - 100, i - 1) ? 1 : 0;
  // volatilité
  F.atr_pct = 100 * A / c[i]; F.largeur_bb_centile = m.bwp[i]; F.sous_keltner = l[i] < m.kc.lo[i] ? 1 : 0; F.cloture_sous_keltner = c[i] < m.kc.lo[i] ? 1 : 0;
  F.donchian_pos = (c[i] - m.dc.lo[i]) / (m.dc.up[i] - m.dc.lo[i]);
  F.touches_50 = 0; for (let q = i - 50; q < i; q++) if (l[q] <= m.bb.lo[q]) F.touches_50++;
  F.touches_haut_20 = 0; for (let q = i - 20; q < i; q++) if (h[q] >= m.bb.up[q]) F.touches_haut_20++;
  F.bougies_depuis_haut = 0; for (let q = i - 1; q > i - 200; q--) { if (h[q] >= m.bb.up[q]) break; F.bougies_depuis_haut++; }
  // volume
  F.vol_rel = v[i] / m.vs[i]; F.part_acheteurs = v[i] > 0 ? m.tb[i] / v[i] : 0.5; F.cmf = m.cmf[i]; F.obv_pente = (m.obv[i] - m.obv[i - 20]) / (m.vs[i] * 20);
  F.force = m.force[i] > 0 ? 1 : 0; F.dist_vwap = (c[i] - m.vwap[i]) / A;
  let d4 = 0, v4 = 0; for (let q = i - 3; q <= i; q++) { d4 += 2 * m.tb[q] - v[q]; v4 += v[q]; } F.delta_4 = v4 ? d4 / v4 : 0;
  // structure
  F.pivot = c[i] < m.pv.S2[i] ? 'sous S2' : c[i] < m.pv.S1[i] ? 'S2-S1' : c[i] < m.pv.P[i] ? 'S1-P' : c[i] < m.pv.R1[i] ? 'P-R1' : 'au-dessus de R1';
  F.dist_S1 = (l[i] - m.pv.S1[i]) / A;
  const vp = IND.volumeProfile(m.vpcs, i - 99, i, 40, 0.7); F.profil = !vp ? 'nd' : c[i] < vp.val ? 'sous la zone de valeur' : c[i] > vp.vah ? 'au-dessus de la zone de valeur' : 'dans la zone de valeur'; F.dist_poc = vp ? (c[i] - vp.poc) / A : null;
  let leg = null; for (let q = m.zz.length - 1; q >= 1; q--) if (m.zz[q].conf <= i) { leg = { a: m.zz[q - 1], b: m.zz[q] }; break; }
  F.jambe = leg ? (leg.b.type === 'L' ? 'baissière' : 'haussière') : 'nd'; F.fib_pos = leg ? IND.fibPosition(leg.a.price, leg.b.price, c[i]) : null;
  F.fvg_ob_haussier = m.zones.some(z => z.dir > 0 && z.f < i && z.end >= i && z.f > i - 300 && l[i] <= z.top && h[i] >= z.bot) ? 1 : 0;
  F.fvg_ob_baissier_dessus = m.zones.some(z => z.dir < 0 && z.f < i && z.end > i && z.f > i - 300 && z.bot > c[i] && z.bot - c[i] < 3 * A) ? 1 : 0;
  // multi-unités de temps (dernière bougie close)
  for (const [k, X] of [['h1', m.H1], ['h4', m.H4]]) { const j = X.at(t[i]); F[k + '_pb'] = j >= 0 ? X.bb.pb[j] : null; F[k + '_rsi'] = j >= 0 ? X.rsi[j] : null; F[k + '_sur_e200'] = j >= 0 && nn(X.e200[j]) ? (X.c[j] > X.e200[j] ? 1 : 0) : null; F[k + '_supertrend'] = j >= 0 ? X.st[j] : null; }
  // BTC
  const bj = m.bi ? m.bi[i] : -1;
  if (m.sym === 'BTCUSDT' || bj < 0) { F.btc_pb = null; F.btc_24h = null; F.btc_touche = null; F.corr_btc = null; }
  else { F.btc_pb = btc.bb.pb[bj]; F.btc_24h = 100 * (btc.c[bj] / btc.c[bj - 96] - 1); F.btc_touche = btc.l[bj] <= btc.bb.lo[bj] ? 1 : 0; F.btc_rsi = btc.rsi[bj]; F.corr_btc = m.corr[i]; }
  F.seance = sess(t[i]); F.jour = JOURS[new Date(t[i] * 1000).getUTCDay()]; F.weekend = /sam|dim/.test(F.jour) ? 1 : 0;
  return F;
}
/* ce qui suit, depuis la clôture de i */
function suite(m, i, rk) {
  const A = m.A[i], c0 = m.c[i], tgt = m.bb.mid[i], stp = m.l[i] - A; let issue = 'rien', jx = Math.min(m.n - 1, i + H), x = m.c[jx];
  for (let j = i + 1; j <= i + H && j < m.n; j++) { const up = m.h[j] >= tgt, dn = m.l[j] <= stp; if (dn) { issue = 'continuation'; jx = j; x = stp; break; } if (up) { issue = 'rebond'; jx = j; x = tgt; break; } }
  let mfe = 0, mae = 0; for (let q = 1; q <= H && i + q < m.n; q++) { mfe = Math.max(mfe, (m.h[i + q] - c0) / A); mae = Math.max(mae, (c0 - m.l[i + q]) / A); }
  const fee = 2 * (TAKER + slip(rk)) * c0 / A, f = (k) => i + k < m.n ? (m.c[i + k] - c0) / A : null;
  const risk = (c0 - stp) / A, Rb = ((x - c0) / A - fee) / risk;   // achat naïf à la clôture : objectif la moyenne, stop 1 ATR sous le plus bas, 32 bougies max
  return { issue, jx, x, tgt, stp, mfe, mae, fee, f4: f(4), f16: f(16), f32: f(H), Rnaif: Rb, Rbrut: ((x - c0) / A) / risk, cible_atr: (tgt - c0) / A, risque_atr: risk };
}
/* ---------- passe 1 : toutes les touches ---------- */
const syms = Array.from(new Set(['BTCUSDT'].concat(...['2020', '2021', '2022', '2023'].map(y => U[y].slice(0, 30)))));
const btc = prep(load('BTCUSDT'), null); btc.idx = new Map(btc.t.map((x, i) => [x, i]));
const ALL = [], RND = [];
const firstTouch = (m, i) => { if (!(m.l[i] <= m.bb.lo[i])) return false; for (let q = i - 10; q < i; q++) if (m.l[q] <= m.bb.lo[q]) return false; return true; };
function scan(m, keepFor) {
  const out = [];
  for (let i = 800; i < m.n - H - 1; i++) {
    const t = m.t[i]; if (t < Y0 || t >= Y1 || !(m.A[i] > 0) || !nn(m.bb.lo[i])) continue; const rk = rankOf(m.sym, t); if (!rk || rk > 30) continue;
    if (firstTouch(m, i)) { const e = Object.assign({ sym: m.sym, i, t, an: yearOf(t), rk }, suite(m, i, rk)); e.F = feat(m, i, btc); out.push(e); }
    else if (rnd() < 0.02 && !(m.l[i] <= m.bb.lo[i])) { const s = suite(m, i, rk); RND.push({ sym: m.sym, t, an: yearOf(t), f4: s.f4, f16: s.f16, f32: s.f32, mfe: s.mfe, mae: s.mae, fee: s.fee }); }
  }
  return out;
}
const t0 = Date.now();
for (const s of syms) { const m = s === 'BTCUSDT' ? btc : load(s); if (!m || m.n < 2000) continue; if (s !== 'BTCUSDT') prep(m, btc); const z = scan(m); z.forEach(e => ALL.push(e)); process.stderr.write(`${s} ${z.length} · `); }
process.stderr.write(`\n${ALL.length} touches, ${RND.length} témoins, ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
/* ---------- tirage de la galerie ---------- */
const order = ALL.map((e, k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).map(x => ALL[x[1]]), perY = {}, perS = {}, GAL = [];
for (const e of order) { if ((perY[e.an] || 0) >= 25 || (perS[e.sym] || 0) >= 3) continue; perY[e.an] = (perY[e.an] || 0) + 1; perS[e.sym] = (perS[e.sym] || 0) + 1; GAL.push(e); if (GAL.length === 100) break; }
GAL.sort((a, b) => a.t - b.t); GAL.forEach((e, k) => { e.num = k + 1; });
/* ---------- sauvegarde légère pour l'analyse ---------- */
fs.writeFileSync(OUTJ, JSON.stringify({ touches: ALL.map(e => Object.assign({}, e, { jx: undefined })), temoins: RND, galerie: GAL.map(e => e.sym + '@' + e.t) }));
/* ---------- passe 2 : dessins ---------- */
const fmtP = (v) => !nn(v) ? '—' : v >= 1000 ? v.toFixed(1) : v >= 10 ? v.toFixed(2) : v >= 1 ? v.toFixed(4) : v.toPrecision(4);
const dt = (s) => new Date(s * 1000).toISOString().slice(0, 16).replace('T', ' ');
const f1 = (x, d = 1) => nn(x) ? (+x).toFixed(d) : '—', pc = (x) => nn(x) ? Math.round(100 * x) + ' %' : '—', yn = (x) => x === 1 ? 'oui' : x === 0 ? 'non' : '—';
function chart(m, e) {
  const i = e.i, a = i - PRE, b = Math.min(m.n - 1, i + POST), N = b - a + 1, W = 1180, padR = 62, bw = (W - padR) / N, X = (q) => (q - a + 0.5) * bw;
  const PY = [24, 640], VY = [652, 752], RY = [764, 864], MY = [876, 966], HT = 980;
  let lo = Infinity, hi = -Infinity; for (let q = a; q <= b; q++) { lo = Math.min(lo, m.l[q]); hi = Math.max(hi, m.h[q]); } for (let q = i - 10; q <= Math.min(b, i + 10); q++) { lo = Math.min(lo, m.bb.lo[q]); hi = Math.max(hi, m.bb.up[q]); }
  const pad = (hi - lo) * 0.05; lo -= pad; hi += pad; const Y = (v) => PY[0] + (hi - v) / (hi - lo) * (PY[1] - PY[0]);
  const g = []; const line = (arr, col, w, dash, ys, Yf, op) => { let d = '', pen = false; for (let q = a; q <= b; q++) { const val = arr[q]; if (!nn(val)) { pen = false; continue; } const y = Yf(val); d += (pen ? 'L' : 'M') + X(q).toFixed(1) + ',' + y.toFixed(1); pen = true; } g.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} ${op ? `opacity="${op}"` : ''} clip-path="url(#cp${ys})"/>`); };
  g.push(`<defs><clipPath id="cpP"><rect x="0" y="${PY[0]}" width="${W - padR}" height="${PY[1] - PY[0]}"/></clipPath><clipPath id="cpV"><rect x="0" y="${VY[0]}" width="${W - padR}" height="${VY[1] - VY[0]}"/></clipPath><clipPath id="cpR"><rect x="0" y="${RY[0]}" width="${W - padR}" height="${RY[1] - RY[0]}"/></clipPath><clipPath id="cpM"><rect x="0" y="${MY[0]}" width="${W - padR}" height="${MY[1] - MY[0]}"/></clipPath></defs>`);
  g.push(`<rect x="${X(i + 0.5)}" y="0" width="${W - padR - X(i + 0.5)}" height="${HT}" fill="#ffffff07"/><text x="${X(i + 0.5) + 6}" y="16" fill="#8a93a6" font-size="11">APRÈS LA TOUCHE</text><text x="6" y="16" fill="#8a93a6" font-size="11">AVANT</text>`);
  for (const [y0, y1] of [PY, VY, RY, MY]) g.push(`<rect x="0" y="${y0}" width="${W - padR}" height="${y1 - y0}" fill="none" stroke="#2a2e39"/>`);
  // Bollinger : remplissage + bandes
  { let up = '', dn = ''; for (let q = a; q <= b; q++) { if (!nn(m.bb.up[q])) continue; up += (up ? 'L' : 'M') + X(q).toFixed(1) + ',' + Y(m.bb.up[q]).toFixed(1); } for (let q = b; q >= a; q--) if (nn(m.bb.lo[q])) dn += 'L' + X(q).toFixed(1) + ',' + Y(m.bb.lo[q]).toFixed(1); g.push(`<path d="${up}${dn}Z" fill="#2962ff14" clip-path="url(#cpP)"/>`); }
  line(m.bb.up, '#2962ff', 1.3, null, 'P', Y); line(m.bb.lo, '#2962ff', 1.6, null, 'P', Y); line(m.bb.mid, '#ff6d00aa', 1, '4 3', 'P', Y);
  line(m.e50, '#00bcd4', 1.1, null, 'P', Y); line(m.e200, '#ffa726', 1.4, null, 'P', Y);
  { const vw = m.vwap.map((x, q) => q > 0 && Math.floor(m.t[q] / 86400) !== Math.floor(m.t[q - 1] / 86400) ? null : x); line(vw, '#e040fb', 1, '2 2', 'P', Y); }
  { const su = m.st.line.map((x, q) => m.st.dir[q] > 0 ? x : null), sd = m.st.line.map((x, q) => m.st.dir[q] < 0 ? x : null); line(su, '#26a69a', 1.2, null, 'P', Y, 0.8); line(sd, '#ef5350', 1.2, null, 'P', Y, 0.8); }
  // pivots journaliers (valeurs au moment de la touche)
  for (const [k, col] of [['P', '#9e9e9e'], ['S1', '#80cbc4'], ['S2', '#4db6ac'], ['R1', '#ef9a9a']]) { const val = m.pv[k][i]; if (nn(val) && val > lo && val < hi) g.push(`<line x1="${X(a)}" x2="${W - padR}" y1="${Y(val)}" y2="${Y(val)}" stroke="${col}" stroke-width="0.8" stroke-dasharray="1 4"/><text x="${W - padR + 3}" y="${Y(val) + 4}" fill="${col}" font-size="10">${k}</text>`); }
  // FVG / OB actifs à la touche
  for (const z of m.zones) { if (!(z.f <= i && z.end > i && z.f > i - 300)) continue; const zt = Math.min(z.top, hi), zb = Math.max(z.bot, lo); if (zt <= zb) continue; const x0 = X(Math.max(z.f, a)) , x1 = X(Math.min(z.end, b)); const col = z.dir > 0 ? '38,166,154' : '239,83,80';
    g.push(`<rect x="${x0}" y="${Y(zt)}" width="${Math.max(2, x1 - x0)}" height="${Math.max(1, Y(zb) - Y(zt))}" fill="rgba(${col},0.13)" stroke="rgba(${col},0.55)" stroke-width="0.7" clip-path="url(#cpP)"/><text x="${x0 + 2}" y="${Y(zt) + 10}" fill="rgba(${col},0.9)" font-size="9" clip-path="url(#cpP)">${z.kind}</text>`); }
  // Fibonacci de la dernière jambe ZigZag (3 ATR) confirmée à la touche
  { let leg = null; for (let q = m.zz.length - 1; q >= 1; q--) if (m.zz[q].conf <= i) { leg = { a: m.zz[q - 1], b: m.zz[q] }; break; }
    if (leg) { const xa = X(Math.max(a, leg.a.i)), xb = X(Math.max(a, leg.b.i)); g.push(`<line x1="${xa}" x2="${xb}" y1="${Y(leg.a.price)}" y2="${Y(leg.b.price)}" stroke="#fff59d" stroke-width="0.8" stroke-dasharray="3 3" clip-path="url(#cpP)"/>`);
      for (const r of [0.382, 0.5, 0.618, 0.786]) { const val = leg.b.price - (leg.b.price - leg.a.price) * r; if (val > lo && val < hi) g.push(`<line x1="${xb}" x2="${X(i)}" y1="${Y(val)}" y2="${Y(val)}" stroke="#fff59d" stroke-width="0.6" opacity="0.55"/><text x="${xb + 2}" y="${Y(val) - 2}" fill="#fff59d" opacity="0.7" font-size="9">${r}</text>`); } } }
  // bougies
  for (let q = a; q <= b; q++) { const up = m.c[q] >= m.o[q], col = q === i ? '#ffd600' : up ? '#26a69a' : '#ef5350', x = X(q), y0 = Y(Math.max(m.o[q], m.c[q])), y1 = Y(Math.min(m.o[q], m.c[q]));
    g.push(`<line x1="${x}" x2="${x}" y1="${Y(m.h[q])}" y2="${Y(m.l[q])}" stroke="${col}"/><rect x="${x - bw * 0.36}" y="${y0}" width="${bw * 0.72}" height="${Math.max(1, y1 - y0)}" fill="${col}"/>`); }
  g.push(`<line x1="${X(i)}" x2="${X(i)}" y1="0" y2="${HT}" stroke="#ffd60066" stroke-dasharray="3 3"/><text x="${X(i)}" y="${Y(m.l[i]) + 20}" fill="#ffd600" font-size="15" text-anchor="middle">▲</text>`);
  // repères de l'issue (après la touche)
  const xe = X(Math.min(b, i + H)); g.push(`<line x1="${X(i)}" x2="${xe}" y1="${Y(e.tgt)}" y2="${Y(e.tgt)}" stroke="#66bb6a" stroke-dasharray="6 3" stroke-width="1.2"/><text x="${xe + 3}" y="${Y(e.tgt) - 3}" fill="#66bb6a" font-size="10">moyenne</text>`);
  if (e.stp > lo) g.push(`<line x1="${X(i)}" x2="${xe}" y1="${Y(e.stp)}" y2="${Y(e.stp)}" stroke="#ef5350" stroke-dasharray="6 3" stroke-width="1.2"/><text x="${xe + 3}" y="${Y(e.stp) + 11}" fill="#ef5350" font-size="10">−1 ATR</text>`);
  // échelle de prix
  for (let k = 0; k <= 5; k++) { const val = lo + (hi - lo) * k / 5; g.push(`<text x="${W - padR + 3}" y="${Y(val) + 4}" fill="#5d6575" font-size="10">${fmtP(val)}</text>`); }
  // volume
  { let vmax = 0; for (let q = a; q <= b; q++) vmax = Math.max(vmax, m.v[q]); const Yv = (x) => VY[1] - x / vmax * (VY[1] - VY[0] - 4);
    for (let q = a; q <= b; q++) { const buy = m.v[q] > 0 ? m.tb[q] / m.v[q] : 0.5, col = q === i ? '#ffd600' : buy >= 0.5 ? '#26a69a' : '#ef5350'; g.push(`<rect x="${X(q) - bw * 0.36}" y="${Yv(m.v[q])}" width="${bw * 0.72}" height="${VY[1] - Yv(m.v[q])}" fill="${col}" opacity="${0.35 + 0.6 * Math.abs(buy - 0.5) * 2}"/>`); }
    line(m.vs, '#b0bec5', 1, null, 'V', Yv); g.push(`<text x="4" y="${VY[0] + 11}" fill="#8a93a6" font-size="10">Volume (vert = majorité acheteuse) · moyenne 20</text>`); }
  // RSI + Stoch RSI
  { const Yr = (x) => RY[1] - x / 100 * (RY[1] - RY[0]); for (const lv of [30, 50, 70]) g.push(`<line x1="0" x2="${W - padR}" y1="${Yr(lv)}" y2="${Yr(lv)}" stroke="#363a45" stroke-dasharray="2 3"/><text x="${W - padR + 3}" y="${Yr(lv) + 4}" fill="#5d6575" font-size="10">${lv}</text>`);
    line(m.srsi.k, '#90a4ae', 0.9, null, 'R', Yr, 0.6); line(m.rsi, '#b388ff', 1.4, null, 'R', Yr); g.push(`<text x="4" y="${RY[0] + 11}" fill="#b388ff" font-size="10">RSI 14</text><text x="52" y="${RY[0] + 11}" fill="#90a4ae" font-size="10">Stoch RSI</text>`); }
  // MACD
  { let mx = 0; for (let q = a; q <= b; q++) for (const s of [m.macd.line, m.macd.signal, m.macd.hist]) if (nn(s[q])) mx = Math.max(mx, Math.abs(s[q])); const mid = (MY[0] + MY[1]) / 2, Ym = (x) => mid - x / (mx || 1) * (MY[1] - MY[0]) / 2 * 0.92;
    for (let q = a; q <= b; q++) { const hv = m.macd.hist[q]; if (!nn(hv)) continue; g.push(`<rect x="${X(q) - bw * 0.3}" y="${Math.min(Ym(hv), mid)}" width="${bw * 0.6}" height="${Math.abs(Ym(hv) - mid)}" fill="${hv >= 0 ? (hv >= (m.macd.hist[q - 1] || 0) ? '#26a69a' : '#b2dfdb') : (hv <= (m.macd.hist[q - 1] || 0) ? '#ef5350' : '#ffcdd2')}" opacity="0.8"/>`); }
    line(m.macd.line, '#2962ff', 1.2, null, 'M', Ym); line(m.macd.signal, '#ff6d00', 1.2, null, 'M', Ym); g.push(`<text x="4" y="${MY[0] + 11}" fill="#8a93a6" font-size="10">MACD 12 26 9</text>`); }
  // heures
  for (let q = a; q <= b; q += 16) g.push(`<text x="${X(q)}" y="${HT - 1}" fill="#5d6575" font-size="9" text-anchor="middle">${dt(m.t[q]).slice(5)}</text>`);
  return `<svg viewBox="0 0 ${W} ${HT + 4}" width="${W}" height="${HT + 4}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${HT + 4}" fill="#131722"/>${g.join('')}</svg>`;
}
function panel(e) {
  const F = e.F, row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`, sec = (t) => `<tr><th colspan="2">${t}</th></tr>`;
  return `<table>${sec('Bougie de touche')}${row('Corps', f1(F.corps_atr, 2) + ' ATR ' + (F.corps_atr >= 0 ? '(verte)' : '(rouge)'))}${row('Mèche basse / haute', pc(F.meche_basse) + ' / ' + pc(F.meche_haute))}${row('Taille', f1(F.taille_atr, 2) + ' ATR')}
${row('Sous la bande de', f1(F.depasse_atr, 2) + ' ATR')}${row('Clôture sous la bande', yn(F.cloture_hors))}${row('%B à la clôture', f1(F.pb, 2))}${row('Chandelier', F.chandelier)}${row('Bougies rouges d’affilée', F.baisse_bougies)}
${sec('Tendance')}${row('Écart EMA 200 / EMA 50', f1(F.dist_e200) + ' / ' + f1(F.dist_e50) + ' ATR')}${row('EMA 50 > EMA 200', yn(F.e50_sur_e200))}${row('Pente EMA 200 (20 b.)', f1(F.pente_e200, 2) + ' ATR')}${row('Pente moyenne BB (10 b.)', f1(F.pente_moy, 2) + ' ATR')}
${row('Supertrend', F.supertrend > 0 ? 'haussier' : 'baissier')}${row('PSAR sous le prix', yn(F.psar_dessous))}${row('Ichimoku', F.ichimoku + (F.tenkan_kijun ? ', tenkan > kijun' : ', tenkan < kijun'))}${row('ADX / +DI−−DI', f1(F.adx) + ' / ' + f1(F.di_diff))}${row('Aroon haut / bas', f1(F.aroon_up, 0) + ' / ' + f1(F.aroon_dn, 0))}
${row('Variation 4 h / 24 h / 7 j', f1(F.var_4h) + ' / ' + f1(F.var_24h) + ' / ' + f1(F.var_7j) + ' %')}
${sec('Momentum')}${row('RSI 14', f1(F.rsi))}${row('Stoch RSI K / D', f1(F.srsi_k, 0) + ' / ' + f1(F.srsi_d, 0))}${row('Stoch 14 K', f1(F.stoch_k, 0))}${row('MACD ligne / hist.', f1(F.macd_ligne, 2) + ' / ' + f1(F.macd_hist, 2) + ' ATR ' + (F.macd_hist_monte ? '↗' : '↘'))}
${row('CCI 20 / Williams %R', f1(F.cci, 0) + ' / ' + f1(F.willr, 0))}${row('ROC 10 / AO', f1(F.roc10, 2) + ' % / ' + f1(F.ao, 2) + ' ATR')}${row('MFI 14 / z-score 20', f1(F.mfi, 0) + ' / ' + f1(F.zscore, 2))}${row('Divergence RSI haussière', yn(F.div_rsi))}${row('Nouveau plus bas 20 / 100', yn(F.nouveau_bas_20) + ' / ' + yn(F.nouveau_bas_100))}
${sec('Volatilité')}${row('ATR', f1(F.atr_pct, 2) + ' % du prix')}${row('Largeur BB (centile 250)', pc(F.largeur_bb_centile))}${row('Sous Keltner (mèche / clôture)', yn(F.sous_keltner) + ' / ' + yn(F.cloture_sous_keltner))}${row('Position Donchian 20', pc(F.donchian_pos))}
${row('Touches basses (50 b.) / hautes (20 b.)', F.touches_50 + ' / ' + F.touches_haut_20)}${row('Bougies depuis la bande haute', F.bougies_depuis_haut >= 199 ? '≥ 200' : F.bougies_depuis_haut)}
${sec('Volume')}${row('Volume / moyenne 20', f1(F.vol_rel, 2) + ' ×')}${row('Part acheteuse (bougie / 4 b.)', pc(F.part_acheteurs) + ' / delta ' + f1(F.delta_4, 2))}${row('CMF 20 / pente OBV', f1(F.cmf, 2) + ' / ' + f1(F.obv_pente, 2))}${row('Écart au VWAP du jour', f1(F.dist_vwap) + ' ATR')}
${sec('Structure')}${row('Pivots du jour', F.pivot)}${row('Profil de volume 100 b.', F.profil + ' (POC ' + f1(F.dist_poc) + ' ATR)')}${row('Dernière jambe ZigZag', F.jambe + ', Fibo ' + f1(F.fib_pos, 2))}${row('Dans un FVG / OB haussier', yn(F.fvg_ob_haussier))}${row('FVG / OB baissier < 3 ATR au-dessus', yn(F.fvg_ob_baissier_dessus))}
${sec('Contexte')}${row('1h : %B / RSI / > EMA 200', f1(F.h1_pb, 2) + ' / ' + f1(F.h1_rsi, 0) + ' / ' + yn(F.h1_sur_e200))}${row('4h : %B / RSI / > EMA 200', f1(F.h4_pb, 2) + ' / ' + f1(F.h4_rsi, 0) + ' / ' + yn(F.h4_sur_e200))}
${row('BTC : %B / 24 h / touche aussi', f1(F.btc_pb, 2) + ' / ' + f1(F.btc_24h) + ' % / ' + yn(F.btc_touche))}${row('Corrélation BTC (24 h)', f1(F.corr_btc, 2))}${row('Séance / jour', F.seance + ' / ' + F.jour)}
${sec('Ce qui a suivi (8 h)')}${row('Issue', `<b class="${e.issue}">${e.issue}</b>`)}${row('Moyenne à / risque', f1(e.cible_atr, 2) + ' / ' + f1(e.risque_atr, 2) + ' ATR')}${row('+1 h / +4 h / +8 h', f1(e.f4, 1) + ' / ' + f1(e.f16, 1) + ' / ' + f1(e.f32, 1) + ' ATR')}${row('Plus haut / plus bas après', '+' + f1(e.mfe, 1) + ' / −' + f1(e.mae, 1) + ' ATR')}${row('Frais aller-retour', f1(e.fee, 2) + ' ATR')}</table>`;
}
const cards = [];
const bySym = {}; GAL.forEach(e => (bySym[e.sym] = bySym[e.sym] || []).push(e));
for (const s of Object.keys(bySym)) { const m = s === 'BTCUSDT' ? btc : prep(load(s), btc); for (const e of bySym[s]) cards[e.num - 1] = `<div class="card" id="c${e.num}"><div class="hd"><b>#${e.num}</b> · ${s.replace('USDT', '')} · ${dt(e.t)} UTC (bougie 15 min) · rang ${e.rk} · issue : <b class="${e.issue}">${e.issue}</b></div><div class="bd">${chart(m, e)}<div class="pn">${panel(e)}</div></div></div>`; }
const css = `body{background:#0b0e14;color:#d1d4dc;font:12px system-ui,sans-serif;margin:0}.card{width:1580px;padding:6px;box-sizing:border-box;margin-bottom:8px}.hd{font-size:15px;padding:4px 2px 6px}.bd{display:flex;gap:6px}.pn{width:388px;font-size:11.3px}
table{border-collapse:collapse;width:100%}td{padding:0.5px 3px;border-bottom:1px solid #1e222d}td:first-child{color:#8a93a6}th{text-align:left;color:#ffd600;padding:3px 3px 1px;font-size:11.5px}.rebond{color:#66bb6a}.continuation{color:#ef5350}.rien{color:#9e9e9e}`;
fs.writeFileSync(OUTH, `<!doctype html><meta charset="utf-8"><title>Touches de la bande basse 15 min</title><style>${css}</style><div style="padding:8px;font-size:13px">100 premières touches de la bande basse de Bollinger 20 × 2 (bougies 15 min, top 30, 2020-2023, tirage au hasard). Graphique : Bollinger 20×2 (bleu, moyenne orange pointillée), EMA 50 (cyan), EMA 200 (orange), VWAP du jour (violet pointillé), Supertrend (vert / rouge), pivots du jour, FVG / OB actifs, Fibonacci de la dernière jambe (jaune). Bougie jaune = touche ; à droite du trait = après. Repères : moyenne (rebond) et −1 ATR sous le plus bas (continuation).</div>${cards.join('')}`);
process.stderr.write(`galerie : ${GAL.length} cartes → ${OUTH}\n`);
