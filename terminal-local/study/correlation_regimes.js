/* Corrélation avec BTC et régimes de marché, sur les stratégies 4h, 1h et 1h d'origine du bot.
   Protocole : docs/CORRELATION_REGIMES.md (écrit avant le lancement). Usage : DATA=<dossier des données> [STRATS=4h,1h,1h0] node study/correlation_regimes.js
   Familles : A positions dans le même sens · B stop de la 1h · C régimes de BTC · D BTC qui casse ou approche sa bande · E corrélation. */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad', nn = Number.isFinite;
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005, TFS = { '4h': 14400, '1h': 3600 };
const SETS = tf => [['2020-2023', S + '/data/' + tf, D(2020), D(2024), 1, 30], ['2024-2025', S + '/data/' + tf, D(2024), D(2026), 1, 30],
  ['2026', S + '/d26/' + tf, D(2026), D(2027), 1, 30], ['n° 31-100', S + '/d31/' + tf, D(2024), D(2027), 31, 100]];
const STRATS = [['4h', '4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', '1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['1h0', '1h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0, climaxVol: 0 }]].filter(([id]) => (process.env.STRATS || '4h,1h,1h0').split(',').includes(id));
const NOMS = { '4h': '4h (65 × 2,9)', '1h': '1h (260 × 2,9)', '1h0': "1h d'origine (65 × 2,9)" };
const load = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0).map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })) : [];
const merge = (...L) => { const m = new Map(); for (const a of L) for (const x of a) m.set(x.time, x); return [...m.values()].sort((a, b) => a.time - b.time); };
const btcOf = tf => merge(load(`${S}/data/${tf}/BTCUSDT-${tf}.csv`), load(`${S}/d26/${tf}/BTCUSDT-${tf}.csv`));
const ema = (c, p) => { const o = new Array(c.length).fill(NaN), k2 = 2 / (p + 1); let e = NaN; for (let i = 0; i < c.length; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= p - 1) o[i] = e; } return o; };

/* --- régime de BTC (bougies 4h, connu à la clôture) : haussier = au-dessus de l'EMA 200 et +5 % sur 30 jours ; baissier = l'inverse ; sinon range --- */
const B4 = btcOf('4h'), B4c = B4.map(x => x.close), B4e = ema(B4c, 200);
const REG = B4.map((x, i) => { if (i < 180 || !nn(B4e[i])) return null; const r30 = B4c[i] / B4c[i - 180] - 1; return B4c[i] > B4e[i] && r30 > 0.05 ? 'haussier' : B4c[i] < B4e[i] && r30 < -0.05 ? 'baissier' : 'range'; });
function regimeAt(tClose) { let lo = 0, hi = B4.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (B4[m].time + 14400 <= tClose) { r = m; lo = m + 1; } else hi = m - 1; } return r >= 0 ? REG[r] : null; }

