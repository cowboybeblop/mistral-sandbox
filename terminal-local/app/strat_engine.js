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
/* trades d'un marché. k : bougies {time, open, high, low, close}.
   opt : { period (20 par défaut), mult, cost, from (indice de départ), bot, useBot: { filter, size, be }, filterMin,
           exit : 'mid'  = règle d'origine : stop de l'autre côté de la bougie de cassure + 0,5 ATR, sortie à la clôture de l'autre côté de la moyenne (40 bougies max) ;
                  'band' = stop quand le prix retouche la bande opposée à celle cassée (bande de la bougie précédente, connue à l'avance), pas de sortie à la moyenne ;
                  'bandClose' = sortie à la 1re clôture au-delà de la bande opposée ;
           'trail' = stop initial comme 'mid', puis stop suiveur à 3 ATR de la meilleure clôture (déplacé à la clôture), 100 bougies max ;
           ratchet : avec 'band' / 'bandClose', le niveau de sortie ne fait que se resserrer (il ne recule pas quand les bandes s'écartent) ;
           maxBars : durée maximale (40 pour 'mid', 150 sinon) ;
           pre : filtre avant la cassure { minRank, maxRank (rang de la largeur des bandes parmi ses 250 dernières valeurs, 0 à 1), minSlope, maxSlope
                 (pente de la moyenne des bandes sur 10 bougies, en ATR, comptée dans le sens de la cassure),
                 fresh (« première cassure » : aucune clôture au-delà de la bande dans les N bougies précédentes), minVolR (volume de la bougie de cassure > X × la moyenne des 24 précédentes), antiClimax (pas de bougie d'épuisement ; pre.climaxVol = 0 enlève la partie « volume > 4 × »), trueBreak (« vraie cassure » : la bande cassée ne se resserre pas vers le prix sur 5 bougies, prix à moins de 10 ATR de l'EMA 200), minBeyond20 (clôture au moins à X ATR au-delà de la bande 20 × 2), trend200 (dans le sens de l'EMA 200),
                 minDur (bandes sous le rang durRank = 20 % depuis au moins N bougies : « longue compression »), side (1 = achats seulement, −1 = ventes seulement) } } */
