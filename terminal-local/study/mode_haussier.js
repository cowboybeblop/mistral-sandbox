/* Mode haussier : les meilleurs réglages quand BTC est en tendance haussière (détectée en direct), jugés sur les deux cycles haussiers de BTC.
   Protocole : docs/MODE_HAUSSIER.md (écrit avant le lancement). Usage : DATA=<dossier des données> node study/mode_haussier.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad', nn = Number.isFinite;
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const Dt = s => Date.parse(s) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const PER = [['Cycle haussier 2023-01 → 2025-09', 'data', '2023-01-01', '2025-10-01', 1, 30], ['Cycle haussier 2020-10 → 2021-11', 'data', '2020-10-01', '2021-11-15', 1, 30],
  ['2022 (baissier)', 'data', '2022-01-01', '2023-01-01', 1, 30], ['2026', 'd26', '2026-01-01', '2027-01-01', 1, 30], ['n° 31-100, 2024-01 → 2025-09', 'd31', '2024-01-01', '2025-10-01', 31, 100]];
const STRATS = [['4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['15m', { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2, alt: 'vol' }]].filter(([tf]) => (process.env.TFS || '4h,1h').split(',').includes(tf));   // 15m : le 2e réglage est le volume minimum (il n'a pas de règle de première cassure)
const load = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0).map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })) : [];
const merge = (...L) => { const m = new Map(); for (const a of L) for (const x of a) m.set(x.time, x); return [...m.values()].sort((a, b) => a.time - b.time); };
const ema = (c, p) => { const o = new Array(c.length).fill(NaN), k2 = 2 / (p + 1); let e = NaN; for (let i = 0; i < c.length; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= p - 1) o[i] = e; } return o; };
const B4 = merge(load(`${S}/data/4h/BTCUSDT-4h.csv`), load(`${S}/d26/4h/BTCUSDT-4h.csv`)), B4c = B4.map(x => x.close), B4e = ema(B4c, 200);
const HAUS = B4.map((x, i) => i >= 180 && nn(B4e[i]) && B4c[i] > B4e[i] && B4c[i] / B4c[i - 180] - 1 > 0.05);
const haussierAt = tC => { let lo = 0, hi = B4.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (B4[m].time + 14400 <= tC) { r = m; lo = m + 1; } else hi = m - 1; } return r >= 0 && HAUS[r]; };
function sim(k, mid, t, maxBars) { const s = t.side, i = t.i, px = k[i].close, sl = t.sl; let x = null, j;
  for (j = i + 1; j <= Math.min(k.length - 1, i + maxBars); j++) { const b = k[j]; if (s > 0 ? b.low <= sl : b.high >= sl) { x = s > 0 ? Math.min(sl, b.open) : Math.max(sl, b.open); break; } if (s > 0 ? b.close < mid[j] : b.close > mid[j]) { x = b.close; break; } }
  if (x === null) { j = Math.min(k.length - 1, i + maxBars); x = k[j].close; } return { tOut: k[j].time, ret: s * (x / px - 1) }; }
// grille, appliquée seulement quand BTC est haussier : ventes (oui/non) × risque des achats (×1, ×1,5, ×2) × durée des achats (×1, ×2) × anti-épuisement des achats (oui/non) × première cassure des achats (oui/non) × positions max (5, 8)
const GRID = []; for (const ventes of [true, false]) for (const rx of [1, 1.5, 2]) for (const dx of [1, 2]) for (const anti of [true, false]) for (const fresh of [true, false]) for (const mp of [5, 8]) GRID.push({ ventes, rx, dx, anti, fresh, mp });
const lab = g => g.ventes && g.rx === 1 && g.dx === 1 && g.anti && g.fresh && g.mp === 5 ? 'bot actuel' : [g.ventes ? '' : 'pas de vente', g.rx > 1 ? `achats × ${String(g.rx).replace('.', ',')}` : '', g.dx > 1 ? 'durée × 2' : '', g.anti ? '' : 'sans anti-épuisement', g.fresh ? '' : 'sans 1re cassure', g.mp > 5 ? '8 positions' : ''].filter(Boolean).join(' + ');
const OUT = [], say = x => { OUT.push(x); console.log(x); };
for (const [tf, B] of STRATS) {
  const TF = tf === '4h' ? 14400 : tf === '1h' ? 3600 : 900, R = GRID.map(() => []), lb = g => B.alt === 'vol' ? lab(g).replace('sans 1re cassure', 'sans volume minimum') : lab(g);
  for (const [nm, dir, a0, b0, r0, r1] of PER) {
    const a = Dt(a0), b = Dt(b0), sets = {}; for (const key of ['tt', 'ft', 'tf', 'ff']) sets[key] = { e1: [], e2: [] };   // anti/fresh : t = gardé, f = enlevé ; e1/e2 = durée ×1/×2
    const base = [];
    const dd = tf === '15m' && dir === 'd26' ? `${S}/fut/spot15` : `${S}/${dir}/${tf}`;
    for (const f of fs.readdirSync(dd).filter(f => f.endsWith('-' + tf + '.csv'))) {
      const sym = f.split('-')[0]; const k = load(`${dd}/${f}`).filter(x => x.time >= a - (tf === '4h' ? 400 : tf === '1h' ? 100 : 30) * 86400 && x.time < b + 60 * 86400); if (k.length < 600) continue;
      const mid = ST.bands(k.map(x => x.close), B.period, B.mult).mid, inSet = t => t.tIn >= a && t.tIn < b && rk(sym, t.tIn) >= r0 && rk(sym, t.tIn) <= r1, cache = {};
      const gen = (anti, fresh) => ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, rankCache: cache,
        pre: { minBeyond20: 0.3, trend200: true, antiClimax: anti, trueBreak: true, fresh: B.alt === 'vol' ? B.fresh : fresh ? B.fresh : 0, minVolR: B.alt === 'vol' && !fresh ? 0 : B.vol } }).filter(inSet)
        .map(t => { const q = rk(sym, t.tIn), fee = process.env.SANS_FRAIS === '1' ? 0 : 2 * (0.001 + slip(q)); /* SANS_FRAIS=1 : information seulement */ return Object.assign({}, t, { sym, rank: q, fee, ret: t.ret - fee, R: (t.ret - fee) / t.stopDist, haus: haussierAt(t.tIn + TF) }); });
      base.push(...gen(true, true));
      for (const [key, anti, fresh] of [['tt', true, true], ['ft', false, true], ['tf', true, false], ['ff', false, false]]) for (const t of gen(anti, fresh).filter(t => t.haus && t.side > 0)) {
        sets[key].e1.push(t); const e = sim(k, mid, t, 2 * B.maxBars), ret = e.ret - t.fee; sets[key].e2.push(Object.assign({}, t, { tOut: e.tOut, ret, R: ret / t.stopDist })); }
    }
    GRID.forEach((g, gi) => { const longs = sets[(g.anti ? 't' : 'f') + (g.fresh ? 't' : 'f')][g.dx > 1 ? 'e2' : 'e1'].map(t => g.rx > 1 ? Object.assign({}, t, { mult: g.rx }) : t);
      const L = base.filter(t => !(t.haus && t.side > 0) && !(!g.ventes && t.haus && t.side < 0)).concat(longs);
      const P = ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], { capital: 10000, cost: 0, risk: 0.75, maxPos: g.mp, lev: 3, ws: 0.1 }).stats; R[gi].push({ ret: P.ret, dd: P.maxDD, n: L.length }); });
  }
  const score = r => Math.sqrt((1 + r[0].ret) * (1 + r[1].ret)), ok = r => r[0].dd <= 0.35 && r[1].dd <= 0.35;
  const order = GRID.map((g, gi) => gi).sort((x, y) => (ok(R[y]) - ok(R[x])) || score(R[y]) - score(R[x])), b0 = GRID.findIndex(g => lab(g) === 'bot actuel');
  const cell = r => `${r.ret >= 0 ? '+' : ''}${(r.ret * 100).toFixed(0)} % (${(r.dd * 100).toFixed(0)} %)`;
  say(`\n## ${tf} (${B.period} × ${B.mult})\n\nClassement des ${GRID.length} réglages par la moyenne géométrique des deux cycles haussiers (pire baisse ≤ 35 % sur les deux). Chaque case : portefeuille (pire baisse). Les trois dernières colonnes sont pour information.`);
  say('\n| Rang | Mode haussier | ' + PER.map(p => p[0]).join(' | ') + ' |\n|---|---|' + PER.map(() => '---|').join(''));
  say(`| réf. | bot actuel | ` + R[b0].map(cell).join(' | ') + ' |');
  order.slice(0, 10).forEach((gi, r) => say(`| ${r + 1} | ${lb(GRID[gi])} | ` + R[gi].map(cell).join(' | ') + ' |'));
  say(`\nRang du bot actuel : ${order.indexOf(b0) + 1} sur ${GRID.length}.`);
}
fs.writeFileSync(S + `/mode_haussier_${(process.env.TFS || '4h,1h').replace(/,/g, '_')}${process.env.SANS_FRAIS === '1' ? '_sans_frais' : ''}.md`, OUT.join('\n') + '\n');
