/* Étude des mouvements en 15 minutes — phase 1 (observation). Protocole : docs/M15_PROTOCOLE.md (figé avant le premier lancement).
   Bougies 15 min (agrégées des archives 5 min), top 30 de chaque année, 2020-2023 SEULEMENT.
   Moments : 1. mouvements (1000 + 1000) contre faux départs et hasard · 2. bougies fortes · 3. motifs de vagues confirmés contre placebo
             4. focus ABCD (confirmé, en devenir avec ordre limite contre placebo de rapport, en 15m / 1h / 4h) et triangles · 5. galeries.
   Une crypto à la fois (mémoire). Usage : node study/m15_observation.js <dossier CSV 15m> <dossier docs> <dossier galeries> */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), ZC = require('../app/zones_calc.js'), U = require('./univers_top100.json');
const [DIR, DOCS, GAL] = process.argv.slice(2);
const Y0 = Date.UTC(2020, 0, 1) / 1000, Y1 = Date.UTC(2024, 0, 1) / 1000, LOAD0 = Date.UTC(2019, 5, 1) / 1000, LOAD1 = Date.UTC(2024, 1, 1) / 1000;
const nn = (v) => v !== null && v !== undefined && Number.isFinite(v), TOL = 0.10, ZZW = 3;
let seed = 20261213; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = (Z, n) => { const z = Z.slice(), o = []; while (o.length < n && z.length) o.push(z.splice(Math.floor(rnd() * z.length), 1)[0]); return o; };
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005, TAKER = 0.001, MAKER = 0.0008;
const inObs = (t) => t >= Y0 && t < Y1;

function readCsv(f) { const r = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[0] >= LOAD0 && x[0] < LOAD1 && x[4] > 0); return r; }
function agg(m, sec) {   // bougies plus longues (1h, 4h) à partir des 15 min ; t = ouverture
  const t = [], o = [], h = [], l = [], c = [], v = []; for (let i = 0; i < m.n; i++) { const b = m.t[i] - m.t[i] % sec; if (!t.length || t[t.length - 1] !== b) { t.push(b); o.push(m.o[i]); h.push(m.h[i]); l.push(m.l[i]); c.push(m.c[i]); v.push(m.v[i]); } else { const k = t.length - 1; h[k] = Math.max(h[k], m.h[i]); l[k] = Math.min(l[k], m.l[i]); c[k] = m.c[i]; v[k] += m.v[i]; } }
  return { t, o, h, l, c, v, n: t.length, sec, idx: new Map(t.map((x, i) => [x, i])) };
}
function prep(rows, sym) {
  const m = { sym, t: rows.map(x => x[0]), o: rows.map(x => x[1]), h: rows.map(x => x[2]), l: rows.map(x => x[3]), c: rows.map(x => x[4]), v: rows.map(x => x[5]), tb: rows.map(x => x[6]) }; m.n = m.c.length;
  const { h, l, c, v, t } = m; m.A = IND.atr(h, l, c, 14); m.e200 = IND.ema(c, 200); m.e50 = IND.ema(c, 50); m.bb = IND.bbands(c, 20, 2); m.rsi = IND.rsi(c, 14); m.vs = IND.sma(v, 20);
  m.adx = IND.adx(h, l, c, 14).adx; m.st = IND.supertrend(h, l, c, 10, 3).dir; m.ichi = IND.ichimoku(h, l, c, 9, 26, 52, 26); m.pd = IND.pivotsDaily(t, h, l, c); m.vwap = IND.vwapDaily(t, h, l, c, v);
  const cs = rows.map(x => ({ o: x[1], h: x[2], l: x[3], c: x[4] })), endOf = (z) => { for (let j = z.f + 1; j < m.n; j++) if (z.dir > 0 ? c[j] < z.bot : c[j] > z.top) return j; return m.n; };
  m.fvg = IND.fvgZones(cs, 0.3).map(z => Object.assign(z, { end: endOf(z) })); m.ob = IND.orderBlocks(cs, 1.5).map(z => Object.assign(z, { end: endOf(z) }));
  m.pat = {}; IND.patterns(rows.map(x => ({ open: x[1], high: x[2], low: x[3], close: x[4] }))).forEach(p => (m.pat[p.i] = m.pat[p.i] || []).push(p));
  m.bwp = new Array(m.n).fill(null); { const bw = m.bb.bw; for (let i = 270; i < m.n; i += 1) { if (i % 4) { m.bwp[i] = m.bwp[i - 1]; continue; } let b = 0, k = 0; for (let q = i - 250; q < i; q += 2) if (nn(bw[q])) { k++; if (bw[q] < bw[i]) b++; } m.bwp[i] = k ? b / k : null; } }
  m.zz4 = IND.zigzag(h, l, m.A.map(a => nn(a) ? 4 * a : null)); m.zzW = IND.zigzag(h, l, m.A.map(a => nn(a) ? ZZW * a : null));
  // contexte 1h et 4h : dernière bougie close à la clôture de la bougie 15 min i
  for (const [k, sec] of [['H1', 3600], ['H4', 14400]]) { const X = agg(m, sec); X.e200 = IND.ema(X.c, 200); X.pb = IND.bbands(X.c, 20, 2).pb; m[k] = X;
    m[k + 'i'] = m.t.map(ti => { const b = ti + 900 - (ti + 900) % sec - sec; const j = X.idx.get(b); return j === undefined ? -1 : j; }); }
  // motifs de vagues confirmés (réglages du terminal) : bougie de confirmation, sens annoncé
  const P = m.zzW.filter(p => !p.pending).map(p => ({ i: p.i, price: p.price, hi: p.type === 'H', conf: p.conf }));
  m.P = P; m.waves = waveList(P); m.waveAt = new Map(); m.waves.forEach(w => { (m.waveAt.get(w.conf) || m.waveAt.set(w.conf, []).get(w.conf)).push(w); });
  return m;
}
/* sens annoncé par chaque motif (voir protocole) ; conf = bougie de confirmation du dernier pivot */
function annonce(w, P) { const last = w.pts[w.pts.length - 1][0];
  const d = w.type === 'ABC' || w.type === 'WXY' ? -w.dir : w.type === 'IMP' ? -w.dir : w.type === 'TRI' ? Math.sign(P[w.k + 1].price - P[w.k].price) : w.dir;
  return { d, last, conf: P[last].conf }; }
