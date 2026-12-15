/* TP suiveur : dès que le trade gagne au moins 5 % (meilleur prix depuis l'entrée), sortie dès que le prix revient à 0,5 % sous ce meilleur prix
   (au-dessus pour une vente). Testé sur le bot actuel et sur « bot + D1 sans garde-fou, positions illimitées » (docs/SANS_GARDE_FOU.md).
   Protocole : docs/TP_SUIVEUR.md (écrit avant le lancement). Usage : DATA=<dossier des données> node study/tp_suiveur.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad';
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005, TFS = { '4h': 14400, '1h': 3600, '15m': 900 };
const SETS = tf => [['2020-2023', S + '/data/' + tf, D(2020), D(2024), 1, 30], ['2024-2025', S + '/data/' + tf, D(2024), D(2026), 1, 30],
  ['2026', S + (tf === '15m' ? '/fut/spot15' : '/d26/' + tf), D(2026), D(2027), 1, 30], ['n° 31-100', S + '/d31/' + tf, D(2024), D(2027), 31, 100]];
const STRATS = [['4h', '4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }, true], ['1h', '1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }, true],
  ['1h0', '1h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0, climaxVol: 0 }, false], ['15m', '15m', { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2 }, false]];
const NOMS = { '4h': '4h (65 × 2,9)', '1h': '1h (260 × 2,9)', '1h0': '1h expérimentale (65 × 2,9, sans la règle BTC)', '15m': '15 min (130 × 2,9)' };
const V = process.env.VARIANTES === 't3' ? [['bot (sans TP suiveur)', null], ['T3. Dès +8 %, TP suiveur à 3 % du meilleur prix', { act: 0.08, trail: 0.03 }]]
  : [['bot (sans TP suiveur)', null], ['T1. Dès +5 %, TP suiveur à 0,5 % du meilleur prix', { act: 0.05, trail: 0.005 }], ['T2 (information). Dès +5 %, suiveur à 2 %', { act: 0.05, trail: 0.02 }]];
const AVEC_D2 = process.env.VARIANTES === 't3';   // 2e version : « BTC proche de sa bande » (D2) en plus de « BTC a cassé » (D1)
const load = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0).map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })) : [];
const merge = (...L) => { const m = new Map(); for (const a of L) for (const x of a) m.set(x.time, x); return [...m.values()].sort((a, b) => a.time - b.time); };
/* sortie du bot + TP suiveur ; le meilleur prix (plus haut des bougies pour un achat) ne sert qu'à partir de la bougie suivante :
   dans une même bougie on ne sait pas si le plus haut vient avant le plus bas (cas le plus défavorable évité) */