/* --- corrélation des rendements avec BTC, fenêtre glissante de 30 jours --- */
function corrSeries(k, bMap, bc, W) {
  const n = k.length, out = new Array(n).fill(NaN), q = []; let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
  for (let i = 1; i < n; i++) { const b = bMap.get(k[i].time), b0 = bMap.get(k[i - 1].time); if (b === undefined || b0 === undefined) continue;
    const x = Math.log(k[i].close / k[i - 1].close), y = Math.log(bc[b] / bc[b0]); q.push([x, y]); sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
    if (q.length > W) { const [ox, oy] = q.shift(); sx -= ox; sy -= oy; sxx -= ox * ox; syy -= oy * oy; sxy -= ox * oy; }
    if (q.length === W) { const cv = sxy / W - sx * sy / W / W, vx = sxx / W - sx * sx / W / W, vy = syy / W - sy * sy / W / W; out[i] = vx > 0 && vy > 0 ? cv / Math.sqrt(vx * vy) : NaN; } }
  return out;
}
/* --- sortie du bot recalculée (contrôle : identique au moteur) ; tp en R, maxBars modifiable --- */
function sim(k, mid, t, o) {
  const s = t.side, i = t.i, px = k[i].close, sl = t.sl, R1 = Math.abs(px - sl), tp = o.tp ? px + s * o.tp * R1 : null; let x = null, j;
  for (j = i + 1; j <= Math.min(k.length - 1, i + o.maxBars); j++) { const b = k[j];
    if (s > 0 ? b.low <= sl : b.high >= sl) { x = s > 0 ? Math.min(sl, b.open) : Math.max(sl, b.open); break; }
    if (tp !== null && (s > 0 ? b.high >= tp : b.low <= tp)) { x = s > 0 ? Math.max(tp, b.open) : Math.min(tp, b.open); break; }
    if (s > 0 ? b.close < mid[j] : b.close > mid[j]) { x = b.close; break; } }
  if (x === null) { j = Math.min(k.length - 1, i + o.maxBars); x = k[j].close; }
  return { tOut: k[j].time, ret: s * (x / px - 1), exit: x };
}
const fin = (t, sym, q, extra) => { const fee = 2 * (0.001 + slip(q)), ret = t.ret - fee; return Object.assign({}, t, { sym, rank: q, fee, ret, R: ret / t.stopDist }, extra || {}); };
const pf = (L, tf, o) => ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], Object.assign({ capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }, o || {})).stats;
const mR = L => L.length ? L.reduce((s, t) => s + t.R, 0) / L.length : NaN;
const cell = (L, tf, o) => { if (!L.length) return '— (0)'; const P = pf(L, tf, o), m = mR(L); return `${m >= 0 ? '+' : ''}${m.toFixed(2)} R · ${L.length} · ${P.ret >= 0 ? '+' : ''}${(P.ret * 100).toFixed(0)} % (${(P.maxDD * 100).toFixed(0)} %)`; };
const cellR = L => L.length ? `${mR(L) >= 0 ? '+' : ''}${mR(L).toFixed(2)} R (${L.length})` : '— (0)';
const OUT = [], say = x => { OUT.push(x); console.log(x); };