function waveList(P) {
  const out = [], fam = [['ABC', ZC.detectABC(P, TOL)], ['ABCD', ZC.detectABCD(P, TOL)], ['XABCD', ZC.detectHarmonic(P, TOL)], ['WXY', ZC.detectWXY(P, TOL)], ['IMP', ZC.detectImpulse(P, TOL)], ['TRI', ZC.detectTriangle(P, TOL)]];
  // CORRECTION (regard vers l'avenir du détecteur) : detectWXY n'étiquette « WXY » que si les 4 pivots SUIVANTS ne forment pas une triple correction.
  // Ici, toute double correction existe dès la confirmation de Y : on ajoute la version double de chaque triple, et les deux sont comptées à leur propre confirmation.
  // (detectWXY est corrigé depuis : il rend déjà chaque double correction ; on n'ajoute donc que celles qui manqueraient, pour donner le même résultat avec l'ancienne et la nouvelle version)
  { const have = new Set(fam[3][1].filter(w => w.n === 8).map(w => w.k)); fam[3][1] = fam[3][1].concat(fam[3][1].filter(w => w.n === 12 && !have.has(w.k)).map(w => Object.assign({}, w, { n: 8, name: w.name.replace('WXYXZ', 'WXY'), pts: w.pts.slice(0, 7) }))); }
  for (const [f, L] of fam) for (const w of L) { const a = annonce(w, P); if (!nn(a.conf)) continue; out.push(Object.assign(w, { fam: f, d: a.d, conf: a.conf, lastP: a.last, nm: f === 'XABCD' ? w.name.split(' ')[0] : f === 'WXY' && w.n === 12 ? 'WXYXZ' : f })); }
  return out;
}
/* placebo des motifs : fenêtres de pivots de même longueur qui NE sont PAS le motif, sens annoncé par la même règle */
function placeboList(P, waves) {
  const has = new Set(waves.map(w => w.fam + ':' + w.k)), out = [];
  for (const [f, n] of [['ABC', 4], ['ABCD', 4], ['XABCD', 5], ['WXY', 8], ['IMP', 6], ['TRI', 6]]) for (let k = 1; k + n - 1 < P.length; k++) {
    if (has.has(f + ':' + k) || rnd() > 0.25) continue; const last = k + n - 1; if (!nn(P[last].conf)) continue; const p = (q) => P[q].price;
    let d; if (f === 'ABC') { const sa = Math.sign(p(k + 1) - p(k)); d = -sa; } else if (f === 'ABCD') { const s = Math.sign(p(k + 1) - p(k)); if (s * (p(k + 2) - p(k)) <= 0) continue; d = -s; }
    else if (f === 'XABCD') { const s = Math.sign(p(k + 1) - p(k)); if (s * (p(k + 1) - p(k + 2)) <= 0 || s * (p(k + 2) - p(k)) <= 0 || s * (p(k + 3) - p(k + 2)) <= 0) continue; d = s; }
    else if (f === 'WXY') { d = -Math.sign(p(k + 1) - p(k)); } else if (f === 'IMP') { const s = Math.sign(p(k + 1) - p(k)); if (s * (p(k + 5) - p(k)) <= 0) continue; d = -s; } else { d = Math.sign(p(k + 1) - p(k)); }
    out.push({ fam: f, k, d, conf: P[last].conf, lastP: last });
  }
  return out;
}
const fwd = (m, i, d, ks) => { const a = m.A[i]; const r = {}; for (const k of ks) r['f' + k] = i + k < m.n ? d * (m.c[i + k] - m.c[i]) / a : null; let mfe = 0, mae = 0; for (let q = 1; q <= 64 && i + q < m.n; q++) { mfe = Math.max(mfe, d * ((d > 0 ? m.h[i + q] : m.l[i + q]) - m.c[i]) / a); mae = Math.max(mae, -d * ((d > 0 ? m.l[i + q] : m.h[i + q]) - m.c[i]) / a); } r.mfe = mfe; r.mae = mae; return r; };

/* ---------- caractéristiques à la clôture de i, orientées dans le sens s ---------- */
function volProfile(m, a, b) { let lo = Infinity, hi = -Infinity; for (let q = a; q <= b; q++) { lo = Math.min(lo, m.l[q]); hi = Math.max(hi, m.h[q]); } const N = 40, bins = new Array(N).fill(0), w = (hi - lo) / N || 1; for (let q = a; q <= b; q++) { const tp = (m.h[q] + m.l[q] + m.c[q]) / 3; bins[Math.min(N - 1, Math.floor((tp - lo) / w))] += m.v[q]; }
  let p = 0; for (let k = 1; k < N; k++) if (bins[k] > bins[p]) p = k; const tot = bins.reduce((x, y) => x + y, 0); let L = p, H = p, acc = bins[p]; while (acc < 0.7 * tot && (L > 0 || H < N - 1)) { const dl = L > 0 ? bins[L - 1] : -1, dh = H < N - 1 ? bins[H + 1] : -1; if (dh >= dl) { H++; acc += bins[H]; } else { L--; acc += bins[L]; } } return { poc: lo + (p + 0.5) * w, val: lo + L * w, vah: lo + (H + 1) * w }; }
function lastLeg(m, i, s) { for (let q = m.zz4.length - 1; q >= 1; q--) { const p = m.zz4[q]; if (p.pending || !(p.conf <= i)) continue; if (s > 0 ? p.type === 'H' : p.type === 'L') return { A: m.zz4[q - 1], B: p }; } return null; }
let BTC = null;
function feat(m, i, s) {
  const { o, h, l, c, v, A } = m, a = A[i]; if (!nn(a) || i < 300) return null;
  const lowS = (q) => s > 0 ? l[q] : h[q];
  let ext20 = s > 0 ? Infinity : -Infinity, far20 = s > 0 ? -Infinity : Infinity; for (let q = i - 20; q < i; q++) { ext20 = s > 0 ? Math.min(ext20, l[q]) : Math.max(ext20, h[q]); far20 = s > 0 ? Math.max(far20, h[q]) : Math.min(far20, l[q]); }
  const rng = h[i] - l[i] || 1e-12, wickBack = s > 0 ? Math.min(o[i], c[i]) - l[i] : h[i] - Math.max(o[i], c[i]), F = {};
  F.nouvelExtreme20 = s * (ext20 - lowS(i)) > 0; F.balayageReprise = F.nouvelExtreme20 && s * (c[i] - ext20) > 0; F.mecheRejet = wickBack / rng; F.corpsSens = s * (c[i] - o[i]) / a;
  F.chute20 = s * (far20 - c[i]) / a; F.var24h = -s * (c[i] / c[i - 96] - 1) * 100; F.rsi = s > 0 ? m.rsi[i] : 100 - m.rsi[i]; F.bbPos = nn(m.bb.pb[i]) ? (s > 0 ? m.bb.pb[i] : 1 - m.bb.pb[i]) : null; F.horsBande = nn(F.bbPos) && F.bbPos < 0;
  F.largeurBB = m.bwp[i]; F.ema200 = s * (c[i] - m.e200[i]) / a; F.adx = m.adx[i]; F.volR = m.vs[i - 1] > 0 ? v[i] / m.vs[i - 1] : null; F.acheteurs = v[i] > 0 ? (s > 0 ? m.tb[i] / v[i] : 1 - m.tb[i] / v[i]) : null; F.supertrendSens = m.st[i] === s;
  const sa = m.ichi.spanA[i], sb = m.ichi.spanB[i]; F.nuage = nn(sa) && nn(sb) ? (s * (c[i] - Math.max(sa, sb)) > 0 && s * (c[i] - Math.min(sa, sb)) > 0 ? 'au-delà, côté du mouvement' : s * (c[i] - Math.max(sa, sb)) < 0 && s * (c[i] - Math.min(sa, sb)) < 0 ? 'de l’autre côté' : 'dedans') : null;
  const touch = (Z) => { let lo = 0, hi = Z.length; while (lo < hi) { const md = (lo + hi) >> 1; if (Z[md].f < i - 200) lo = md + 1; else hi = md; } for (let q = lo; q < Z.length && Z[q].f < i; q++) { const z = Z[q]; if (z.dir === s && z.end >= i && l[i] <= z.top && h[i] >= z.bot) return true; } return false; }; F.toucheFVG = touch(m.fvg); F.toucheOB = touch(m.ob);
  const lg = lastLeg(m, i, s); F.fibRetrace = lg ? (lg.B.price - lowS(i)) / (lg.B.price - lg.A.price) : null;
  F.fibZone = F.fibRetrace === null ? null : F.fibRetrace < 0.382 ? '< 0,382' : F.fibRetrace < 0.618 ? '0,382-0,618' : F.fibRetrace <= 0.786 ? '0,618-0,786 (poche dorée)' : F.fibRetrace <= 1 ? '0,786-1' : '> 1';
  { let qq = -1; for (let q = i - 30; q <= i - 5; q++) if (qq < 0 || s * (lowS(qq) - lowS(q)) > 0) qq = q; F.divergenceRSI = qq > 0 && s * (lowS(qq) - lowS(i)) > 0 && s * (m.rsi[i] - m.rsi[qq]) > 3; }
  const vp = volProfile(m, i - 100, i - 1); F.profilVol = s * (c[i] - vp.val) < 0 && s * (c[i] - vp.vah) < 0 ? 'sous la zone de valeur' : s * (c[i] - vp.vah) > 0 && s * (c[i] - vp.val) > 0 ? 'au-dessus de la zone de valeur' : 'dans la zone de valeur';
  const S1 = s > 0 ? m.pd.S1[i] : m.pd.R1[i]; F.pivotS1 = nn(S1) && s * (lowS(i) - S1) <= 0; F.vwap = nn(m.vwap[i]) ? s * (c[i] - m.vwap[i]) / a : null;
  const Pt = m.pat[i] || []; F.chandelier = Pt.some(p => p.dir === s) ? 'figure dans le sens' : Pt.some(p => p.dir === -s) ? 'figure contraire' : 'aucune';
  const hr = new Date(m.t[i] * 1000).getUTCHours(); F.seance = hr < 8 ? 'Asie (0-8h UTC)' : hr < 13 ? 'Europe (8-13h)' : hr < 21 ? 'États-Unis (13-21h)' : 'soir (21-24h)'; F.weekend = [0, 6].includes(new Date(m.t[i] * 1000).getUTCDay());
  for (const k of ['H1', 'H4']) { const j = m[k + 'i'][i], X = m[k]; F[k + 'ema200'] = j >= 200 ? s * (X.c[j] - X.e200[j]) > 0 : null; F[k + 'bb'] = j >= 20 && nn(X.pb[j]) ? (s > 0 ? X.pb[j] : 1 - X.pb[j]) : null; }
  const bi = BTC.idx.get(m.t[i]); F.btc24h = bi !== undefined && bi >= 96 ? s * (BTC.c[bi] / BTC.c[bi - 96] - 1) * 100 : null; F.btcEma200 = bi !== undefined ? s * (BTC.c[bi] - BTC.e200[bi]) > 0 : null;
  let wv = null; for (let q = i; q >= i - 8; q--) { const L = m.waveAt.get(q); if (L) for (const w of L) if (w.d === s) { wv = w.nm; break; } if (wv) break; } F.vagueRecente = wv || 'aucune';
  return F;
}

