/* Vérification : ajouter la stratégie « mèche rejetée » à la stratégie de cassure améliore-t-il le portefeuille ?
   Cassure : 65 × 2,9, sortie à la moyenne, filtres « cassure franche » + « anti-épuisement » (strat_engine).
   Rejet : mèche hors de la bande 20 × 2 et clôture à l'intérieur → vers la moyenne ; stop 0,1 ATR au-delà de la mèche ; TP1 75 % à la moyenne,
   TP2 25 % à mi-chemin de la bande opposée ; 40 bougies (même règle que study/etude_top100.js).
   BTC + top 30 de chaque année, 4h, frais OKX (taker 0,10 % + glissement, maker 0,08 %). Portefeuille : risque 0,75 %, 5 positions, levier 3.
   Usage : node study/verif_rejet_cassure.js <dossier CSV 4h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'VERIF_REJET_CASSURE.md');
const MAKER = 0.0008, TAKER = 0.0010, A0 = Date.UTC(2024, 6, 1) / 1000, A1 = Date.UTC(2026, 0, 1) / 1000, nn = Number.isFinite;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (r) => r <= 10 ? 0.0001 : 0.0003;
const BRK = [], REJ = [];
for (const f of fs.readdirSync(DIR).filter(f => /-4h\.csv$/.test(f))) {
  const sym = f.split('-')[0], r = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0); if (r.length < 400) continue;
  const k = r.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), t = r.map(x => x[0]), O = r.map(x => x[1]), H = r.map(x => x[2]), Lo = r.map(x => x[3]), C = r.map(x => x[4]), n = C.length;
  ST.trades(k, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid', pre: { minBeyond20: 0.3, trend200: true, antiClimax: true } }).forEach(tr => { const rk = rankOf(sym, tr.tIn); if (!rk || rk > 30) return;
    const net = tr.ret - 2 * (TAKER + slip(rk)); BRK.push({ sym, rank: rk, tIn: tr.tIn, tOut: tr.tOut, side: tr.side, ret: net, stopDist: tr.stopDist, R: net / tr.stopDist, kind: 'cassure' }); });
  const A = ST.atr(H, Lo, C, 14), B = ST.bands(C, 20, 2);
  for (let i = 300; i < n - 41; i++) { const rk = rankOf(sym, t[i]); if (!rk || rk > 30 || !(A[i] > 0)) continue;
    const sh = H[i] > B.up[i] && C[i] < B.up[i] && C[i] > B.mid[i], lg = Lo[i] < B.lo[i] && C[i] > B.lo[i] && C[i] < B.mid[i]; if (sh === lg) continue;
    const s = lg ? 1 : -1, px = C[i], sl = s > 0 ? Lo[i] - 0.1 * A[i] : H[i] + 0.1 * A[i], tp1 = B.mid[i], tp2 = B.mid[i] + s * 0.5 * Math.abs((s > 0 ? B.up[i] : B.lo[i]) - B.mid[i]), R1 = Math.abs(px - sl) / px, cin = TAKER + slip(rk);
    let got1 = false, part = 0, ret = null, j;
    for (j = i + 1; j <= i + 40; j++) {
      if (s > 0 ? Lo[j] <= sl : H[j] >= sl) { const leg = s * ((s > 0 ? Math.min(sl, O[j]) : Math.max(sl, O[j])) / px - 1) - cin - TAKER - slip(rk); ret = got1 ? part + 0.25 * leg : leg; break; }
      if (!got1 && (s > 0 ? H[j] >= tp1 : Lo[j] <= tp1)) { got1 = true; part = 0.75 * (s * (tp1 / px - 1) - cin - MAKER); }
      if (got1 && (s > 0 ? H[j] >= tp2 : Lo[j] <= tp2)) { ret = part + 0.25 * (s * (tp2 / px - 1) - cin - MAKER); break; } }
    if (ret === null) { j = i + 40; const leg = s * (C[j] / px - 1) - cin - TAKER - slip(rk); ret = got1 ? part + 0.25 * leg : leg; }
    REJ.push({ sym, rank: rk, tIn: t[i], tOut: t[Math.min(n - 1, j)], side: s, ret, stopDist: R1, R: ret / R1, kind: 'rejet' }); i = j; }
}
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: T.filter(x => x.tIn >= a && x.tIn < b).sort((x, y) => x.tIn - y.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3 }).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} % · ${s.n} tr.`;
const mR = (T, a, b) => { const z = T.filter(x => x.tIn >= a && x.tIn < b); return z.length ? `${(z.reduce((s, x) => s + x.R, 0) / z.length >= 0 ? '+' : '') + (z.reduce((s, x) => s + x.R, 0) / z.length).toFixed(2)} R (${z.length})` : '—'; };
const P = [['Avant juillet 2024', 0, A0], ['Juillet 2024 → décembre 2025', A0, A1], ['2026', A1, Infinity], ['Juillet 2024 → novembre 2026', A0, Infinity]];
const L = ['# Vérification : stratégie de cassure seule, ou cassure + mèche rejetée ?\n', 'BTC + top 30 de chaque année, 4h, frais OKX. Portefeuille : 10 000 $ au départ de chaque période, risque 0,75 % par trade, 5 positions max, levier 3. Script : `study/verif_rejet_cassure.js`.\n',
  '| Période | Cassure seule : par trade | Cassure seule : portefeuille | Rejet seul : par trade | Rejet seul : portefeuille | **Cassure + rejet : portefeuille** |', '|---|---|---|---|---|---|'];
for (const [nm, a, b] of P) L.push(`| ${nm} | ${mR(BRK, a, b)} | ${fP(pf(BRK, a, b))} | ${mR(REJ, a, b)} | ${fP(pf(REJ, a, b))} | **${fP(pf(BRK.concat(REJ), a, b))}** |`);
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