function sim(k, mid, t, o, maxBars) {
  const s = t.side, i = t.i, px = k[i].close, sl = t.sl; let best = px, act = false, x = null, j, why = 'base';
  for (j = i + 1; j <= Math.min(k.length - 1, i + maxBars); j++) { const b = k[j];
    let stop = sl; if (o && act) { const ts = best * (1 - s * o.trail); if (s * (ts - stop) > 0) stop = ts; }
    if (s > 0 ? b.low <= stop : b.high >= stop) { x = s > 0 ? Math.min(stop, b.open) : Math.max(stop, b.open); why = stop === sl ? 'stop' : 'tp'; break; }
    if (s > 0 ? b.close < mid[j] : b.close > mid[j]) { x = b.close; why = 'mid'; break; }
    best = s > 0 ? Math.max(best, b.high) : Math.min(best, b.low); if (o && s * (best / px - 1) >= o.act) act = true; }
  if (x === null) { j = Math.min(k.length - 1, i + maxBars); x = k[j].close; why = 'dur'; }
  return { tOut: k[j].time, ret: s * (x / px - 1), why };
}
const pf = (L, tf, o) => ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], Object.assign({ capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }, o)).stats;
const mR = L => L.length ? L.reduce((s, t) => s + t.R, 0) / L.length : NaN;
const OUT = [], say = x => { OUT.push(x); console.log(x); };
for (const [id, tf, B, withD1] of STRATS) {
  const TF = TFS[tf], W24 = 86400 / TF, BT = merge(load(`${S}/data/${tf}/BTCUSDT-${tf}.csv`), load(`${S}/d26/${tf}/BTCUSDT-${tf}.csv`)), bc = BT.map(x => x.close), bMap = new Map(BT.map((x, q) => [x.time, q])), BB = ST.bands(bc, B.period, B.mult);
  const BA = ST.atr(BT.map(x => x.high), BT.map(x => x.low), bc, 14), btcNear = (s, t) => { const j = bMap.get(t); return j !== undefined && BA[j] > 0 && s * (bc[j] - (s > 0 ? BB.up[j] : BB.lo[j])) / BA[j] >= -1; };
  const brk = bc.map((c, q) => c > BB.up[q] ? 1 : c < BB.lo[q] ? -1 : 0), btcBreak = (s, t) => { const j = bMap.get(t); if (j === undefined) return false; for (let q = Math.max(0, j - W24 + 1); q <= j; q++) if (brk[q] === s) return true; return false; };
  const R = {}, cnt = {};
  for (const [nm, dir, a, b, r0, r1] of SETS(tf)) {
    const L = R[nm] = V.map(() => ({ base: [], d1: [], d2: [] })), C = cnt[nm] = { n: 0, act: 0, tp: 0 };
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) {
      const sym = f.split('-')[0]; if (sym === 'BTCUSDT' && r0 > 1) continue;
      const k = load(dir + '/' + f).filter(x => x.time >= a - (tf === '4h' ? 400 : tf === '1h' ? 100 : 30) * 86400 && x.time < b + 60 * 86400); if (k.length < 600) continue;
      const mid = ST.bands(k.map(x => x.close), B.period, B.mult).mid, inSet = t => t.tIn >= a && t.tIn < b && rk(sym, t.tIn) >= r0 && rk(sym, t.tIn) <= r1;
      const o = { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR };
      const base = ST.trades(k, Object.assign({ pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, climaxVol: B.climaxVol, trueBreak: true, fresh: B.fresh, minVolR: B.vol } }, o)).filter(inSet), seen = new Set(base.map(t => t.i));
      const raw = withD1 ? ST.trades(k, o).filter(t => inSet(t) && !seen.has(t.i)) : [], d1 = raw.filter(t => btcBreak(t.side, t.tIn)), d2 = AVEC_D2 ? raw.filter(t => btcNear(t.side, t.tIn)) : [];
      for (const [key, list] of [['base', base], ['d1', d1], ['d2', d2]]) for (const t of list) { const q = rk(sym, t.tIn), fee = 2 * (0.001 + slip(q));
        V.forEach(([, vo], vi) => { const e = sim(k, mid, t, vo, B.maxBars), ret = e.ret - fee; L[vi][key].push(Object.assign({}, t, { sym, rank: q, tOut: e.tOut, ret, R: ret / t.stopDist }));
          if (vi === 1 && key === 'base') { C.n++; if (e.why === 'tp') C.tp++; } }); }
    }
  }
  const P = SETS(tf).map(x => x[0]), cell = (L, o) => { const st = pf(L, tf, o); return `${mR(L) >= 0 ? '+' : ''}${mR(L).toFixed(2)} R · ${st.ret >= 0 ? '+' : ''}${(st.ret * 100).toFixed(0)} % (baisse ${(st.maxDD * 100).toFixed(0)} %)`; };
  say(`\n## ${NOMS[id]}\n\nPart des trades du bot sortis par le TP suiveur T1 : ` + P.map(nm => `${nm} ${Math.round(100 * cnt[nm].tp / Math.max(1, cnt[nm].n))} %`).join(', ') + '.');
  say('\n| Bot actuel (5 positions) | ' + P.join(' | ') + ' |\n|---|' + P.map(() => '---|').join(''));
  V.forEach(([lab], vi) => say(`| ${lab} | ` + P.map(nm => cell(R[nm][vi].base, {})).join(' | ') + ' |'));
  if (withD1) for (const key of AVEC_D2 ? ['d1', 'd2'] : ['d1']) { say(`\n| Bot + ${key === 'd1' ? 'D1 (BTC a cassé sa bande)' : 'D2 (BTC à moins de 1 ATR de sa bande)'} sans garde-fou, positions illimitées, levier ×3 | ` + P.join(' | ') + ' |\n|---|' + P.map(() => '---|').join(''));
    V.forEach(([lab], vi) => say(`| ${lab} | ` + P.map(nm => cell(R[nm][vi].base.concat(R[nm][vi][key]), { maxPos: 100000 })).join(' | ') + ' |')); }
}
fs.writeFileSync(S + (AVEC_D2 ? '/tp_suiveur_t3.md' : '/tp_suiveur.md'), OUT.join('\n') + '\n');
