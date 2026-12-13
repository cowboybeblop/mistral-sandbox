/* Passage complet sur tous les indicateurs du terminal (protocole : docs/SCAN_INDICATEURS_PROTOCOLE.md, figé avant le premier lancement).
   15 min et 4h, top 30, 2020-2023 seulement. Réglages par défaut du terminal (app/app_core.js).
   Pour chaque mesure orientée dans le sens s : écart de rendement à +64 bougies (ATR de la bougie i − 1) entre le tiers haut et le tiers bas,
   t sur les écarts hebdomadaires, signe par année et par sens ; AUC vrais départs (≥ 8 ATR) contre faux départs, à titre descriptif.
   Usage : node study/scan_indicateurs.js <dossier 15m> <dossier 4h> <dossier docs> */
'use strict';
const fs = require('fs'), path = require('path'), I = require('../app/indicators.js'), U = require('./univers_top100.json');
const [D15, D4, DOCS] = process.argv.slice(2), nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
const Y0 = Date.UTC(2020, 0, 1) / 1000, Y1 = Date.UTC(2024, 0, 1) / 1000, H = 64;
let seed = 99; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : 0.0003;

/* ---------- mesures : [clé, indicateur du terminal, catégorie, libellé] ---------- */
const FEAT = [
  ['ema20', 'EMA 20', 'Moyennes mobiles', 'Distance à l’EMA 20 (ATR)'], ['ema50', 'EMA 50', 'Moyennes mobiles', 'Distance à l’EMA 50 (ATR)'], ['ema200', 'EMA 200', 'Moyennes mobiles', 'Distance à l’EMA 200 (ATR)'],
  ['sma50', 'SMA 50', 'Moyennes mobiles', 'Distance à la SMA 50 (ATR)'], ['wma20', 'WMA 20', 'Moyennes mobiles', 'Distance à la WMA 20 (ATR)'], ['hma21', 'Hull MA 21', 'Moyennes mobiles', 'Distance à la HMA 21 (ATR)'], ['hmaPente', 'Hull MA 21', 'Moyennes mobiles', 'Pente de la HMA sur 3 bougies (ATR)'],
  ['vwma20', 'VWMA 20', 'Moyennes mobiles', 'Distance à la VWMA 20 (ATR)'], ['ema2050', 'EMA 20 / 50', 'Moyennes mobiles', 'EMA 20 − EMA 50 (ATR)'],
  ['rsi', 'RSI 14', 'Momentum', 'RSI'], ['macdH', 'MACD 12/26/9', 'Momentum', 'Histogramme MACD (ATR)'], ['macdL', 'MACD 12/26/9', 'Momentum', 'Ligne MACD (ATR)'], ['stoch', 'Stochastique 14/3/3', 'Momentum', '%K'], ['srsi', 'Stoch RSI 14/14/3/3', 'Momentum', '%K'],
  ['cci', 'CCI 20', 'Momentum', 'CCI'], ['mfi', 'MFI 14', 'Momentum', 'MFI'], ['wr', 'Williams %R 14', 'Momentum', '%R + 100'], ['ao', 'Awesome Oscillator', 'Momentum', 'AO (ATR)'], ['roc', 'ROC 12', 'Momentum', 'ROC (%)'],
  ['adx', 'ADX 14', 'Tendance', 'ADX (non orienté)'], ['di', 'ADX / DI 14', 'Tendance', 'DI+ − DI−'], ['aroon', 'Aroon 25', 'Tendance', 'Aroon haut − bas'], ['psar', 'Parabolic SAR', 'Tendance', 'Distance au SAR (ATR)'], ['st', 'Supertrend 10/3', 'Tendance', 'Sens du Supertrend'],
  ['ichiNuage', 'Ichimoku 9/26/52', 'Tendance', 'Distance au milieu du nuage (ATR)'], ['ichiTK', 'Ichimoku 9/26/52', 'Tendance', 'Tenkan − Kijun (ATR)'],
  ['atrp', 'ATR en %', 'Volatilité', 'ATR en % (non orienté)'], ['bbPb', 'Bollinger 20 × 2', 'Volatilité (bandes)', '%B'], ['bbW', 'Bollinger largeur', 'Volatilité', 'Largeur / moyenne 100 (non orienté)'], ['kc', 'Keltner 20 × 2', 'Volatilité (bandes)', 'Position dans Keltner'],
  ['dc', 'Donchian 20', 'Volatilité (bandes)', 'Position dans Donchian'], ['hv', 'Volatilité historique 24', 'Volatilité', 'HV / moyenne 100 (non orienté)'], ['park', 'Parkinson 24', 'Volatilité', 'Parkinson / moyenne 100'], ['gk', 'Garman-Klass 24', 'Volatilité', 'GK / moyenne 100'],
  ['rs', 'Rogers-Satchell 24', 'Volatilité', 'RS / moyenne 100'], ['gkhv', 'Garman-Klass / HV', 'Volatilité', 'GK / HV (non orienté)'],
  ['obv', 'OBV', 'Volume', 'Variation de l’OBV sur 20 / volume 20'], ['adl', 'Accumulation / Distribution', 'Volume', 'Variation A/D sur 20 / volume 20'], ['cmf', 'Chaikin Money Flow 20', 'Volume', 'CMF'], ['force', 'Force Index 13', 'Volume', 'Force / (ATR × volume moyen)'],
  ['volR', 'Volume', 'Volume', 'Volume / moyenne 20 (non orienté)'], ['tkr', 'Part acheteuse du volume', 'Flux', 'Part agresseur dans le sens'], ['delta20', 'Delta par bougie', 'Flux', 'Delta cumulé 20 / volume 20'],
  ['skew', 'Skewness 100', 'Statistique', 'Asymétrie des rendements'], ['kurt', 'Kurtosis 100', 'Statistique', 'Kurtosis (non orienté)'], ['dd', 'Drawdown courant', 'Statistique', 'Distance au plus haut (bas) de 100 (%)'],
  ['vwap', 'VWAP du jour', 'Prix et niveaux', 'Distance au VWAP (ATR)'], ['piv', 'Pivots classiques', 'Prix et niveaux', 'Distance au pivot P (ATR)'], ['poc', 'Profil de volume 100', 'Prix et niveaux', 'Distance au POC (ATR)'],
  ['mvZ', 'Variation multi-fenêtres', 'Indicateur maison', 'Moyenne des z-scores'], ['mvSig', 'Variation multi-fenêtres', 'Indicateur maison', 'Signal (−1 / 0 / +1)'],
  ['pat', 'Patterns de chandeliers', 'Structure', 'Figure dans le sens (+1) / contraire (−1)'], ['fib', 'ZigZag + Fibonacci', 'Structure', 'Retracement de la dernière jambe'], ['fvg', 'FVG', 'Structure', 'Touche un FVG actif dans le sens'], ['ob', 'Order blocks', 'Structure', 'Touche un OB actif dans le sens'],
  ['div', 'RSI', 'Momentum', 'Divergence RSI (0 / 1)'], ['meche', 'Bougie', 'Structure', 'Mèche de rejet (part de la bougie)'], ['corps', 'Bougie', 'Structure', 'Corps dans le sens (ATR)']];