/* ---------- passage sur chaque crypto ---------- */
const files = fs.readdirSync(DIR).filter(f => f.endsWith('-15m.csv'));
{ const r = readCsv(path.join(DIR, 'BTCUSDT-15m.csv')); BTC = { t: r.map(x => x[0]), c: r.map(x => x[4]) }; BTC.e200 = IND.ema(BTC.c, 200); BTC.idx = new Map(BTC.t.map((x, i) => [x, i])); }
const LEGS = { 1: [], '-1': [] }, FAUX = { 1: [], '-1': [] }, HAS = { 1: [], '-1': [] }, CAND = { 1: [0, 0], '-1': [0, 0] }, BIGC = [], RANDC = [], WV = [], PL = [], PRZ = [], GALI = { legs: [], big: [], abcd: [], tri: [] }, FEES = [];
const TF = {}; for (const k of ['15m', '1h', '4h']) TF[k] = { conf: [], plac: [], prz: [], przP: [], tri: [], triP: [] };
let nSym = 0;
for (const f of files) {
  const sym = f.split('-')[0], rows = readCsv(path.join(DIR, f)); if (rows.length < 5000) continue;
  if (!rows.some(x => inObs(x[0]) && rankOf(sym, x[0]) && rankOf(sym, x[0]) <= 30)) continue;
  const m = prep(rows, sym); nSym++;
  const ok = (i) => inObs(m.t[i]) && (() => { const r = rankOf(sym, m.t[i]); return r && r <= 30; })();
  // 1. mouvements (jambes ZigZag 4 ATR ≥ 8 ATR)
  const starts = new Set();
  for (let q = 1; q < m.zz4.length; q++) { const a = m.zz4[q - 1], b = m.zz4[q]; if (b.pending || a.i < 300 || !ok(a.i)) continue; const s = b.type === 'H' ? 1 : -1, amp = s * (b.price - a.price) / m.A[a.i]; if (!(amp >= 8)) continue;
    for (let d = -2; d <= 2; d++) starts.add((a.i + d) * 2 + (s > 0 ? 1 : 0)); const F = feat(m, a.i, s); if (F) LEGS[s].push({ sym, rk: rankOf(sym, m.t[a.i]), i: a.i, j: b.i, s, amp, pct: Math.abs(b.price / a.price - 1) * 100, dur: b.i - a.i, conf: a.conf, F, t: m.t[a.i] }); }
  for (let i = 300; i < m.n - 70; i++) { if (!ok(i)) continue;
    for (const s of [1, -1]) { let ext = s > 0 ? Infinity : -Infinity; for (let q = i - 20; q < i; q++) ext = s > 0 ? Math.min(ext, m.l[q]) : Math.max(ext, m.h[q]);
      if (s * (ext - (s > 0 ? m.l[i] : m.h[i])) > 0) { const isS = starts.has(i * 2 + (s > 0 ? 1 : 0)); CAND[s][0]++; if (isS) CAND[s][1]++; if (!isS && rnd() < 0.012) { const F = feat(m, i, s); if (F) FAUX[s].push({ sym, i, s, F }); } }
      if (rnd() < 0.0004) { const F = feat(m, i, s); if (F) HAS[s].push({ sym, i, s, F }); } }
    // 2. bougies fortes
    const a = m.A[i - 1], body = m.c[i] - m.o[i], s = Math.sign(body) || 1; if (!nn(a)) continue; const sz = Math.abs(body) / a;
    if (sz >= 3 || rnd() < 0.002) { const rk = rankOf(sym, m.t[i]); let hi20 = s > 0 ? -Infinity : Infinity; for (let q = i - 20; q < i; q++) hi20 = s > 0 ? Math.max(hi20, m.h[q]) : Math.min(hi20, m.l[q]);
      const r = Object.assign({ sym, i, s, sz, pct: Math.abs(m.c[i] / m.o[i] - 1) * 100, t: m.t[i], cassure20: s * (m.c[i] - hi20) > 0, meche: (s > 0 ? m.h[i] - m.c[i] : m.c[i] - m.l[i]) / ((m.h[i] - m.l[i]) || 1e-12), volR: m.v[i] / m.vs[i - 1], ema: s * (m.c[i] - m.e200[i]) > 0,
        h4: m.H4i[i] >= 200 ? s * (m.H4.c[m.H4i[i]] - m.H4.e200[m.H4i[i]]) > 0 : null, seance: new Date(m.t[i] * 1000).getUTCHours(), fee: 2 * (TAKER + slip(rk)) * m.c[i] / m.A[i] }, fwd(m, i, s, [1, 4, 16, 64]));
      if (sz >= 3) { BIGC.push(r); if (GALI.big.length < 400 && rnd() < 0.2) GALI.big.push({ m: null, sym, i, s, sz, pct: r.pct, f64: r.f64 }); } else RANDC.push(r); }
    if (rnd() < 0.003) FEES.push(2 * (TAKER + slip(rankOf(sym, m.t[i]))) * m.c[i] / m.A[i]);
  }
  // 3. motifs confirmés et placebo (15 min)
  for (const w of m.waves) { const i = w.conf; if (!ok(i) || i + 64 >= m.n) continue; WV.push(Object.assign({ sym, nm: w.nm, fam: w.fam, i, d: w.d }, fwd(m, i, w.d, [4, 16, 64]))); }
  for (const w of placeboList(m.P, m.waves)) { const i = w.conf; if (!ok(i) || i + 64 >= m.n) continue; PL.push(Object.assign({ sym, fam: w.fam, i, d: w.d }, fwd(m, i, w.d, [4, 16, 64]))); }
  // 4. focus ABCD et triangles en 15m, 1h, 4h
  for (const [tf, X0] of [['15m', null], ['1h', m.H1], ['4h', m.H4]]) {
    const X = X0 || m; if (!X.A) { X.A = IND.atr(X.h, X.l, X.c, 14); }
    const zz = X0 ? IND.zigzag(X.h, X.l, X.A.map(a => nn(a) ? ZZW * a : null)) : m.zzW, P = zz.filter(p => !p.pending).map(p => ({ i: p.i, price: p.price, conf: p.conf }));
    const okX = (i) => inObs(X.t[i]) && (() => { const r = rankOf(sym, X.t[i]); return r && r <= 30; })(), rk = (i) => rankOf(sym, X.t[i]);
    const abcdK = new Set(ZC.detectABCD(P, TOL).map(w => w.k)), triK = new Set(ZC.detectTriangle(P, TOL).map(w => w.k));
    const fX = (i, d) => { const a = X.A[i], r = {}; for (const k of [4, 16, 64]) r['f' + k] = i + k < X.n ? d * (X.c[i + k] - X.c[i]) / a : null; return r; };
    for (let k = 0; k + 3 < P.length; k++) {
      const A = P[k].price, B = P[k + 1].price, C = P[k + 2].price, s = Math.sign(B - A), AB = Math.abs(B - A); if (!AB || s * (C - A) <= 0) continue; const bc = Math.abs(C - B) / AB;
      // a. confirmé (D validé) contre placebo (même structure, rapports non respectés)
      const D = P[k + 3]; if (nn(D.conf) && okX(D.conf) && D.conf + 64 < X.n) { const rec = Object.assign({ sym, i: D.conf, d: -s }, fX(D.conf, -s)); (abcdK.has(k) ? TF[tf].conf : TF[tf].plac).push(rec);
        if (tf === '15m' && abcdK.has(k) && GALI.abcd.length < 300 && rnd() < 0.05) GALI.abcd.push({ sym, pts: [P[k].i, P[k + 1].i, P[k + 2].i, D.i], conf: D.conf, d: -s, f64: rec.f64 }); }
      // b. en devenir : à la confirmation de C, ordre limite sur D (AB = CD), seulement si BC est dans 0,382-0,886 ; placebo : D à k × AB, k au hasard dans 0,6-1,6 hors 0,9-1,1
      const cC = P[k + 2].conf; if (!nn(cC) || !okX(cC) || !(bc >= 0.382 * (1 - TOL) && bc <= 0.886 * (1 + TOL))) continue;
      for (const [arr, mult] of [[TF[tf].prz, 1], [TF[tf].przP, (() => { let u; do { u = 0.6 + rnd(); } while (u >= 0.9 && u <= 1.1); return u; })()]]) {
        const Dp = C + s * mult * AB, stop = Dp + s * 0.272 * mult * AB, tgt = Dp - s * 0.618 * mult * AB, maxWait = Math.max(8, 2 * (P[k + 2].i - P[k].i)); let fill = -1, res = null;
        if (s * (Dp - X.c[cC]) <= 0) continue;   // déjà dépassé à la confirmation de C : pas d'ordre
        for (let j = cC + 1; j < X.n && j <= cC + maxWait; j++) { if (s * (C - (s > 0 ? X.l[j] : X.h[j])) > 0) break;   // C cassé : motif annulé
          if (s > 0 ? X.h[j] > Dp : X.l[j] < Dp) { fill = j; break; } }
        if (fill < 0) { arr.push({ fill: false }); continue; }
        const rk0 = rk(fill) || 31, risk = Math.abs(stop - Dp) / Dp; let x = null, why = '';
        for (let j = fill; j < X.n && j <= fill + 64; j++) { const hitS = s > 0 ? X.h[j] >= stop : X.l[j] <= stop, hitT = j > fill && (s > 0 ? X.l[j] < tgt : X.h[j] > tgt);
          if (hitS) { x = stop; why = 'stop'; break; } if (hitT) { x = tgt; why = 'objectif'; break; } if (j === fill + 64) { x = X.c[j]; why = 'durée'; } }
        if (x === null) continue; const ret = -s * (x / Dp - 1) - MAKER - (why === 'objectif' ? MAKER : TAKER + slip(rk0)); arr.push({ fill: true, R: ret / risk, why, mult, t: X.t[fill] });
      }
    }
    // d. triangles : après la confirmation de E, première clôture au-delà du dernier haut ou du dernier bas du motif (dans les 64 bougies)
    for (let k = 0; k + 5 < P.length; k++) { const cE = P[k + 5].conf; if (!nn(cE) || !okX(cE)) continue; const isT = triK.has(k); if (!isT && rnd() > 0.15) continue;
      const pr = [1, 2, 3, 4, 5].map(q => P[k + q].price), hiL = Math.max(pr[3], pr[4]), loL = Math.min(pr[3], pr[4]), prior = Math.sign(P[k + 1].price - P[k].price);
      for (let j = cE + 1; j < X.n - 64 && j <= cE + 64; j++) { const up = X.c[j] > hiL, dn = X.c[j] < loL; if (!up && !dn) continue; const d = up ? 1 : -1;
        (isT ? TF[tf].tri : TF[tf].triP).push(Object.assign({ d, avecTendance: d === prior, wait: j - cE }, fX(j, d)));
        if (tf === '15m' && isT && GALI.tri.length < 200 && rnd() < 0.1) GALI.tri.push({ sym, pts: [k + 1, k + 2, k + 3, k + 4, k + 5].map(q => P[q].i), conf: cE, brk: j, d }); break; } }
  }
  // galeries : garder les données de la crypto pour les cas tirés
  for (const g of GALI.big) if (g.sym === sym && !g.m) g.m = slim(m, g.i);
  for (const g of GALI.abcd) if (g.sym === sym && !g.m) g.m = slim(m, g.pts[0]);
  for (const g of GALI.tri) if (g.sym === sym && !g.m) g.m = slim(m, g.pts[0]);
  for (const s of [1, -1]) for (const L of LEGS[s]) if (L.sym === sym && !L.m && rnd() < 0.02) L.m = slim(m, L.i);
  process.stdout.write(`${sym} `);
}
function slim(m, i) { const a = Math.max(0, i - 160), b = Math.min(m.n, i + 260), sl = (arr) => arr.slice(a, b); return { a, o: sl(m.o), h: sl(m.h), l: sl(m.l), c: sl(m.c), v: sl(m.v), e200: sl(m.e200), e50: sl(m.e50), up: sl(m.bb.up), lo: sl(m.bb.lo), t: sl(m.t),
  fvg: m.fvg.filter(z => z.f >= a - 200 && z.f < b).map(z => Object.assign({}, z, { f: z.f - a, end: z.end - a })), ob: m.ob.filter(z => z.f >= a - 200 && z.f < b).map(z => Object.assign({}, z, { f: z.f - a, k: z.k - a, end: z.end - a })) }; }
