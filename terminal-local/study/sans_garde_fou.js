/* « Sans garde-fou quand BTC casse » : quand BTC a cassé sa bande (D1) ou s'en approche (D2) dans le même sens, on prend aussi les cassures
   des autres cryptos sans aucun filtre, ET sans la limite de 5 positions. Protocole : docs/SANS_GARDE_FOU.md (écrit avant le lancement).
   Usage : DATA=<dossier des données> [STRATS=4h,1h,1h0] node study/sans_garde_fou.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad', nn = Number.isFinite;
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005, TFS = { '4h': 14400, '1h': 3600 };
const SETS = tf => [['2020-2023', S + '/data/' + tf, D(2020), D(2024), 1, 30], ['2024-2025', S + '/data/' + tf, D(2024), D(2026), 1, 30],
  ['2026', S + '/d26/' + tf, D(2026), D(2027), 1, 30], ['n° 31-100', S + '/d31/' + tf, D(2024), D(2027), 31, 100]];
const STRATS = [['4h', '4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', '1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['1h0', '1h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0, climaxVol: 0 }]].filter(([id]) => (process.env.STRATS || '4h,1h,1h0').split(',').includes(id));
const NOMS = { '4h': '4h (65 × 2,9)', '1h': '1h (260 × 2,9)', '1h0': '1h expérimentale (65 × 2,9, sans la règle BTC)' };
const load = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0).map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })) : [];
const merge = (...L) => { const m = new Map(); for (const a of L) for (const x of a) m.set(x.time, x); return [...m.values()].sort((a, b) => a.time - b.time); };
const btcOf = tf => merge(load(`${S}/data/${tf}/BTCUSDT-${tf}.csv`), load(`${S}/d26/${tf}/BTCUSDT-${tf}.csv`));
const tw = L => { const w = {}; for (const t of L) { const k = Math.floor(t.tIn / 604800); w[k] = (w[k] || 0) + t.R; } const v = Object.values(w), n = v.length; if (n < 3) return 0;
  const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)); return sd > 0 ? m / sd * Math.sqrt(n) : 0; };
function pf(L, tf, o) {   // portefeuille + positions simultanées et exposition maximales
  const P = ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], Object.assign({ capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }, o));
  const ev = []; for (const t of P.trades) { const x = t.notional / t.eqBefore; ev.push([t.tIn, 1, x], [t.tOut, -1, -x]); } ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let np = 0, ex = 0, mp = 0, mx = 0; for (const [, d, x] of ev) { np += d; ex += x; mp = Math.max(mp, np); mx = Math.max(mx, ex); }
  return Object.assign({}, P.stats, { maxPos: mp, maxExpo: mx, pris: P.trades.length });
}
const mR = L => L.length ? L.reduce((s, t) => s + t.R, 0) / L.length : NaN;
const OUT = [], say = x => { OUT.push(x); console.log(x); };
const PORTS = [['5 positions, levier ×3 (bot)', { maxPos: 5, lev: 3 }], ['positions illimitées, levier ×3', { maxPos: 100000, lev: 3 }], ['positions et levier illimités', { maxPos: 100000, lev: 1000 }]];
for (const [id, tf, B] of STRATS) {
  const TF = TFS[tf], W24 = 86400 / TF, BT = btcOf(tf), bc = BT.map(x => x.close), bMap = new Map(BT.map((x, i) => [x.time, i])), BB = ST.bands(bc, B.period, B.mult), BA = ST.atr(BT.map(x => x.high), BT.map(x => x.low), bc, 14);
  const brk = bc.map((c, i) => c > BB.up[i] ? 1 : c < BB.lo[i] ? -1 : 0);
  const btcBreak = (s, t) => { const j = bMap.get(t); if (j === undefined) return false; for (let q = Math.max(0, j - W24 + 1); q <= j; q++) if (brk[q] === s) return true; return false; };
  const btcNear = (s, t) => { const j = bMap.get(t); return j !== undefined && BA[j] > 0 && s * (bc[j] - (s > 0 ? BB.up[j] : BB.lo[j])) / BA[j] >= -1; };
  const R = {};
  for (const [nm, dir, a, b, r0, r1] of SETS(tf)) {
    const L = R[nm] = { base: [], d1: [], d2: [] };
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) {
      const sym = f.split('-')[0]; if (sym === 'BTCUSDT' && r0 > 1) continue;
      const k = load(dir + '/' + f).filter(x => x.time >= a - (tf === '4h' ? 400 : 100) * 86400 && x.time < b + 60 * 86400); if (k.length < 600) continue;
      const inSet = t => t.tIn >= a && t.tIn < b && rk(sym, t.tIn) >= r0 && rk(sym, t.tIn) <= r1, fin = t => { const q = rk(sym, t.tIn), ret = t.ret - 2 * (0.001 + slip(q)); return Object.assign({}, t, { sym, rank: q, ret, R: ret / t.stopDist }); };
      const o = { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR };
      const base = ST.trades(k, Object.assign({ pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, climaxVol: B.climaxVol, trueBreak: true, fresh: B.fresh, minVolR: B.vol } }, o)).filter(inSet), seen = new Set(base.map(t => t.i));
      L.base.push(...base.map(fin));
      for (const t of ST.trades(k, o).filter(inSet)) { if (seen.has(t.i)) continue; const x = fin(t); if (btcBreak(t.side, t.tIn)) L.d1.push(x); if (btcNear(t.side, t.tIn)) L.d2.push(x); }
    }
  }
  const P = SETS(tf).map(x => x[0]);
  const cell = (Lx, o) => { const s = pf(Lx, tf, o); return `${s.ret >= 0 ? '+' : ''}${(s.ret * 100).toFixed(0)} % (baisse ${(s.maxDD * 100).toFixed(0)} %, ${s.maxPos} pos., ×${s.maxExpo.toFixed(1)})`; };
  say(`\n## ${NOMS[id]}\n\nChaque case : portefeuille (pire baisse, positions ouvertes en même temps au maximum, exposition maximale en fois le capital). Risque 0,75 % par trade.`);
  say('\n| Trades ajoutés seuls (R moyen, t hebdo, nombre) | ' + P.join(' | ') + ' |\n|---|' + P.map(() => '---|').join(''));
  for (const key of ['d1', 'd2']) say(`| ${key === 'd1' ? 'D1, BTC a cassé sa bande (24 h)' : 'D2, BTC à moins de 1 ATR de sa bande'} | ` + P.map(nm => { const L = R[nm][key]; return `${mR(L) >= 0 ? '+' : ''}${mR(L).toFixed(2)} R (t ${tw(L).toFixed(1)}) · ${L.length}`; }).join(' | ') + ' |');
  say('\n| Portefeuille | ' + P.join(' | ') + ' |\n|---|' + P.map(() => '---|').join(''));
  for (const [lab, o] of PORTS) say(`| bot seul, ${lab} | ` + P.map(nm => cell(R[nm].base, o)).join(' | ') + ' |');
  for (const key of ['d1', 'd2']) for (const [lab, o] of PORTS) say(`| bot + ${key.toUpperCase()}, ${lab} | ` + P.map(nm => cell(R[nm].base.concat(R[nm][key]), o)).join(' | ') + ' |');
  for (const key of ['d1', 'd2']) say(`| ${key.toUpperCase()} seul (portefeuille à part), positions illimitées, levier ×3 | ` + P.map(nm => cell(R[nm][key], PORTS[1][1])).join(' | ') + ' |');
}
fs.writeFileSync(S + '/sans_garde_fou.md', OUT.join('\n') + '\n');
