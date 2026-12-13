/* Étude « sérieuse » sur le top 100, en 4h, avec les frais spot OKX.
   1. La stratégie actuelle (Bollinger 65 × 2,9 sortie à la moyenne ; longue compression 20 × 2 ≥ 20 bougies, laisser courir) marche-t-elle hors BTC et du top 10 ?
      Univers SANS biais du survivant : pour chaque année, les 100 paires USDT les plus échangées en décembre de l'année précédente
      (top/univers.json, fait à partir des archives Binance) ; un trade ne compte que si la crypto est dans le top 100 de son année.
      Tranches : BTC, n° 2 à 10, n° 11 à 30, n° 31 à 100 (rang de l'année). Comparaison avec le top 100 d'aujourd'hui appliqué au passé (biaisé).
   2. Stratégie « mèche rejetée » : une bougie dont la mèche sort de la bande et qui clôture à l'intérieur → trade vers la moyenne.
      Entrée à la clôture (ordre au marché). Stop serré : 0,1 ATR au-delà de la mèche. TP1 75 % à la moyenne des bandes, TP2 25 % à mi-chemin
      entre la moyenne et la bande opposée (ordres limites, niveaux fixés au moment du signal). 40 bougies max.
      Variante « retournement » : si le stop est touché avant TP1, on ouvre la stratégie de base dans le sens de la cassure (entrée au prix du stop,
      stop à 1 ATR, sortie à la clôture de l'autre côté de la moyenne, 40 bougies).
      Bougie où le stop et un objectif sont tous deux touchés : stop d'abord (prudent) ; vérifié avec le vrai chemin 15 minutes sur 12 cryptos.
   3. Gestion du risque : risque par trade × levier max × positions simultanées.
   Frais OKX spot (niveau standard) : maker 0,08 %, taker 0,10 % ; glissement ajouté aux ordres au marché : 0,01 % (top 10), 0,03 % (11-30), 0,05 % (31-100).
   Usage : node study/etude_top100.js <dossier CSV 4h> <univers.json> [dossier CSV 15m (vérification du chemin)] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE, D15] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'ETUDE_TOP100_OKX.md');
const MAKER = 0.0008, TAKER = 0.0010, SPLIT = Date.UTC(2024, 6, 1) / 1000, nn = Number.isFinite;
const rankOf = (sym, t) => { const y = new Date(t * 1000).getUTCFullYear(), L = U[String(y)]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const nowRank = (sym) => { const r = U.actuel.indexOf(sym); return r < 0 ? 0 : r + 1; };
const bucket = (r) => !r ? null : r === 1 ? 'BTC' : r <= 10 ? 'n° 2 à 10' : r <= 30 ? 'n° 11 à 30' : 'n° 31 à 100';
const BUCKETS = ['BTC', 'n° 2 à 10', 'n° 11 à 30', 'n° 31 à 100'];
const slip = (r) => r <= 10 ? 0.0001 : r <= 30 ? 0.0003 : 0.0005;
const load = (f) => { const k = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] })); return { sym: f.split('-')[0], k }; };
const SER = fs.readdirSync(DIR).filter(f => /-4h\.csv$/.test(f)).map(load).filter(X => X.k.length > 400);
process.stderr.write(`${SER.length} séries\n`);
/* ---------- 1. stratégie de base, frais OKX (taker à l'entrée et à la sortie) ---------- */
function baseTrades(X, o, univ) { return ST.trades(X.k, Object.assign({ cost: 0, from: 300 }, o)).map(t => { const r = univ === 'now' ? nowRank(X.sym) : rankOf(X.sym, t.tIn); if (!r) return null;
  const c = TAKER + slip(r), net = t.ret - 2 * c; return { sym: X.sym, rank: r, tIn: t.tIn, tOut: t.tOut, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist }; }).filter(Boolean); }