console.log(`\ncryptos : ${nSym}`);

/* ---------- rapport ---------- */
const MV = { 1: pick(LEGS[1], 1000), '-1': pick(LEGS[-1], 1000) };
const pc = (x, d = 0) => nn(x) ? (x * 100).toFixed(d) + ' %' : '—', f2 = (x, d = 2) => nn(x) ? x.toFixed(d) : '—', mean = (a) => { const z = a.filter(nn); return z.length ? z.reduce((x, y) => x + y, 0) / z.length : null; };
const tst = (a) => { const z = a.filter(nn); if (z.length < 3) return null; const mu = mean(z), sd = Math.sqrt(z.reduce((x, y) => x + (y - mu) ** 2, 0) / (z.length - 1)); return sd ? mu / sd * Math.sqrt(z.length) : null; };
const med = (a) => { const z = a.filter(nn).sort((x, y) => x - y); return z.length ? z[z.length >> 1] : null; };
function auc(a, b) { const A = a.filter(nn).sort((x, y) => x - y), B = b.filter(nn).sort((x, y) => x - y); if (!A.length || !B.length) return null; let k = 0, s = 0; for (const x of A) { while (k < B.length && B[k] < x) k++; let e = k; while (e < B.length && B[e] === x) e++; s += k + (e - k) / 2; } return s / (A.length * B.length); }
const out = [], P_ = (x) => out.push(x), R = {};
const feeMed = med(FEES);
P_('# Étude des mouvements en 15 minutes — phase 1 : observation (2020-2023)\n');
P_(`Protocole figé avant le premier lancement : \`M15_PROTOCOLE.md\`. Script : \`study/m15_observation.js\`. Bougies 15 min (agrégées des archives 5 min Binance spot), top 30 de chaque année, **2020-2023 seulement**, ${nSym} cryptos. Vagues : réglages du terminal (ZigZag ${ZZW} ATR, tolérance ${TOL * 100} %).\n`);
P_(`**Coût d’un aller-retour au marché** (frais OKX 0,1 % par côté + glissement) : médiane **${f2(feeMed)} ATR 15 min**. Tout avantage plus petit est mangé par les frais.\n`);
P_('@@ENBREF@@\n');
P_('Chaque « moment » suit la boucle du protocole : hypothèse → mesure → témoin → critique → contre-épreuve → verdict. Les mesures sont dans les tableaux ; la critique et le verdict sont en fin de section.\n');

