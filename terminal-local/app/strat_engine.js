/* Stratégie « continuation Bollinger » et simulation de portefeuille (calculs purs, page et Node).
   Règle : à la 1re clôture hors des bandes (20 × mult), on suit la sortie. Stop initial : de l'autre côté de la bougie de sortie, 0,5 ATR plus loin.
   Sortie : clôture de l'autre côté de la moyenne des bandes, ou stop, ou au plus 40 bougies. Un trade à la fois par marché.
   Version « avec bot » : le bot (bot_engine.js, tactique swing) donne à chaque bougie sa prévision de mouvement ; on l'utilise pour
     - filtrer : pas d'entrée si le bot prévoit nettement l'inverse (score < seuil) ;
     - doser : risque × 1,5 quand il est d'accord, × 0,5 quand il est neutre ;
     - protéger : stop remonté au seuil de remboursement des frais dès que le trade a gagné 1 ATR (à la clôture). */
(function (root) {
'use strict';
const nn = Number.isFinite;
function atr(h, l, c, p) { const n = c.length, out = new Array(n).fill(NaN); let s = 0, a = NaN; for (let i = 0; i < n; i++) { const tr = i ? Math.max(h[i] - l[i], Math.abs(h[i] - c[i - 1]), Math.abs(l[i] - c[i - 1])) : h[i] - l[i]; if (i < p) { s += tr; if (i === p - 1) { a = s / p; out[i] = a; } } else { a = (a * (p - 1) + tr) / p; out[i] = a; } } return out; }
function bands(c, p, m) { const n = c.length, up = new Array(n).fill(NaN), lo = up.slice(), mid = up.slice(); let s = 0, q = 0; for (let i = 0; i < n; i++) { s += c[i]; q += c[i] * c[i]; if (i >= p) { s -= c[i - p]; q -= c[i - p] * c[i - p]; } if (i >= p - 1) { const mm = s / p, sd = Math.sqrt(Math.max(0, q / p - mm * mm)); mid[i] = mm; up[i] = mm + m * sd; lo[i] = mm - m * sd; } } return { up, lo, mid }; }
/* score du bot à la bougie i dans le sens s : moyenne des mouvements prévus (ATR) aux horizons 2 à 4 de la tactique */
function botScore(bot, i, s) { if (!bot) return null; const q = i - bot.ws; if (q < 0 || !bot.mu[1] || q >= bot.mu[1].length) return null; const v = [1, 2, 3].map(h => bot.mu[h][q]).filter(nn); return v.length ? s * v.reduce((a, b) => a + b, 0) / v.length : null; }
/* trades d'un marché. k : bougies {time, open, high, low, close}. opt : { mult, cost, from (indice de départ), bot, useBot: { filter, size, be }, filterMin } */
function trades(k, opt) {
  const o = k.map(x => x.open), h = k.map(x => x.high), l = k.map(x => x.low), c = k.map(x => x.close), n = c.length, A = atr(h, l, c, 14), B = bands(c, 20, opt.mult || 2.5), cost = opt.cost || 0.0005, U = opt.useBot || {}, out = [];
  for (let i = Math.max(130, opt.from || 0); i < n - 1; i++) {
    if (!(A[i] > 0) || !nn(B.up[i - 1])) continue;
    const s = c[i] > B.up[i] && c[i - 1] <= B.up[i - 1] ? 1 : c[i] < B.lo[i] && c[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) continue;
    const score = botScore(opt.bot, i, s); let mult = 1;
    if (U.filter && score !== null && score < (opt.filterMin ?? -0.05)) continue;
    if (U.size && score !== null) mult = score > 0.1 ? 1.5 : score < 0 ? 0.5 : 1;
    const px = c[i], a = A[i], sl0 = (s > 0 ? l[i] : h[i]) - s * 0.5 * a, fee = px * (1 + s * (2 * cost + 0.0002)); let sl = sl0, x = null, j = i, why = 'durée (40 bougies)', be = false;
    for (j = i + 1; j <= Math.min(n - 1, i + 40); j++) {
      if (s > 0 ? l[j] <= sl : h[j] >= sl) { x = s > 0 ? Math.min(sl, o[j]) : Math.max(sl, o[j]); why = be ? 'stop au point mort après frais' : 'stop'; break; }
      if (s > 0 ? c[j] < B.mid[j] : c[j] > B.mid[j]) { x = c[j]; why = 'retour à la moyenne des bandes'; break; }
      if (U.be && !be && s * (c[j] - px) >= a) { be = true; if (s * (fee - sl) > 0) sl = fee; }
    }
    if (x === null) { j = Math.min(n - 1, i + 40); x = c[j]; }
    const stopDist = Math.abs(px - sl0) / px, ret = s * (x / px - 1);
    out.push({ i, j, tIn: k[i].time, tOut: k[j].time, side: s, entry: px, exit: x, sl: sl0, why, ret, stopDist, R: (ret - 2 * cost) / stopDist, atrPct: a / px, score, mult });
    i = j;   // un trade à la fois sur ce marché
  }
  return out;
}
/* portefeuille : trades de plusieurs marchés ; risque % du capital par trade (× mult du bot), levier max, positions simultanées max */
function portfolio(markets, opt) {
  const cap0 = opt.capital || 10000, risk = (opt.risk || 1) / 100, lev = opt.lev || 5, maxPos = opt.maxPos || 4, cost = opt.cost || 0.0005;
  const all = []; markets.forEach(m => m.trades.forEach(t => all.push(Object.assign({ sym: m.sym, tf: m.tf, market: m.market }, t))));
  all.sort((a, b) => a.tIn - b.tIn || a.tOut - b.tOut);
  let eq = cap0, peak = cap0, dd = 0; const open = [], done = [], curve = [{ time: all.length ? all[0].tIn : 0, value: cap0 }], skipped = { full: 0 };
  const closeUntil = (t) => { open.sort((a, b) => a.tOut - b.tOut); while (open.length && open[0].tOut <= t) { const p = open.shift(), pnl = p.notional * p.ret - p.notional * 2 * cost; eq += pnl; peak = Math.max(peak, eq); dd = Math.max(dd, 1 - eq / peak); p.pnl = pnl; p.eqAfter = eq; done.push(p); curve.push({ time: p.tOut, value: eq }); } };
  for (const t of all) {
    closeUntil(t.tIn);
    if (open.length >= maxPos) { skipped.full++; continue; }
    const riskUsd = eq * risk * (t.mult || 1), notional = Math.min(riskUsd / (t.stopDist + 2 * cost), lev * eq - open.reduce((s, p) => s + p.notional, 0));
    if (!(notional > 0)) { skipped.full++; continue; }
    open.push(Object.assign({}, t, { notional, riskUsd, eqBefore: eq }));
  }
  closeUntil(Infinity);
  const n = done.length, wins = done.filter(t => t.pnl > 0), gp = wins.reduce((s, t) => s + t.pnl, 0), gl = -done.filter(t => t.pnl <= 0).reduce((s, t) => s + t.pnl, 0);
  const years = {}; done.forEach(t => { const y = new Date(t.tOut * 1000).getUTCFullYear(); (years[y] = years[y] || { n: 0, pnl: 0, start: null }).n++; years[y].pnl += t.pnl; if (years[y].start === null) years[y].start = t.eqAfter - t.pnl; });
  const Rm = n ? done.reduce((s, t) => s + t.R, 0) / n : 0, sd = n > 1 ? Math.sqrt(done.reduce((s, t) => s + (t.R - Rm) ** 2, 0) / (n - 1)) : 0;
  return { trades: done, curve, stats: { capital0: cap0, capital: eq, ret: eq / cap0 - 1, maxDD: dd, n, win: n ? wins.length / n : 0, pf: gl > 0 ? gp / gl : (gp > 0 ? Infinity : 0), avgR: Rm, t: sd ? Rm / sd * Math.sqrt(n) : 0, skipped: skipped.full, from: all.length ? all[0].tIn : 0, to: done.length ? done[done.length - 1].tOut : 0 },
    years: Object.entries(years).map(([y, v]) => ({ year: +y, n: v.n, pnl: v.pnl, pct: v.start ? v.pnl / v.start : 0 })) };
}
const API = { trades, portfolio, bands, atr, botScore };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.STRAT = API;
})(typeof window !== 'undefined' ? window : globalThis);