/* ---------- 2. mèche rejetée (+ retournement) ---------- */
function wick(X, o) {
  const k = X.k, n = k.length, O = k.map(x => x.open), H = k.map(x => x.high), Lo = k.map(x => x.low), C = k.map(x => x.close), A = ST.atr(H, Lo, C, 14), B = ST.bands(C, o.period || 20, o.mult || 2), out = [];
  for (let i = 300; i < n - 1; i++) {
    const r = rankOf(X.sym, k[i].time); if (!r || !(A[i] > 0) || !nn(B.up[i])) continue;
    const sh = H[i] > B.up[i] && C[i] < B.up[i] && C[i] > B.mid[i], lg = Lo[i] < B.lo[i] && C[i] > B.lo[i] && C[i] < B.mid[i]; if (sh === lg) continue;
    const s = lg ? 1 : -1, px = C[i], bf = o.buf ?? 0.1, sl = s > 0 ? Lo[i] - bf * A[i] : H[i] + bf * A[i], tp1 = B.mid[i], tp2 = B.mid[i] + s * 0.5 * Math.abs((s > 0 ? B.up[i] : B.lo[i]) - B.mid[i]);
    const R1 = Math.abs(px - sl) / px, F = o.nofee ? 0 : 1, cin = F * (TAKER + slip(r)), cstop = F * (TAKER + slip(r)), MK = F * MAKER;
    let got1 = false, stop = sl, res = null, j = i;
    for (j = i + 1; j <= Math.min(n - 1, i + 40); j++) {
      const hitS = s > 0 ? Lo[j] <= stop : H[j] >= stop, hit1 = !got1 && (s > 0 ? H[j] >= tp1 : Lo[j] <= tp1), hit2 = s > 0 ? H[j] >= tp2 : Lo[j] <= tp2;
      if (hitS && (o.order !== 'tp' || !(hit1 || hit2))) { const x = s > 0 ? Math.min(stop, O[j]) : Math.max(stop, O[j]), leg = s * (x / px - 1) - cin - cstop;
        res = got1 ? { ret: res.part + 0.25 * leg, why: 'stop après TP1' } : { ret: leg, why: 'stop', flipAt: j, flipPx: x }; break; }
      if (hit1 && !got1) { got1 = true; const leg = s * (tp1 / px - 1) - cin - MK; res = { part: 0.75 * leg }; if (o.be) stop = px; }
      if (got1 && hit2) { const leg = s * (tp2 / px - 1) - cin - MK; res = { ret: res.part + 0.25 * leg, why: 'TP1 + TP2' }; break; }
    }
    if (!res || res.ret === undefined) { const q = Math.min(n - 1, i + 40), leg = s * (C[q] / px - 1) - cin - cstop; res = got1 ? { ret: res.part + 0.25 * leg, why: 'TP1 puis délai' } : { ret: leg, why: 'délai (40 bougies)' }; j = q; }
    out.push({ sym: X.sym, rank: r, tIn: k[i].time, tOut: k[Math.min(n - 1, j)].time, side: s, ret: res.ret, stopDist: R1, R: res.ret / R1, why: res.why, kind: 'mèche', i, j });
    if (o.flip && res.flipAt !== undefined) {   // retournement : la cassure continue → stratégie de base dans l'autre sens
      const f0 = res.flipAt, fs_ = -s, fpx = res.flipPx, fsl = fpx - fs_ * A[f0], fR1 = Math.abs(fpx - fsl) / fpx; let fx = null, fj = f0;
      for (fj = f0 + 1; fj <= Math.min(n - 1, f0 + 40); fj++) { if (fs_ > 0 ? Lo[fj] <= fsl : H[fj] >= fsl) { fx = fs_ > 0 ? Math.min(fsl, O[fj]) : Math.max(fsl, O[fj]); break; } if (fs_ > 0 ? C[fj] < B.mid[fj] : C[fj] > B.mid[fj]) { fx = C[fj]; break; } }
      if (fx === null) { fj = Math.min(n - 1, f0 + 40); fx = C[fj]; } const fret = fs_ * (fx / fpx - 1) - 2 * (TAKER + slip(r));
      out.push({ sym: X.sym, rank: r, tIn: k[f0].time, tOut: k[fj].time, side: fs_, ret: fret, stopDist: fR1, R: fret / fR1, why: 'retournement', kind: 'retournement' }); j = Math.max(j, fj);
    }
    i = j;
  }
  return out;
}
/* ---------- outils ---------- */
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} R <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
const med = (a) => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN, pc = (x, d = 0) => (x >= 0 ? '+' : '') + (x * 100).toFixed(d) + ' %';
const byB = (T, b) => T.filter(t => bucket(t.rank) === b);
const rowB = (nm, T) => `| ${nm} | ` + BUCKETS.map(b => { const Z = byB(T, b); return `${fR(Z.filter(t => t.tIn < SPLIT).map(t => t.R))} → ${fR(Z.filter(t => t.tIn >= SPLIT).map(t => t.R))}`; }).join(' | ') + ' |';
const PF = (T, o) => ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: T.slice().sort((a, b) => a.tIn - b.tIn) }], Object.assign({ capital: 10000, cost: 0 }, o)).stats;
const fP = (s) => `${(s.ret >= 0 ? '+' : '') + (s.ret * 100).toFixed(0)} % · baisse ${(s.maxDD * 100).toFixed(0)} % · ${s.n} tr.`;
const L = ['# Étude top 100, frais OKX : stratégie actuelle et « mèche rejetée »\n',
  `Archives Binance spot 4h, ${SER.length} paires USDT ayant été dans le top 100 au moins une année (2020-2026). **Univers sans biais du survivant** : chaque année, les 100 paires les plus échangées en décembre précédent ; un trade ne compte que si la crypto est dans le top 100 de son année, et sa tranche (BTC, n° 2 à 10, 11 à 30, 31 à 100) est son rang de cette année. Frais OKX spot : maker 0,08 %, taker 0,10 %, plus glissement sur les ordres au marché (0,01 % top 10, 0,03 % 11-30, 0,05 % 31-100). Résultats : avant juillet 2024 → après. Script : \`study/etude_top100.js\`.\n`];