// moment 1
P_(`## Moment 1 — les mouvements\n\nZigZag 4 ATR ; un mouvement = jambe ≥ 8 ATR (ATR 15 min). ${LEGS[1].length} haussiers et ${LEGS[-1].length} baissiers en 2020-2023 ; tirage de 1000 de chaque.\n`);
P_('| | Haussiers | Baissiers |\n|---|---|---|');
P_(`| Amplitude médiane (ATR / %) | ${f2(med(MV[1].map(z => z.amp)), 1)} / ${f2(med(MV[1].map(z => z.pct)), 1)} % | ${f2(med(MV[-1].map(z => z.amp)), 1)} / ${f2(med(MV[-1].map(z => z.pct)), 1)} % |`);
P_(`| Durée médiane (bougies 15 min) | ${med(MV[1].map(z => z.dur))} (${f2(med(MV[1].map(z => z.dur)) / 4, 1)} h) | ${med(MV[-1].map(z => z.dur))} (${f2(med(MV[-1].map(z => z.dur)) / 4, 1)} h) |`);
P_(`| Amplitude en multiples du coût aller-retour | ${f2(med(MV[1].map(z => z.amp)) / feeMed, 0)} | ${f2(med(MV[-1].map(z => z.amp)) / feeMed, 0)} |`);
P_('');
P_(`Parmi les ${CAND[1][0]} nouveaux plus bas de 20 bougies, **${pc(CAND[1][1] / CAND[1][0], 1)}** sont (± 2 bougies) le départ d’une hausse ≥ 8 ATR ; parmi les ${CAND[-1][0]} nouveaux plus hauts, **${pc(CAND[-1][1] / CAND[-1][0], 1)}** le départ d’une baisse.\n`);
R.base = { up: CAND[1][1] / CAND[1][0], dn: CAND[-1][1] / CAND[-1][0] };
const BIN = ['nouvelExtreme20', 'balayageReprise', 'horsBande', 'supertrendSens', 'toucheFVG', 'toucheOB', 'divergenceRSI', 'pivotS1', 'btcEma200', 'H1ema200', 'H4ema200', 'weekend'];
const CONT = ['mecheRejet', 'corpsSens', 'chute20', 'var24h', 'rsi', 'bbPos', 'largeurBB', 'ema200', 'adx', 'volR', 'acheteurs', 'fibRetrace', 'vwap', 'H1bb', 'H4bb', 'btc24h'];
const CAT = ['seance', 'nuage', 'fibZone', 'profilVol', 'chandelier', 'vagueRecente'];
const LIB = { nouvelExtreme20: 'Nouvel extrême de 20 bougies', balayageReprise: 'Balayage du plus bas de 20 puis clôture au-dessus', horsBande: 'Clôture hors de Bollinger 20 × 2', supertrendSens: 'Supertrend déjà dans le sens', toucheFVG: 'Touche un FVG actif dans le sens', toucheOB: 'Touche un order block actif dans le sens', divergenceRSI: 'Divergence RSI', pivotS1: 'Touche le pivot journalier S1 (R1)', btcEma200: 'BTC 15 min du bon côté de son EMA 200', H1ema200: '1h du bon côté de l’EMA 200', H4ema200: '4h du bon côté de l’EMA 200', weekend: 'Week-end',
  mecheRejet: 'Mèche de rejet (part de la bougie)', corpsSens: 'Corps dans le sens (ATR)', chute20: 'Recul des 20 dernières bougies (ATR)', var24h: 'Recul sur 24 h (%)', rsi: 'RSI orienté (bas = survente)', bbPos: 'Position dans Bollinger (0 = bande basse)', largeurBB: 'Largeur des bandes (centile)', ema200: 'Distance à l’EMA 200 (ATR, orientée)', adx: 'ADX', volR: 'Volume / moyenne 20', acheteurs: 'Part agresseur dans le sens', fibRetrace: 'Retracement de la jambe précédente', vwap: 'Distance au VWAP du jour (ATR, orientée)', H1bb: 'Position dans Bollinger 1h', H4bb: 'Position dans Bollinger 4h', btc24h: 'BTC sur 24 h dans le sens (%)',
  seance: 'Séance', nuage: 'Nuage Ichimoku', fibZone: 'Zone de Fibonacci', profilVol: 'Profil de volume (100 bougies)', chandelier: 'Chandelier', vagueRecente: 'Motif de vague confirmé dans les 8 bougies (sens du mouvement)' };
P_('### Caractéristiques oui / non (lift = départs / faux départs)\n\n| Caractéristique | Départs ↑ | Faux ↑ | Hasard ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Hasard ↓ | Lift ↓ |\n|---|---|---|---|---|---|---|---|---|');
R.bin = {}; for (const k of BIN) { const fr = (Z) => { const z = Z.filter(x => x.F[k] !== null && x.F[k] !== undefined); return z.length ? z.filter(x => x.F[k] === true).length / z.length : null; }; const row = [1, -1].map(s => ({ a: fr(MV[s]), b: fr(FAUX[s]), c: fr(HAS[s]) })); row.forEach(r => r.lift = r.b ? r.a / r.b : null); R.bin[k] = row;
  P_(`| ${LIB[k]} | ${pc(row[0].a)} | ${pc(row[0].b)} | ${pc(row[0].c)} | **${f2(row[0].lift)}** | ${pc(row[1].a)} | ${pc(row[1].b)} | ${pc(row[1].c)} | **${f2(row[1].lift)}** |`); }