const KEYS = FEAT.map(f => f[0]), NONOR = new Set(['adx', 'atrp', 'bbW', 'hv', 'park', 'gk', 'rs', 'gkhv', 'volR', 'kurt']);

function prep(rows, sym, tfMin) {
  const t = rows.map(x => x[0]), o = rows.map(x => x[1]), h = rows.map(x => x[2]), l = rows.map(x => x[3]), c = rows.map(x => x[4]), v = rows.map(x => x[5]), tb = rows.map(x => x[6] || 0), n = c.length;
  const m = { sym, t, o, h, l, c, v, tb, n, A: I.atr(h, l, c, 14) };
  Object.assign(m, { ema20: I.ema(c, 20), ema50: I.ema(c, 50), ema200: I.ema(c, 200), sma50: I.sma(c, 50), wma20: I.wma(c, 20), hma21: I.hma(c, 21), vwma20: I.vwma(c, v, 20), rsi: I.rsi(c, 14), macd: I.macd(c, 12, 26, 9), stoch: I.stoch(h, l, c, 14, 3, 3).k,
    srsi: I.stochRsi(c, 14, 14, 3, 3).k, cci: I.cci(h, l, c, 20), mfi: I.mfi(h, l, c, v, 14), wr: I.willr(h, l, c, 14), ao: I.ao(h, l), roc: I.roc(c, 12), adx: I.adx(h, l, c, 14), aroon: I.aroon(h, l, 25), psar: I.psar(h, l, 0.02, 0.2), st: I.supertrend(h, l, c, 10, 3).dir,
    ichi: I.ichimoku(h, l, c, 9, 26, 52, 26), atrp: I.atrPct(h, l, c, 14), bb: I.bbands(c, 20, 2), kc: I.keltner(h, l, c, 20, 2), dc: I.donchian(h, l, 20), hv: I.histVol(c, 24, 1), park: I.parkinson(h, l, 24, 1), gk: I.garmanKlass(o, h, l, c, 24, 1), rs: I.rogersSatchell(o, h, l, c, 24, 1),
    obv: I.obv(c, v), adl: I.adl(h, l, c, v), cmf: I.cmf(h, l, c, v, 20), force: I.force(c, v, 13), vs: I.sma(v, 20), sk: I.rollSkewKurt(c, 100), vwap: I.vwapDaily(t, h, l, c, v), pd: I.pivotsDaily(t, h, l, c), mv: I.multiVar(c, tfMin, [30, 60, 240, 1440], 2) });
  for (const k of ['hv', 'park', 'gk', 'rs']) m[k + 'M'] = I.sma(m[k].map(x => nn(x) ? x : 0), 100); m.bwM = I.sma(m.bb.bw.map(x => nn(x) ? x : 0), 100);
  m.delta = I.deltaKlines(v, tb); m.hh100 = I.highest(h, 100); m.ll100 = I.lowest(l, 100);
  const cs = rows.map(x => ({ o: x[1], h: x[2], l: x[3], c: x[4] })), endOf = (z) => { for (let j = z.f + 1; j < n; j++) if (z.dir > 0 ? c[j] < z.bot : c[j] > z.top) return j; return n; };
  m.fvg = I.fvgZones(cs, 0.3).map(z => Object.assign(z, { end: endOf(z) })); m.ob = I.orderBlocks(cs, 1.5).map(z => Object.assign(z, { end: endOf(z) }));
  m.pat = new Map(); I.patterns(rows.map(x => ({ open: x[1], high: x[2], low: x[3], close: x[4] }))).forEach(p => { if (p.dir) (m.pat.get(p.i) || m.pat.set(p.i, new Set()).get(p.i)).add(p.dir); });
  m.zz = I.zigzag(h, l, m.A.map(a => nn(a) ? 4 * a : null)); m.zzC = m.zz.filter(p => !p.pending);
  return m;
}
const touch = (Z, m, i, s) => { let lo = 0, hi = Z.length; while (lo < hi) { const md = (lo + hi) >> 1; if (Z[md].f < i - 200) lo = md + 1; else hi = md; } for (let q = lo; q < Z.length && Z[q].f < i; q++) { const z = Z[q]; if (z.dir === s && z.end >= i && m.l[i] <= z.top && m.h[i] >= z.bot) return 1; } return 0; };
function poc(m, i) { let lo = Infinity, hi = -Infinity; for (let q = i - 100; q < i; q++) { lo = Math.min(lo, m.l[q]); hi = Math.max(hi, m.h[q]); } const N = 40, b = new Array(N).fill(0), w = (hi - lo) / N || 1; for (let q = i - 100; q < i; q++) b[Math.min(N - 1, Math.floor(((m.h[q] + m.l[q] + m.c[q]) / 3 - lo) / w))] += m.v[q]; let p = 0; for (let k = 1; k < N; k++) if (b[k] > b[p]) p = k; return lo + (p + 0.5) * w; }
function feats(m, i, s) {
  const a = m.A[i], c = m.c[i], or = (x) => s > 0 ? x : 100 - x, d = (x) => nn(x) ? s * (c - x) / a : null, F = {};
  F.ema20 = d(m.ema20[i]); F.ema50 = d(m.ema50[i]); F.ema200 = d(m.ema200[i]); F.sma50 = d(m.sma50[i]); F.wma20 = d(m.wma20[i]); F.hma21 = d(m.hma21[i]); F.hmaPente = nn(m.hma21[i - 3]) ? s * (m.hma21[i] - m.hma21[i - 3]) / a : null;
  F.vwma20 = d(m.vwma20[i]); F.ema2050 = s * (m.ema20[i] - m.ema50[i]) / a; F.rsi = or(m.rsi[i]); F.macdH = nn(m.macd.hist[i]) ? s * m.macd.hist[i] / a : null; F.macdL = nn(m.macd.line[i]) ? s * m.macd.line[i] / a : null;
  F.stoch = nn(m.stoch[i]) ? or(m.stoch[i]) : null; F.srsi = nn(m.srsi[i]) ? or(m.srsi[i]) : null; F.cci = nn(m.cci[i]) ? s * m.cci[i] : null; F.mfi = nn(m.mfi[i]) ? or(m.mfi[i]) : null; F.wr = nn(m.wr[i]) ? or(m.wr[i] + 100) : null;
  F.ao = nn(m.ao[i]) ? s * m.ao[i] / a : null; F.roc = nn(m.roc[i]) ? s * m.roc[i] : null; F.adx = m.adx.adx[i]; F.di = nn(m.adx.pdi[i]) ? s * (m.adx.pdi[i] - m.adx.mdi[i]) : null; F.aroon = nn(m.aroon.up[i]) ? s * (m.aroon.up[i] - m.aroon.dn[i]) : null;
  F.psar = d(m.psar[i]); F.st = nn(m.st[i]) ? s * m.st[i] : null; const sa = m.ichi.spanA[i], sb = m.ichi.spanB[i]; F.ichiNuage = nn(sa) && nn(sb) ? d((sa + sb) / 2) : null; F.ichiTK = nn(m.ichi.tenkan[i]) && nn(m.ichi.kijun[i]) ? s * (m.ichi.tenkan[i] - m.ichi.kijun[i]) / a : null;
  F.atrp = m.atrp[i]; F.bbPb = nn(m.bb.pb[i]) ? (s > 0 ? m.bb.pb[i] : 1 - m.bb.pb[i]) : null; F.bbW = m.bwM[i] > 0 ? m.bb.bw[i] / m.bwM[i] : null;
  F.kc = nn(m.kc.up[i]) && m.kc.up[i] > m.kc.mid[i] ? s * (c - m.kc.mid[i]) / (m.kc.up[i] - m.kc.mid[i]) : null; F.dc = nn(m.dc.up[i]) && m.dc.up[i] > m.dc.lo[i] ? (s > 0 ? (c - m.dc.lo[i]) : (m.dc.up[i] - c)) / (m.dc.up[i] - m.dc.lo[i]) : null;
  for (const k of ['hv', 'park', 'gk', 'rs']) F[k] = m[k + 'M'][i] > 0 && nn(m[k][i]) ? m[k][i] / m[k + 'M'][i] : null; F.gkhv = m.hv[i] > 0 && nn(m.gk[i]) ? m.gk[i] / m.hv[i] : null;
  let v20 = 0, dl = 0; for (let q = i - 19; q <= i; q++) { v20 += m.v[q]; dl += m.delta[q]; }
  F.obv = v20 > 0 ? s * (m.obv[i] - m.obv[i - 20]) / v20 : null; F.adl = v20 > 0 ? s * (m.adl[i] - m.adl[i - 20]) / v20 : null; F.cmf = nn(m.cmf[i]) ? s * m.cmf[i] : null; F.force = nn(m.force[i]) && m.vs[i] > 0 ? s * m.force[i] / (a * m.vs[i]) : null;
  F.volR = m.vs[i - 1] > 0 ? m.v[i] / m.vs[i - 1] : null; F.tkr = m.v[i] > 0 ? (s > 0 ? m.tb[i] / m.v[i] : 1 - m.tb[i] / m.v[i]) : null; F.delta20 = v20 > 0 ? s * dl / v20 : null;
  F.skew = nn(m.sk.sk[i]) ? s * m.sk.sk[i] : null; F.kurt = m.sk.ku[i]; F.dd = s > 0 ? 100 * (c / m.hh100[i] - 1) : 100 * (m.ll100[i] / c - 1);
  F.vwap = d(m.vwap[i]); F.piv = d(m.pd.P[i]); F.poc = d(poc(m, i));
  { const zs = Object.values(m.mv.z).map(z => z[i]).filter(nn); F.mvZ = zs.length ? s * zs.reduce((x, y) => x + y, 0) / zs.length : null; F.mvSig = s * m.mv.signal[i]; }
  { const P = m.pat.get(i); F.pat = P ? (P.has(s) ? 1 : P.has(-s) ? -1 : 0) : 0; }
  { let B = null, A0 = null; for (let q = m.zzC.length - 1; q >= 1; q--) { const p = m.zzC[q]; if (!(p.conf <= i)) continue; if (s > 0 ? p.type === 'H' : p.type === 'L') { B = p; A0 = m.zzC[q - 1]; break; } } F.fib = B ? (B.price - (s > 0 ? m.l[i] : m.h[i])) / (B.price - A0.price) : null; }
  F.fvg = touch(m.fvg, m, i, s); F.ob = touch(m.ob, m, i, s);
  { const low = (q) => s > 0 ? m.l[q] : m.h[q]; let qq = -1; for (let q = i - 30; q <= i - 5; q++) if (qq < 0 || s * (low(qq) - low(q)) > 0) qq = q; F.div = qq > 0 && s * (low(qq) - low(i)) > 0 && s * (m.rsi[i] - m.rsi[qq]) > 3 ? 1 : 0; }
  const rg = m.h[i] - m.l[i] || 1e-12; F.meche = (s > 0 ? Math.min(m.o[i], c) - m.l[i] : m.h[i] - Math.max(m.o[i], c)) / rg; F.corps = s * (c - m.o[i]) / m.A[i - 1];
  return KEYS.map(k => nn(F[k]) ? F[k] : NaN);
}