/* 1 */
L.push('## 1. La stratégie actuelle sur le top 100\n', '| Stratégie | BTC | n° 2 à 10 | n° 11 à 30 | n° 31 à 100 |', '|---|---|---|---|---|');
const B65 = [].concat(...SER.map(X => baseTrades(X, { period: 65, mult: 2.9, exit: 'mid' }))), LC = [].concat(...SER.map(X => baseTrades(X, { period: 20, mult: 2, exit: 'trail', pre: { minDur: 20 } })));
const B20 = [].concat(...SER.map(X => baseTrades(X, { period: 20, mult: 2.5, exit: 'mid' })));
const B65now = [].concat(...SER.map(X => baseTrades(X, { period: 65, mult: 2.9, exit: 'mid' }, 'now')));
L.push(rowB('Bollinger 20 × 2,5 (d’origine), sortie à la moyenne', B20), rowB('Bollinger 65 × 2,9, sortie à la moyenne', B65), rowB('Longue compression (≥ 20 b.), laisser courir', LC), rowB('*Bollinger 65 × 2,9 sur le top 100 d’aujourd’hui (biaisé, pour comparer)*', B65now));
process.stderr.write('1 ');
/* 2 */
L.push('\n## 2. « Mèche rejetée » : retour vers la moyenne\n', '*Espérance par trade. 1 R = distance entre l’entrée et le stop serré (au-delà de la mèche).*\n', '| Variante | BTC | n° 2 à 10 | n° 11 à 30 | n° 31 à 100 |', '|---|---|---|---|---|');
const V = {};
for (const [nm, o] of [['Bandes 20 × 2, stop fixe', { period: 20, mult: 2 }], ['20 × 2, stop au prix d’entrée après TP1', { period: 20, mult: 2, be: true }], ['20 × 2,5, stop fixe', { period: 20, mult: 2.5 }], ['20 × 2 + **retournement** si le stop est touché', { period: 20, mult: 2, flip: true }], ['20 × 2,5 + retournement', { period: 20, mult: 2.5, flip: true }], ['*20 × 2, cas favorable : objectif avant stop dans la même bougie*', { period: 20, mult: 2, order: 'tp' }], ['*20 × 2 sans aucun frais (contrôle)*', { period: 20, mult: 2, nofee: true }], ['20 × 2, stop plus large : 1 ATR au-delà de la mèche', { period: 20, mult: 2, buf: 1 }]]) {
  const T = [].concat(...SER.map(X => wick(X, o))); V[nm] = T; L.push(rowB(nm, T)); process.stderr.write('. ');
  if (o.flip) L.push(rowB('  ↳ dont les trades de retournement seuls', T.filter(t => t.kind === 'retournement')));
}
{ const T = V['Bandes 20 × 2, stop fixe'], st = med(T.map(t => t.stopDist)), wh = {}; T.forEach(t => wh[t.why] = (wh[t.why] || 0) + 1);
  L.push(`\nStop médian : **${(st * 100).toFixed(2)} %** du prix. Frais d’un aller-retour ≈ 0,18 à 0,30 % → **${(0.0018 / st).toFixed(2)} à ${(0.003 / st).toFixed(2)} R perdus par trade rien qu’en frais**. Issues des trades (20 × 2) : ${Object.entries(wh).map(([k, v]) => `${k} ${(v / T.length * 100).toFixed(0)} %`).join(' · ')}.`); }