P_('\n### Mesures continues (médianes ; AUC départs contre faux départs)\n\n| Mesure | Départs ↑ | Faux ↑ | Hasard ↑ | AUC ↑ | Départs ↓ | Faux ↓ | Hasard ↓ | AUC ↓ |\n|---|---|---|---|---|---|---|---|---|');
R.cont = {}; for (const k of CONT) { const row = [1, -1].map(s => ({ a: med(MV[s].map(z => z.F[k])), b: med(FAUX[s].map(z => z.F[k])), c: med(HAS[s].map(z => z.F[k])), auc: auc(MV[s].map(z => z.F[k]), FAUX[s].map(z => z.F[k])) })); R.cont[k] = row;
  P_(`| ${LIB[k]} | ${f2(row[0].a)} | ${f2(row[0].b)} | ${f2(row[0].c)} | **${f2(row[0].auc)}** | ${f2(row[1].a)} | ${f2(row[1].b)} | ${f2(row[1].c)} | **${f2(row[1].auc)}** |`); }
P_('\n### Catégories (part et lift contre les faux départs)\n');
R.cat = {}; for (const k of CAT) { const vals = [...new Set([...MV[1], ...MV[-1], ...FAUX[1], ...FAUX[-1]].map(z => z.F[k]).filter(x => x !== null))].sort(); R.cat[k] = {};
  P_(`**${LIB[k]}**\n\n| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |\n|---|---|---|---|---|---|---|`);
  for (const v of vals) { const fr = (Z) => Z.filter(z => z.F[k] === v).length / Z.filter(z => z.F[k] !== null).length; const row = [1, -1].map(s => ({ a: fr(MV[s]), b: fr(FAUX[s]) })); R.cat[k][v] = row;
    P_(`| ${v} | ${pc(row[0].a)} | ${pc(row[0].b)} | **${f2(row[0].b ? row[0].a / row[0].b : null)}** | ${pc(row[1].a)} | ${pc(row[1].b)} | **${f2(row[1].b ? row[1].a / row[1].b : null)}** |`); } P_(''); }
P_('@@M1@@\n');

// moment 2
P_(`## Moment 2 — bougies fortes (corps ≥ 3 ATR)\n\n${BIGC.length} bougies en 2020-2023 (${(BIGC.length / 4 / 30 / 365).toFixed(2)} par crypto et par jour) ; corps médian ${f2(med(BIGC.map(z => z.pct)), 2)} %. Mesures en ATR, dans le sens de la bougie. **Net** = +64 bougies moins le coût d’un aller-retour (en ATR).\n`);
P_('| Groupe | Nombre | +1 | +4 | +16 | +64 | t (+64) | Net +64 | Meilleur gain sur 64 (méd.) | Pire recul (méd.) |\n|---|---|---|---|---|---|---|---|---|---|');
const bRow = (nm, Z) => { if (Z.length < 30) return null; const S = { n: Z.length, f1: mean(Z.map(z => z.f1)), f4: mean(Z.map(z => z.f4)), f16: mean(Z.map(z => z.f16)), f64: mean(Z.map(z => z.f64)), t: tst(Z.map(z => z.f64)), net: mean(Z.map(z => nn(z.f64) ? z.f64 - z.fee : null)), mfe: med(Z.map(z => z.mfe)), mae: med(Z.map(z => z.mae)) };
  P_(`| ${nm} | ${S.n} | ${f2(S.f1)} | ${f2(S.f4)} | ${f2(S.f16)} | ${f2(S.f64)} | ${f2(S.t, 1)} | **${f2(S.net)}** | ${f2(S.mfe, 1)} | ${f2(S.mae, 1)} |`); return S; };
R.big = {}; for (const [nm, fn] of [['Toutes', z => true], ['Haussières', z => z.s > 0], ['Baissières', z => z.s < 0], ['Corps 3-4 ATR', z => z.sz < 4], ['Corps 4-6 ATR', z => z.sz >= 4 && z.sz < 6], ['Corps ≥ 6 ATR', z => z.sz >= 6],
  ['Casse le plus haut (bas) de 20', z => z.cassure20], ['Ne casse pas', z => !z.cassure20], ['Clôture au plus fort (mèche < 10 %)', z => z.meche < 0.1], ['Mèche de reprise ≥ 30 %', z => z.meche >= 0.3], ['Volume ≥ 4×', z => z.volR >= 4], ['Volume < 2×', z => z.volR < 2],
  ['Du bon côté de l’EMA 200 (15 min)', z => z.ema], ['Contre l’EMA 200 (15 min)', z => !z.ema], ['4h du bon côté de l’EMA 200', z => z.h4 === true], ['4h contre', z => z.h4 === false], ['Séance Asie (0-8h)', z => z.seance < 8], ['Séance États-Unis (13-21h)', z => z.seance >= 13 && z.seance < 21],
  ['Dans la tendance 15 min ET 4h, casse, clôture au plus fort', z => z.ema && z.h4 === true && z.cassure20 && z.meche < 0.1], ['Contre la tendance 15 min ET 4h', z => !z.ema && z.h4 === false]]) R.big[nm] = bRow(nm, BIGC.filter(fn));
R.big.temoin = bRow('*Témoin : bougies ordinaires*', RANDC);
P_('\nPar année (toutes, +64, ATR) : ' + [2020, 2021, 2022, 2023].map(y => { const Z = BIGC.filter(z => new Date(z.t * 1000).getUTCFullYear() === y); return `${y} : ${f2(mean(Z.map(z => z.f64)))} (${Z.length})`; }).join(' · ') + '.\n');
P_('@@M2@@\n');

// moment 3
P_('## Moment 3 — motifs de vagues confirmés (15 min)\n\nÀ la bougie qui confirme le dernier pivot du motif, mouvement dans le sens annoncé (ABC et WXY : reprise de la tendance après la correction ; ABCD et harmoniques : retournement en D ; impulsion : correction après la 5e vague ; triangle : sens de la tendance d’avant). **Placebo** : fenêtres de pivots de même longueur et de même structure qui ne respectent pas les rapports du motif.\n');
P_('| Motif | Nombre | +4 | +16 | +64 | t (+64) | Placebo +64 | Écart | Net +64 (moins le coût) |\n|---|---|---|---|---|---|---|---|---|');
R.waves = {}; for (const nm of ['ABC', 'ABCD', 'Gartley', 'Bat', 'Butterfly', 'Crab', 'WXY', 'WXYXZ', 'IMP', 'TRI']) { const Z = WV.filter(w => w.nm === nm); if (!Z.length) { P_(`| ${nm} | 0 | | | | | | | |`); continue; }
  const fam = Z[0].fam, Pz = PL.filter(p => p.fam === fam), S = { n: Z.length, f4: mean(Z.map(z => z.f4)), f16: mean(Z.map(z => z.f16)), f64: mean(Z.map(z => z.f64)), t: tst(Z.map(z => z.f64)), pl: mean(Pz.map(z => z.f64)), npl: Pz.length };
  R.waves[nm] = S; P_(`| ${nm === 'IMP' ? 'Impulsion 1-5' : nm === 'TRI' ? 'Triangle ABCDE' : nm} | ${S.n} | ${f2(S.f4)} | ${f2(S.f16)} | ${f2(S.f64)} | ${f2(S.t, 1)} | ${f2(S.pl)} (${S.npl}) | **${f2(S.f64 - S.pl)}** | ${f2(S.f64 - feeMed)} |`); }