function trades(k, opt) {
  const o = k.map(x => x.open), h = k.map(x => x.high), l = k.map(x => x.low), c = k.map(x => x.close), n = c.length, A = atr(h, l, c, 14), B = bands(c, opt.period || 20, opt.mult || 2.5), cost = opt.cost || 0.0005, U = opt.useBot || {}, out = [];
  const EX = opt.exit || 'mid', maxBars = opt.maxBars || (EX === 'mid' ? 40 : EX === 'trail' ? 100 : 150), pre = opt.pre || null;
  let rank = null, dur = null, B20 = null, E200 = null, lateDone = 0;
  if (pre && (pre.minBeyond20 !== undefined || pre.trend200 || pre.trueBreak)) { B20 = bands(c, 20, 2); E200 = c.map(() => NaN); const k2 = 2 / 201; let e = NaN; for (let i = 0; i < n; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= 199) E200[i] = e; } }
  if (pre || opt.feat) { if (opt.rankCache && opt.rankCache.rank && opt.rankCache.rank.length === n) rank = opt.rankCache.rank; else { const bw = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN); rank = new Array(n).fill(NaN); for (let i = 270; i < n; i++) { let b = 0, m = 0; for (let q = i - 250; q < i; q++) if (nn(bw[q])) { m++; if (bw[q] < bw[i]) b++; } rank[i] = m ? b / m : NaN; } if (opt.rankCache) opt.rankCache.rank = rank; }   // rankCache (études) : même bougies, même période et même multiplicateur → on réutilise le classement de largeur des bandes
    const dr = pre && pre.durRank !== undefined ? pre.durRank : 0.2; dur = new Array(n).fill(0); for (let i = 1; i < n; i++) dur[i] = rank[i] <= dr ? dur[i - 1] + 1 : 0; }
  /* anti-épuisement (docs/AUTOCRITIQUE_CASSURES.md) : pas d'entrée sur une bougie énorme (> 2,5 ATR), à volume extrême (> 4 × la moyenne 20)
     ou avec une mèche contre le trade de plus de 30 % de la bougie */
  const vol = k.map(x => x.volume || 0), hasVol = vol.some(v => v > 0);
  const antiOk = (i, s) => { const rg = h[i] - l[i]; if (!(rg > 0)) return true; if (rg / A[i] > 2.5) return false; const wk = s > 0 ? h[i] - Math.max(o[i], c[i]) : Math.min(o[i], c[i]) - l[i]; if (wk / rg > 0.3) return false;
    if (hasVol && i >= 20) { let sv = 0; for (let q = i - 19; q <= i; q++) sv += vol[q]; if (pre.climaxVol !== 0 && vol[i] > (pre.climaxVol || 4) * sv / 20) return false; } return true; };
  for (let i = Math.max(130, opt.from || 0); i < (opt.live ? n : n - 1); i++) {   // live : un signal peut naître sur la dernière bougie clôturée
    if (!(A[i] > 0) || !nn(B.up[i - 1])) continue;
    let s = c[i] > B.up[i] && c[i - 1] <= B.up[i - 1] ? 1 : c[i] < B.lo[i] && c[i - 1] >= B.lo[i - 1] ? -1 : 0, i0 = i;
    /* opt.late = W (études, docs/CASSURE_RETARDEE.md) : si la 1re clôture hors bande a été refusée, une bougie suivante peut encore donner le signal,
       tant que toutes les clôtures depuis la sortie restent hors de la bande, au plus W bougies après, et une seule entrée par sortie de bande. */
    if (!s && opt.late) { const d = c[i] > B.up[i] ? 1 : c[i] < B.lo[i] ? -1 : 0; if (d) { let q = i; while (q > i - opt.late && q > 1 && (d > 0 ? c[q - 1] > B.up[q - 1] : c[q - 1] < B.lo[q - 1])) q--;
      if (q < i && (d > 0 ? c[q - 1] <= B.up[q - 1] : c[q - 1] >= B.lo[q - 1]) && lateDone !== d * q) { s = d; i0 = q; } } }
    if (!s) continue;
    const rk = rank ? rank[i - 1] : null, du = dur ? dur[i - 1] : null, slope = i >= 11 && A[i - 1] > 0 ? s * (B.mid[i - 1] - B.mid[i - 11]) / A[i - 1] : NaN;
    if (pre && ((pre.fresh && (() => { for (let q = Math.max(1, i0 - pre.fresh); q < i0; q++) if (s > 0 ? c[q] > B.up[q] : c[q] < B.lo[q]) return true; return false; })()) || (pre.minVolR && !(hasVol && i >= 24 && vol[i] > pre.minVolR * vol.slice(i - 24, i).reduce((a, b) => a + b, 0) / 24)) || (pre.antiClimax && !antiOk(i, s)) || (pre.trueBreak && !(i >= 5 && s * ((s > 0 ? B.up[i] : B.lo[i]) - (s > 0 ? B.up[i - 5] : B.lo[i - 5])) >= 0 && s * (c[i] - E200[i]) / A[i] < 10)) || (pre.minBeyond20 !== undefined && !(s * (c[i] - (s > 0 ? B20.up[i] : B20.lo[i])) / A[i] >= pre.minBeyond20)) || (pre.trend200 && !(s * (c[i] - E200[i]) > 0)) || (pre.side && s !== pre.side) || (pre.minDur && !(du >= pre.minDur)) || !(rk <= (pre.maxRank ?? 1)) || !(rk >= (pre.minRank ?? 0)) || !(slope >= (pre.minSlope ?? -Infinity)) || !(slope <= (pre.maxSlope ?? Infinity)))) continue;
    if (opt.accept && !opt.accept(i, s)) continue;   // filtre libre (études)
    const score = botScore(opt.bot, i, s); let mult = 1;
    if (U.filter && score !== null && score < (opt.filterMin ?? -0.05)) continue;
    if (U.size && score !== null) mult = score > 0.1 ? 1.5 : score < 0 ? 0.5 : 1;
    const px = c[i], a = A[i], opp = (q) => s > 0 ? B.lo[q] : B.up[q];
    const sl0 = EX === 'mid' || EX === 'trail' ? (s > 0 ? l[i] : h[i]) - s * (opt.stopATR ?? 0.5) * a : opp(i), fee = px * (1 + s * (2 * cost + 0.0002));
    if (!(s * (px - sl0) > 0)) continue;
    if (opt.late) lateDone = s * i0;
    let sl = sl0, x = null, j = i, why = `durée (${maxBars} bougies)`, be = false, best = px;
    for (j = i + 1; j <= Math.min(n - 1, i + maxBars); j++) {
      if (EX === 'band') { const lv = opp(j - 1); sl = (opt.ratchet || be) ? (s * (lv - sl) > 0 ? lv : sl) : lv; }   // après la protection, la bande ne peut que resserrer le stop
      if (EX !== 'bandClose' || be) { if (s > 0 ? l[j] <= sl : h[j] >= sl) { x = s > 0 ? Math.min(sl, o[j]) : Math.max(sl, o[j]); why = be && s * (sl - fee) <= 0 ? 'stop au point mort après frais' : EX === 'band' ? 'bande opposée touchée' : EX === 'trail' && sl !== sl0 ? 'stop suiveur (3 ATR)' : 'stop'; break; } }
      if (EX === 'trail') { best = s > 0 ? Math.max(best, c[j]) : Math.min(best, c[j]); const ns = best - s * 3 * A[j]; if (s * (ns - sl) > 0) sl = ns; }
      if (EX === 'mid' && (s > 0 ? c[j] < B.mid[j] : c[j] > B.mid[j])) { x = c[j]; why = 'retour à la moyenne des bandes'; break; }
      if (opt.exitFn && opt.exitFn(j, s, i)) { x = c[j]; why = opt.exitWhy || 'signal de sortie'; break; }   // sortie libre (études)
      if (EX === 'bandClose') { const lv = opt.ratchet ? (s * (opp(j) - sl) > 0 ? opp(j) : sl) : opp(j); if (opt.ratchet) sl = lv; if (s > 0 ? c[j] < lv : c[j] > lv) { x = c[j]; why = 'clôture au-delà de la bande opposée'; break; } }
      if (U.be && !be && s * (c[j] - px) >= a) { be = true; if (s * (fee - sl) > 0) sl = fee; }
    }
    if (x === null) { j = Math.min(n - 1, i + maxBars); x = c[j]; }
    const stopDist = Math.abs(px - sl0) / px, ret = s * (x / px - 1);
    out.push({ i, i0, j, tIn: k[i].time, tOut: k[j].time, side: s, entry: px, exit: x, sl: sl0, why, ret, stopDist, R: (ret - 2 * cost) / stopDist, atrPct: a / px, score, mult, rank: rk, slope, dur: du });
    i = j;   // un trade à la fois sur ce marché
  }
  return out;
}
/* portefeuille : trades de plusieurs marchés ; risque % du capital par trade (× mult du bot), levier max, positions simultanées max */
function portfolio(markets, opt) {
  const cap0 = opt.capital || 10000, risk = (opt.risk || 1) / 100, lev = opt.lev || 5, maxPos = opt.maxPos || 4, cost = opt.cost ?? 0.0005, wsRate = Math.max(0, Math.min(1, opt.ws || 0));
  let wsBal = 0;   // wallet saver : part des gains de chaque trade gagnant mise de côté, jamais réutilisée pour trader
  const all = []; markets.forEach(m => m.trades.forEach(t => all.push(Object.assign({ sym: m.sym, tf: m.tf, market: m.market }, t))));
  all.sort((a, b) => a.tIn - b.tIn || (a.rank || 0) - (b.rank || 0) || (a.sym < b.sym ? -1 : a.sym > b.sym ? 1 : 0));   // à égalité : jamais selon la date de sortie (ce serait regarder l'avenir) ; rang de volume puis nom
  let eq = cap0, peak = cap0, dd = 0; const open = [], done = [], curve = [{ time: all.length ? all[0].tIn : 0, value: cap0 }], skipped = { full: 0 };
  const closeUntil = (t) => { open.sort((a, b) => a.tOut - b.tOut); while (open.length && open[0].tOut <= t) { const p = open.shift(), pnl = p.notional * p.ret - p.notional * 2 * cost, save = pnl > 0 ? pnl * wsRate : 0; eq += pnl - save; wsBal += save; const tot = eq + wsBal; peak = Math.max(peak, tot); dd = Math.max(dd, 1 - tot / peak); p.pnl = pnl; p.saved = save; p.eqAfter = eq; p.wsAfter = wsBal; done.push(p); curve.push({ time: p.tOut, value: tot, ws: wsBal, eq }); if (eq <= 0) { eq = 0; } } };
  for (const t of all) {
    closeUntil(t.tIn);
    if (open.length >= maxPos) { skipped.full++; continue; }
    if (opt.maxSide && open.filter(p => p.side === t.side).length >= opt.maxSide) { skipped.side = (skipped.side || 0) + 1; continue; }   // au plus maxSide positions dans le même sens (études)
    const riskUsd = eq * risk * (t.mult || 1), want = opt.stakeUsd ? opt.stakeUsd * (t.mult || 1) : opt.riskUsd ? opt.riskUsd * (t.mult || 1) / (t.stopDist + 2 * cost) : opt.frac ? eq * opt.frac * (t.mult || 1) : riskUsd / (t.stopDist + 2 * cost),   /* stakeUsd : mise fixe en $ ; riskUsd : risque fixe en $ */ notional = Math.min(want, lev * eq - open.reduce((s, p) => s + p.notional, 0));   // frac : part fixe du capital par position (au lieu d'un risque fixe)
    if (!(notional > 0)) { skipped.full++; continue; }
    open.push(Object.assign({}, t, { notional, riskUsd, eqBefore: eq }));
  }
  closeUntil(Infinity);
  const n = done.length, wins = done.filter(t => t.pnl > 0), gp = wins.reduce((s, t) => s + t.pnl, 0), gl = -done.filter(t => t.pnl <= 0).reduce((s, t) => s + t.pnl, 0);
  const years = {}; done.forEach(t => { const y = new Date(t.tOut * 1000).getUTCFullYear(); (years[y] = years[y] || { n: 0, pnl: 0, start: null }).n++; years[y].pnl += t.pnl; if (years[y].start === null) years[y].start = t.eqAfter + (t.wsAfter || 0) - t.pnl; });
  const Rm = n ? done.reduce((s, t) => s + t.R, 0) / n : 0, sd = n > 1 ? Math.sqrt(done.reduce((s, t) => s + (t.R - Rm) ** 2, 0) / (n - 1)) : 0;
  return { trades: done, curve, stats: { capital0: cap0, capital: eq + wsBal, trading: eq, ws: wsBal, wsRate, ret: (eq + wsBal) / cap0 - 1, maxDD: dd, n, win: n ? wins.length / n : 0, pf: gl > 0 ? gp / gl : (gp > 0 ? Infinity : 0), avgR: Rm, t: sd ? Rm / sd * Math.sqrt(n) : 0, skipped: skipped.full, from: all.length ? all[0].tIn : 0, to: done.length ? done[done.length - 1].tOut : 0 },
    years: Object.entries(years).map(([y, v]) => ({ year: +y, n: v.n, pnl: v.pnl, pct: v.start ? v.pnl / v.start : 0 })) };
}

