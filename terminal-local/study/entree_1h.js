/* Placer l'entrée d'un trade 4h avec les bougies 1h. Signal : stratégie conseillée en 4h (65 × 2,9 + cassure franche + anti-épuisement + vraie cassure).
   Le trade est rejoué sur les bougies 1h : stop vérifié heure par heure, sortie à la clôture 4h de l'autre côté de la moyenne 65 ou après 40 bougies 4h.
   Variantes d'entrée / de stop (A = clôture de la bougie 4h de signal) :
     base       : entrée en A, stop 4h d'origine (autre côté de la bougie 4h + 0,5 ATR 4h) ;
     stopSerre  : entrée en A, stop sous le plus bas des 4 dernières bougies 1h − 0,3 ATR 1h (si plus serré que le stop 4h) ;
     repli      : ordre limite à mi-chemin entre la clôture A et la bande 20 × 2 1h, valable 8 h ; stop 4h d'origine ; non exécuté = pas de trade ;
     repliSerre : même repli, stop sous le plus bas des 4 bougies 1h précédant l'exécution − 0,3 ATR 1h ;
     confirm    : attendre la 1re clôture 1h qui dépasse le plus haut (vente : plus bas) de la bougie 4h de signal, dans les 8 h ; stop sous le plus bas des 4 bougies 1h − 0,3 ATR 1h.
   BTC + top 30 de chaque année, frais OKX (taker 0,10 % + glissement ; ordre limite exécuté = maker 0,08 %). Portefeuille : risque 0,75 %, 5 positions, levier 3.
   Usage : node study/entree_1h.js <dossier CSV 4h> <dossier CSV 1h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'ENTREE_1H.md');
const A0 = Date.UTC(2024, 6, 1) / 1000, A1 = Date.UTC(2026, 0, 1) / 1000, per = (t) => t < A0 ? 'avant' : t < A1 ? 'obs' : '2026', H = 3600, H4 = 14400;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const MAKER = 0.0008, TAKER = 0.001, slip = (r) => r <= 10 ? 0.0001 : 0.0003;
const rd = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] }));
const RES = { base: [], stopSerre: [], repli: [], repliSerre: [], confirm: [] };
for (const f of fs.readdirSync(D4).filter(f => /-4h\.csv$/.test(f))) {
  const sym = f.split('-')[0], f1 = `${sym}-1h.csv`; if (!fs.existsSync(path.join(D1, f1))) continue;
  const k4 = rd(D4, f), k1 = rd(D1, f1); if (k4.length < 400 || k1.length < 1200) continue;
  const C4 = k4.map(x => x.close), B4 = ST.bands(C4, 65, 2.9), i4 = new Map(k4.map((x, i) => [x.time, i]));
  const C1 = k1.map(x => x.close), A1h = ST.atr(k1.map(x => x.high), k1.map(x => x.low), C1, 14), B1 = ST.bands(C1, 20, 2), i1 = new Map(k1.map((x, i) => [x.time, i]));
  for (const t of ST.trades(k4, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid', pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true } })) {
    const rk = rankOf(sym, t.tIn); if (!rk || rk > 30) continue;
    const a = i1.get(t.tIn + H4); if (a === undefined || a < 10) continue;   // 1re bougie 1h après la clôture 4h du signal
    const s = t.side, endT = t.tIn + 41 * H4, sig = k4[t.i];
    const lowStop = (q) => { let lo = Infinity, hi = -Infinity; for (let z = q - 4; z < q; z++) { lo = Math.min(lo, k1[z].low); hi = Math.max(hi, k1[z].high); } return s > 0 ? lo - 0.3 * A1h[q - 1] : hi + 0.3 * A1h[q - 1]; };
    /* rejoue un trade entré à l'ouverture de la bougie 1h q0 (ou au prix px à l'intérieur de q0) */
    function play(q0, px, sl, feeIn) {
      for (let q = q0; q < k1.length; q++) { const b = k1[q];
        if (s > 0 ? b.low <= sl : b.high >= sl) { const x = s > 0 ? Math.min(sl, q === q0 ? sl : b.open) : Math.max(sl, q === q0 ? sl : b.open); return { ret: s * (x / px - 1) - feeIn - TAKER - slip(rk), R1: Math.abs(px - sl) / px, tOut: b.time }; }
        if ((b.time + H) % H4 === 0) { const j4 = i4.get(b.time + H - H4); if (j4 !== undefined && j4 > t.i && (s > 0 ? C4[j4] < B4.mid[j4] : C4[j4] > B4.mid[j4])) return { ret: s * (b.close / px - 1) - feeIn - TAKER - slip(rk), R1: Math.abs(px - sl) / px, tOut: b.time }; }
        if (b.time + H >= endT) return { ret: s * (b.close / px - 1) - feeIn - TAKER - slip(rk), R1: Math.abs(px - sl) / px, tOut: b.time }; }
      return null; }
    const push = (key, r, extra) => { if (!r || !(r.R1 > 0)) return; RES[key].push(Object.assign({ sym, rank: rk, tIn: t.tIn, tOut: r.tOut, side: s, ret: r.ret, stopDist: r.R1, R: r.ret / r.R1 }, extra || {})); };
    const pxA = C4[t.i], fin = TAKER + slip(rk);
    push('base', play(a, pxA, t.sl, fin));
    { const ls = lowStop(a); push('stopSerre', play(a, pxA, s * (ls - t.sl) > 0 ? ls : t.sl, fin)); }
    /* repli : limite à mi-chemin entre la clôture A et la bande 20 × 2 1h */
    { const lim = pxA - s * 0.5 * Math.abs(pxA - (s > 0 ? B1.mid[a - 1] : B1.mid[a - 1])); let got = -1;
      for (let q = a; q < a + 8 && q < k1.length; q++) { if (s > 0 ? k1[q].low <= lim : k1[q].high >= lim) { got = q; break; } if (s > 0 ? k1[q].low <= t.sl : k1[q].high >= t.sl) break; }
      if (got >= 0) { push('repli', play(got, lim, t.sl, MAKER)); const ls = lowStop(got + 1 < k1.length ? got + 1 : got); push('repliSerre', play(got, lim, s * (lim - ls) > 0 && s * (ls - t.sl) > 0 ? ls : t.sl, MAKER)); } }
    /* confirmation : clôture 1h au-delà de l'extrême de la bougie 4h de signal */
    { const lvl = s > 0 ? sig.high : sig.low; for (let q = a; q < a + 8 && q < k1.length - 1; q++) { if (s > 0 ? k1[q].low <= t.sl : k1[q].high >= t.sl) break; if (s * (k1[q].close - lvl) > 0) { const ls = lowStop(q + 1); push('confirm', play(q + 1, k1[q + 1].open, s * (k1[q + 1].open - ls) > 0 ? ls : t.sl, fin)); break; } } }
  }
}
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} R <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: T.filter(x => x.tIn >= a && x.tIn < b).sort((x, y) => x.tIn - y.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} %`;
const NM = { base: 'Base : entrée à la clôture 4h, stop 4h (rejoué en 1h)', stopSerre: 'Entrée à la clôture 4h, stop serré 1h', repli: 'Ordre limite sur repli 1h (8 h), stop 4h', repliSerre: 'Repli 1h + stop serré 1h', confirm: 'Confirmation 1h (clôture au-delà de la bougie 4h), stop serré 1h' };
const med = (a) => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN;
const L = ['# Placer l’entrée d’un trade 4h avec les bougies 1h\n', 'Signal : stratégie conseillée en 4h (65 × 2,9 + 3 filtres). Le trade est rejoué heure par heure ; la sortie reste celle du 4h (clôture 4h de l’autre côté de la moyenne, ou 40 bougies 4h). BTC + top 30 de chaque année, frais OKX. Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3. Script : `study/entree_1h.js`.\n',
  '| Variante | Avant juillet 2024 | Juillet 2024 → déc. 2025 | 2026 | Stop médian | Portefeuille juillet 2024 → nov. 2026 | Portefeuille 2026 |', '|---|---|---|---|---|---|---|'];
for (const k of Object.keys(RES)) { const T = RES[k]; L.push(`| ${NM[k]} | ${['avant', 'obs', '2026'].map(p => fR(T.filter(t => per(t.tIn) === p).map(t => t.R))).join(' | ')} | ${(med(T.map(t => t.stopDist)) * 100).toFixed(1)} % | ${fP(pf(T, A0, Infinity))} | ${fP(pf(T, A1, Infinity))} |`); }
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