P_('');
P_('@@M3@@\n');

// moment 4
P_('## Moment 4 — focus ABCD (et triangles), en 15 min, 1h et 4h\n');
P_('### a. ABCD confirmé (D validé par le ZigZag) : suite dans le sens du retournement, contre le placebo\n\n| Unité | ABCD | +4 | +16 | +64 (ATR de l’unité) | t | Placebo +64 | Écart |\n|---|---|---|---|---|---|---|---|');
R.abcd = {}; for (const tf of ['15m', '1h', '4h']) { const Z = TF[tf].conf, Pz = TF[tf].plac; const S = { n: Z.length, f4: mean(Z.map(z => z.f4)), f16: mean(Z.map(z => z.f16)), f64: mean(Z.map(z => z.f64)), t: tst(Z.map(z => z.f64)), pl: mean(Pz.map(z => z.f64)) }; R.abcd[tf] = S;
  P_(`| ${tf} | ${S.n} | ${f2(S.f4)} | ${f2(S.f16)} | ${f2(S.f64)} | ${f2(S.t, 1)} | ${f2(S.pl)} (${Pz.length}) | **${f2(S.f64 - S.pl)}** |`); }
P_('\n### b. ABCD en devenir : ordre limite sur D (AB = CD) dès la confirmation de C\n\nConditions : BC entre 0,382 et 0,886 de AB ; ordre annulé si C est cassé ou après 2 × la durée de A à C. Stop à 1,272 × AB (0,272 × AB au-delà de D), objectif 0,618 de CD (rapport gain / risque ≈ 2,3), 64 bougies max. Frais : entrée et objectif en ordre limite (0,08 %), stop au marché (0,1 % + glissement). **Placebo de rapport** : même construction, mais D placé à un multiple de AB tiré au hasard entre 0,6 et 1,6 (hors 0,9-1,1), stop et objectif dans les mêmes proportions.\n');
P_('| Unité | Ordres | Exécutés | R moyen (exécutés) | t | Objectif / stop / durée | Placebo : exécutés | Placebo R | Écart |\n|---|---|---|---|---|---|---|---|---|');
R.prz = {}; for (const tf of ['15m', '1h', '4h']) { const Z = TF[tf].prz, Zf = Z.filter(z => z.fill), Pz = TF[tf].przP, Pf = Pz.filter(z => z.fill);
  const S = { n: Z.length, fill: Zf.length / (Z.length || 1), R: mean(Zf.map(z => z.R)), t: tst(Zf.map(z => z.R)), nf: Zf.length, pfill: Pf.length / (Pz.length || 1), pR: mean(Pf.map(z => z.R)), why: ['objectif', 'stop', 'durée'].map(w => pc(Zf.filter(z => z.why === w).length / (Zf.length || 1))).join(' / '),
    years: [2020, 2021, 2022, 2023].map(y => mean(Zf.filter(z => new Date(z.t * 1000).getUTCFullYear() === y).map(z => z.R))) }; R.prz[tf] = S;
  P_(`| ${tf} | ${S.n} | ${pc(S.fill)} (${S.nf}) | **${f2(S.R)}** | ${f2(S.t, 1)} | ${S.why} | ${pc(S.pfill)} | ${f2(S.pR)} | **${f2(S.R - S.pR)}** |`); }
P_('\nPar année (R moyen des ordres exécutés, 2020 · 2021 · 2022 · 2023) : ' + ['15m', '1h', '4h'].map(tf => `${tf} : ${R.prz[tf].years.map(x => f2(x)).join(' · ')}`).join(' ; ') + '.\n');
// rendement selon le multiple de AB dans le placebo (le rapport 1 est-il spécial ?)
P_('**Le rapport AB = CD est-il spécial ?** R moyen des ordres exécutés selon le multiple de AB où D est placé (15 min ; 1,0 = ABCD classique) :\n');
{ const Z = TF['15m'].przP.filter(z => z.fill), bins = [[0.6, 0.75], [0.75, 0.9], [1.1, 1.25], [1.25, 1.4], [1.4, 1.6]]; P_('| Multiple de AB | ' + bins.map(b => `${b[0]}-${b[1]}`).join(' | ') + ' | 1,0 (ABCD) |\n|---|' + bins.map(() => '---|').join('') + '---|');
  P_(`| R moyen (exécutés) | ${bins.map(b => { const z = Z.filter(x => x.mult >= b[0] && x.mult < b[1]); return `${f2(mean(z.map(x => x.R)))} (${z.length})`; }).join(' | ')} | ${f2(R.prz['15m'].R)} (${R.prz['15m'].nf}) |\n`); }
P_('### d. Triangles ABCDE : sortie du triangle après E\n\nPremière clôture au-delà du dernier haut ou du dernier bas du motif (dans les 64 bougies) ; mesure dans le sens de la sortie. Placebo : 6 pivots alternés non contractants, même règle de sortie.\n');
P_('| Unité | Triangles | Sortie dans le sens de la tendance d’avant | +4 | +16 | +64 | Placebo +64 | Écart |\n|---|---|---|---|---|---|---|---|');
R.tri = {}; for (const tf of ['15m', '1h', '4h']) { const Z = TF[tf].tri, Pz = TF[tf].triP; const S = { n: Z.length, avec: Z.filter(z => z.avecTendance).length / (Z.length || 1), f4: mean(Z.map(z => z.f4)), f16: mean(Z.map(z => z.f16)), f64: mean(Z.map(z => z.f64)), pl: mean(Pz.map(z => z.f64)) }; R.tri[tf] = S;
  P_(`| ${tf} | ${S.n} | ${pc(S.avec)} | ${f2(S.f4)} | ${f2(S.f16)} | ${f2(S.f64)} | ${f2(S.pl)} (${Pz.length}) | **${f2(S.f64 - S.pl)}** |`); }
P_('');
P_('@@M4@@\n');

