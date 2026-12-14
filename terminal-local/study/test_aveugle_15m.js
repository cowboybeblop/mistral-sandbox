/* Test à l'aveugle (série 2) — génération des 100 images coupées AU MOMENT du contact avec la bande basse. Protocole : docs/TEST_AVEUGLE_15M_PROTOCOLE.md.
   Ce script ne fait aucun pari : il fabrique les images (sans la suite) et range la suite dans un fichier scellé, lu seulement par study/test_aveugle_reveal.js.
   Usage : node study/test_aveugle_15m.js <dossier CSV 15m 2023-2025> <dossier 1m (cache)> <dossier images> <fichier scellé> */
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const L = require('./touche_lib.js'), { nn, IND, prep, feat, panel, fmtP, dt } = L, U = require('./univers_top100.json');
const [DIR, M1, IMG, SEAL] = process.argv.slice(2);
const HZ = +(process.env.HORIZ || 480), EXCL = process.env.EXCLUDE ? JSON.parse(fs.readFileSync(process.env.EXCLUDE, 'utf8')) : [];   // suite en minutes ; cas déjà vus à exclure (même crypto, ±3 jours)
const Y0 = Date.UTC(2024, 0, 1) / 1000, Y1 = Date.UTC(2026, 0, 1) / 1000, PRE = 80, POST = 32, K = 2.5;
let seed = +(process.env.SEED || 20261215);   // test n° 2 (hausse / baisse) : SEED=20261216
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rankOf = (sym, t) => { const Lst = U[String(new Date(t * 1000).getUTCFullYear())]; if (!Lst) return 0; const r = Lst.indexOf(sym); return r < 0 ? 0 : r + 1; };
const raw = {};
function loadRaw(sym) { if (!raw[sym]) raw[sym] = L.load(DIR, sym); return raw[sym]; }
/* bougies 1 minute d'un jour (archives quotidiennes Binance, miroir S3) */
function day1m(sym, d) {
  const ds = new Date(d * 86400 * 1000).toISOString().slice(0, 10), f = path.join(M1, `${sym}-1m-${ds}.csv`);
  if (!fs.existsSync(f)) { const z = f + '.zip';
    try { execSync(`curl -sf -o "${z}" "https://s3-ap-northeast-1.amazonaws.com/data.binance.vision/data/spot/daily/klines/${sym}/1m/${sym}-1m-${ds}.zip"`); fs.writeFileSync(f, execSync(`unzip -p "${z}"`)); fs.unlinkSync(z); } catch (e) { return []; } }
  return fs.readFileSync(f, 'utf8').trim().split('\n').filter(l => /^\d/.test(l)).map(l => { const x = l.split(','); let t = +x[0]; t = t > 1e14 ? Math.floor(t / 1e6) : Math.floor(t / 1000); return { t, o: +x[1], h: +x[2], l: +x[3], c: +x[4], v: +x[5], tb: +x[9] }; });
}
const loBand = (prev, x) => { const a = prev.concat([x]), mu = a.reduce((s, y) => s + y, 0) / a.length, sd = Math.sqrt(a.reduce((s, y) => s + (y - mu) ** 2, 0) / a.length); return mu - 2 * sd; };
/* ---------- candidats : premières touches 2024-2025, top 30 ---------- */
const syms = Array.from(new Set(['BTCUSDT'].concat(U['2024'].slice(0, 30), U['2025'].slice(0, 30))));
const C = [];
for (const s of syms) { const m = loadRaw(s); if (!m || m.n < 5000) continue; const B = IND.bbands(m.c, 20, 2);
  for (let i = 5000; i < m.n - 60; i++) { const t = m.t[i]; if (t < Y0 || t >= Y1) continue; const rk = rankOf(s, t); if (!rk || rk > 30) continue;
    if (!(m.l[i] <= B.lo[i])) continue; let ok = true; for (let q = i - 10; q < i; q++) if (m.l[q] <= B.lo[q]) { ok = false; break; } if (ok) C.push({ sym: s, i, t, rk }); } }