/* vérification avec le vrai chemin 15 minutes */
if (D15) {
  const dirs = String(D15).split(','), m15 = {}; dirs.forEach(d => fs.readdirSync(d).filter(f => /-15m\.csv$/.test(f)).forEach(f => { m15[f.split('-')[0]] = path.join(d, f); }));
  let cons = [], real = [], opt = [];
  for (const sym of Object.keys(m15)) { const X = SER.find(x => x.sym === sym); if (!X) continue;
    const q = fs.readFileSync(m15[sym], 'utf8').trim().split('\n').map(l => l.split(',').map(Number)), idx = new Map(q.map((r, z) => [r[0], z]));
    const Tc = wick(X, { period: 20, mult: 2 }), To = wick(X, { period: 20, mult: 2, order: 'tp' });
    const k = X.k, C = k.map(x => x.close), B = ST.bands(C, 20, 2), A = ST.atr(k.map(x => x.high), k.map(x => x.low), C, 14);
    for (const t of Tc) { const i = t.i, z0 = idx.get(k[i].time + 14400); if (z0 === undefined) continue; const r = t.rank, s = t.side, px = C[i], sl = s > 0 ? k[i].low - 0.1 * A[i] : k[i].high + 0.1 * A[i], tp1 = B.mid[i], tp2 = B.mid[i] + s * 0.5 * Math.abs((s > 0 ? B.up[i] : B.lo[i]) - B.mid[i]), cin = TAKER + slip(r);
      let got1 = false, part = 0, ret = null; const zEnd = Math.min(q.length - 1, z0 + 40 * 16 - 1);
      for (let z = z0; z <= zEnd; z++) { const [, o_, h_, l_] = q[z];
        if (s > 0 ? l_ <= sl : h_ >= sl) { const leg = s * ((s > 0 ? Math.min(sl, o_) : Math.max(sl, o_)) / px - 1) - cin - TAKER - slip(r); ret = got1 ? part + 0.25 * leg : leg; break; }
        if (!got1 && (s > 0 ? h_ >= tp1 : l_ <= tp1)) { got1 = true; part = 0.75 * (s * (tp1 / px - 1) - cin - MAKER); }
        if (got1 && (s > 0 ? h_ >= tp2 : l_ <= tp2)) { ret = part + 0.25 * (s * (tp2 / px - 1) - cin - MAKER); break; } }
      if (ret === null) { const leg = s * (q[zEnd][4] / px - 1) - cin - TAKER - slip(r); ret = got1 ? part + 0.25 * leg : leg; }
      real.push(ret / t.stopDist); cons.push(t.R); const ot = To.find(u => u.i === i); if (ot) opt.push(ot.R); }
  }
  L.push(`\n**Vérification avec le vrai chemin 15 minutes** (12 cryptos, mêmes trades 20 × 2) : stop d’abord (prudent) ${fR(cons)} · **chemin réel ${fR(real)}** · objectif d’abord (favorable) ${fR(opt)}.`);
}
process.stderr.write('2 ');
/* 3. gestion du risque */
L.push('\n## 3. Gestion du risque : risque par trade × levier × positions\n', '*Portefeuille 10 000 $, toutes les tranches du top 100 sauf mention ; 2020-2026 en continu. Chaque case : résultat · pire baisse · trades pris.*\n');
const GRID = (title, T) => { L.push(`\n**${title}**\n`, '| Risque / trade | Levier 1 | Levier 3 | Levier 5 | Levier 10 | Levier 20 |', '|---|---|---|---|---|---|');
  for (const risk of [0.5, 1, 2, 3]) L.push(`| ${String(risk).replace('.', ',')} % | ` + [1, 3, 5, 10, 20].map(lev => fP(PF(T, { risk, lev, maxPos: 5 }))).join(' | ') + ' |'); };
const top30 = (T) => T.filter(t => t.rank && t.rank <= 30);
GRID('Bollinger 65 × 2,9 — BTC et top 30, 5 positions max', top30(B65));
GRID('Bollinger 20 × 2,5 — BTC et top 30, 5 positions max', top30(B20));
GRID('Mèche rejetée 20 × 2 + retournement — BTC et top 30, 5 positions max', top30(V['20 × 2 + **retournement** si le stop est touché']));
GRID('Mèche rejetée 20 × 2, stop fixe (sans retournement) — BTC et top 30, 5 positions max', top30(V['Bandes 20 × 2, stop fixe']));
L.push('\n**Avant / après juillet 2024 (risque 1 %, levier 5, 5 positions max)**\n', '| Stratégie | Univers | Avant juillet 2024 | Après |', '|---|---|---|---|');
for (const [nm, T] of [['Bollinger 20 × 2,5', B20], ['Bollinger 65 × 2,9', B65], ['Longue compression', LC], ['Mèche rejetée 20 × 2', V['Bandes 20 × 2, stop fixe']], ['Mèche rejetée 20 × 2 + retournement', V['20 × 2 + **retournement** si le stop est touché']]])
  for (const [un, f] of [['BTC + top 10', t => t.rank <= 10], ['top 30', t => t.rank <= 30], ['top 100', t => t.rank <= 100]])
    L.push(`| ${nm} | ${un} | ${fP(PF(T.filter(t => f(t) && t.tIn < SPLIT), { risk: 1, lev: 5, maxPos: 5 }))} | ${fP(PF(T.filter(t => f(t) && t.tIn >= SPLIT), { risk: 1, lev: 5, maxPos: 5 }))} |`);
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