/* Protection BTC (docs/CORRELATION_BTC.md) : pour une crypto corrélée à BTC (> 0,6 sur 180 bougies), sortie à la clôture quand BTC a fait
   −1,5 ATR contre le trade sur 6 bougies ET que le trade est déjà gagnant. Renvoie une fonction exitFn pour trades(). */
function btcGuard(k, btc) {
  if (!btc || !btc.length) return null;
  const bt = new Map(btc.map((x, i) => [x.time, i])), bc = btc.map(x => x.close), bA = atr(btc.map(x => x.high), btc.map(x => x.low), bc, 14), n = k.length, W = 180, corr = new Array(n).fill(NaN);
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0; const q = [];
  for (let i = 1; i < n; i++) { const b = bt.get(k[i].time); if (!b) continue; const x = Math.log(k[i].close / k[i - 1].close), y = Math.log(bc[b] / bc[b - 1]); q.push([x, y]); sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
    if (q.length > W) { const [ox, oy] = q.shift(); sx -= ox; sy -= oy; sxx -= ox * ox; syy -= oy * oy; sxy -= ox * oy; }
    if (q.length === W) { const cv = sxy / W - sx * sy / W / W, vx = sxx / W - sx * sx / W / W, vy = syy / W - sy * sy / W / W; corr[i] = vx > 0 && vy > 0 ? cv / Math.sqrt(vx * vy) : NaN; } }
  return (j, s, i) => { if (!(corr[j] > 0.6) || !(s * (k[j].close - k[i].close) > 0)) return false; const b = bt.get(k[j].time); return b !== undefined && b >= 6 && s * (bc[b] - bc[b - 6]) / bA[b] < -1.5; };
}
/* ---------- Compressions des bandes (squeeze), mêmes règles que study/bollinger_squeeze.js ----------
   Compression : la largeur des bandes 20 × 2 (en % du prix) passe sous le centile p de ses 250 dernières valeurs ; on garde la 1re bougie,
   puis plus rien tant que la largeur n'est pas repassée au-dessus du centile 50. Pour chacune : 1re clôture hors bande dans les 50 bougies,
   amplitude des 20 bougies suivantes en ATR, indices de sens connus à la clôture de la compression, et deux trades (frais compris) :
   « cassure » = on suit la 1re clôture hors bande (règle de continuation) ; « anticipé » = entrée à la compression dans le sens de la SMA 50,
   stop 0,5 ATR au-delà de la bande opposée. opt : { p (0.05 | 0.1 | 0.2), cost } */
