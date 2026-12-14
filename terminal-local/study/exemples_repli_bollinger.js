/* Exemples illustrés de la règle « repli sur la moyenne, tout en Bollinger » (docs/REPLI_BOLLINGER_15M.md), règle principale seulement.
   Même logique que study/repli_bollinger_15m.js (tendance Bollinger longue 1040 × 2,9, rejet de la bande haute 20 × 2, achat limite sur la moyenne,
   stop 1,5 ATR, objectif au plus haut du rejet, 8 h), mais on garde le détail de chaque trade pour le dessiner.
   Tirage au hasard (graine fixe) dans 2025, en respectant la proportion réelle d'objectifs, de stops et de sorties à 8 h.
   Usage : node study/exemples_repli_bollinger.js <dossier CSV 5m> <fichier HTML> <nombre> */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), U = require('./univers_top100.json');
const [DIR, OUTH, NB] = process.argv.slice(2), N = +NB || 12;
const T0 = Date.UTC(2025, 0, 1) / 1000, T1 = Date.UTC(2026, 0, 1) / 1000, MAKER = 0.0008, TAKER = 0.001, slip = (rk) => rk <= 10 ? 0.0001 : 0.0003, LOOK = 20, HOLD = 96;
let seed = 20261218; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
function agg(m5, sec) { const q = { t: [], o: [], h: [], l: [], c: [], j: [] };
  for (let k = 0; k < m5.n; k++) { const b = m5.t[k] - m5.t[k] % sec, z = q.t.length - 1;
    if (z < 0 || q.t[z] !== b) { q.t.push(b); q.o.push(m5.o[k]); q.h.push(m5.h[k]); q.l.push(m5.l[k]); q.c.push(m5.c[k]); q.j.push(k); }
    else { q.h[z] = Math.max(q.h[z], m5.h[k]); q.l[z] = Math.min(q.l[z], m5.l[k]); q.c[z] = m5.c[k]; } }
  q.n = q.t.length; return q; }
function fastBB(c, p, k) { const n = c.length, mid = new Array(n).fill(null), up = new Array(n).fill(null); let s = 0, s2 = 0;
  for (let i = 0; i < n; i++) { s += c[i]; s2 += c[i] * c[i]; if (i >= p) { s -= c[i - p]; s2 -= c[i - p] * c[i - p]; }
    if (i >= p - 1) { const m = s / p, v = Math.max(0, s2 / p - m * m); mid[i] = m; up[i] = m + k * Math.sqrt(v); } } return { mid, up }; }
