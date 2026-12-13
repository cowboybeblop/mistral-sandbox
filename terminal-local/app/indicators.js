/* Indicateurs calculables (section 12 du guide). Fonctions pures, testables sous Node.
   Entrée : tableaux alignés (open, high, low, close, volume...). Sortie : tableaux de même longueur,
   null là où la valeur n'est pas définie. */
(function (root) {
'use strict';
const NA = (n) => new Array(n).fill(null);
const nn = (v) => v !== null && v !== undefined && !Number.isNaN(v);
const firstIdx = (a) => { for (let i = 0; i < a.length; i++) if (nn(a[i])) return i; return -1; };

/* ---------- Moyennes ---------- */
function sma(a, p) {
  const o = NA(a.length); let s = 0, c = 0;
  for (let i = 0; i < a.length; i++) {
    if (nn(a[i])) { s += a[i]; c++; }
    if (i >= p && nn(a[i - p])) { s -= a[i - p]; c--; }
    if (c === p) o[i] = s / p;
  }
  return o;
}
function ema(a, p, alpha) {
  const o = NA(a.length), st = firstIdx(a);
  if (st < 0 || a.length - st < p) return o;
  const k = alpha || 2 / (p + 1);
  let e = 0; for (let i = st; i < st + p; i++) e += a[i]; e /= p;
  o[st + p - 1] = e;
  for (let i = st + p; i < a.length; i++) { e = a[i] * k + e * (1 - k); o[i] = e; }
  return o;
}
const rma = (a, p) => ema(a, p, 1 / p);
function wma(a, p) {
  const o = NA(a.length), den = p * (p + 1) / 2;
  for (let i = p - 1; i < a.length; i++) {
    let s = 0, ok = true;
    for (let j = 0; j < p; j++) { const v = a[i - j]; if (!nn(v)) { ok = false; break; } s += v * (p - j); }
    if (ok) o[i] = s / den;
  }
  return o;
}
function hma(a, p) {
  const h = Math.max(1, Math.floor(p / 2)), r = Math.max(1, Math.round(Math.sqrt(p)));
  const w1 = wma(a, h), w2 = wma(a, p);
  return wma(w1.map((v, i) => (nn(v) && nn(w2[i])) ? 2 * v - w2[i] : null), r);
}
function vwma(c, v, p) {
  const o = NA(c.length);
  for (let i = p - 1; i < c.length; i++) {
    let s = 0, w = 0; for (let j = 0; j < p; j++) { s += c[i - j] * v[i - j]; w += v[i - j]; }
    o[i] = w > 0 ? s / w : null;
  }
  return o;
}
function stdev(a, p) {
  const o = NA(a.length);
  for (let i = p - 1; i < a.length; i++) {
    let s = 0, ok = true; for (let j = 0; j < p; j++) { if (!nn(a[i - j])) { ok = false; break; } s += a[i - j]; }
    if (!ok) continue;
    const m = s / p; let q = 0; for (let j = 0; j < p; j++) q += (a[i - j] - m) ** 2;
    o[i] = Math.sqrt(q / p);
  }
  return o;
}
function highest(a, p) { const o = NA(a.length); for (let i = p - 1; i < a.length; i++) { let m = -Infinity; for (let j = 0; j < p; j++) m = Math.max(m, a[i - j]); o[i] = m; } return o; }
function lowest(a, p) { const o = NA(a.length); for (let i = p - 1; i < a.length; i++) { let m = Infinity; for (let j = 0; j < p; j++) m = Math.min(m, a[i - j]); o[i] = m; } return o; }

/* ---------- Momentum ---------- */
function rsi(c, p) {
  const n = c.length, g = NA(n), l = NA(n);
  for (let i = 1; i < n; i++) { const d = c[i] - c[i - 1]; g[i] = Math.max(d, 0); l[i] = Math.max(-d, 0); }
  const ag = rma(g, p), al = rma(l, p);
  return c.map((_, i) => (nn(ag[i]) && nn(al[i])) ? (al[i] === 0 ? 100 : 100 - 100 / (1 + ag[i] / al[i])) : null);
}
function macd(c, f, s, sig) {
  const ef = ema(c, f), es = ema(c, s);
  const line = c.map((_, i) => (nn(ef[i]) && nn(es[i])) ? ef[i] - es[i] : null);
  const signal = ema(line, sig);
  const hist = line.map((v, i) => (nn(v) && nn(signal[i])) ? v - signal[i] : null);
  return { line, signal, hist };
}
function stochRaw(h, l, c, p) {
  const hh = highest(h, p), ll = lowest(l, p);
  return c.map((v, i) => (nn(hh[i]) && hh[i] > ll[i]) ? 100 * (v - ll[i]) / (hh[i] - ll[i]) : (nn(hh[i]) ? 50 : null));
}
function stoch(h, l, c, p, sk, sd) {
  const k = sma(stochRaw(h, l, c, p), sk), d = sma(k, sd);
  return { k, d };
}
function stochRsi(c, rp, sp, sk, sd) {
  const r = rsi(c, rp), n = c.length, k0 = NA(n);
  for (let i = 0; i < n; i++) {
    if (i < sp - 1) continue;
    let mx = -Infinity, mn = Infinity, ok = true;
    for (let j = 0; j < sp; j++) { const v = r[i - j]; if (!nn(v)) { ok = false; break; } mx = Math.max(mx, v); mn = Math.min(mn, v); }
    if (ok) k0[i] = mx > mn ? 100 * (r[i] - mn) / (mx - mn) : 50;
  }
  const k = sma(k0, sk); return { k, d: sma(k, sd) };
}
function cci(h, l, c, p) {
  const tp = c.map((v, i) => (h[i] + l[i] + v) / 3), m = sma(tp, p), o = NA(c.length);
  for (let i = p - 1; i < c.length; i++) {
    let md = 0; for (let j = 0; j < p; j++) md += Math.abs(tp[i - j] - m[i]); md /= p;
    o[i] = md > 0 ? (tp[i] - m[i]) / (0.015 * md) : 0;
  }
  return o;
}
function roc(c, p) { return c.map((v, i) => i >= p ? 100 * (v - c[i - p]) / c[i - p] : null); }
function willr(h, l, c, p) { return stochRaw(h, l, c, p).map(v => nn(v) ? v - 100 : null); }
function ao(h, l) { const m = h.map((v, i) => (v + l[i]) / 2), a = sma(m, 5), b = sma(m, 34); return m.map((_, i) => (nn(a[i]) && nn(b[i])) ? a[i] - b[i] : null); }
function mfi(h, l, c, v, p) {
  const n = c.length, tp = c.map((x, i) => (h[i] + l[i] + x) / 3), o = NA(n);
  for (let i = p; i < n; i++) {
    let pos = 0, neg = 0;
    for (let j = 0; j < p; j++) { const k = i - j, f = tp[k] * v[k]; if (tp[k] > tp[k - 1]) pos += f; else if (tp[k] < tp[k - 1]) neg += f; }
    o[i] = neg === 0 ? 100 : 100 - 100 / (1 + pos / neg);
  }
  return o;
}

/* ---------- Tendance ---------- */
function trueRange(h, l, c) { return h.map((x, i) => i === 0 ? x - l[i] : Math.max(x - l[i], Math.abs(x - c[i - 1]), Math.abs(l[i] - c[i - 1]))); }
function atr(h, l, c, p) { return rma(trueRange(h, l, c), p); }
function bbands(c, p, m) {
  const mid = sma(c, p), sd = stdev(c, p);
  const up = mid.map((v, i) => nn(v) ? v + m * sd[i] : null), lo = mid.map((v, i) => nn(v) ? v - m * sd[i] : null);
  const pb = c.map((v, i) => nn(up[i]) && up[i] > lo[i] ? (v - lo[i]) / (up[i] - lo[i]) : null);
  const bw = mid.map((v, i) => nn(v) && v !== 0 ? (up[i] - lo[i]) / v : null);
  return { mid, up, lo, pb, bw };
}
function keltner(h, l, c, p, m) {
  const mid = ema(c, p), a = atr(h, l, c, p);
  return { mid, up: mid.map((v, i) => nn(v) && nn(a[i]) ? v + m * a[i] : null), lo: mid.map((v, i) => nn(v) && nn(a[i]) ? v - m * a[i] : null) };
}
function donchian(h, l, p) { const up = highest(h, p), lo = lowest(l, p); return { up, lo, mid: up.map((v, i) => nn(v) ? (v + lo[i]) / 2 : null) }; }
function supertrend(h, l, c, p, m) {
  const n = c.length, a = atr(h, l, c, p), line = NA(n), dir = NA(n);
  let fu = 0, fl = 0, d = 1, prevLine = null;
  for (let i = 0; i < n; i++) {
    if (!nn(a[i])) continue;
    const hl2 = (h[i] + l[i]) / 2, bu = hl2 + m * a[i], bl = hl2 - m * a[i];
    if (prevLine === null) { fu = bu; fl = bl; d = c[i] >= hl2 ? 1 : -1; }
    else {
      fu = (bu < fu || c[i - 1] > fu) ? bu : fu;
      fl = (bl > fl || c[i - 1] < fl) ? bl : fl;
      if (d === 1 && c[i] < fl) d = -1; else if (d === -1 && c[i] > fu) d = 1;
    }
    prevLine = d === 1 ? fl : fu; line[i] = prevLine; dir[i] = d;
  }
  return { line, dir };
}
function psar(h, l, step, mx) {
  const n = h.length, o = NA(n); if (n < 3) return o;
  let up = h[1] + l[1] > h[0] + l[0], af = step, ep = up ? h[1] : l[1], s = up ? l[0] : h[0];
  o[1] = s;
  for (let i = 2; i < n; i++) {
    s = s + af * (ep - s);
    if (up) { s = Math.min(s, l[i - 1], l[i - 2]); if (l[i] < s) { up = false; s = ep; ep = l[i]; af = step; } else if (h[i] > ep) { ep = h[i]; af = Math.min(af + step, mx); } }
    else { s = Math.max(s, h[i - 1], h[i - 2]); if (h[i] > s) { up = true; s = ep; ep = h[i]; af = step; } else if (l[i] < ep) { ep = l[i]; af = Math.min(af + step, mx); } }
    o[i] = s;
  }
  return o;
}
function ichimoku(h, l, c, t, k, b, sh) {
  const n = c.length, mid = (p) => { const hh = highest(h, p), ll = lowest(l, p); return hh.map((v, i) => nn(v) ? (v + ll[i]) / 2 : null); };
  const tenkan = mid(t), kijun = mid(k), sb = mid(b);
  const spanA = NA(n + sh), spanB = NA(n + sh), chikou = NA(n);
  for (let i = 0; i < n; i++) {
    if (nn(tenkan[i]) && nn(kijun[i])) spanA[i + sh] = (tenkan[i] + kijun[i]) / 2;
    if (nn(sb[i])) spanB[i + sh] = sb[i];
    if (i - sh >= 0) chikou[i - sh] = c[i];
  }
  return { tenkan, kijun, spanA, spanB, chikou, shift: sh };
}
function adx(h, l, c, p) {
  const n = c.length, pd = NA(n), md = NA(n);
  for (let i = 1; i < n; i++) {
    const up = h[i] - h[i - 1], dn = l[i - 1] - l[i];
    pd[i] = up > dn && up > 0 ? up : 0; md[i] = dn > up && dn > 0 ? dn : 0;
  }
  const a = atr(h, l, c, p), sp = rma(pd, p), sm = rma(md, p);
  const pdi = c.map((_, i) => nn(a[i]) && nn(sp[i]) && a[i] > 0 ? 100 * sp[i] / a[i] : null);
  const mdi = c.map((_, i) => nn(a[i]) && nn(sm[i]) && a[i] > 0 ? 100 * sm[i] / a[i] : null);
  const dx = c.map((_, i) => nn(pdi[i]) && nn(mdi[i]) && pdi[i] + mdi[i] > 0 ? 100 * Math.abs(pdi[i] - mdi[i]) / (pdi[i] + mdi[i]) : null);
  return { adx: rma(dx, p), pdi, mdi };
}
function aroon(h, l, p) {
  const n = h.length, up = NA(n), dn = NA(n);
  for (let i = p; i < n; i++) {
    let bh = 0, bl = 0, mh = -Infinity, ml = Infinity;
    for (let j = 0; j <= p; j++) { const k = i - p + j; if (h[k] >= mh) { mh = h[k]; bh = j; } if (l[k] <= ml) { ml = l[k]; bl = j; } }
    up[i] = 100 * bh / p; dn[i] = 100 * bl / p;
  }
  return { up, dn };
}

/* ---------- Volume ---------- */
function obv(c, v) { const o = NA(c.length); let s = 0; for (let i = 0; i < c.length; i++) { if (i > 0) s += c[i] > c[i - 1] ? v[i] : c[i] < c[i - 1] ? -v[i] : 0; o[i] = s; } return o; }
function mfm(h, l, c) { return c.map((x, i) => h[i] === l[i] ? 0 : ((x - l[i]) - (h[i] - x)) / (h[i] - l[i])); }
function adl(h, l, c, v) { const m = mfm(h, l, c), o = NA(c.length); let s = 0; for (let i = 0; i < c.length; i++) { s += m[i] * v[i]; o[i] = s; } return o; }
function cmf(h, l, c, v, p) {
  const m = mfm(h, l, c), a = m.map((x, i) => x * v[i]), s1 = sma(a, p), s2 = sma(v, p);
  return c.map((_, i) => nn(s1[i]) && s2[i] > 0 ? s1[i] / s2[i] : null);
}
function force(c, v, p) { return ema(c.map((x, i) => i ? (x - c[i - 1]) * v[i] : null), p); }
function vwapDaily(t, h, l, c, v) {
  const o = NA(c.length); let day = -1, pv = 0, vv = 0;
  for (let i = 0; i < c.length; i++) {
    const d = Math.floor(t[i] / 86400);
    if (d !== day) { day = d; pv = 0; vv = 0; }
    pv += (h[i] + l[i] + c[i]) / 3 * v[i]; vv += v[i]; o[i] = vv > 0 ? pv / vv : null;
  }
  return o;
}
/* delta par bougie à partir du volume agresseur acheteur fourni par Binance (tbv) */
function deltaKlines(v, tbv) { return v.map((x, i) => 2 * tbv[i] - x); }
function cumsum(a) { let s = 0; return a.map(x => (s += x)); }

/* ---------- Volatilité ---------- */
function logret(c) { return c.map((x, i) => i ? Math.log(x / c[i - 1]) : null); }
function histVol(c, p, ppy) { const s = stdev(logret(c), p); return s.map(v => nn(v) ? 100 * v * Math.sqrt(ppy) : null); }
function parkinson(h, l, p, ppy) {
  const x = h.map((v, i) => Math.log(v / l[i]) ** 2), m = sma(x, p);
  return m.map(v => nn(v) ? 100 * Math.sqrt(v / (4 * Math.LN2)) * Math.sqrt(ppy) : null);
}
function garmanKlass(o, h, l, c, p, ppy) {
  const x = h.map((v, i) => 0.5 * Math.log(v / l[i]) ** 2 - (2 * Math.LN2 - 1) * Math.log(c[i] / o[i]) ** 2), m = sma(x, p);
  return m.map(v => nn(v) ? 100 * Math.sqrt(Math.max(v, 0)) * Math.sqrt(ppy) : null);
}
function rogersSatchell(o, h, l, c, p, ppy) {
  const x = h.map((v, i) => Math.log(v / c[i]) * Math.log(v / o[i]) + Math.log(l[i] / c[i]) * Math.log(l[i] / o[i])), m = sma(x, p);
  return m.map(v => nn(v) ? 100 * Math.sqrt(Math.max(v, 0)) * Math.sqrt(ppy) : null);
}
function atrPct(h, l, c, p) { const a = atr(h, l, c, p); return a.map((v, i) => nn(v) ? 100 * v / c[i] : null); }
function drawdown(c) { let mx = -Infinity; return c.map(x => { mx = Math.max(mx, x); return 100 * (x / mx - 1); }); }
function rollSkewKurt(c, p) {
  const r = logret(c), sk = NA(c.length), ku = NA(c.length);
  for (let i = p; i < c.length; i++) {
    let m = 0; for (let j = 0; j < p; j++) m += r[i - j]; m /= p;
    let s2 = 0, s3 = 0, s4 = 0; for (let j = 0; j < p; j++) { const d = r[i - j] - m; s2 += d * d; s3 += d ** 3; s4 += d ** 4; }
    s2 /= p; s3 /= p; s4 /= p; if (s2 > 0) { sk[i] = s3 / s2 ** 1.5; ku[i] = s4 / (s2 * s2) - 3; }
  }
  return { sk, ku };
}

/* ---------- Indicateur maison : variation multi-fenêtres (partie 1 de V6) ----------
   ret_W = close(t)/close(t-W) - 1 ; sigma = écart-type des log-rendements par bougie sur 1440 min, décalé d'une bougie ;
   z_W = ret_W / (sigma * sqrt(W)) ; signal +1 si >= 2 fenêtres ont z >= zT, -1 si >= 2 ont z <= -zT. */
function multiVar(c, tfMin, windowsMin, zT) {
  const n = c.length, lr = logret(c), sb = Math.max(20, Math.round(1440 / tfMin));
  const sig0 = stdev(lr, sb), sigma = NA(n); for (let i = 1; i < n; i++) sigma[i] = sig0[i - 1];
  const out = {}, ws = windowsMin.map(w => ({ w, b: Math.round(w / tfMin) })).filter(x => x.b >= 1);
  ws.forEach(({ w, b }) => {
    out[w] = c.map((x, i) => (i >= b && nn(sigma[i]) && sigma[i] > 0) ? ((x / c[i - b] - 1) / (sigma[i] * Math.sqrt(b))) : null);
  });
  const signal = c.map((_, i) => {
    let up = 0, dn = 0;
    ws.forEach(({ w }) => { const z = out[w][i]; if (nn(z)) { if (z >= zT) up++; if (z <= -zT) dn++; } });
    return up >= 2 ? 1 : dn >= 2 ? -1 : 0;
  });
  return { z: out, signal, windows: ws.map(x => x.w) };
}

/* ---------- Profil de volume (POC, VAH, VAL) ---------- */
function volumeProfile(cs, from, to, bins, vaPct) {
  from = Math.max(0, from | 0); to = Math.min(cs.length - 1, to | 0);
  if (to <= from) return null;
  let lo = Infinity, hi = -Infinity;
  for (let i = from; i <= to; i++) { lo = Math.min(lo, cs[i].low); hi = Math.max(hi, cs[i].high); }
  if (!(hi > lo)) return null;
  const step = (hi - lo) / bins, vol = new Array(bins).fill(0), buy = new Array(bins).fill(0);
  for (let i = from; i <= to; i++) {
    const c = cs[i], a = Math.min(bins - 1, Math.floor((c.low - lo) / step)), b = Math.min(bins - 1, Math.floor((c.high - lo) / step));
    const k = b - a + 1, bf = c.volume > 0 ? (c.tbv || 0) / c.volume : 0.5;
    for (let j = a; j <= b; j++) { vol[j] += c.volume / k; buy[j] += c.volume / k * bf; }
  }
  let poc = 0; for (let j = 1; j < bins; j++) if (vol[j] > vol[poc]) poc = j;
  const total = vol.reduce((s, x) => s + x, 0); let acc = vol[poc], a = poc, b = poc;
  while (acc < total * vaPct && (a > 0 || b < bins - 1)) {
    const up = b < bins - 1 ? vol[b + 1] : -1, dn = a > 0 ? vol[a - 1] : -1;
    if (up >= dn) { b++; acc += vol[b]; } else { a--; acc += vol[a]; }
  }
  return { lo, hi, step, vol, buy, poc: lo + (poc + 0.5) * step, vah: lo + (b + 1) * step, val: lo + a * step, max: vol[poc] };
}

/* ---------- Pivots classiques (veille UTC) ---------- */
function pivotsDaily(t, h, l, c) {
  const n = c.length, P = NA(n), R1 = NA(n), S1 = NA(n), R2 = NA(n), S2 = NA(n);
  let day = Math.floor(t[0] / 86400), dh = h[0], dl = l[0], dc = c[0], prev = null;
  for (let i = 0; i < n; i++) {
    const d = Math.floor(t[i] / 86400);
    if (d !== day) { prev = { h: dh, l: dl, c: dc }; day = d; dh = h[i]; dl = l[i]; }
    dh = Math.max(dh, h[i]); dl = Math.min(dl, l[i]); dc = c[i];
    if (prev) {
      const p = (prev.h + prev.l + prev.c) / 3; P[i] = p; R1[i] = 2 * p - prev.l; S1[i] = 2 * p - prev.h;
      R2[i] = p + (prev.h - prev.l); S2[i] = p - (prev.h - prev.l);
    }
  }
  return { P, R1, S1, R2, S2 };
}

/* ---------- ZigZag, swings et Fibonacci ---------- */
/* Seuil de retournement `thr` en prix (ex. 3 x ATR). Retourne les pivots confirmés puis le pivot en cours. */
function zigzag(h, l, thr) {   // thr : nombre (prix) ou tableau par bougie (ex. k x ATR) ; chaque pivot porte conf = bougie de confirmation
  const n = h.length; if (n < 3) return [];
  const th = (i) => Array.isArray(thr) ? (nn(thr[i]) ? thr[i] : Infinity) : thr;
  const piv = []; let dir = 0, hi = h[0], hiI = 0, lo = l[0], loI = 0;
  for (let i = 1; i < n; i++) {
    const T = th(i);
    if (dir === 0) {
      if (h[i] > hi) { hi = h[i]; hiI = i; }
      if (l[i] < lo) { lo = l[i]; loI = i; }
      if (hi - lo >= T) {
        if (hiI > loI) { piv.push({ i: loI, price: lo, type: 'L', conf: i }); dir = 1; }
        else { piv.push({ i: hiI, price: hi, type: 'H', conf: i }); dir = -1; }
      }
    } else if (dir === 1) {
      if (h[i] > hi) { hi = h[i]; hiI = i; }
      else if (hi - l[i] >= T) { piv.push({ i: hiI, price: hi, type: 'H', conf: i }); dir = -1; lo = l[i]; loI = i; }
    } else {
      if (l[i] < lo) { lo = l[i]; loI = i; }
      else if (h[i] - lo >= T) { piv.push({ i: loI, price: lo, type: 'L', conf: i }); dir = 1; hi = h[i]; hiI = i; }
    }
  }
  if (dir === 1) piv.push({ i: hiI, price: hi, type: 'H', pending: true });
  else if (dir === -1) piv.push({ i: loI, price: lo, type: 'L', pending: true });
  return piv;
}
function fractals(h, l, k) {
  const out = [];
  for (let i = k; i < h.length - k; i++) {
    let isH = true, isL = true;
    for (let j = 1; j <= k; j++) { if (h[i] <= h[i - j] || h[i] <= h[i + j]) isH = false; if (l[i] >= l[i - j] || l[i] >= l[i + j]) isL = false; }
    if (isH) out.push({ i, price: h[i], type: 'H' }); if (isL) out.push({ i, price: l[i], type: 'L' });
  }
  return out.sort((a, b) => a.i - b.i);
}
const FIB_RET = [0, 0.236, 0.382, 0.5, 0.618, 0.65, 0.786, 1];
const FIB_EXT = [1.272, 1.618, 2, 2.618];
/* A = début de la jambe, B = fin de la jambe. Niveau r : B - (B - A) * r (0 = B, 1 = A).
   Extensions e : B + (B - A) * (e - 1) (prolongement de la jambe au-delà de B). */
function fibLevels(A, B) {
  const d = B - A;
  return {
    ret: FIB_RET.map(r => ({ r, price: B - d * r })),
    ext: FIB_EXT.map(e => ({ r: e, price: B + d * (e - 1) })),
    up: d > 0
  };
}
function fibPosition(A, B, price) { return (B - price) / (B - A); }  // 0 = au niveau de B, 1 = retour complet sur A

/* ---------- Patterns de chandeliers ---------- */
function patterns(cs) {
  const out = [], n = cs.length, bodyOf = (c) => Math.abs(c.close - c.open);
  const cl = cs.map(c => c.close), ma = sma(cl, 10);
  for (let i = 3; i < n; i++) {
    const c = cs[i], p = cs[i - 1], q = cs[i - 2];
    const body = bodyOf(c), rng = c.high - c.low; if (!(rng > 0)) continue;
    const up = c.high - Math.max(c.open, c.close), lw = Math.min(c.open, c.close) - c.low;
    let avg = 0; for (let j = 1; j <= 10 && i - j >= 0; j++) avg += bodyOf(cs[i - j]); avg /= Math.min(10, i);
    const down = nn(ma[i - 1]) && cl[i - 1] < ma[i - 1], upT = nn(ma[i - 1]) && cl[i - 1] > ma[i - 1];
    const green = c.close > c.open, red = c.close < c.open, pg = p.close > p.open, pr = p.close < p.open;
    const add = (name, dir) => out.push({ i, name, dir });
    if (body <= 0.1 * rng) add('Doji', 0);
    if (body > 0 && lw >= 2 * body && up <= 0.3 * body + 0.05 * rng) add(down ? 'Marteau' : (upT ? 'Pendu' : 'Marteau/Pendu'), down ? 1 : upT ? -1 : 0);
    if (body > 0 && up >= 2 * body && lw <= 0.3 * body + 0.05 * rng) add(upT ? 'Étoile filante' : (down ? 'Marteau inversé' : 'Étoile/Marteau inv.'), upT ? -1 : down ? 1 : 0);
    if (body >= 0.95 * rng && body > 1.2 * avg) add(green ? 'Marubozu ↑' : 'Marubozu ↓', green ? 1 : -1);
    if (green && pr && c.open <= p.close && c.close >= p.open && body > bodyOf(p)) add('Engulfing haussier', 1);
    if (red && pg && c.open >= p.close && c.close <= p.open && body > bodyOf(p)) add('Engulfing baissier', -1);
    if (bodyOf(p) > avg && body < bodyOf(p) * 0.6 && Math.max(c.open, c.close) < Math.max(p.open, p.close) && Math.min(c.open, c.close) > Math.min(p.open, p.close)) {
      if (pr && green) add('Harami haussier', 1); if (pg && red) add('Harami baissier', -1);
    }
    if (pr && green && bodyOf(p) > avg && c.open < p.close && c.close > (p.open + p.close) / 2 && c.close < p.open) add('Piercing', 1);
    if (pg && red && bodyOf(p) > avg && c.open > p.close && c.close < (p.open + p.close) / 2 && c.close > p.open) add('Dark cloud', -1);
    if (q.close < q.open && bodyOf(q) > avg && bodyOf(p) < 0.3 * avg + 0.0 && Math.max(p.open, p.close) < q.close && green && c.close > (q.open + q.close) / 2) add('Étoile du matin', 1);
    if (q.close > q.open && bodyOf(q) > avg && bodyOf(p) < 0.3 * avg && Math.min(p.open, p.close) > q.close && red && c.close < (q.open + q.close) / 2) add('Étoile du soir', -1);
    if (green && pg && q.close > q.open && c.close > p.close && p.close > q.close && c.open > p.open && c.open < p.close && p.open > q.open && p.open < q.close) add('3 soldats blancs', 1);
    if (red && pr && q.close < q.open && c.close < p.close && p.close < q.close && c.open < p.open && c.open > p.close && p.open < q.open && p.open > q.close) add('3 corbeaux noirs', -1);
  }
  return out;
}

/* ---------- Statistiques ---------- */
function pearson(a, b) {
  const n = Math.min(a.length, b.length); let sa = 0, sb = 0, c = 0;
  const x = [], y = [];
  for (let i = 0; i < n; i++) if (nn(a[i]) && nn(b[i])) { x.push(a[i]); y.push(b[i]); }
  c = x.length; if (c < 3) return null;
  sa = x.reduce((s, v) => s + v, 0) / c; sb = y.reduce((s, v) => s + v, 0) / c;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < c; i++) { sxy += (x[i] - sa) * (y[i] - sb); sxx += (x[i] - sa) ** 2; syy += (y[i] - sb) ** 2; }
  return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null;
}
function rollingCorr(a, b, p) {
  const o = NA(a.length);
  for (let i = p - 1; i < a.length; i++) o[i] = pearson(a.slice(i - p + 1, i + 1), b.slice(i - p + 1, i + 1));
  return o;
}
function zscore(a, p) { const m = sma(a, p), s = stdev(a, p); return a.map((v, i) => nn(v) && nn(m[i]) && s[i] > 0 ? (v - m[i]) / s[i] : null); }

/* ---------- Carnet d'ordres (section 12.3) ----------
   bids/asks : [[prix, qty], ...] triés du meilleur au pire. */
function bookMetrics(bids, asks, levels, bpsBand) {
  if (!bids.length || !asks.length) return null;
  const bb = bids[0], ba = asks[0], mid = (bb[0] + ba[0]) / 2;
  const sumN = (a, n) => a.slice(0, n).reduce((s, x) => s + x[1], 0);
  const vb = sumN(bids, levels), va = sumN(asks, levels);
  const band = (a, side) => a.filter(x => Math.abs(x[0] - mid) / mid * 1e4 <= bpsBand).reduce((s, x) => s + x[1], 0);
  const b2 = band(bids), a2 = band(asks);
  return {
    mid, spread: ba[0] - bb[0], spreadBps: (ba[0] - bb[0]) / mid * 1e4,
    microprice: (bb[1] * ba[0] + ba[1] * bb[0]) / (bb[1] + ba[1]),
    imbL1: (bb[1] - ba[1]) / (bb[1] + ba[1]), imbN: (vb - va) / (vb + va), levels,
    depthBid: b2, depthAsk: a2, imbBand: (b2 - a2) / ((b2 + a2) || 1), bpsBand
  };
}
/* prix moyen d'exécution pour un notionnel en USD ; side 'buy' parcourt les asks */
function slippage(book, usd, mid) {
  let rem = usd, qty = 0, cost = 0;
  for (const [p, q] of book) { const take = Math.min(rem, p * q); cost += take; qty += take / p; rem -= take; if (rem <= 1e-9) break; }
  if (qty === 0) return null;
  const avg = cost / qty; return { avg, bps: Math.abs(avg - mid) / mid * 1e4, filled: rem <= 1e-9 };
}
function findWalls(side, k) {
  if (side.length < 5) return [];
  const v = side.map(x => x[1]).sort((a, b) => a - b), med = v[Math.floor(v.length / 2)];
  return side.filter(x => x[1] >= k * med).slice(0, 8);
}

/* ---------- Options (section 12.9) ---------- */
function normPdf(x) { return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI); }
function normCdf(x) { // Abramowitz-Stegun
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}
function bsGreeks(S, K, T, iv, isCall) {
  if (!(T > 0) || !(iv > 0) || !(S > 0)) return null;
  const sq = iv * Math.sqrt(T), d1 = (Math.log(S / K) + 0.5 * iv * iv * T) / sq, d2 = d1 - sq;
  return { delta: isCall ? normCdf(d1) : normCdf(d1) - 1, gamma: normPdf(d1) / (S * sq), vega: S * normPdf(d1) * Math.sqrt(T) / 100, d1, d2 };
}
function maxPain(opts) {
  const ks = [...new Set(opts.map(o => o.strike))].sort((a, b) => a - b); let best = null;
  ks.forEach(K => {
    let s = 0; opts.forEach(o => { s += o.oi * (o.call ? Math.max(0, K - o.strike) : Math.max(0, o.strike - K)); });
    if (best === null || s < best.v) best = { K, v: s };
  });
  return best ? best.K : null;
}