function rsi(c, p) { const o = new Array(c.length).fill(NaN); let g = 0, l = 0; for (let i = 1; i < c.length; i++) { const d = c[i] - c[i - 1]; if (i <= p) { g += Math.max(d, 0) / p; l += Math.max(-d, 0) / p; } else { g = (g * (p - 1) + Math.max(d, 0)) / p; l = (l * (p - 1) + Math.max(-d, 0)) / p; } if (i >= p) o[i] = l ? 100 - 100 / (1 + g / l) : 100; } return o; }
function sma(a, p) { const o = new Array(a.length).fill(NaN); let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= p) s -= a[i - p]; if (i >= p - 1) o[i] = s / p; } return o; }
function squeezes(k, opt) {
  const P = opt.p || 0.05, cost = opt.cost === undefined ? 0.0005 : opt.cost;
  const o = k.map(x => x.open), h = k.map(x => x.high), l = k.map(x => x.low), c = k.map(x => x.close), v = k.map(x => x.volume || 0), tb = k.map(x => x.tbv || 0), n = c.length;
  const A = atr(h, l, c, 14), B = bands(c, 20, 2), bw = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN), S50 = sma(c, 50), RS = rsi(c, 14);
  const pct = (i) => { let below = 0, m = 0; for (let q = i - 250; q < i; q++) if (nn(bw[q])) { m++; if (bw[q] < bw[i]) below++; } return m ? below / m : NaN; };
  const amp = (i) => { if (i + 20 >= n) return null; let hi = -Infinity, lo = Infinity; for (let q = i + 1; q <= i + 20; q++) { hi = Math.max(hi, h[q]); lo = Math.min(lo, l[q]); } return (hi - lo) / A[i]; };
  const firstBreak = (i) => { for (let q = i + 1; q <= Math.min(n - 1, i + 50); q++) { if (c[q] > B.up[q]) return { k: q, s: 1 }; if (c[q] < B.lo[q]) return { k: q, s: -1 }; } return null; };
  const exitAt = (q, s, px, a, stop) => { const x = stop !== undefined ? (s > 0 ? Math.min(stop, o[q]) : Math.max(stop, o[q])) : c[q]; return { R: (s * (x / px - 1) - 2 * cost) / (a / px), t: k[q].time, px: x }; };
  function cont(i, s) { const px = c[i], a = A[i], sl = (s > 0 ? l[i] : h[i]) - s * 0.5 * a;
    for (let q = i + 1; q <= Math.min(n - 1, i + 40); q++) { if (s > 0 ? l[q] <= sl : h[q] >= sl) return Object.assign(exitAt(q, s, px, a, sl), { why: 'stop', sl }); if (s > 0 ? c[q] < B.mid[q] : c[q] > B.mid[q]) return Object.assign(exitAt(q, s, px, a), { why: 'retour à la moyenne', sl }); }
    return i + 40 < n ? Object.assign(exitAt(i + 40, s, px, a), { why: '40 bougies', sl }) : null; }
  function anti(i, s) { const px = c[i], a = A[i], sl = (s > 0 ? B.lo[i] : B.up[i]) - s * 0.5 * a; let broke = false;
    for (let q = i + 1; q <= Math.min(n - 1, i + 60); q++) { if (s > 0 ? l[q] <= sl : h[q] >= sl) return Object.assign(exitAt(q, s, px, a, sl), { why: 'stop', sl });
      if (s > 0 ? c[q] > B.up[q] : c[q] < B.lo[q]) broke = true;
      if (s > 0 ? c[q] < B.lo[q] : c[q] > B.up[q]) return Object.assign(exitAt(q, s, px, a), { why: 'cassure inverse', sl });
      if (broke && (s > 0 ? c[q] < B.mid[q] : c[q] > B.mid[q])) return Object.assign(exitAt(q, s, px, a), { why: 'retour à la moyenne', sl }); }
    return i + 60 < n ? Object.assign(exitAt(i + 60, s, px, a), { why: '60 bougies', sl }) : null; }
  const ev = [], ampAll = [], ctl = { pb: [0, 0], rsi: [0, 0], sma: [0, 0], flux: [0, 0] }; let armed = true;   // ctl : mêmes indices à des instants hors compression (témoin)
  for (let i = 300; i < n; i++) {
    if (!nn(bw[i]) || !(A[i] > 0)) continue; const q = pct(i);
    if (i % 5 === 0) { const a = amp(i); if (a !== null) ampAll.push(a); }   // référence : instants quelconques, comme l'étude
    if (q > 0.5) { armed = true; if (i % 7 === 0) { const br = firstBreak(i); if (br) { let b2 = 0, v2 = 0; for (let z = i - 9; z <= i; z++) { b2 += tb[z]; v2 += v[z]; }
      const pr = { pb: Math.sign(c[i] - B.mid[i]), rsi: Math.sign(RS[i] - 50), sma: Math.sign(c[i] - S50[i]), flux: v2 > 0 && tb.some(x => x > 0) ? Math.sign(b2 / v2 - 0.5) : 0 };
      Object.keys(pr).forEach(key => { if (!pr[key]) return; ctl[key][1]++; if (pr[key] === br.s) ctl[key][0]++; }); } } }
    if (!(armed && q <= P)) continue; armed = false;
    let bb = 0, vv = 0; for (let z = i - 9; z <= i; z++) { bb += tb[z]; vv += v[z]; }
    const br = firstBreak(i), sg = Math.sign(c[i] - S50[i]) || 1;
    ev.push({ i, time: k[i].time, close: c[i], up: B.up[i], lo: B.lo[i], mid: B.mid[i], atr: A[i], bw: bw[i], rank: q,
      pred: { pb: Math.sign(c[i] - B.mid[i]), rsi: Math.sign(RS[i] - 50), sma: Math.sign(c[i] - S50[i]), flux: vv > 0 && tb.some(x => x > 0) ? Math.sign(bb / vv - 0.5) : 0 },
      brk: br ? { time: k[br.k].time, side: br.s, bars: br.k - i, price: c[br.k] } : null, amp: amp(i),
      cont: br ? cont(br.k, br.s) : null, anti: Object.assign({ side: sg }, anti(i, sg) || { R: null }) });
  }
  return { events: ev, ctl, ampMedRandom: ampAll.length ? ampAll.slice().sort((a, b) => a - b)[Math.floor(ampAll.length / 2)] : null };
}