for (const [id, tf, B] of STRATS) {
  const TF = TFS[tf], W24 = 86400 / TF, WC = 30 * 86400 / TF;
  const BT = btcOf(tf), bc = BT.map(x => x.close), bMap = new Map(BT.map((x, i) => [x.time, i])), BB = ST.bands(bc, B.period, B.mult), BA = ST.atr(BT.map(x => x.high), BT.map(x => x.low), bc, 14);
  const brk = bc.map((c, i) => c > BB.up[i] ? 1 : c < BB.lo[i] ? -1 : 0);
  const btcBreak = (s, t) => { const j = bMap.get(t); if (j === undefined) return false; for (let q = Math.max(0, j - W24 + 1); q <= j; q++) if (brk[q] === s) return true; return false; };
  const btcNear = (s, t) => { const j = bMap.get(t); return j !== undefined && BA[j] > 0 && s * (bc[j] - (s > 0 ? BB.up[j] : BB.lo[j])) / BA[j] >= -1; };
  const btcMid = (s, t) => { const j = bMap.get(t); return j !== undefined && s * (bc[j] - BB.mid[j]) > 0; };
  const EVENTS = []; for (let i = 1; i < BT.length; i++) if (brk[i] && brk[i - 1] !== brk[i] && nn(BB.up[i - 1])) EVENTS.push({ t: BT[i].time, s: brk[i] });
  const R = {}; // R[période] = listes
  for (const [nm, dir, a, b, r0, r1] of SETS(tf)) {
    const L = R[nm] = { base: [], ctrl: 0, stop1: [], stop15: [], c3: [], c4: [], d1: [], d2: [], d3: [] };
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) {
      const sym = f.split('-')[0]; if (sym === 'BTCUSDT' && r0 > 1) continue;
      const k = load(dir + '/' + f).filter(x => x.time >= a - (tf === '4h' ? 400 : 100) * 86400 && x.time < b + 60 * 86400); if (k.length < 600) continue;
      const c = k.map(x => x.close), mid = ST.bands(c, B.period, B.mult).mid, A = ST.atr(k.map(x => x.high), k.map(x => x.low), c, 14), cor = corrSeries(k, bMap, bc, WC), cache = {};
      const pre = { minBeyond20: 0.3, trend200: true, antiClimax: true, climaxVol: B.climaxVol, trueBreak: true, fresh: B.fresh, minVolR: B.vol };
      const opt = st => ({ period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: st, pre, rankCache: cache });
      const inSet = t => t.tIn >= a && t.tIn < b && rk(sym, t.tIn) >= r0 && rk(sym, t.tIn) <= r1;
      const feat = t => ({ reg: regimeAt(t.tIn + TF), corr: cor[t.i], bBrk: btcBreak(t.side, t.tIn), bNear: btcNear(t.side, t.tIn), bMid: btcMid(t.side, t.tIn) });
      const base = ST.trades(k, opt(B.stopATR)).filter(inSet), seen = new Set(base.map(t => t.i));
      for (const t of base) { const q = rk(sym, t.tIn), F = feat(t), x = fin(t, sym, q, F); L.base.push(x);
        const e = sim(k, mid, t, { maxBars: B.maxBars }); if (Math.abs(e.exit - t.exit) < 1e-9 * t.exit && e.tOut === t.tOut) L.ctrl++;
        const aligned = (F.reg === 'haussier' && t.side > 0) || (F.reg === 'baissier' && t.side < 0);
        const e3 = F.reg === 'range' ? sim(k, mid, t, { maxBars: B.maxBars, tp: 2 }) : e; L.c3.push(fin(Object.assign({}, t, { tOut: e3.tOut, ret: e3.ret }), sym, q, F));
        const e4 = aligned ? sim(k, mid, t, { maxBars: 2 * B.maxBars }) : e; L.c4.push(fin(Object.assign({}, t, { tOut: e4.tOut, ret: e4.ret }), sym, q, F)); }
      if (id === '1h') { for (const [st, key] of [[1, 'stop1'], [1.5, 'stop15']]) for (const t of ST.trades(k, opt(st)).filter(inSet)) L[key].push(fin(t, sym, rk(sym, t.tIn), feat(t))); }
      // D1 / D2 : cassures sans aucun garde-fou, ajoutées quand BTC a cassé (D1) ou approche (D2) sa bande dans le même sens
      const raw = ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR }).filter(inSet);
      for (const t of raw) { if (seen.has(t.i)) continue; const F = feat(t), x = fin(t, sym, rk(sym, t.tIn), Object.assign(F, { added: true })); if (F.bBrk) L.d1.push(x); if (F.bNear) L.d2.push(x); }
      // D3 : panier — quand BTC sort de sa bande, on prend toutes les cryptos corrélées (> 0,6) dans le même sens
      const kMap = new Map(k.map((x, i) => [x.time, i]));
      for (const ev of EVENTS) { const i = kMap.get(ev.t); if (i === undefined || i < 300 || ev.t < a || ev.t >= b) continue; const q = rk(sym, ev.t); if (!(q >= r0 && q <= r1) || !(cor[i] > 0.6) || !(A[i] > 0)) continue;
        const s = ev.s, sl = c[i] - s * 2 * A[i], t = { i, tIn: ev.t, side: s, sl, stopDist: Math.abs(c[i] - sl) / c[i] }, e = sim(k, mid, t, { maxBars: B.maxBars });
        L.d3.push(fin(Object.assign(t, { tOut: e.tOut, ret: e.ret, entry: c[i], exit: e.exit }), sym, q, { corr: cor[i] })); }
    }
  }
  const P = SETS(tf).map(x => x[0]), row = (lab, f, o) => say(`| ${lab} | ` + P.map(nm => cell(f(R[nm]), tf, o)).join(' | ') + ' |'), head = h => say(`\n| ${h} | ` + P.join(' | ') + ' |\n|---|' + P.map(() => '---|').join(''));
  say(`\n## ${NOMS[id]}\n\nContrôle : sorties recalculées identiques au moteur pour ` + P.map(nm => `${R[nm].ctrl}/${R[nm].base.length}`).join(', ') + ' trades.');
  say('\nChaque case : R moyen par trade · trades · portefeuille (pire baisse).');
  head('A. Positions dans le même sens (portefeuille)'); row('bot (5 positions, sans limite de sens)', x => x.base);
  for (const m of [2, 3, 4]) row(`au plus ${m} dans le même sens`, x => x.base, { maxSide: m });
  if (id === '1h') { head('B. Stop de la 1h'); row('2 ATR (bot)', x => x.base); row('1,5 ATR', x => x.stop15); row('1 ATR', x => x.stop1); }
  head('C. Régime de BTC : R moyen (trades) par régime et par sens');
  for (const rg of ['haussier', 'range', 'baissier']) for (const s of [1, -1]) say(`| BTC ${rg}, ${s > 0 ? 'achats' : 'ventes'} | ` + P.map(nm => cellR(R[nm].base.filter(t => t.reg === rg && t.side === s))).join(' | ') + ' |');
  head('C. Règles selon le régime'); row('bot', x => x.base);
  row('C1. Seulement dans le sens du régime (range : les deux)', x => x.base.filter(t => !((t.reg === 'haussier' && t.side < 0) || (t.reg === 'baissier' && t.side > 0))));
  row('C2. Pas de trade en range', x => x.base.filter(t => t.reg !== 'range'));
  row('C3. En range : objectif fixe à +2 R', x => x.c3); row('C4. Dans le sens du régime : durée max × 2', x => x.c4);
  head('D. BTC casse ou approche sa bande : cassures sans garde-fou'); row('bot', x => x.base);
  row('D1. + cassures sans filtre si BTC a cassé sa bande dans le même sens (24 h)', x => x.base.concat(x.d1)); row('D1, trades ajoutés seuls', x => x.d1);
  row('D2. + cassures sans filtre si BTC est à moins de 1 ATR de sa bande', x => x.base.concat(x.d2)); row('D2, trades ajoutés seuls', x => x.d2);
  row('D3. Panier : toutes les cryptos corrélées quand BTC sort de sa bande (seul)', x => x.d3); row('D3 + bot (même portefeuille)', x => x.base.concat(x.d3));
  // D3 : les trades d'un même panier ne sont pas indépendants ; on compte par événement BTC (moyenne des trades du panier) et par semaine
  say('\nD3, solidité (trades d\'un même panier regroupés) : ' + P.map(nm => { const g = {}; for (const t of R[nm].d3) (g[t.tIn] = g[t.tIn] || []).push(t.R); const ev = Object.values(g).map(a => a.reduce((x, y) => x + y, 0) / a.length);
    const m = ev.reduce((x, y) => x + y, 0) / ev.length, sd = Math.sqrt(ev.reduce((x, y) => x + (y - m) ** 2, 0) / (ev.length - 1)), w = {}; for (const t of R[nm].d3) { const k = Math.floor(t.tIn / 604800); w[k] = (w[k] || 0) + t.R; }
    const wv = Object.values(w), wm = wv.reduce((x, y) => x + y, 0) / wv.length, wsd = Math.sqrt(wv.reduce((x, y) => x + (y - wm) ** 2, 0) / (wv.length - 1));
    return `${nm} : ${ev.length} événements, ${ev.filter(x => x > 0).length} gagnants, R moyen par événement ${m >= 0 ? '+' : ''}${m.toFixed(2)} (t ${(m / sd * Math.sqrt(ev.length)).toFixed(1)}), t hebdo ${(wm / wsd * Math.sqrt(wv.length)).toFixed(1)}`; }).join(' ; ') + '.');
  head('E. Corrélation avec BTC : R moyen (trades)');
  for (const [lab, f] of [['corrélation < 0,5', t => t.corr < 0.5], ['0,5 à 0,75', t => t.corr >= 0.5 && t.corr < 0.75], ['> 0,75', t => t.corr >= 0.75],
    ['BTC du même côté de sa moyenne', t => t.bMid], ['BTC de l\'autre côté de sa moyenne', t => !t.bMid], ['BTC a cassé sa bande dans le même sens (24 h)', t => t.bBrk], ['BTC n\'a pas cassé', t => !t.bBrk]])
    say(`| ${lab} | ` + P.map(nm => cellR(R[nm].base.filter(f))).join(' | ') + ' |');
  head('E. Règles de corrélation'); row('bot', x => x.base);
  row('E1. Seulement corrélation < 0,75', x => x.base.filter(t => t.corr < 0.75)); row('E2. Seulement si BTC est du même côté de sa moyenne', x => x.base.filter(t => t.bMid));
  row('E3. Seulement si BTC a cassé sa bande dans le même sens (24 h)', x => x.base.filter(t => t.bBrk));
}
fs.writeFileSync(S + '/correlation_regimes.md', OUT.join('\n') + '\n');
