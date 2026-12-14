/* Fonctions partagées par les études « touche de la bande basse » (série 1 : study/touche_basse_15m.js ; série 2 : study/test_aveugle_15m.js).
   Copie des fonctions de touche_basse_15m.js (chargement, indicateurs, mesures à l'instant i, panneau), avec deux ajouts pour la série 2 :
   load(dir, sym, tMax) et feat(m, i, btc, btcLag) — btcLag = 1 : contexte BTC lu sur la dernière bougie BTC close (la bougie en cours n'est pas finie). */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js');
const nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
const H = 32;
const slip = (rk) => rk <= 10 ? 0.0001 : 0.0003, TAKER = 0.001;
function load(DIR, sym, tMax) {
  const f = path.join(DIR, sym + '-15m.csv'); if (!fs.existsSync(f)) return null;
  const r = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && (!tMax || x[0] < tMax));
  const m = { sym, t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]), v: r.map(x => x[5]), tb: r.map(x => x[6]) }; m.n = m.c.length; return m;
}
function agg(m, sec) {
  const t = [], o = [], h = [], l = [], c = [], v = []; for (let i = 0; i < m.n; i++) { const b = m.t[i] - m.t[i] % sec; if (!t.length || t[t.length - 1] !== b) { t.push(b); o.push(m.o[i]); h.push(m.h[i]); l.push(m.l[i]); c.push(m.c[i]); v.push(m.v[i]); } else { const k = t.length - 1; h[k] = Math.max(h[k], m.h[i]); l[k] = Math.min(l[k], m.l[i]); c[k] = m.c[i]; v[k] += m.v[i]; } }
  const X = { t, o, h, l, c, v, n: t.length, idx: new Map(t.map((x, i) => [x, i])) }; X.e200 = IND.ema(c, 200); X.bb = IND.bbands(c, 20, 2); X.rsi = IND.rsi(c, 14); X.st = IND.supertrend(h, l, c, 10, 3).dir;
  X.at = (ti) => { const b = ti + 900 - (ti + 900) % sec - sec, j = X.idx.get(b); return j === undefined ? -1 : j; }; return X;
}
function prep(m, btc) {
  const { h, l, c, v, t, o } = m;
  m.A = IND.atr(h, l, c, 14); m.bb = IND.bbands(c, 20, 2); m.e50 = IND.ema(c, 50); m.e200 = IND.ema(c, 200); m.rsi = IND.rsi(c, 14);
  m.srsi = IND.stochRsi(c, 14, 14, 3, 3); m.sto = IND.stoch(h, l, c, 14, 3, 3); m.macd = IND.macd(c, 12, 26, 9); m.cci = IND.cci(h, l, c, 20); m.wr = IND.willr(h, l, c, 14);
  m.roc = IND.roc(c, 10); m.ao = IND.ao(h, l); m.mfi = IND.mfi(h, l, c, v, 14); m.adx = IND.adx(h, l, c, 14); m.aroon = IND.aroon(h, l, 25); m.obv = IND.obv(c, v);
  m.cmf = IND.cmf(h, l, c, v, 20); m.force = IND.force(c, v, 13); m.vwap = IND.vwapDaily(t, h, l, c, v); m.st = IND.supertrend(h, l, c, 10, 3); m.psar = IND.psar(h, l, 0.02, 0.2);
  m.ichi = IND.ichimoku(h, l, c, 9, 26, 52, 26); m.kc = IND.keltner(h, l, c, 20, 2); m.dc = IND.donchian(h, l, 20); m.pv = IND.pivotsDaily(t, h, l, c); m.z = IND.zscore(c, 20); m.vs = IND.sma(v, 20);
  m.bwp = new Array(m.n).fill(null); { const bw = m.bb.bw; for (let i = 300; i < m.n; i++) { let b = 0, k = 0; for (let q = i - 250; q < i; q += 5) if (nn(bw[q])) { k++; if (bw[q] < bw[i]) b++; } m.bwp[i] = k ? b / k : null; } }
  m.zz = IND.zigzag(h, l, m.A.map(a => nn(a) ? 3 * a : null)).filter(p => !p.pending);
  const cs = m.c.map((_, i) => ({ o: o[i], h: h[i], l: l[i], c: c[i] })), endOf = (z) => { for (let j = z.f + 1; j < m.n; j++) if (z.dir > 0 ? c[j] < z.bot : c[j] > z.top) return j; return m.n; };
  m.zones = IND.fvgZones(cs, 0.3).concat(IND.orderBlocks(cs, 1.5)).map(z => Object.assign(z, { end: endOf(z) }));
  m.pat = {}; IND.patterns(m.c.map((_, i) => ({ open: o[i], high: h[i], low: l[i], close: c[i] }))).forEach(p => (m.pat[p.i] = m.pat[p.i] || []).push(p));
  m.vpcs = m.c.map((_, i) => ({ low: l[i], high: h[i], volume: v[i], tbv: m.tb[i] }));
  m.H1 = agg(m, 3600); m.H4 = agg(m, 14400);
  if (btc) { m.bi = t.map(x => { const j = btc.idx.get(x); return j === undefined ? -1 : j; });
    const la = IND.logret(c), lb = m.bi.map((j, i) => j > 0 && i > 0 && m.bi[i - 1] === j - 1 ? Math.log(btc.c[j] / btc.c[j - 1]) : 0); m.corr = IND.rollingCorr(la.map(x => nn(x) ? x : 0), lb, 96); }
  return m;
}
const sess = (t) => { const hr = new Date(t * 1000).getUTCHours(); return hr < 8 ? 'Asie' : hr < 13 ? 'Europe' : hr < 21 ? 'États-Unis' : 'soir'; };
const JOURS = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];
/* tous les indicateurs à la clôture de la bougie i (rien après i) */
function feat(m, i, btc, btcLag) {
  const { h, l, c, o, v, t } = m, A = m.A[i], F = {}, rng = h[i] - l[i];
  const minOf = (arr, a, b) => { let x = Infinity; for (let q = a; q <= b; q++) if (nn(arr[q])) x = Math.min(x, arr[q]); return x; };
  // bougie
  F.corps_atr = (c[i] - o[i]) / A; F.meche_basse = rng > 0 ? (Math.min(o[i], c[i]) - l[i]) / rng : 0; F.meche_haute = rng > 0 ? (h[i] - Math.max(o[i], c[i])) / rng : 0; F.taille_atr = rng / A;
  F.depasse_atr = (m.bb.lo[i] - l[i]) / A; F.cloture_hors = c[i] < m.bb.lo[i] ? 1 : 0; F.pb = m.bb.pb[i];
  const pats = (m.pat[i] || []); F.chandelier = pats.length ? pats.map(p => p.name + (p.dir > 0 ? ' ↑' : p.dir < 0 ? ' ↓' : '')).join(', ') : 'aucun'; F.chand_hausse = pats.some(p => p.dir > 0) ? 1 : 0;
  F.baisse_bougies = 0; for (let q = i; q > i - 12 && c[q] < o[q]; q--) F.baisse_bougies++;
  // tendance
  F.dist_e200 = (c[i] - m.e200[i]) / A; F.dist_e50 = (c[i] - m.e50[i]) / A; F.e50_sur_e200 = m.e50[i] > m.e200[i] ? 1 : 0; F.pente_e200 = (m.e200[i] - m.e200[i - 20]) / A;
  F.pente_moy = (m.bb.mid[i] - m.bb.mid[i - 10]) / A; F.supertrend = m.st.dir[i]; F.psar_dessous = m.psar[i] < c[i] ? 1 : 0;
  const sA = m.ichi.spanA[i], sB = m.ichi.spanB[i]; F.ichimoku = !nn(sA) || !nn(sB) ? 'nd' : c[i] > Math.max(sA, sB) ? 'au-dessus du nuage' : c[i] < Math.min(sA, sB) ? 'sous le nuage' : 'dans le nuage';
  F.tenkan_kijun = m.ichi.tenkan[i] > m.ichi.kijun[i] ? 1 : 0; F.adx = m.adx.adx[i]; F.di_diff = m.adx.pdi[i] - m.adx.mdi[i]; F.aroon_up = m.aroon.up[i]; F.aroon_dn = m.aroon.dn[i];
  F.var_24h = 100 * (c[i] / c[i - 96] - 1); F.var_7j = i >= 672 ? 100 * (c[i] / c[i - 672] - 1) : null; F.var_4h = 100 * (c[i] / c[i - 16] - 1);
  // momentum
  F.rsi = m.rsi[i]; F.srsi_k = m.srsi.k[i]; F.srsi_d = m.srsi.d[i]; F.stoch_k = m.sto.k[i]; F.macd_hist = m.macd.hist[i] / A; F.macd_ligne = m.macd.line[i] / A; F.macd_hist_monte = m.macd.hist[i] > m.macd.hist[i - 1] ? 1 : 0;
  F.cci = m.cci[i]; F.willr = m.wr[i]; F.roc10 = m.roc[i]; F.ao = m.ao[i] / A; F.mfi = m.mfi[i]; F.zscore = m.z[i];
  F.div_rsi = (l[i] <= minOf(l, i - 20, i - 1) && m.rsi[i] > minOf(m.rsi, i - 20, i - 1) + 3) ? 1 : 0;
  F.nouveau_bas_20 = l[i] <= minOf(l, i - 20, i - 1) ? 1 : 0; F.nouveau_bas_100 = l[i] <= minOf(l, i - 100, i - 1) ? 1 : 0;
  // volatilité
  F.atr_pct = 100 * A / c[i]; F.largeur_bb_centile = m.bwp[i]; F.sous_keltner = l[i] < m.kc.lo[i] ? 1 : 0; F.cloture_sous_keltner = c[i] < m.kc.lo[i] ? 1 : 0;
  F.donchian_pos = (c[i] - m.dc.lo[i]) / (m.dc.up[i] - m.dc.lo[i]);
  F.touches_50 = 0; for (let q = i - 50; q < i; q++) if (l[q] <= m.bb.lo[q]) F.touches_50++;
  F.touches_haut_20 = 0; for (let q = i - 20; q < i; q++) if (h[q] >= m.bb.up[q]) F.touches_haut_20++;
  F.bougies_depuis_haut = 0; for (let q = i - 1; q > i - 200; q--) { if (h[q] >= m.bb.up[q]) break; F.bougies_depuis_haut++; }
  // volume
  F.vol_rel = v[i] / m.vs[i]; F.part_acheteurs = v[i] > 0 ? m.tb[i] / v[i] : 0.5; F.cmf = m.cmf[i]; F.obv_pente = (m.obv[i] - m.obv[i - 20]) / (m.vs[i] * 20);
  F.force = m.force[i] > 0 ? 1 : 0; F.dist_vwap = (c[i] - m.vwap[i]) / A;
  let d4 = 0, v4 = 0; for (let q = i - 3; q <= i; q++) { d4 += 2 * m.tb[q] - v[q]; v4 += v[q]; } F.delta_4 = v4 ? d4 / v4 : 0;
  // structure
  F.pivot = c[i] < m.pv.S2[i] ? 'sous S2' : c[i] < m.pv.S1[i] ? 'S2-S1' : c[i] < m.pv.P[i] ? 'S1-P' : c[i] < m.pv.R1[i] ? 'P-R1' : 'au-dessus de R1';
  F.dist_S1 = (l[i] - m.pv.S1[i]) / A;
  const vp = IND.volumeProfile(m.vpcs, i - 99, i, 40, 0.7); F.profil = !vp ? 'nd' : c[i] < vp.val ? 'sous la zone de valeur' : c[i] > vp.vah ? 'au-dessus de la zone de valeur' : 'dans la zone de valeur'; F.dist_poc = vp ? (c[i] - vp.poc) / A : null;
  let leg = null; for (let q = m.zz.length - 1; q >= 1; q--) if (m.zz[q].conf <= i) { leg = { a: m.zz[q - 1], b: m.zz[q] }; break; }
  F.jambe = leg ? (leg.b.type === 'L' ? 'baissière' : 'haussière') : 'nd'; F.fib_pos = leg ? IND.fibPosition(leg.a.price, leg.b.price, c[i]) : null;
  F.fvg_ob_haussier = m.zones.some(z => z.dir > 0 && z.f < i && z.end >= i && z.f > i - 300 && l[i] <= z.top && h[i] >= z.bot) ? 1 : 0;
  F.fvg_ob_baissier_dessus = m.zones.some(z => z.dir < 0 && z.f < i && z.end > i && z.f > i - 300 && z.bot > c[i] && z.bot - c[i] < 3 * A) ? 1 : 0;
  // multi-unités de temps (dernière bougie close)
  for (const [k, X] of [['h1', m.H1], ['h4', m.H4]]) { const j = X.at(t[i]); F[k + '_pb'] = j >= 0 ? X.bb.pb[j] : null; F[k + '_rsi'] = j >= 0 ? X.rsi[j] : null; F[k + '_sur_e200'] = j >= 0 && nn(X.e200[j]) ? (X.c[j] > X.e200[j] ? 1 : 0) : null; F[k + '_supertrend'] = j >= 0 ? X.st[j] : null; }
  // BTC
  const bj = m.bi ? (btcLag ? (btc.idx.get(m.t[i] - 900) ?? -1) : m.bi[i]) : -1;
  if (m.sym === 'BTCUSDT' || bj < 0) { F.btc_pb = null; F.btc_24h = null; F.btc_touche = null; F.corr_btc = null; }
  else { F.btc_pb = btc.bb.pb[bj]; F.btc_24h = 100 * (btc.c[bj] / btc.c[bj - 96] - 1); F.btc_touche = btc.l[bj] <= btc.bb.lo[bj] ? 1 : 0; F.btc_rsi = btc.rsi[bj]; F.corr_btc = m.corr[i]; }
  F.seance = sess(t[i]); F.jour = JOURS[new Date(t[i] * 1000).getUTCDay()]; F.weekend = /sam|dim/.test(F.jour) ? 1 : 0;
  return F;
}
/* ce qui suit, depuis la clôture de i */
function suite(m, i, rk) {
  const A = m.A[i], c0 = m.c[i], tgt = m.bb.mid[i], stp = m.l[i] - A; let issue = 'rien', jx = Math.min(m.n - 1, i + H), x = m.c[jx];
  for (let j = i + 1; j <= i + H && j < m.n; j++) { const up = m.h[j] >= tgt, dn = m.l[j] <= stp; if (dn) { issue = 'continuation'; jx = j; x = stp; break; } if (up) { issue = 'rebond'; jx = j; x = tgt; break; } }
  let mfe = 0, mae = 0; for (let q = 1; q <= H && i + q < m.n; q++) { mfe = Math.max(mfe, (m.h[i + q] - c0) / A); mae = Math.max(mae, (c0 - m.l[i + q]) / A); }
  const fee = 2 * (TAKER + slip(rk)) * c0 / A, f = (k) => i + k < m.n ? (m.c[i + k] - c0) / A : null;
  const risk = (c0 - stp) / A, Rb = ((x - c0) / A - fee) / risk;   // achat naïf à la clôture : objectif la moyenne, stop 1 ATR sous le plus bas, 32 bougies max
  return { issue, jx, x, tgt, stp, mfe, mae, fee, f4: f(4), f16: f(16), f32: f(H), Rnaif: Rb, Rbrut: ((x - c0) / A) / risk, cible_atr: (tgt - c0) / A, risque_atr: risk };
}
const fmtP = (v) => !nn(v) ? '—' : v >= 1000 ? v.toFixed(1) : v >= 10 ? v.toFixed(2) : v >= 1 ? v.toFixed(4) : v.toPrecision(4);
const dt = (s) => new Date(s * 1000).toISOString().slice(0, 16).replace('T', ' ');
const f1 = (x, d = 1) => nn(x) ? (+x).toFixed(d) : '—', pc = (x) => nn(x) ? Math.round(100 * x) + ' %' : '—', yn = (x) => x === 1 ? 'oui' : x === 0 ? 'non' : '—';
function panel(e) {
  const F = e.F, row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`, sec = (t) => `<tr><th colspan="2">${t}</th></tr>`;
  return `<table>${sec('Bougie de touche')}${row('Corps', f1(F.corps_atr, 2) + ' ATR ' + (F.corps_atr >= 0 ? '(verte)' : '(rouge)'))}${row('Mèche basse / haute', pc(F.meche_basse) + ' / ' + pc(F.meche_haute))}${row('Taille', f1(F.taille_atr, 2) + ' ATR')}
${row('Sous la bande de', f1(F.depasse_atr, 2) + ' ATR')}${row('Clôture sous la bande', yn(F.cloture_hors))}${row('%B à la clôture', f1(F.pb, 2))}${row('Chandelier', F.chandelier)}${row('Bougies rouges d’affilée', F.baisse_bougies)}
${sec('Tendance')}${row('Écart EMA 200 / EMA 50', f1(F.dist_e200) + ' / ' + f1(F.dist_e50) + ' ATR')}${row('EMA 50 > EMA 200', yn(F.e50_sur_e200))}${row('Pente EMA 200 (20 b.)', f1(F.pente_e200, 2) + ' ATR')}${row('Pente moyenne BB (10 b.)', f1(F.pente_moy, 2) + ' ATR')}
${row('Supertrend', F.supertrend > 0 ? 'haussier' : 'baissier')}${row('PSAR sous le prix', yn(F.psar_dessous))}${row('Ichimoku', F.ichimoku + (F.tenkan_kijun ? ', tenkan > kijun' : ', tenkan < kijun'))}${row('ADX / +DI−−DI', f1(F.adx) + ' / ' + f1(F.di_diff))}${row('Aroon haut / bas', f1(F.aroon_up, 0) + ' / ' + f1(F.aroon_dn, 0))}
${row('Variation 4 h / 24 h / 7 j', f1(F.var_4h) + ' / ' + f1(F.var_24h) + ' / ' + f1(F.var_7j) + ' %')}
${sec('Momentum')}${row('RSI 14', f1(F.rsi))}${row('Stoch RSI K / D', f1(F.srsi_k, 0) + ' / ' + f1(F.srsi_d, 0))}${row('Stoch 14 K', f1(F.stoch_k, 0))}${row('MACD ligne / hist.', f1(F.macd_ligne, 2) + ' / ' + f1(F.macd_hist, 2) + ' ATR ' + (F.macd_hist_monte ? '↗' : '↘'))}
${row('CCI 20 / Williams %R', f1(F.cci, 0) + ' / ' + f1(F.willr, 0))}${row('ROC 10 / AO', f1(F.roc10, 2) + ' % / ' + f1(F.ao, 2) + ' ATR')}${row('MFI 14 / z-score 20', f1(F.mfi, 0) + ' / ' + f1(F.zscore, 2))}${row('Divergence RSI haussière', yn(F.div_rsi))}${row('Nouveau plus bas 20 / 100', yn(F.nouveau_bas_20) + ' / ' + yn(F.nouveau_bas_100))}
${sec('Volatilité')}${row('ATR', f1(F.atr_pct, 2) + ' % du prix')}${row('Largeur BB (centile 250)', pc(F.largeur_bb_centile))}${row('Sous Keltner (mèche / clôture)', yn(F.sous_keltner) + ' / ' + yn(F.cloture_sous_keltner))}${row('Position Donchian 20', pc(F.donchian_pos))}
${row('Touches basses (50 b.) / hautes (20 b.)', F.touches_50 + ' / ' + F.touches_haut_20)}${row('Bougies depuis la bande haute', F.bougies_depuis_haut >= 199 ? '≥ 200' : F.bougies_depuis_haut)}
${sec('Volume')}${row('Volume / moyenne 20', f1(F.vol_rel, 2) + ' ×')}${row('Part acheteuse (bougie / 4 b.)', pc(F.part_acheteurs) + ' / delta ' + f1(F.delta_4, 2))}${row('CMF 20 / pente OBV', f1(F.cmf, 2) + ' / ' + f1(F.obv_pente, 2))}${row('Écart au VWAP du jour', f1(F.dist_vwap) + ' ATR')}
${sec('Structure')}${row('Pivots du jour', F.pivot)}${row('Profil de volume 100 b.', F.profil + ' (POC ' + f1(F.dist_poc) + ' ATR)')}${row('Dernière jambe ZigZag', F.jambe + ', Fibo ' + f1(F.fib_pos, 2))}${row('Dans un FVG / OB haussier', yn(F.fvg_ob_haussier))}${row('FVG / OB baissier < 3 ATR au-dessus', yn(F.fvg_ob_baissier_dessus))}
${sec('Contexte')}${row('1h : %B / RSI / > EMA 200', f1(F.h1_pb, 2) + ' / ' + f1(F.h1_rsi, 0) + ' / ' + yn(F.h1_sur_e200))}${row('4h : %B / RSI / > EMA 200', f1(F.h4_pb, 2) + ' / ' + f1(F.h4_rsi, 0) + ' / ' + yn(F.h4_sur_e200))}
${row('BTC : %B / 24 h / touche aussi', f1(F.btc_pb, 2) + ' / ' + f1(F.btc_24h) + ' % / ' + yn(F.btc_touche))}${row('Corrélation BTC (24 h)', f1(F.corr_btc, 2))}${row('Séance / jour', F.seance + ' / ' + F.jour)}
${e.cut ? '' : sec('Ce qui a suivi (8 h)') + row('Issue', `<b class="${e.issue}">${e.issue}</b>`) + row('Moyenne à / risque', f1(e.cible_atr, 2) + ' / ' + f1(e.risque_atr, 2) + ' ATR') + row('+1 h / +4 h / +8 h', f1(e.f4, 1) + ' / ' + f1(e.f16, 1) + ' / ' + f1(e.f32, 1) + ' ATR') + row('Plus haut / plus bas après', '+' + f1(e.mfe, 1) + ' / −' + f1(e.mae, 1) + ' ATR') + row('Frais aller-retour', f1(e.fee, 2) + ' ATR')}</table>`;
}
module.exports = { nn, load, agg, prep, feat, suite, panel, fmtP, dt, f1, pc, yn, IND };