process.stderr.write(`${C.length} premières touches candidates\n`);
/* ---------- tirage, reconstitution du contact en 1 minute ---------- */
const order = C.map((e, k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).map(x => C[x[1]]), perY = {}, perS = {}, CAS = []; let rejets = 0;
for (const e of order) {
  const y = new Date(e.t * 1000).getUTCFullYear(); if ((perY[y] || 0) >= 50 || (perS[e.sym] || 0) >= 3) continue;
  if (EXCL.some(z => z.sym === e.sym && Math.abs(z.tTouch - e.t) < 3 * 86400)) continue;
  const m = loadRaw(e.sym), i = e.i, prev = m.c.slice(i - 19, i);
  let x = m.c[i - 1]; for (let k = 0; k < 60; k++) x = loBand(prev, x);           // prix de contact : x = bande basse calculée avec x comme prix du moment
  const d0 = Math.floor(e.t / 86400); let mins = day1m(e.sym, d0).concat(day1m(e.sym, d0 + 1)); if (HZ > 480) mins = mins.concat(day1m(e.sym, d0 + 2));
  const inC = mins.filter(b => b.t >= e.t && b.t < e.t + 900), mi = inC.findIndex(b => b.l <= x);
  if (inC.length < 15 || mi < 0) { rejets++; continue; }
  const k0 = mins.indexOf(inC[mi]), path1m = mins.slice(k0 + 1, k0 + 1 + HZ);
  if (path1m.length < HZ) { rejets++; continue; }
  let hi = inC[mi].o, vol = 0, tb = 0; for (let q = 0; q < mi; q++) { hi = Math.max(hi, inC[q].h); vol += inC[q].v; tb += inC[q].tb; } hi = Math.max(hi, inC[0].o);
  perY[y] = (perY[y] || 0) + 1; perS[e.sym] = (perS[e.sym] || 0) + 1;
  CAS.push(Object.assign({}, e, { P0: x, tTouch: inC[mi].t, prov: { o: inC[0].o, h: Math.max(hi, x), l: x, c: x, v: vol, tb }, path1m: path1m.map(b => [b.t, b.o, b.h, b.l, b.c]) }));
  if (CAS.length === 100) break;
}
CAS.sort((a, b) => a.tTouch - b.tTouch); CAS.forEach((e, k) => { e.n = k + 1; });
process.stderr.write(`${CAS.length} cas retenus, ${rejets} rejetés (contact non reconstituable en 1 minute)\n`);
/* ---------- séries tronquées à l'instant du contact (bougie provisoire) ---------- */
const btcRaw = loadRaw('BTCUSDT'), btc = prep(Object.assign({}, btcRaw), null); btc.idx = new Map(btc.t.map((x, i) => [x, i]));
function cutSeries(e) { const m = loadRaw(e.sym), a = Math.max(0, e.i - 4000), sl = (k) => m[k].slice(a, e.i);
  const s = { sym: e.sym, t: sl('t').concat([m.t[e.i]]), o: sl('o').concat([e.prov.o]), h: sl('h').concat([e.prov.h]), l: sl('l').concat([e.prov.l]), c: sl('c').concat([e.prov.c]), v: sl('v').concat([e.prov.v]), tb: sl('tb').concat([e.prov.tb]) };
  s.n = s.c.length; return prep(s, e.sym === 'BTCUSDT' ? null : btc); }
/* ---------- dessin (coupé au contact) ---------- */
function chart(m, i, e, atr) {
  const a = i - PRE, b = i + POST, N = b - a + 1, W = 1180, padR = 70, bw = (W - padR) / N, X = (q) => (q - a + 0.5) * bw;
  const PY = [24, 640], VY = [652, 752], RY = [764, 864], MY = [876, 966], HT = 980;
  let lo = Infinity, hi = -Infinity; for (let q = a; q <= i; q++) { lo = Math.min(lo, m.l[q]); hi = Math.max(hi, m.h[q]); } for (let q = i - 10; q <= i; q++) { lo = Math.min(lo, m.bb.lo[q]); hi = Math.max(hi, m.bb.up[q]); }
  lo = Math.min(lo, e.P0 - 2.7 * atr); hi = Math.max(hi, e.P0 + 2.7 * atr); const pad = (hi - lo) * 0.04; lo -= pad; hi += pad; const Y = (v) => PY[0] + (hi - v) / (hi - lo) * (PY[1] - PY[0]);
  const g = [], line = (arr, col, w, dash, ys, Yf, op) => { let d = '', pen = false; for (let q = a; q <= i; q++) { const val = arr[q]; if (!nn(val)) { pen = false; continue; } d += (pen ? 'L' : 'M') + X(q).toFixed(1) + ',' + Yf(val).toFixed(1); pen = true; } g.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} ${op ? `opacity="${op}"` : ''} clip-path="url(#cp${ys})"/>`); };
  g.push(`<defs>${[['P', PY], ['V', VY], ['R', RY], ['M', MY]].map(([k, y]) => `<clipPath id="cp${k}"><rect x="0" y="${y[0]}" width="${W - padR}" height="${y[1] - y[0]}"/></clipPath>`).join('')}</defs>`);
  for (const [y0, y1] of [PY, VY, RY, MY]) g.push(`<rect x="0" y="${y0}" width="${W - padR}" height="${y1 - y0}" fill="none" stroke="#2a2e39"/>`);
  g.push(`<rect x="${X(i + 0.5)}" y="0" width="${W - padR - X(i + 0.5)}" height="${HT}" fill="#ffffff05"/><text x="${X(i + 0.5) + 8}" y="16" fill="#8a93a6" font-size="11">À DÉCIDER — la suite est cachée</text>`);
  { let up = '', dn = ''; for (let q = a; q <= i; q++) if (nn(m.bb.up[q])) up += (up ? 'L' : 'M') + X(q).toFixed(1) + ',' + Y(m.bb.up[q]).toFixed(1); for (let q = i; q >= a; q--) if (nn(m.bb.lo[q])) dn += 'L' + X(q).toFixed(1) + ',' + Y(m.bb.lo[q]).toFixed(1); g.push(`<path d="${up}${dn}Z" fill="#2962ff14" clip-path="url(#cpP)"/>`); }
  line(m.bb.up, '#2962ff', 1.3, null, 'P', Y); line(m.bb.lo, '#2962ff', 1.6, null, 'P', Y); line(m.bb.mid, '#ff6d00aa', 1, '4 3', 'P', Y); line(m.e50, '#00bcd4', 1.1, null, 'P', Y); line(m.e200, '#ffa726', 1.4, null, 'P', Y);
  { const vw = m.vwap.map((x, q) => q > 0 && Math.floor(m.t[q] / 86400) !== Math.floor(m.t[q - 1] / 86400) ? null : x); line(vw, '#e040fb', 1, '2 2', 'P', Y); }
  { const su = m.st.line.map((x, q) => m.st.dir[q] > 0 ? x : null), sd = m.st.line.map((x, q) => m.st.dir[q] < 0 ? x : null); line(su, '#26a69a', 1.2, null, 'P', Y, 0.8); line(sd, '#ef5350', 1.2, null, 'P', Y, 0.8); }
  for (const [k, col] of [['P', '#9e9e9e'], ['S1', '#80cbc4'], ['S2', '#4db6ac'], ['R1', '#ef9a9a']]) { const val = m.pv[k][i]; if (nn(val) && val > lo && val < hi) g.push(`<line x1="${X(a)}" x2="${X(i)}" y1="${Y(val)}" y2="${Y(val)}" stroke="${col}" stroke-width="0.8" stroke-dasharray="1 4"/><text x="${X(a) + 2}" y="${Y(val) - 2}" fill="${col}" font-size="10">${k}</text>`); }
  for (const z of m.zones) { if (!(z.f <= i && z.end > i && z.f > i - 300)) continue; const zt = Math.min(z.top, hi), zb = Math.max(z.bot, lo); if (zt <= zb) continue; const x0 = X(Math.max(z.f, a)), x1 = X(i); const col = z.dir > 0 ? '38,166,154' : '239,83,80';
    g.push(`<rect x="${x0}" y="${Y(zt)}" width="${Math.max(2, x1 - x0)}" height="${Math.max(1, Y(zb) - Y(zt))}" fill="rgba(${col},0.13)" stroke="rgba(${col},0.55)" stroke-width="0.7" clip-path="url(#cpP)"/><text x="${x0 + 2}" y="${Y(zt) + 10}" fill="rgba(${col},0.9)" font-size="9" clip-path="url(#cpP)">${z.kind}</text>`); }
  { let leg = null; for (let q = m.zz.length - 1; q >= 1; q--) if (m.zz[q].conf <= i) { leg = { a: m.zz[q - 1], b: m.zz[q] }; break; }
    if (leg) { const xa = X(Math.max(a, leg.a.i)), xb = X(Math.max(a, leg.b.i)); g.push(`<line x1="${xa}" x2="${xb}" y1="${Y(leg.a.price)}" y2="${Y(leg.b.price)}" stroke="#fff59d" stroke-width="0.8" stroke-dasharray="3 3" clip-path="url(#cpP)"/>`);
      for (const r of [0.382, 0.5, 0.618, 0.786]) { const val = leg.b.price - (leg.b.price - leg.a.price) * r; if (val > lo && val < hi) g.push(`<line x1="${xb}" x2="${X(i)}" y1="${Y(val)}" y2="${Y(val)}" stroke="#fff59d" stroke-width="0.6" opacity="0.55"/><text x="${xb + 2}" y="${Y(val) - 2}" fill="#fff59d" opacity="0.7" font-size="9">${r}</text>`); } } }
  for (let q = a; q <= i; q++) { const up = m.c[q] >= m.o[q], col = q === i ? '#ffd600' : up ? '#26a69a' : '#ef5350', x = X(q), y0 = Y(Math.max(m.o[q], m.c[q])), y1 = Y(Math.min(m.o[q], m.c[q]));
    g.push(`<line x1="${x}" x2="${x}" y1="${Y(m.h[q])}" y2="${Y(m.l[q])}" stroke="${col}"/><rect x="${x - bw * 0.36}" y="${y0}" width="${bw * 0.72}" height="${Math.max(1, y1 - y0)}" fill="${col}" ${q === i ? 'fill-opacity="0.55" stroke="#ffd600" stroke-dasharray="2 1"' : ''}/>`); }
  // règle en ATR à droite du contact (repère, pas un signal)
  for (const [k, col] of [[2.5, '#66bb6a'], [1, '#66bb6a88'], [0, '#ffd600'], [-1, '#ef535088'], [-2.5, '#ef5350']]) { const val = e.P0 + k * atr; g.push(`<line x1="${X(i)}" x2="${W - padR}" y1="${Y(val)}" y2="${Y(val)}" stroke="${col}" stroke-width="${k === 0 ? 1.2 : 0.8}" stroke-dasharray="${k === 0 ? '' : '5 4'}"/><text x="${W - padR + 3}" y="${Y(val) + 4}" fill="${col}" font-size="10">${k === 0 ? 'P0' : (k > 0 ? '+' : '') + k + ' ATR'}</text>`); }
  for (let k = 0; k <= 5; k++) { const val = lo + (hi - lo) * k / 5; g.push(`<text x="${X(a) + 2}" y="${Y(val) + 4}" fill="#5d6575" font-size="10">${fmtP(val)}</text>`); }
  { let vmax = 0; for (let q = a; q <= i; q++) vmax = Math.max(vmax, m.v[q]); const Yv = (x) => VY[1] - x / vmax * (VY[1] - VY[0] - 4);
    for (let q = a; q <= i; q++) { const buy = m.v[q] > 0 ? m.tb[q] / m.v[q] : 0.5, col = q === i ? '#ffd600' : buy >= 0.5 ? '#26a69a' : '#ef5350'; g.push(`<rect x="${X(q) - bw * 0.36}" y="${Yv(m.v[q])}" width="${bw * 0.72}" height="${VY[1] - Yv(m.v[q])}" fill="${col}" opacity="${0.35 + 0.6 * Math.abs(buy - 0.5) * 2}"/>`); }
    line(m.vs, '#b0bec5', 1, null, 'V', Yv); g.push(`<text x="4" y="${VY[0] + 11}" fill="#8a93a6" font-size="10">Volume (vert = majorité acheteuse) · moyenne 20 · bougie jaune = volume accumulé jusqu'au contact</text>`); }
  { const Yr = (x) => RY[1] - x / 100 * (RY[1] - RY[0]); for (const lv of [30, 50, 70]) g.push(`<line x1="0" x2="${W - padR}" y1="${Yr(lv)}" y2="${Yr(lv)}" stroke="#363a45" stroke-dasharray="2 3"/><text x="${W - padR + 3}" y="${Yr(lv) + 4}" fill="#5d6575" font-size="10">${lv}</text>`);
    line(m.srsi.k, '#90a4ae', 0.9, null, 'R', Yr, 0.6); line(m.rsi, '#b388ff', 1.4, null, 'R', Yr); g.push(`<text x="4" y="${RY[0] + 11}" fill="#b388ff" font-size="10">RSI 14</text><text x="52" y="${RY[0] + 11}" fill="#90a4ae" font-size="10">Stoch RSI</text>`); }
  { let mx = 0; for (let q = a; q <= i; q++) for (const s of [m.macd.line, m.macd.signal, m.macd.hist]) if (nn(s[q])) mx = Math.max(mx, Math.abs(s[q])); const mid = (MY[0] + MY[1]) / 2, Ym = (x) => mid - x / (mx || 1) * (MY[1] - MY[0]) / 2 * 0.92;
    for (let q = a; q <= i; q++) { const hv = m.macd.hist[q]; if (!nn(hv)) continue; g.push(`<rect x="${X(q) - bw * 0.3}" y="${Math.min(Ym(hv), mid)}" width="${bw * 0.6}" height="${Math.abs(Ym(hv) - mid)}" fill="${hv >= 0 ? (hv >= (m.macd.hist[q - 1] || 0) ? '#26a69a' : '#b2dfdb') : (hv <= (m.macd.hist[q - 1] || 0) ? '#ef5350' : '#ffcdd2')}" opacity="0.8"/>`); }
    line(m.macd.line, '#2962ff', 1.2, null, 'M', Ym); line(m.macd.signal, '#ff6d00', 1.2, null, 'M', Ym); g.push(`<text x="4" y="${MY[0] + 11}" fill="#8a93a6" font-size="10">MACD 12 26 9</text>`); }
  for (let q = a; q <= i; q += 16) g.push(`<text x="${X(q)}" y="${HT - 1}" fill="#5d6575" font-size="9" text-anchor="middle">${dt(m.t[q]).slice(5)}</text>`);
  return `<svg viewBox="0 0 ${W} ${HT + 4}" width="${W}" height="${HT + 4}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${HT + 4}" fill="#131722"/>${g.join('')}</svg>`;
}
const cards = [], pub = [];
for (const e of CAS) { const m = cutSeries(e), i = m.n - 1, atr = m.A[i - 1], F = feat(m, i, btc, 1);
  e.atr = atr; e.F = F;
  const hd = `<b>#${e.n}</b> · ${e.sym.replace('USDT', '')} · contact le ${dt(e.tTouch)} UTC (bougie 15 min de ${dt(m.t[i]).slice(11)}, en cours) · rang ${e.rk} · <b>P0 = ${fmtP(e.P0)}</b> · ATR = ${fmtP(atr)} (${(100 * atr / e.P0).toFixed(2)} %)`;
  cards.push(`<div class="card" id="c${e.n}"><div class="hd">${hd}</div><div class="bd">${chart(m, i, e, atr)}<div class="pn">${panel({ F, cut: true })}</div></div></div>`);
  pub.push({ n: e.n, sym: e.sym, tTouch: e.tTouch, rk: e.rk, P0: e.P0, atr }); }
const css = `body{background:#0b0e14;color:#d1d4dc;font:12px system-ui,sans-serif;margin:0}.card{width:1580px;padding:6px;box-sizing:border-box;margin-bottom:8px}.hd{font-size:14px;padding:4px 2px 6px}.bd{display:flex;gap:6px}.pn{width:388px;font-size:11.3px}
table{border-collapse:collapse;width:100%}td{padding:0.5px 3px;border-bottom:1px solid #1e222d}td:first-child{color:#8a93a6}th{text-align:left;color:#ffd600;padding:3px 3px 1px;font-size:11.5px}`;
fs.mkdirSync(IMG, { recursive: true });
fs.writeFileSync(path.join(path.dirname(SEAL), 'aveugle.html'), `<!doctype html><meta charset="utf-8"><style>${css}</style>${cards.join('')}`);
fs.writeFileSync(path.join(IMG, 'cas.json'), JSON.stringify(pub, null, 1));
fs.writeFileSync(SEAL, JSON.stringify(CAS.map(e => ({ n: e.n, sym: e.sym, i: e.i, t: e.t, tTouch: e.tTouch, rk: e.rk, P0: e.P0, atr: e.atr, prov: e.prov, path1m: e.path1m }))));
process.stderr.write(`images à photographier : ${path.join(path.dirname(SEAL), 'aveugle.html')}\n`);