/* ---------- galeries ---------- */
fs.mkdirSync(GAL, { recursive: true });
function chart(g, a0, b0, marks, lines) {   // g = données réduites (slim) ; a0..b0 indices absolus
  const W = 760, Hh = 300, Hv = 46, a = a0 - g.a, b = Math.min(g.c.length - 1, b0 - g.a), n = b - a + 1, bw = W / n; let lo = Infinity, hi = -Infinity; for (let q = a; q <= b; q++) { lo = Math.min(lo, g.l[q]); hi = Math.max(hi, g.h[q]); } const pad = (hi - lo) * 0.05; lo -= pad; hi += pad;
  const Y = (v) => Math.max(0, Math.min(Hh, (hi - v) / (hi - lo) * Hh)), X = (q) => (q - a + 0.5) * bw, out = [];
  for (const [Z, col] of [[g.fvg, '#7e57c2'], [g.ob, '#ffb300']]) for (const z of Z) { const s0 = z.kind === 'OB' ? z.k : z.f - 2; if (z.f > b || z.end < a) continue; const x0 = X(Math.max(a, s0)) - bw / 2, x1 = X(Math.min(b, z.end)) + bw / 2; out.push(`<rect x="${x0.toFixed(1)}" y="${Y(z.top).toFixed(1)}" width="${Math.max(0, x1 - x0).toFixed(1)}" height="${Math.max(1, Y(z.bot) - Y(z.top)).toFixed(1)}" fill="${col}" fill-opacity="0.16" stroke="${z.dir > 0 ? '#26a69a' : '#ef5350'}" stroke-opacity="0.5" stroke-width="0.6"/>`); }
  const line = (arr, col, w, dash) => { const p = []; for (let q = a; q <= b; q++) if (nn(arr[q])) p.push(`${X(q).toFixed(1)},${Y(arr[q]).toFixed(1)}`); out.push(`<polyline fill="none" stroke="${col}" stroke-width="${w}" ${dash ? 'stroke-dasharray="4 3"' : ''} points="${p.join(' ')}"/>`); };
  line(g.up, '#5d6475', 0.8); line(g.lo, '#5d6475', 0.8); line(g.e200, '#ff9800', 1.3); line(g.e50, '#29b6f6', 0.9);
  let vmax = 0; for (let q = a; q <= b; q++) vmax = Math.max(vmax, g.v[q]);
  for (let q = a; q <= b; q++) { const up = g.c[q] >= g.o[q], mk = marks.includes(q + g.a), col = mk ? '#f7c948' : (up ? '#1f8f86' : '#b04848'); out.push(`<line x1="${X(q).toFixed(1)}" x2="${X(q).toFixed(1)}" y1="${Y(g.h[q]).toFixed(1)}" y2="${Y(g.l[q]).toFixed(1)}" stroke="${col}"/><rect x="${(X(q) - bw * 0.35).toFixed(1)}" y="${Math.min(Y(g.o[q]), Y(g.c[q])).toFixed(1)}" width="${Math.max(0.6, bw * 0.7).toFixed(1)}" height="${Math.max(1, Math.abs(Y(g.o[q]) - Y(g.c[q]))).toFixed(1)}" fill="${col}"/><rect x="${(X(q) - bw * 0.35).toFixed(1)}" y="${(Hh + Hv - g.v[q] / vmax * Hv).toFixed(1)}" width="${Math.max(0.6, bw * 0.7).toFixed(1)}" height="${(g.v[q] / vmax * Hv).toFixed(1)}" fill="${mk ? '#f7c948' : '#3a4256'}"/>`); }
  for (const L of lines || []) { const pts = L.pts.filter(([q]) => q - g.a >= a && q - g.a <= b).map(([q, p, lab]) => [X(q - g.a), Y(p), lab]); out.push(`<polyline fill="none" stroke="${L.col}" stroke-width="1.6" points="${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/>`); pts.forEach(p => out.push(`<text x="${(p[0] + 3).toFixed(1)}" y="${(p[1] - 4).toFixed(1)}" fill="${L.col}" font-size="12" font-weight="bold">${p[2]}</text>`)); }
  return `<svg width="${W}" height="${Hh + Hv}"><rect width="${W}" height="${Hh + Hv}" fill="#131722"/>${out.join('')}</svg>`;
}
const page = (title, cards) => `<!doctype html><meta charset="utf-8"><style>body{background:#0b0e14;color:#d1d4dc;font:12px sans-serif;margin:6px;width:1540px}.g{display:grid;grid-template-columns:repeat(2,770px);gap:4px}.h{padding:2px 4px}</style><div class="h"><b>${title}</b> — bougies 15 min, EMA 200 orange, EMA 50 bleue, Bollinger 20×2 gris, FVG violet / OB orange (bord vert = haussier, rouge = baissier), bougie(s) jaune(s) = repère</div><div class="g">${cards.join('')}</div>`;
const dt = (t) => new Date(t * 1000).toISOString().slice(0, 16).replace('T', ' ');
const pages = []; const wp = (nm, items, mk) => { for (let p = 0; p * 8 < items.length; p++) { const f = path.join(GAL, `${nm}_${p + 1}.html`); fs.writeFileSync(f, page(`${nm} ${p + 1}`, items.slice(p * 8, p * 8 + 8).map(mk))); pages.push(path.basename(f)); } };
const H = (g, i) => g.c[i - g.a];
wp('m15_mouvements', pick([...LEGS[1], ...LEGS[-1]].filter(z => z.m), 16), (z, k) => `<div><div class="h"><b>${k + 1}</b> ${z.sym.replace('USDT', '')} · ${dt(z.t)} · ${z.s > 0 ? 'HAUSSE' : 'BAISSE'} ${f2(z.amp, 1)} ATR (${f2(z.pct, 1)} %) en ${z.dur} b.</div>${chart(z.m, Math.max(z.m.a, z.i - 120), Math.min(z.j + 20, z.i + 250), [z.i, z.j], [])}</div>`);
wp('m15_bougies_fortes', pick(GALI.big.filter(z => z.m), 8), (z, k) => `<div><div class="h"><b>${k + 1}</b> ${z.sym.replace('USDT', '')} · bougie ${z.s > 0 ? 'haussière' : 'baissière'} ${f2(z.sz, 1)} ATR (${f2(z.pct, 1)} %) · +64 : ${f2(z.f64, 1)} ATR</div>${chart(z.m, z.i - 100, z.i + 70, [z.i], [])}</div>`);
wp('m15_abcd', pick(GALI.abcd.filter(z => z.m), 16), (z, k) => { const g = z.m, lab = ['A', 'B', 'C', 'D']; return `<div><div class="h"><b>${k + 1}</b> ${z.sym.replace('USDT', '')} · ABCD ${z.d > 0 ? 'haussier (achat en D)' : 'baissier (vente en D)'} · confirmé bougie jaune · +64 : ${f2(z.f64, 1)} ATR</div>${chart(g, Math.max(g.a, z.pts[0] - 40), z.conf + 70, [z.conf], [{ col: '#e040fb', pts: z.pts.map((q, n) => [q, z.d > 0 === (n % 2 === 0) ? g.h[q - g.a] : g.l[q - g.a], lab[n]]) }])}</div>`; });
wp('m15_triangles', pick(GALI.tri.filter(z => z.m), 8), (z, k) => { const g = z.m, lab = ['A', 'B', 'C', 'D', 'E']; return `<div><div class="h"><b>${k + 1}</b> ${z.sym.replace('USDT', '')} · triangle, sortie ${z.d > 0 ? 'haussière' : 'baissière'} (bougie jaune de droite)</div>${chart(g, Math.max(g.a, z.pts[0] - 40), z.brk + 70, [z.conf, z.brk], [{ col: '#e040fb', pts: z.pts.map((q, n) => { const hiP = g.h[q - g.a], loP = g.l[q - g.a], nb = z.pts[n + 1] ?? z.pts[n - 1]; return [q, Math.abs(hiP - g.c[nb - g.a]) > Math.abs(loP - g.c[nb - g.a]) ? hiP : loP, lab[n]]; }) }])}</div>`; });
P_(`## Moment 5 — galeries\n\nPages (hors dépôt ; échantillons en JPEG dans \`galerie_m15/\`) : ${pages.join(', ')}.\n`);
P_('@@M5@@\n');
fs.writeFileSync(path.join(DOCS, 'M15_OBSERVATION.json'), JSON.stringify(R, null, 1));
let md = out.join('\n'); const SY = path.join(__dirname, 'm15_observation_synthese.md');
const S_ = fs.existsSync(SY) ? fs.readFileSync(SY, 'utf8') : ''; md = md.replace(/@@(\w+)@@\n/g, (_, k) => { const m2 = S_.match(new RegExp(`<!-- ${k} -->([\\s\\S]*?)<!-- /${k} -->`)); return m2 ? m2[1].trim() + '\n' : ''; });
fs.writeFileSync(path.join(DOCS, 'M15_OBSERVATION.md'), md); console.log('ok', pages.length, 'pages');