/* Zones de déséquilibre (mêmes règles que study/fvg_ob.js). Chaque zone est connue à la clôture de la bougie f (aucune information future).
   fvgZones : écart de 3 bougies, haussier si low[i] > high[i-2], baissier si high[i] < low[i-2], taille minimale minGap × ATR.
   orderBlocks : dernière bougie opposée (dans les 3 avant) d'un déplacement dont le corps ≥ disp × ATR et dont la clôture casse le plus haut / bas des 20 bougies précédentes.
   Retour : [{ kind: 'FVG' | 'OB', dir: 1 | -1, f, bot, top, k? }] ; la fin de vie (mitigation) est à suivre côté appelant. */
function fvgZones(cs, minGap) {
  minGap = minGap == null ? 0.5 : minGap; const h = cs.map(x => x.h), l = cs.map(x => x.l), c = cs.map(x => x.c), a = atr(h, l, c, 14), out = [];
  for (let i = 2; i < cs.length; i++) { const A = a[i]; if (!nn(A)) continue;
    if (l[i] > h[i - 2] && l[i] - h[i - 2] >= minGap * A) out.push({ kind: 'FVG', dir: 1, f: i, bot: h[i - 2], top: l[i] });
    else if (h[i] < l[i - 2] && l[i - 2] - h[i] >= minGap * A) out.push({ kind: 'FVG', dir: -1, f: i, bot: h[i], top: l[i - 2] }); }
  return out;
}
function orderBlocks(cs, disp) {
  disp = disp == null ? 1.5 : disp; const o = cs.map(x => x.o), h = cs.map(x => x.h), l = cs.map(x => x.l), c = cs.map(x => x.c), a = atr(h, l, c, 14), out = [], used = new Set();
  for (let d = 21; d < cs.length; d++) { const A = a[d - 1]; if (!nn(A)) continue;
    for (const dir of [1, -1]) { if (!(dir * (c[d] - o[d]) >= disp * A)) continue; let ref = dir > 0 ? -Infinity : Infinity; for (let m = d - 20; m < d; m++) ref = dir > 0 ? Math.max(ref, h[m]) : Math.min(ref, l[m]);
      if (!(dir > 0 ? c[d] > ref : c[d] < ref)) continue; let k = -1; for (let m = d - 1; m >= d - 3; m--) if (dir > 0 ? c[m] < o[m] : c[m] > o[m]) { k = m; break; }
      if (k < 0 || used.has(dir * 1e9 + k)) continue; used.add(dir * 1e9 + k); out.push({ kind: 'OB', dir, f: d, k, bot: l[k], top: h[k] }); } }
  return out;
}

const API = {
  sma, ema, rma, wma, hma, vwma, stdev, highest, lowest, rsi, macd, stoch, stochRsi, cci, roc, willr, ao, mfi,
  trueRange, atr, bbands, keltner, donchian, supertrend, psar, ichimoku, adx, aroon, obv, adl, cmf, force, vwapDaily,
  deltaKlines, cumsum, logret, histVol, parkinson, garmanKlass, rogersSatchell, atrPct, drawdown, rollSkewKurt,
  multiVar, volumeProfile, pivotsDaily, zigzag, fractals, fibLevels, fibPosition, FIB_RET, FIB_EXT, patterns, fvgZones, orderBlocks,
  pearson, rollingCorr, zscore, bookMetrics, slippage, findWalls, bsGreeks, maxPain, normCdf
};
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.IND = API;
})(typeof window !== 'undefined' ? window : globalThis);