/* ---------- passage ---------- */
function run(dir, tf, tfMin, pCand, pRand) {
  const recs = { rev: [], any: [] }, fees = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(`-${tf}.csv`))) {
    const sym = f.split('-')[0], rows = fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[0] >= Y0 - 400 * tfMin * 60 * 3 && x[0] < Y1 + 70 * tfMin * 60 && x[4] > 0);
    if (rows.length < 800 || !rows.some(x => x[0] >= Y0 && x[0] < Y1 && rankOf(sym, x[0]) && rankOf(sym, x[0]) <= 30)) continue;
    const m = prep(rows, sym, tfMin), starts = new Set();
    for (let q = 1; q < m.zz.length; q++) { const a = m.zz[q - 1], b = m.zz[q]; if (b.pending) continue; const s = b.type === 'H' ? 1 : -1; if (s * (b.price - a.price) / m.A[a.i] >= 8) for (let dd = -2; dd <= 2; dd++) starts.add((a.i + dd) * 2 + (s > 0 ? 1 : 0)); }
    for (let i = 320; i < m.n - H - 1; i++) { const t = m.t[i]; if (t < Y0 || t >= Y1) continue; const rk = rankOf(sym, t); if (!rk || rk > 30) continue; const a1 = m.A[i - 1]; if (!nn(a1) || !(a1 > 0)) continue;
      const base = { y: new Date(t * 1000).getUTCFullYear(), wk: Math.floor((t - 4 * 86400) / 604800) };
      if (rnd() < 0.002) fees.push(2 * (0.001 + slip(rk)) * m.c[i] / a1);
      for (const s of [1, -1]) {
        let ext = s > 0 ? Infinity : -Infinity; for (let q = i - 20; q < i; q++) ext = s > 0 ? Math.min(ext, m.l[q]) : Math.max(ext, m.h[q]);
        const isCand = s * (ext - (s > 0 ? m.l[i] : m.h[i])) > 0, fwd = s * (m.c[i + H] - m.c[i]) / a1;
        if (isCand && rnd() < pCand) recs.rev.push(Object.assign({ s, fwd, start: starts.has(i * 2 + (s > 0 ? 1 : 0)), F: feats(m, i, s) }, base));
        if (rnd() < pRand) recs.any.push(Object.assign({ s, fwd, F: feats(m, i, s) }, base));
      }
    }
    process.stdout.write(`${tf}:${sym} `);
  }
  const fm = fees.sort((x, y) => x - y)[fees.length >> 1];
  return { recs, fee: fm };
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
function tstat(a) { if (a.length < 5) return NaN; const mu = mean(a), sd = Math.sqrt(a.reduce((x, y) => x + (y - mu) ** 2, 0) / (a.length - 1)); return sd ? mu / sd * Math.sqrt(a.length) : NaN; }
function auc(a, b) { const A = a.filter(Number.isFinite).sort((x, y) => x - y), B = b.filter(Number.isFinite).sort((x, y) => x - y); if (!A.length || !B.length) return NaN; let k = 0, s = 0; for (const x of A) { while (k < B.length && B[k] < x) k++; let e = k; while (e < B.length && B[e] === x) e++; s += k + (e - k) / 2; } return s / (A.length * B.length); }
function analyse(R, fi, cost) {
  const Z = R.filter(r => Number.isFinite(r.F[fi])); if (Z.length < 300) return null; const vals = Z.map(r => r.F[fi]).sort((x, y) => x - y), q1 = vals[Math.floor(vals.length / 3)], q2 = vals[Math.floor(2 * vals.length / 3)];
  const grp = (v) => q1 === q2 ? (v > q1 ? 1 : v <= q1 ? -1 : 0) : (v >= q2 ? 1 : v <= q1 ? -1 : 0);
  const top = Z.filter(r => grp(r.F[fi]) === 1), bot = Z.filter(r => grp(r.F[fi]) === -1); if (top.length < 100 || bot.length < 100) return null;
  const sp = (A, B) => mean(A.map(r => r.fwd)) - mean(B.map(r => r.fwd)), spread = sp(top, bot);
  const W = new Map(); for (const r of top) (W.get(r.wk) || W.set(r.wk, { t: [], b: [] }).get(r.wk)).t.push(r.fwd); for (const r of bot) (W.get(r.wk) || W.set(r.wk, { t: [], b: [] }).get(r.wk)).b.push(r.fwd);
  const wd = [...W.values()].filter(w => w.t.length && w.b.length).map(w => mean(w.t) - mean(w.b)), tw = tstat(wd);
  const yrs = [2020, 2021, 2022, 2023].map(y => sp(top.filter(r => r.y === y), bot.filter(r => r.y === y))), sides = [1, -1].map(s => sp(top.filter(r => r.s === s), bot.filter(r => r.s === s)));
  const sg = Math.sign(spread), ok = Math.abs(tw) >= 3 && yrs.every(x => Math.sign(x) === sg) && sides.every(x => Math.sign(x) === sg) && Math.abs(spread) >= cost + 0.1;
  return { spread, tw, yrs, sides, ok, nTop: top.length, nBot: bot.length };
}
const out = [], P = (x) => out.push(x), J = {};
P('# Passage complet sur tous les indicateurs du terminal (15 min et 4h, top 30, 2020-2023)\n');
P('Protocole figé avant le premier lancement : `SCAN_INDICATEURS_PROTOCOLE.md`. Script : `study/scan_indicateurs.js`. Réglages par défaut du terminal (`app/app_core.js`). Toutes les mesures sont **orientées dans le sens du trade** (pour une vente, on prend le miroir) ; « non orienté » = la mesure ne dépend pas du sens.\n');
P('**Écart** = rendement à +64 bougies (en ATR, dans le sens du trade) du tiers haut de la mesure moins celui du tiers bas. **t hebdo** = t des écarts semaine par semaine. **Années** et **sens** = signe de l’écart en 2020 · 2021 · 2022 · 2023 et pour les achats · les ventes. **AUC** = vrais départs (mouvement ≥ 8 ATR) contre faux départs, parmi les nouveaux extrêmes de 20 bougies (descriptif). Une mesure **ressort** si |t hebdo| ≥ 3, même signe chaque année et dans les deux sens, et |écart| ≥ coût d’un aller-retour + 0,1 ATR.\n');
P('@@ENBREF@@\n');
const sgn = (x) => !Number.isFinite(x) ? '?' : x > 0 ? '+' : '−', f2 = (x, d = 2) => Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(d) : '—';
for (const [tf, dir, tfMin, pc, pr] of [['4h', D4, 240, 1, 0.03], ['15m', D15, 15, 0.08, 0.0025]]) {
  const { recs, fee } = run(dir, tf, tfMin, pc, pr); console.log(`\n${tf} : retournement ${recs.rev.length}, n'importe quand ${recs.any.length}, coût ${fee.toFixed(2)} ATR`);
  J[tf] = { fee, n: { rev: recs.rev.length, any: recs.any.length }, rows: [] };
  P(`## ${tf === '4h' ? '4 heures' : '15 minutes'}\n\nCoût médian d’un aller-retour au marché : **${fee.toFixed(2)} ATR**. Échantillons : ${recs.rev.length} nouveaux extrêmes de 20 bougies (dont ${recs.rev.filter(r => r.start).length} vrais départs), ${recs.any.length} bougies au hasard.\n`);
  P('| Indicateur | Mesure | AUC départs | Retournement : écart | t hebdo | années | sens | N’importe quand : écart | t hebdo | années | sens | Ressort ? |\n|---|---|---|---|---|---|---|---|---|---|---|---|');
  const rows = FEAT.map(([k, ind, cat, lib], fi) => { const A = auc(recs.rev.filter(r => r.start).map(r => r.F[fi]), recs.rev.filter(r => !r.start).map(r => r.F[fi])), a = analyse(recs.rev, fi, fee), b = analyse(recs.any, fi, fee); return { k, ind, cat, lib, A, a, b }; });
  rows.sort((x, y) => Math.max(Math.abs(y.a?.tw || 0), Math.abs(y.b?.tw || 0)) - Math.max(Math.abs(x.a?.tw || 0), Math.abs(x.b?.tw || 0)));
  for (const r of rows) { const c = (z) => z ? `${f2(z.spread)} | ${f2(z.tw, 1)} | ${z.yrs.map(sgn).join(' ')} | ${z.sides.map(sgn).join(' ')}` : '— | — | — | —';
    P(`| ${r.ind} | ${r.lib} | ${f2(r.A)} | ${c(r.a)} | ${c(r.b)} | ${(r.a && r.a.ok) || (r.b && r.b.ok) ? '**OUI** (' + [r.a && r.a.ok ? 'retournement' : '', r.b && r.b.ok ? 'n’importe quand' : ''].filter(Boolean).join(', ') + ')' : 'non'} |`);
    J[tf].rows.push({ k: r.k, auc: r.A, rev: r.a, any: r.b }); }
  P('');
}
fs.writeFileSync(path.join(DOCS, 'SCAN_INDICATEURS.json'), JSON.stringify(J, null, 1));
let md = out.join('\n'); const SY = path.join(__dirname, 'scan_indicateurs_synthese.md'); md = md.replace('@@ENBREF@@\n', fs.existsSync(SY) ? fs.readFileSync(SY, 'utf8').trim() + '\n' : '');
fs.writeFileSync(path.join(DOCS, 'SCAN_INDICATEURS.md'), md); console.log('écrit');