function load(sym) {
  const f = path.join(DIR, sym + '-5m.csv'); if (!fs.existsSync(f)) return null;
  const r = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= T0 - 40 * 86400);
  const m5 = { t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]) }; m5.n = m5.t.length;
  const q = agg(m5, 900); q.A = IND.atr(q.h, q.l, q.c, 14); q.B = IND.bbands(q.c, 20, 2); q.BL = fastBB(q.c, 1040, 2.9); return { m5, q };
}
function exit(m5, jf, E, S, T, rk) {
  const end = Math.min(m5.n - 1, jf + HOLD); let x = null, fo = TAKER + slip(rk), why = 'sortie à 8 h', jx = end;
  if (m5.l[jf] <= S) { x = Math.min(S, E); why = 'stop'; jx = jf; }
  else for (let j = jf + 1; j <= end; j++) { if (m5.l[j] <= S) { x = Math.min(S, m5.o[j]); why = 'stop'; jx = j; break; } if (m5.h[j] >= T) { x = T; fo = MAKER; why = 'objectif'; jx = j; break; } }
  if (x === null) x = m5.c[end];
  return { R: ((x / E - 1) - MAKER - fo) / ((E - S) / E), why, x, tx: m5.t[jx] };
}
const TR = [], DATA = {};
for (const s of Array.from(new Set(['BTCUSDT'].concat(U['2025'].slice(0, 30))))) {
  const D = load(s); if (!D) continue; const { m5, q } = D; DATA[s] = D; let touch = -1, lowSince = false, used = -1e9;
  for (let k = 1100; k < q.n - 40; k++) { const p = k - 1;
    if (q.h[p] >= q.B.up[p]) { touch = p; lowSince = false; } if (q.l[p] <= q.B.lo[p]) lowSince = true;
    const t = q.t[k]; if (t < T0 || t >= T1) continue; const rk = rankOf(s, t); if (!rk || rk > 30) continue; const A = q.A[p]; if (!(A > 0)) continue;
    const trend = q.BL.mid[p] > 0 && q.c[p] > q.BL.mid[p] && q.BL.mid[p] > q.BL.mid[p - 96];
    const rej = touch >= 0 && p - touch < LOOK && !lowSince && q.c[p] < q.B.up[p] && q.c[p] > q.B.mid[p];
    if (!(trend && rej && used < touch)) continue;
    const L = q.B.mid[p]; let jf = -1, E = NaN;
    for (let z = 0; z < 3; z++) { const j = q.j[k] + z; if (j >= m5.n || m5.t[j] >= t + 900) break; if (m5.l[j] < L) { jf = j; E = Math.min(L, m5.o[j]); break; } }
    if (jf < 0) continue; used = touch;
    let H = -Infinity; for (let z = touch; z <= p; z++) H = Math.max(H, q.h[z]); if (!(H > E)) continue;
    const ex = exit(m5, jf, E, E - 1.5 * A, H, rk);
    TR.push({ s, k, touch, E, S: E - 1.5 * A, H, tf: m5.t[jf], rk, ...ex });
  }
}
/* tirage proportionnel aux issues réelles */
const by = (w) => TR.filter(x => x.why === w), share = (w) => by(w).length / TR.length;
const pick = (Z, n) => { const z = Z.slice(), o = []; while (o.length < n && z.length) o.push(z.splice(Math.floor(rnd() * z.length), 1)[0]); return o; };
let nObj = Math.round(N * share('objectif')), n8 = Math.round(N * share('sortie à 8 h')); const nStop = N - nObj - n8;
const SEL = pick(by('objectif'), nObj).concat(pick(by('stop'), nStop), pick(by('sortie à 8 h'), n8)).sort((a, b) => a.tf - b.tf);
process.stderr.write(`${TR.length} trades en 2025 : objectif ${Math.round(100 * share('objectif'))} %, stop ${Math.round(100 * share('stop'))} %, 8 h ${Math.round(100 * share('sortie à 8 h'))} % ; moyenne ${(TR.reduce((a, x) => a + x.R, 0) / TR.length).toFixed(2)} R\n`);
const fmtP = (v) => v >= 1000 ? v.toFixed(1) : v >= 10 ? v.toFixed(2) : v >= 1 ? v.toFixed(4) : v.toPrecision(4), dt = (s) => new Date(s * 1000).toISOString().slice(0, 16).replace('T', ' ');
function card(e, n) {
  const { q } = DATA[e.s], kx = q.t.findIndex(t => t > e.tx) - 1, a = Math.max(0, e.touch - 40), b = Math.min(q.n - 1, Math.max(kx, e.k) + 16), N2 = b - a + 1, W = 1180, padR = 80, HT = 560, bw = (W - padR) / N2, X = (i) => (i - a + 0.5) * bw;
  let lo = Infinity, hi = -Infinity; for (let i = a; i <= b; i++) { lo = Math.min(lo, q.l[i], q.B.lo[i]); hi = Math.max(hi, q.h[i], q.B.up[i]); } lo = Math.min(lo, e.S); hi = Math.max(hi, e.H);
  const pad = (hi - lo) * 0.05; lo -= pad; hi += pad; const Y = (v) => 20 + (hi - v) / (hi - lo) * (HT - 40), g = [];
  const line = (arr, col, w, dash) => { let d = '', pen = false; for (let i = a; i <= b; i++) { const v = arr[i]; if (!(v > 0)) { pen = false; continue; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1); pen = true; } g.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`); };
  { let up = '', dn = ''; for (let i = a; i <= b; i++) up += (up ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(q.B.up[i]).toFixed(1); for (let i = b; i >= a; i--) dn += 'L' + X(i).toFixed(1) + ',' + Y(q.B.lo[i]).toFixed(1); g.push(`<path d="${up}${dn}Z" fill="#2962ff14"/>`); }
  line(q.B.up, '#2962ff', 1.3); line(q.B.lo, '#2962ff', 1.3); line(q.B.mid, '#ff6d00', 1.4, '5 3'); line(q.BL.mid, '#ab47bc', 2);
  for (let i = a; i <= b; i++) { const up = q.c[i] >= q.o[i], col = up ? '#26a69a' : '#ef5350', x = X(i); g.push(`<line x1="${x}" x2="${x}" y1="${Y(q.h[i])}" y2="${Y(q.l[i])}" stroke="${col}"/><rect x="${x - bw * 0.36}" y="${Y(Math.max(q.o[i], q.c[i]))}" width="${bw * 0.72}" height="${Math.max(1, Math.abs(Y(q.o[i]) - Y(q.c[i])))}" fill="${col}"/>`); }
  g.push(`<text x="${X(e.touch)}" y="${Y(q.h[e.touch]) - 10}" fill="#ffd600" font-size="13" text-anchor="middle">▼ touche bande haute</text>`);
  const xi = X(e.k), xo = X(Math.max(kx, e.k)) + bw / 2;
  for (const [v, col, lab] of [[e.H, '#66bb6a', 'objectif (plus haut du rejet)'], [e.E, '#4fc3f7', 'achat (moyenne)'], [e.S, '#ef5350', 'stop −1,5 ATR']]) g.push(`<line x1="${xi}" x2="${xo}" y1="${Y(v)}" y2="${Y(v)}" stroke="${col}" stroke-width="2"/><text x="${xo + 4}" y="${Y(v) + 4}" fill="${col}" font-size="11">${lab}</text>`);
  g.push(`<circle cx="${xi}" cy="${Y(e.E)}" r="6" fill="#4fc3f7" stroke="#000"/><circle cx="${xo}" cy="${Y(e.x)}" r="6" fill="${e.R > 0 ? '#66bb6a' : '#ef5350'}" stroke="#000"/>`);
  for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4; g.push(`<text x="${W - padR + 4}" y="${Y(v) + 4}" fill="#5d6575" font-size="10">${fmtP(v)}</text>`); }
  for (let i = a; i <= b; i += 12) g.push(`<text x="${X(i)}" y="${HT - 4}" fill="#5d6575" font-size="10" text-anchor="middle">${dt(q.t[i]).slice(5)}</text>`);
  const col = e.R > 0 ? '#66bb6a' : '#ef5350';
  return `<div class="card"><div class="hd"><b>Exemple ${n}</b> · ${e.s.replace('USDT', '')} · achat le ${dt(e.tf)} UTC à ${fmtP(e.E)} · issue : <b style="color:${col}">${e.why}, ${e.R >= 0 ? '+' : ''}${e.R.toFixed(2)} R</b> après frais</div>
<svg viewBox="0 0 ${W} ${HT}" width="${W}" height="${HT}"><rect width="${W}" height="${HT}" fill="#131722"/>${g.join('')}</svg>
<div class="lg">Bollinger 20 × 2 (bleu, moyenne orange pointillée) · moyenne de la Bollinger longue 1040 (violet, ~11 jours : la tendance ; souvent sous le cadre car le prix est au-dessus) · bougies 15 min</div></div>`;
}
fs.writeFileSync(OUTH, `<!doctype html><meta charset="utf-8"><style>body{background:#0b0e14;color:#d1d4dc;font:13px system-ui,sans-serif;margin:0}.card{width:1190px;padding:6px}.hd{font-size:15px;padding:4px 2px 6px}.lg{color:#8a93a6;font-size:11px;padding:3px}</style>${SEL.map((e, i) => card(e, i + 1)).join('')}`);
process.stderr.write(`${SEL.length} exemples → ${OUTH}\n`);