/* ---------- Cassures pendant une compression (study/bollinger_compression_cassure.js) ----------
   Chaque 1re clôture hors des bandes 20 × 2 dont la largeur, à la bougie précédente, était sous le rang p de ses 250 dernières valeurs.
   dur : nombre de bougies consécutives sous le rang 20 % avant la cassure. Stop initial : autre côté de la bougie + 0,5 ATR (= 1 R).
   mfeR : jusqu'où le prix est allé dans le sens de la cassure avant le stop (50 bougies), en R. Deux sorties (frais compris) :
   « moyenne » = clôture de l'autre côté de la moyenne des bandes (40 bougies max) ; « courir » = stop suiveur 3 ATR sous la meilleure clôture (100 bougies max).
   opt : { p, cost, minDur } */
function squeezeBreaks(k, opt) {
  const P = opt.p || 0.2, cost = opt.cost === undefined ? 0.0005 : opt.cost, minDur = opt.minDur || 0;
  const o = k.map(x => x.open), h = k.map(x => x.high), l = k.map(x => x.low), c = k.map(x => x.close), n = c.length, A = atr(h, l, c, 14), B = bands(c, 20, 2);
  const bw = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN), rank = new Array(n).fill(NaN);
  for (let i = 270; i < n; i++) { let b = 0, m = 0; for (let q = i - 250; q < i; q++) if (nn(bw[q])) { m++; if (bw[q] < bw[i]) b++; } rank[i] = m ? b / m : NaN; }
  const ev = []; let dur = 0;
  for (let i = 300; i < n; i++) {
    dur = rank[i - 1] <= 0.2 ? dur + 1 : 0;
    if (!(A[i] > 0) || !(rank[i - 1] <= P) || dur < minDur) continue;
    const s = c[i] > B.up[i] && c[i - 1] <= B.up[i - 1] ? 1 : c[i] < B.lo[i] && c[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) continue;
    const px = c[i], sl = (s > 0 ? l[i] : h[i]) - s * 0.5 * A[i], R1 = Math.abs(px - sl) / px, Rof = (x) => (s * (x / px - 1) - 2 * cost) / R1, hit = (q, st) => s > 0 ? l[q] <= st : h[q] >= st, fill = (q, st) => s > 0 ? Math.min(st, o[q]) : Math.max(st, o[q]);
    let mfe = 0, mfeT = null; for (let q = i + 1; q <= Math.min(n - 1, i + 50); q++) { if (hit(q, sl)) break; const f = s * ((s > 0 ? h[q] : l[q]) / px - 1); if (f > mfe) { mfe = f; mfeT = k[q].time; } }
    let mid = null; for (let q = i + 1; q <= Math.min(n - 1, i + 40) && !mid; q++) { if (hit(q, sl)) mid = { R: Rof(fill(q, sl)), t: k[q].time, px: fill(q, sl), why: 'stop' }; else if (s > 0 ? c[q] < B.mid[q] : c[q] > B.mid[q]) mid = { R: Rof(c[q]), t: k[q].time, px: c[q], why: 'retour à la moyenne' }; }
    if (!mid && i + 40 < n) mid = { R: Rof(c[i + 40]), t: k[i + 40].time, px: c[i + 40], why: '40 bougies' };
    let run = null, st = sl, best = px; for (let q = i + 1; q <= Math.min(n - 1, i + 100) && !run; q++) { if (hit(q, st)) { run = { R: Rof(fill(q, st)), t: k[q].time, px: fill(q, st), why: st === sl ? 'stop' : 'stop suiveur' }; break; } best = s > 0 ? Math.max(best, c[q]) : Math.min(best, c[q]); const ns = best - s * 3 * A[q]; if (s * (ns - st) > 0) st = ns; }
    if (!run && i + 100 < n) run = { R: Rof(c[i + 100]), t: k[i + 100].time, px: c[i + 100], why: '100 bougies' };
    ev.push({ i, time: k[i].time, t0: k[Math.max(0, i - dur)].time, side: s, close: px, sl, up: B.up[i - 1], lo: B.lo[i - 1], bw: bw[i - 1], rank: rank[i - 1], dur, R1, mfeR: mfe / R1, mfeP: mfe, mfeT, done: i + 50 < n, mid, run });
  }
  return ev;
}
const API = { trades, portfolio, bands, atr, botScore, squeezes, squeezeBreaks, btcGuard };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.STRAT = API;
})(typeof window !== 'undefined' ? window : globalThis);
