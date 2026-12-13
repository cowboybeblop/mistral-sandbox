/* Galerie pour l'autocritique : trades de cassure 65 × 2,9 (avec le filtre simple), BTC + top 30, 4h, frais OKX,
   période d'OBSERVATION juillet 2024 → décembre 2025 (2026 et avant juillet 2024 restent cachés pour vérifier les idées ensuite).
   Tire 20 gagnants (R > 0,5) et 50 perdants (R < 0) au hasard, dessine chaque trade (bandes 65 × 2,9, bandes 20 × 2 en gris, EMA 200 en orange,
   volume) et écrit des pages HTML de 10 graphiques à photographier.
   Usage : node study/autocritique_galerie.js <dossier CSV 4h> <univers.json> <dossier de sortie> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE, OUTD] = process.argv.slice(2), NW = +(process.argv[5] || 20), NL = +(process.argv[6] || 50), FILT2 = process.argv[7] === 'filtres', PER = +(process.argv[8] || 10), COLS = PER > 10 ? 4 : 2, U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), A0 = process.env.GAL_A0 ? Date.parse(process.env.GAL_A0) / 1000 : Date.UTC(2024, 6, 1) / 1000, A1 = process.env.GAL_A1 ? Date.parse(process.env.GAL_A1) / 1000 : Date.UTC(2026, 0, 1) / 1000, nn = Number.isFinite;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const ema = (a, p) => { const o = new Array(a.length).fill(NaN), k = 2 / (p + 1); let e = NaN; for (let i = 0; i < a.length; i++) { e = nn(e) ? e + k * (a[i] - e) : a[i]; if (i >= p - 1) o[i] = e; } return o; };
let seed = 11; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const T = [];
const GTF = process.env.GAL_TF || '4h', GP = +(process.env.GAL_P || 65), GMAX = +(process.env.GAL_MAXB || 40);
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith(`-${GTF}.csv`))) {
  const sym = f.split('-')[0], r = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0); if (r.length < 400) continue;
  const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] }));
  ST.trades(k, { period: GP, mult: 2.9, cost: 0, from: GTF === '1h' ? 1000 : 300, maxBars: GMAX, stopATR: +(process.env.GAL_SL || 0.5), exit: 'mid', pre: FILT2 ? Object.assign({ minBeyond20: 0.3, trend200: true, antiClimax: true }, process.env.GAL_TB ? { trueBreak: true } : {}, process.env.GAL_VOL ? { minVolR: +process.env.GAL_VOL } : {}) : { minBeyond20: 0.3, trend200: true } }).forEach(t => {
    if (t.tIn < A0 || t.tIn >= A1) return; const rk = rankOf(sym, t.tIn); if (!rk || rk > 30) return;
    const net = t.ret - 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003)); T.push(Object.assign({}, t, { sym, rk, R: net / t.stopDist, r, k })); });
}
const pick = (Z, n) => { const z = Z.slice(), o = []; while (o.length < n && z.length) o.push(z.splice(Math.floor(rnd() * z.length), 1)[0]); return o.sort((a, b) => a.tIn - b.tIn); };
const W = pick(T.filter(t => t.R > (FILT2 ? 0 : 0.5)), NW), Lz = pick(T.filter(t => t.R < 0), NL);
console.log(`trades d'observation : ${T.length} · gagnants > 0,5 R : ${T.filter(t => t.R > 0.5).length} · perdants : ${T.filter(t => t.R < 0).length}`);
function chart(t, idx) {
  const r = t.r, O = r.map(x => x[1]), H = r.map(x => x[2]), Lo = r.map(x => x[3]), C = r.map(x => x[4]), V = r.map(x => x[5]);
  const B = ST.bands(C, GP, 2.9), B2 = ST.bands(C, 20, 2), E = ema(C, 200), a = Math.max(0, t.i - (GTF === '1h' ? 150 : 70)), b = Math.min(C.length - 1, t.j + (GTF === '1h' ? 30 : 12)), n = b - a + 1, Wd = COLS === 4 ? 380 : 760, Hh = COLS === 4 ? 190 : 300, Hv = COLS === 4 ? 30 : 50, bw = Wd / n;
  let lo = Infinity, hi = -Infinity; for (let q = a; q <= b; q++) { lo = Math.min(lo, Lo[q], B.lo[q] || Infinity); hi = Math.max(hi, H[q], B.up[q] || -Infinity); } lo = Math.min(lo, t.sl); hi = Math.max(hi, t.sl);
  const m = (hi - lo) * 0.04; lo -= m; hi += m; const Y = (v) => (hi - v) / (hi - lo) * Hh, X = (q) => (q - a + 0.5) * bw; let vmax = 0; for (let q = a; q <= b; q++) vmax = Math.max(vmax, V[q]);
  const g = [], line = (arr, col, w, dash) => { const pts = []; for (let q = a; q <= b; q++) if (nn(arr[q])) pts.push(`${X(q).toFixed(1)},${Y(arr[q]).toFixed(1)}`); g.push(`<polyline fill="none" stroke="${col}" stroke-width="${w}" ${dash ? 'stroke-dasharray="4 3"' : ''} points="${pts.join(' ')}"/>`); };
  line(B2.up, '#5d6475', 0.8); line(B2.lo, '#5d6475', 0.8); line(B.up, '#42a5f5', 1.4); line(B.lo, '#42a5f5', 1.4); line(B.mid, '#42a5f5', 1, true); line(E, '#ff9800', 1.2);
  for (let q = a; q <= b; q++) { const up = C[q] >= O[q], col = q === t.i ? '#f7c948' : q > t.i && q <= t.j ? (up ? '#26a69a' : '#ef5350') : (up ? '#1f6f68' : '#8a3a3a');
    g.push(`<line x1="${X(q)}" x2="${X(q)}" y1="${Y(H[q])}" y2="${Y(Lo[q])}" stroke="${col}"/><rect x="${X(q) - bw * 0.35}" y="${Math.min(Y(O[q]), Y(C[q]))}" width="${bw * 0.7}" height="${Math.max(1, Math.abs(Y(O[q]) - Y(C[q])))}" fill="${col}"/>`,
      `<rect x="${X(q) - bw * 0.35}" y="${Hh + Hv - V[q] / vmax * Hv}" width="${bw * 0.7}" height="${V[q] / vmax * Hv}" fill="${q === t.i ? '#f7c948' : '#3a4256'}"/>`); }
  g.push(`<line x1="${X(t.i)}" x2="${X(t.j)}" y1="${Y(t.sl)}" y2="${Y(t.sl)}" stroke="#ef5350" stroke-dasharray="3 2"/><line x1="${X(t.i)}" x2="${X(t.j)}" y1="${Y(t.entry)}" y2="${Y(t.entry)}" stroke="#4fc3f7" stroke-dasharray="3 2"/>`,
    `<circle cx="${X(t.j)}" cy="${Y(t.exit)}" r="5" fill="${t.R >= 0 ? '#26a69a' : '#ef5350'}" stroke="#000"/>`);
  return `<div class="c"><div class="h"><b>${idx}</b> ${t.sym.replace('USDT', '')} #${t.rk} · ${new Date(t.tIn * 1000).toISOString().slice(0, 13).replace('T', ' ')}h · ${t.side > 0 ? 'ACHAT' : 'VENTE'} · <b style="color:${t.R >= 0 ? '#26a69a' : '#ef5350'}">${t.R >= 0 ? '+' : ''}${t.R.toFixed(2)} R</b> · ${t.why} · ${t.j - t.i} b. · stop ${(t.stopDist * 100).toFixed(1)} %</div><svg width="${Wd}" height="${Hh + Hv}"><rect width="${Wd}" height="${Hh + Hv}" fill="#131722"/>${g.join('')}</svg></div>`;
}
fs.mkdirSync(OUTD, { recursive: true });
const pages = [['gagnants', W], ['perdants', Lz]];
for (const [nm, Z] of pages) for (let p = 0; p * PER < Z.length; p++) {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{background:#0e1117;color:#ccd;font:${COLS === 4 ? 10 : 12}px Arial;margin:6px;display:grid;grid-template-columns:repeat(${COLS},${COLS === 4 ? 386 : 770}px);gap:6px}.h{padding:2px 0}</style></head><body>${Z.slice(p * PER, p * PER + PER).map((t, k) => chart(t, `${nm[0].toUpperCase()}${p * PER + k + 1}`)).join('')}</body></html>`;
  fs.writeFileSync(path.join(OUTD, `${nm}_${p + 1}.html`), html);
}
fs.writeFileSync(path.join(OUTD, 'liste.json'), JSON.stringify({ W: W.map(t => ({ sym: t.sym, tIn: t.tIn, i: t.i, R: t.R })), L: Lz.map(t => ({ sym: t.sym, tIn: t.tIn, i: t.i, R: t.R })) }));
