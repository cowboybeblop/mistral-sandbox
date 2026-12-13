/* Noyau : état, registre d'indicateurs, graphique principal (Lightweight Charts v5), Fibonacci, profil de volume, temps réel. */
'use strict';
const I = window.IND, D = window.DATA, LW = window.LightweightCharts;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const UP = '#26a69a', DN = '#ef5350', PAL = ['#f7c948', '#42a5f5', '#ab47bc', '#26c6da', '#ff7043', '#9ccc65', '#ec407a', '#8d6e63', '#78909c'];
const nn = (v) => v !== null && v !== undefined && !Number.isNaN(v);

const fmt = {
  p(v, d) { if (!nn(v)) return '—'; d = d === undefined ? (Math.abs(v) >= 1000 ? 1 : Math.abs(v) >= 10 ? 2 : 4) : d; if (v !== 0 && Math.abs(v) < 1) d = Math.min(10, Math.max(d, Math.ceil(-Math.log10(Math.abs(v))) + 3));  /* cryptos à bas prix : au moins 4 chiffres significatifs */ return v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }); },
  n(v, d) { return nn(v) ? v.toLocaleString('fr-FR', { maximumFractionDigits: d === undefined ? 2 : d, minimumFractionDigits: d === undefined ? 0 : d }) : '—'; },
  k(v) { if (!nn(v)) return '—'; const a = Math.abs(v); return a >= 1e9 ? (v / 1e9).toFixed(2) + ' G' : a >= 1e6 ? (v / 1e6).toFixed(2) + ' M' : a >= 1e3 ? (v / 1e3).toFixed(1) + ' k' : v.toFixed(2); },
  pct(v, d) { return nn(v) ? (v >= 0 ? '+' : '') + v.toFixed(d === undefined ? 2 : d) + ' %' : '—'; },
  t(ts) { const d = new Date(ts); return d.toISOString().slice(11, 19); },
  dt(ts) { return new Date(ts).toISOString().replace('T', ' ').slice(0, 16); }
};
const cls = (v) => v > 0 ? 'up' : v < 0 ? 'dn' : '';

/* ---------- État ---------- */
const DEFAULTS = { sym: 'BTCUSDT', tf: '15m', market: 'fut', active: ['ema1', 'ema2', 'vp', 'rsi', 'macd', 'delta'], params: {}, fib: { on: true, mode: 'auto', mult: 2, count: 4, back: 0, ext: false, zz: false, manual: null }, fredKey: '' };
const S = (() => { try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem('btcterm') || '{}')); } catch (e) { return Object.assign({}, DEFAULTS); } })();
S.fib = Object.assign({}, DEFAULTS.fib, S.fib || {});
const URLCFG = new URLSearchParams(window.location.search);
if (URLCFG.has('symbol')) S.sym = URLCFG.get('symbol').toUpperCase().replace(/[^A-Z0-9]/g, '');
if (URLCFG.has('tf') && D.TF[URLCFG.get('tf')]) S.tf = URLCFG.get('tf');
if (URLCFG.has('market')) S.market = URLCFG.get('market') === 'fut' ? 'fut' : 'spot';
// Binance Spot est la source native pour les bougies 1s (et l'agrégation expérimentale 30s).
if (S.tf === '1s' || S.tf === '30s') S.market = 'spot';
window.APP_LITE = URLCFG.get('lite') === '1';
const save = () => { try { localStorage.setItem('btcterm', JSON.stringify(S)); } catch (e) { } };
const T = window.T = { cs: [], seed1s: [], der: null, book: null, bookT: 0, trades: [], bigTrades: [], liqs: [], mark: null, tick: null, snaps: [], flow: [], cvdLive: 0, ws: null, loading: false, ver: 0 };
const tfSec = () => D.TF[S.tf], tfMin = () => D.TF[S.tf] / 60, ppy = () => 365 * 86400 / D.TF[S.tf];

/* ---------- Registre d'indicateurs ---------- */
const L = (key, label, arr, color, o) => Object.assign({ key, label, type: 'line', arr, color, width: 1.5 }, o || {});
const H = (key, label, arr, color, o) => Object.assign({ key, label, type: 'hist', arr, color }, o || {});
const posNeg = (v) => v >= 0 ? UP : DN;
const REG = [];
function def(id, name, group, sub, params, calc, extra) { REG.push(Object.assign({ id, name, group, sub, params, calc }, extra || {})); }

/* Superposés */
def('ema1', 'EMA', 'Moyennes mobiles', false, { p: 20 }, (X, P) => ({ series: [L('v', 'EMA' + P.p, I.ema(X.c, P.p), PAL[0])] }));
def('ema2', 'EMA', 'Moyennes mobiles', false, { p: 50 }, (X, P) => ({ series: [L('v', 'EMA' + P.p, I.ema(X.c, P.p), PAL[1])] }));
def('ema3', 'EMA', 'Moyennes mobiles', false, { p: 200 }, (X, P) => ({ series: [L('v', 'EMA' + P.p, I.ema(X.c, P.p), PAL[2])] }));
def('sma1', 'SMA', 'Moyennes mobiles', false, { p: 50 }, (X, P) => ({ series: [L('v', 'SMA' + P.p, I.sma(X.c, P.p), PAL[3])] }));
def('wma', 'WMA', 'Moyennes mobiles', false, { p: 20 }, (X, P) => ({ series: [L('v', 'WMA' + P.p, I.wma(X.c, P.p), PAL[4])] }));
def('hma', 'Hull MA', 'Moyennes mobiles', false, { p: 21 }, (X, P) => ({ series: [L('v', 'HMA' + P.p, I.hma(X.c, P.p), PAL[5])] }));
def('vwma', 'VWMA', 'Moyennes mobiles', false, { p: 20 }, (X, P) => ({ series: [L('v', 'VWMA' + P.p, I.vwma(X.c, X.v, P.p), PAL[6])] }));
def('vwap', 'VWAP (ancré, jour UTC)', 'Prix et niveaux', false, {}, (X) => ({ series: [L('v', 'VWAP', I.vwapDaily(X.t, X.h, X.l, X.c, X.v), '#ffeb3b', { width: 1.5 })] }));
def('bb', 'Bollinger', 'Volatilité (bandes)', false, { p: 20, m: 2 }, (X, P) => { const b = I.bbands(X.c, P.p, P.m); return { series: [L('u', 'BB+', b.up, '#42a5f5'), L('m', 'BB mid', b.mid, '#42a5f580', { width: 1 }), L('l', 'BB−', b.lo, '#42a5f5')] }; });
def('kc', 'Keltner', 'Volatilité (bandes)', false, { p: 20, m: 2 }, (X, P) => { const b = I.keltner(X.h, X.l, X.c, P.p, P.m); return { series: [L('u', 'KC+', b.up, '#ff7043'), L('l', 'KC−', b.lo, '#ff7043')] }; });
def('dc', 'Donchian', 'Volatilité (bandes)', false, { p: 20 }, (X, P) => { const b = I.donchian(X.h, X.l, P.p); return { series: [L('u', 'DC+', b.up, '#9ccc65'), L('l', 'DC−', b.lo, '#9ccc65'), L('m', 'DC mid', b.mid, '#9ccc6580', { width: 1 })] }; });
def('st', 'Supertrend', 'Tendance', false, { p: 10, m: 3 }, (X, P) => { const s = I.supertrend(X.h, X.l, X.c, P.p, P.m); return { series: [L('v', 'ST', s.line, UP, { colorFn: (v, i) => s.dir[i] === 1 ? UP : DN, width: 2 })] }; });
def('psar', 'Parabolic SAR', 'Tendance', false, { step: 0.02, max: 0.2 }, (X, P) => ({ series: [L('v', 'SAR', I.psar(X.h, X.l, P.step, P.max), '#e0e0e0', { type: 'dots' })] }));
def('ichi', 'Ichimoku', 'Tendance', false, { t: 9, k: 26, b: 52 }, (X, P) => { const r = I.ichimoku(X.h, X.l, X.c, P.t, P.k, P.b, P.k); return { series: [L('t', 'Tenkan', r.tenkan, '#42a5f5', { width: 1 }), L('k', 'Kijun', r.kijun, '#ef5350', { width: 1 }), L('a', 'Senkou A', r.spanA, '#26a69a99', { width: 1 }), L('b', 'Senkou B', r.spanB, '#ef535099', { width: 1 }), L('c', 'Chikou', r.chikou, '#ab47bc80', { width: 1 })] }; });
def('piv', 'Pivots classiques (veille)', 'Prix et niveaux', false, {}, (X) => { const p = I.pivotsDaily(X.t, X.h, X.l, X.c); return { series: [L('p', 'P', p.P, '#e0e0e0', { width: 1 }), L('r1', 'R1', p.R1, DN, { width: 1 }), L('r2', 'R2', p.R2, DN + '80', { width: 1 }), L('s1', 'S1', p.S1, UP, { width: 1 }), L('s2', 'S2', p.S2, UP + '80', { width: 1 })] }; });
def('vp', 'Profil de volume visible (POC, VAH, VAL)', 'Prix et niveaux', false, { bins: 56, va: 70 }, () => ({ series: [], special: 'vp' }));
def('zz', 'ZigZag (seuil × ATR)', 'Structure', false, { mult: 3 }, (X, P) => {
  const zz = zigzagFor(X, P.mult), pts = zz.map(z => ({ time: X.timeAt(z.i), value: z.price }));
  return { series: [L('v', 'ZigZag', null, '#e0e0e0', { pts, width: 1 })] };
});
def('pat', 'Patterns de chandeliers (300 dernières bougies)', 'Structure', false, { skipDoji: 1 }, (X, P) => {
  const mk = [], from = Math.max(0, X.n - 300);
  I.patterns(X.cs).forEach(p => { if (p.i < from) return; if (P.skipDoji && (p.name === 'Doji' || p.name.includes('/'))) return; mk.push({ i: p.i, dir: p.dir, text: p.name }); });
  return { series: [], markers: mk };
});
/* Oscillateurs */
def('rsi', 'RSI', 'Momentum', true, { p: 14 }, (X, P) => ({ series: [L('v', 'RSI' + P.p, I.rsi(X.c, P.p), PAL[2])], levels: [70, 50, 30], range: [0, 100] }));
def('srsi', 'Stoch RSI', 'Momentum', true, { rp: 14, sp: 14, k: 3, d: 3 }, (X, P) => { const s = I.stochRsi(X.c, P.rp, P.sp, P.k, P.d); return { series: [L('k', '%K', s.k, PAL[1]), L('d', '%D', s.d, PAL[4])], levels: [80, 20], range: [0, 100] }; });
def('stoch', 'Stochastique', 'Momentum', true, { p: 14, k: 3, d: 3 }, (X, P) => { const s = I.stoch(X.h, X.l, X.c, P.p, P.k, P.d); return { series: [L('k', '%K', s.k, PAL[1]), L('d', '%D', s.d, PAL[4])], levels: [80, 20], range: [0, 100] }; });
def('macd', 'MACD', 'Momentum', true, { f: 12, s: 26, g: 9 }, (X, P) => { const m = I.macd(X.c, P.f, P.s, P.g); return { series: [H('h', 'Hist', m.hist, UP, { colorFn: (v) => posNeg(v) }), L('m', 'MACD', m.line, PAL[1]), L('s', 'Signal', m.signal, PAL[4])] }; });
def('cci', 'CCI', 'Momentum', true, { p: 20 }, (X, P) => ({ series: [L('v', 'CCI' + P.p, I.cci(X.h, X.l, X.c, P.p), PAL[3])], levels: [100, -100] }));
def('roc', 'ROC (%)', 'Momentum', true, { p: 12 }, (X, P) => ({ series: [L('v', 'ROC' + P.p, I.roc(X.c, P.p), PAL[5])], levels: [0] }));
def('mfi', 'MFI', 'Momentum', true, { p: 14 }, (X, P) => ({ series: [L('v', 'MFI' + P.p, I.mfi(X.h, X.l, X.c, X.v, P.p), PAL[6])], levels: [80, 20], range: [0, 100] }));
def('wr', 'Williams %R', 'Momentum', true, { p: 14 }, (X, P) => ({ series: [L('v', '%R' + P.p, I.willr(X.h, X.l, X.c, P.p), PAL[7])], levels: [-20, -80], range: [-100, 0] }));
def('ao', 'Awesome Oscillator', 'Momentum', true, {}, (X) => { const a = I.ao(X.h, X.l); return { series: [H('v', 'AO', a, UP, { colorFn: (v, i) => i > 0 && nn(a[i - 1]) ? (v >= a[i - 1] ? UP : DN) : UP })] }; });
def('adx', 'ADX / DI', 'Tendance', true, { p: 14 }, (X, P) => { const a = I.adx(X.h, X.l, X.c, P.p); return { series: [L('a', 'ADX', a.adx, '#e0e0e0'), L('p', '+DI', a.pdi, UP, { width: 1 }), L('m', '−DI', a.mdi, DN, { width: 1 })], levels: [25] }; });
def('aroon', 'Aroon', 'Tendance', true, { p: 25 }, (X, P) => { const a = I.aroon(X.h, X.l, P.p); return { series: [L('u', 'Up', a.up, UP), L('d', 'Down', a.dn, DN)], range: [0, 100] }; });
/* Volatilité */
def('atr', 'ATR', 'Volatilité', true, { p: 14 }, (X, P) => ({ series: [L('v', 'ATR' + P.p, I.atr(X.h, X.l, X.c, P.p), PAL[0])] }));
def('atrp', 'ATR en %', 'Volatilité', true, { p: 14 }, (X, P) => ({ series: [L('v', 'ATR%', I.atrPct(X.h, X.l, X.c, P.p), PAL[0])] }));
def('bbw', 'Bollinger %B', 'Volatilité', true, { p: 20, m: 2 }, (X, P) => ({ series: [L('v', '%B', I.bbands(X.c, P.p, P.m).pb, PAL[1])], levels: [0, 0.5, 1] }));
def('bbwd', 'Bollinger largeur', 'Volatilité', true, { p: 20, m: 2 }, (X, P) => ({ series: [L('v', 'BBW', I.bbands(X.c, P.p, P.m).bw, PAL[1])] }));
def('hv', 'Volatilité historique annualisée (%)', 'Volatilité', true, { p: 24 }, (X, P) => ({ series: [L('v', 'HV' + P.p, I.histVol(X.c, P.p, X.ppy), PAL[4])] }));
def('park', 'Parkinson annualisée (%)', 'Volatilité', true, { p: 24 }, (X, P) => ({ series: [L('v', 'Park', I.parkinson(X.h, X.l, P.p, X.ppy), PAL[3])] }));
def('gk', 'Garman-Klass annualisée (%)', 'Volatilité', true, { p: 24 }, (X, P) => ({ series: [L('v', 'GK', I.garmanKlass(X.o, X.h, X.l, X.c, P.p, X.ppy), PAL[5])] }));
def('rs', 'Rogers-Satchell annualisée (%)', 'Volatilité', true, { p: 24 }, (X, P) => ({ series: [L('v', 'RS', I.rogersSatchell(X.o, X.h, X.l, X.c, P.p, X.ppy), PAL[6])] }));
def('dd', 'Drawdown courant (%)', 'Statistique', true, {}, (X) => ({ series: [L('v', 'DD', I.drawdown(X.c), DN, { type: 'area' })] }));
def('skew', 'Skewness glissante', 'Statistique', true, { p: 100 }, (X, P) => ({ series: [L('v', 'Skew', I.rollSkewKurt(X.c, P.p).sk, PAL[2])], levels: [0] }));
def('kurt', 'Kurtosis glissante', 'Statistique', true, { p: 100 }, (X, P) => ({ series: [L('v', 'Kurt', I.rollSkewKurt(X.c, P.p).ku, PAL[7])], levels: [0] }));
/* Volume */
def('obv', 'OBV', 'Volume', true, {}, (X) => ({ series: [L('v', 'OBV', I.obv(X.c, X.v), PAL[1])] }));
def('cmf', 'Chaikin Money Flow', 'Volume', true, { p: 20 }, (X, P) => ({ series: [L('v', 'CMF', I.cmf(X.h, X.l, X.c, X.v, P.p), PAL[3])], levels: [0] }));
def('adl', 'Accumulation/Distribution', 'Volume', true, {}, (X) => ({ series: [L('v', 'A/D', I.adl(X.h, X.l, X.c, X.v), PAL[5])] }));
def('force', 'Force Index', 'Volume', true, { p: 13 }, (X, P) => ({ series: [L('v', 'Force', I.force(X.c, X.v, P.p), PAL[6])], levels: [0] }));
def('delta', 'Delta par bougie (agresseur)', 'Flux', true, {}, (X) => ({ series: [H('v', 'Delta', I.deltaKlines(X.v, X.tbv), UP, { colorFn: posNeg })] }));
def('cvd', 'CVD cumulé (sur l\'historique chargé)', 'Flux', true, {}, (X) => ({ series: [L('v', 'CVD', I.cumsum(I.deltaKlines(X.v, X.tbv)), PAL[1])] }));
def('tkr', 'Part acheteuse du volume (%)', 'Flux', true, {}, (X) => ({ series: [L('v', 'Buy%', X.v.map((v, i) => v > 0 ? 100 * X.tbv[i] / v : null), PAL[0])], levels: [50] }));
/* Indicateur maison */
def('mv', 'Variation multi-fenêtres (z-scores)', 'Indicateur maison', true, { zT: 2, w1: 30, w2: 60, w3: 240, w4: 1440 }, (X, P) => {
  const r = I.multiVar(X.c, X.tfMin, [P.w1, P.w2, P.w3, P.w4], P.zT), cols = [PAL[0], PAL[1], PAL[2], PAL[4]];
  const mk = []; r.signal.forEach((s, i) => { if (s !== 0 && (i === 0 || r.signal[i - 1] !== s) && i >= X.n - 400) mk.push({ i, dir: s, text: s > 0 ? 'MV+' : 'MV−' }); });
  return { series: r.windows.map((w, k) => L('z' + w, 'z' + (w >= 60 ? (w / 60) + 'h' : w + 'm'), r.z[w], cols[k], { width: 1 })), levels: [P.zT, -P.zT, 0], markers: mk };
});
/* Dérivés Binance (nécessitent le chargement des séries) */
const derPts = (X, k) => (X.der && X.der[k]) || [];
def('d_fund', 'Funding Binance (%)', 'Dérivés', true, {}, (X) => ({ series: [H('v', 'Funding', null, UP, { pts: derPts(X, 'funding'), colorFn: posNeg })], levels: [0] }), { needDer: true });
def('d_oi', 'Open interest (USD)', 'Dérivés', true, {}, (X) => ({ series: [L('v', 'OI', null, PAL[1], { pts: derPts(X, 'oi'), type: 'area' })] }), { needDer: true });
def('d_oic', 'Variation de l\'OI (%)', 'Dérivés', true, { n: 4 }, (X, P) => { const o = derPts(X, 'oi'); return { series: [H('v', 'ΔOI%', null, UP, { pts: o.map((x, i) => i >= P.n ? { time: x.time, value: 100 * (x.value / o[i - P.n].value - 1) } : null).filter(Boolean), colorFn: posNeg })], levels: [0] }; }, { needDer: true });
def('d_lsr', 'Long/short comptes (global)', 'Dérivés', true, {}, (X) => ({ series: [L('g', 'Global', null, PAL[0], { pts: derPts(X, 'lsr') }), L('a', 'Top comptes', null, PAL[1], { pts: derPts(X, 'topAcc'), width: 1 }), L('p', 'Top positions', null, PAL[2], { pts: derPts(X, 'topPos'), width: 1 })], levels: [1] }), { needDer: true });
def('d_tak', 'Taker buy/sell ratio', 'Dérivés', true, {}, (X) => ({ series: [L('v', 'Taker', null, PAL[3], { pts: derPts(X, 'taker') })], levels: [1] }), { needDer: true });
def('d_basis', 'Basis perp/index (%)', 'Dérivés', true, {}, (X) => ({ series: [L('v', 'Basis', null, PAL[5], { pts: derPts(X, 'basis') })], levels: [0] }), { needDer: true });

const byId = (id) => REG.find(r => r.id === id);
const paramsOf = (d) => Object.assign({}, d.params, S.params[d.id] || {});

/* ---------- Contexte de calcul ---------- */
function zigzagFor(X, mult) {   // seuil par bougie = mult x ATR(14) local : mêmes swings que l'étude Fibonacci
  const a = I.atr(X.h, X.l, X.c, 14);
  return I.zigzag(X.h, X.l, a.map(v => nn(v) ? mult * v : null));
}
function makeX() {
  const cs = T.cs, n = cs.length, ts = tfSec(), last = n ? cs[n - 1].time : 0;
  return {
    cs, n, der: T.der, tfMin: tfMin(), ppy: ppy(),
    o: cs.map(c => c.open), h: cs.map(c => c.high), l: cs.map(c => c.low), c: cs.map(c => c.close), v: cs.map(c => c.volume), t: cs.map(c => c.time), tbv: cs.map(c => c.tbv),
    timeAt: (i) => i < n ? cs[i].time : last + (i - n + 1) * ts
  };
}

/* ---------- Graphique ---------- */
let chart = null, candleSeries = null, volSeries = null, markersApi = null, fibPrim = null, vpPrim = null, recs = [], paneLabels = [], vpTimer = null, loadingMore = false, lastMk = [], botMk = [], chartHome = null;
const chartEl = $('#chart');

function createChartObj() {
  chart = LW.createChart(chartEl, {
    autoSize: true,
    layout: { background: { type: 'solid', color: '#131722' }, textColor: '#b2b5be', fontSize: 12, panes: { separatorColor: '#2a2e39', separatorHoverColor: '#3a4056' } },
    grid: { vertLines: { color: '#1b2030' }, horzLines: { color: '#1b2030' } },
    crosshair: { mode: LW.CrosshairMode.Normal },
    rightPriceScale: { borderColor: '#2a2e39' },
    timeScale: { borderColor: '#2a2e39', timeVisible: true, secondsVisible: S.tf === '1s', rightOffset: 10, barSpacing: 7 },
    localization: { timeFormatter: (t) => new Date(t * 1000).toISOString().replace('T', ' ').slice(0, S.tf === '1s' ? 19 : 16) + ' UTC' }
  });
  candleSeries = chart.addSeries(LW.CandlestickSeries, { upColor: UP, downColor: DN, borderVisible: false, wickUpColor: UP, wickDownColor: DN, priceLineVisible: true }, 0);
  volSeries = chart.addSeries(LW.HistogramSeries, { priceFormat: { type: 'volume' }, priceScaleId: 'vol', lastValueVisible: false, priceLineVisible: false }, 0);
  volSeries.priceScale().applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
  markersApi = LW.createSeriesMarkers(candleSeries, []);
  fibPrim = new FibPrim(); candleSeries.attachPrimitive(fibPrim);
  vpPrim = new VPPrim(); candleSeries.attachPrimitive(vpPrim);
  chart.subscribeCrosshairMove(onCrosshair);
  chart.timeScale().subscribeVisibleLogicalRangeChange(onRange);
  chart.subscribeClick(onChartClick);
  new ResizeObserver(() => layoutLabels()).observe(chartEl);
}

/* --- Primitives de dessin --- */
class FibPrim {
  constructor() { this.d = null; }
  attached(p) { this.chart = p.chart; this.series = p.series; this.req = p.requestUpdate; }
  detached() { }
  set(d) { this.d = d; this.req && this.req(); }
  updateAllViews() { }
  paneViews() { return [{ zOrder: () => 'top', renderer: () => ({ draw: (t) => this.draw(t) }) }]; }
  draw(target) {
    const D = this.d; if (!D || !D.legs.length) return;
    target.useBitmapCoordinateSpace((s) => {
      const ctx = s.context, hr = s.horizontalPixelRatio, vr = s.verticalPixelRatio, W = s.bitmapSize.width;
      const ts = this.chart.timeScale();
      // une jambe par itération : la plus récente (k = 0) en plein, les précédentes en transparence, arrêtées à la fin de leur repli
      D.legs.forEach((d, k) => {
      ctx.globalAlpha = k === 0 ? 1 : 0.5;
      const xa = ts.timeToCoordinate(d.tA), xb = ts.timeToCoordinate(d.tB), xe = d.tEnd ? ts.timeToCoordinate(d.tEnd) : null;
      const x0 = (xa === null ? 0 : xa) * hr, xB = (xb === null ? x0 : xb * hr), W1 = d.tEnd ? (xe === null ? W : xe * hr) : W;
      if (W1 <= 0 || x0 >= W) return;
      const y = (p) => { const c = this.series.priceToCoordinate(p); return c === null ? null : c * vr; };
      const colors = { 0: '#9598a1', 0.236: '#f23645', 0.382: '#ff9800', 0.5: '#4caf50', 0.618: '#00bcd4', 0.65: '#00bcd4', 0.786: '#2962ff', 1: '#9598a1' };
      const lv = d.levels.ret;
      for (let i = 0; i < lv.length - 1; i++) {
        const y1 = y(lv[i].price), y2 = y(lv[i + 1].price); if (y1 === null || y2 === null) continue;
        const gold = (lv[i].r === 0.618 && lv[i + 1].r === 0.65);
        ctx.fillStyle = gold ? 'rgba(247,201,72,0.28)' : (i % 2 ? 'rgba(120,123,134,0.07)' : 'rgba(120,123,134,0.13)');
        ctx.fillRect(x0, Math.min(y1, y2), W1 - x0, Math.abs(y2 - y1));
      }
      ctx.font = `${11 * vr}px system-ui,sans-serif`; ctx.textBaseline = 'bottom';
      const drawLvl = (l, col, dash) => {
        const yy = y(l.price); if (yy === null) return;
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, hr); ctx.setLineDash(dash ? [4 * hr, 4 * hr] : []);
        ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(W1, yy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = col; ctx.fillText(k === 0 ? `${l.r}  ${fmt.p(l.price, 1)}` : String(l.r), x0 + 4 * hr, yy - 2 * vr);
      };
      lv.forEach(l => drawLvl(l, colors[l.r] || '#9598a1'));
      if (D.showExt) d.levels.ext.forEach(l => drawLvl(l, '#b39ddb', true));
      // jambe A -> B
      const yA = y(d.A), yB = y(d.B);
      if (yA !== null && yB !== null) { ctx.strokeStyle = '#e0e0e0'; ctx.lineWidth = Math.max(1, hr); ctx.setLineDash([2 * hr, 3 * hr]); ctx.beginPath(); ctx.moveTo(x0, yA); ctx.lineTo(xB, yB); ctx.stroke(); ctx.setLineDash([]); }
      });
      ctx.globalAlpha = 1;
    });
  }
}
class VPPrim {
  constructor() { this.vp = null; }
  attached(p) { this.chart = p.chart; this.series = p.series; this.req = p.requestUpdate; }
  detached() { }
  set(vp) { this.vp = vp; this.req && this.req(); }
  updateAllViews() { }
  paneViews() { return [{ zOrder: () => 'bottom', renderer: () => ({ draw: (t) => this.draw(t) }) }]; }
  draw(target) {
    const vp = this.vp; if (!vp) return;
    target.useBitmapCoordinateSpace((s) => {
      const ctx = s.context, hr = s.horizontalPixelRatio, vr = s.verticalPixelRatio, W = s.bitmapSize.width, maxW = W * 0.22;
      const y = (p) => { const c = this.series.priceToCoordinate(p); return c === null ? null : c * vr; };
      for (let j = 0; j < vp.vol.length; j++) {
        const y1 = y(vp.lo + (j + 1) * vp.step), y2 = y(vp.lo + j * vp.step); if (y1 === null || y2 === null) continue;
        const w = maxW * vp.vol[j] / vp.max, p0 = vp.lo + j * vp.step, inVA = p0 >= vp.val - 1e-9 && p0 + vp.step <= vp.vah + 1e-9;
        const buyW = w * (vp.vol[j] > 0 ? vp.buy[j] / vp.vol[j] : 0.5), h = Math.max(1, y2 - y1 - 1);
        ctx.fillStyle = inVA ? 'rgba(38,166,154,0.38)' : 'rgba(38,166,154,0.16)'; ctx.fillRect(W - w, y1, buyW, h);
        ctx.fillStyle = inVA ? 'rgba(239,83,80,0.38)' : 'rgba(239,83,80,0.16)'; ctx.fillRect(W - w + buyW, y1, w - buyW, h);
      }
      [[vp.poc, '#f7c948', 'POC'], [vp.vah, '#78909c', 'VAH'], [vp.val, '#78909c', 'VAL']].forEach(([p, col, lab]) => {
        const yy = y(p); if (yy === null) return;
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, hr); ctx.setLineDash(lab === 'POC' ? [] : [3 * hr, 4 * hr]);
        ctx.beginPath(); ctx.moveTo(W - maxW, yy); ctx.lineTo(W, yy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = col; ctx.font = `${10 * vr}px system-ui`; ctx.textBaseline = 'bottom'; ctx.fillText(lab + ' ' + fmt.p(p, 0), W - maxW + 2 * hr, yy - 1);
      });
    });
  }
}

/* --- Construction des séries --- */
function toPts(spec, X) {
  const out = [];
  if (spec.pts) {   // séries à horodatage propre (dérivés, ZigZag) : calées sur les bougies chargées, sinon elles décalent l'axe du temps et montrent le futur en mode projection
    if (!X.n) return out;
    const end = X.t[X.n - 1] + tfSec(); let j = 0;
    spec.pts.forEach((p, i) => {
      if (p.time < X.t[0] || p.time >= end) return;
      while (j + 1 < X.n && X.t[j + 1] <= p.time) j++;
      const o = { time: X.t[j], value: p.value }; if (spec.colorFn) o.color = spec.colorFn(p.value, i);
      if (out.length && out[out.length - 1].time === o.time) out[out.length - 1] = o; else out.push(o);
    });
    return out;
  }
  for (let i = 0; i < spec.arr.length; i++) {
    const v = spec.arr[i]; if (!nn(v)) continue;
    const o = { time: X.timeAt(i), value: v }; if (spec.colorFn) o.color = spec.colorFn(v, i); out.push(o);
  }
  return out;
}
function clearRecs() {
  recs.forEach(r => { try { chart.removeSeries(r.api); } catch (e) { } });
  recs = [];
  try { let g = 0; while (chart.panes().length > 1 && g++ < 50) { const ps = chart.panes(); chart.removePane(ps.length - 1); } } catch (e) { }
}
function syncHide() { const b = $('#bHideInd'); b.classList.toggle('on', !!S.hideInd); b.textContent = S.hideInd ? 'Afficher les indicateurs' : 'Masquer les indicateurs'; b.setAttribute('aria-pressed', !!S.hideInd); }
function syncHideBtn(id, hidden, label) { const b = $(id); if (!b) return; b.classList.toggle('on', hidden); b.textContent = (hidden ? 'Afficher ' : 'Masquer ') + label; b.setAttribute('aria-pressed', hidden); }
function syncHideDraw() { syncHideBtn('#bHideFib', !!S.hideFib, 'Fibonacci'); syncHideBtn('#bHideZones', !!S.hideZones, 'zones et vagues'); }
function activeDefs() { return REG.filter(d => S.active.includes(d.id)); }

function rebuild() {
  if (!chart) return;
  const X = makeX(); clearRecs();
  const defs = S.hideInd ? [] : activeDefs(); let paneIdx = 0, markers = [], specials = {};
  paneLabels = [];
  // données de base
  candleSeries.setData(T.cs.map(c => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close })));
  { const last = T.cs.length ? T.cs[T.cs.length - 1].close : 0, prec = !(last > 0) ? 2 : last >= 1000 ? 1 : last >= 10 ? 2 : Math.min(8, Math.max(2, 3 - Math.floor(Math.log10(last)) + 1));   // cryptos à bas prix : assez de décimales sur l'axe
    if (candleSeries.__prec !== prec) { candleSeries.applyOptions({ priceFormat: { type: 'price', precision: prec, minMove: Math.pow(10, -prec) } }); candleSeries.__prec = prec; } }
  volSeries.setData(T.cs.map(c => ({ time: c.time, value: c.volume, color: c.close >= c.open ? UP + '55' : DN + '55' })));
  defs.forEach(d => {
    const P = paramsOf(d); let res; try { res = d.calc(X, P); } catch (e) { console.warn('indicateur', d.id, e); return; }
    if (res.special) { specials[res.special] = true; return; }
    const pane = d.sub ? ++paneIdx : 0, pl = { name: d.name + (Object.keys(P).length && d.sub ? ' (' + Object.values(P).join(',') + ')' : ''), pane, series: [], id: d.id };
    res.series.forEach((sp, k) => {
      const common = { lastValueVisible: d.sub, priceLineVisible: false, crosshairMarkerVisible: false, title: '' };
      let api;
      if (sp.type === 'hist') api = chart.addSeries(LW.HistogramSeries, Object.assign({ color: sp.color, priceLineVisible: false, lastValueVisible: d.sub }), pane);
      else if (sp.type === 'area') api = chart.addSeries(LW.AreaSeries, Object.assign({ lineColor: sp.color, topColor: sp.color + '55', bottomColor: sp.color + '05', lineWidth: 1.5 }, common), pane);
      else if (sp.type === 'dots') api = chart.addSeries(LW.LineSeries, Object.assign({ color: sp.color, lineVisible: false, pointMarkersVisible: true, pointMarkersRadius: 1.5 }, common), pane);
      else api = chart.addSeries(LW.LineSeries, Object.assign({ color: sp.color, lineWidth: sp.width || 1.5 }, common), pane);
      if (res.range && k === 0) api.applyOptions({ autoscaleInfoProvider: () => ({ priceRange: { minValue: res.range[0], maxValue: res.range[1] } }) });
      if (!d.sub && window.PROJ && window.PROJ.state.on) api.applyOptions({ autoscaleInfoProvider: () => null });   // mode projection : les superposés ne déforment pas l'échelle des prix
      api.setData(toPts(sp, X));
      if (k === 0 && res.levels) res.levels.forEach(v => api.createPriceLine({ price: v, color: '#434a5e', lineWidth: 1, lineStyle: 2, axisLabelVisible: false, title: '' }));
      const rec = { id: d.id, key: sp.key, api, spec: sp, pane, def: d, P };
      recs.push(rec); pl.series.push(rec);
    });
    if (d.sub) paneLabels.push(pl);
    else pl.series.length && paneLabels.push(Object.assign(pl, { overlay: true }));
    if (res.markers) res.markers.forEach(m => markers.push(m));
  });
  const mk = markers.filter(m => m.i < X.n).map(m => ({ time: X.cs[m.i].time, position: m.dir >= 0 ? 'belowBar' : 'aboveBar', color: m.dir > 0 ? UP : m.dir < 0 ? DN : '#b0b0b0', shape: m.dir > 0 ? 'arrowUp' : m.dir < 0 ? 'arrowDown' : 'circle', text: m.text }))
    .sort((a, b) => a.time - b.time);
  lastMk = mk; markersApi.setMarkers(mk.concat(evMarkerList(), botMk).sort((a, b) => a.time - b.time));
  T.hasVP = !!specials.vp;
  try { const ps = chart.panes(); ps[0] && ps[0].setStretchFactor(Math.max(3, 1 + paneIdx * 0.6)); for (let i = 1; i < ps.length; i++) ps[i].setStretchFactor(1); } catch (e) { }
  const nSub = paneIdx; $('#chart').style.minHeight = Math.max(560, 420 + nSub * 150) + 'px';
  updateFib(); updateVP(); buildLabels(); layoutLabels(); $('#nInd').textContent = S.active.length;
  if (window.ZONES) window.ZONES.update();
  if (window.PROJ) window.PROJ.update();
}

/* Mise à jour légère pendant le direct : on ne remplace que le dernier point de chaque série */
function liveUpdate(closed) {
  if (!T.cs.length) return;
  const last = T.cs[T.cs.length - 1];
  candleSeries.update({ time: last.time, open: last.open, high: last.high, low: last.low, close: last.close });
  volSeries.update({ time: last.time, value: last.volume, color: last.close >= last.open ? UP + '55' : DN + '55' });
  const X = makeX();
  activeDefs().forEach(d => {
    if (d.needDer) return;
    let res; try { res = d.calc(X, paramsOf(d)); } catch (e) { return; }
    if (!res.series) return;
    res.series.forEach(sp => {
      const rec = recs.find(r => r.id === d.id && r.key === sp.key); if (!rec) return;
      if (sp.pts) return;
      const i = sp.arr.length - 1 - (sp.arr.length - X.n), v = sp.arr[X.n - 1];
      if (d.id === 'ichi') return;
      if (nn(v)) { const o = { time: last.time, value: v }; if (sp.colorFn) o.color = sp.colorFn(v, X.n - 1); try { rec.api.update(o); } catch (e) { } }
    });
  });
  if (closed) { updateFib(); updateVP(); if (window.ZONES) window.ZONES.update(); }
}

/* --- Étiquettes de volets et légende --- */
function buildLabels() {
  const box = $('#paneLabels'); box.innerHTML = '';
  paneLabels.forEach((pl, k) => {
    const el = document.createElement('div'); el.dataset.pane = pl.pane; el.dataset.overlay = pl.overlay ? 1 : 0;
    el.innerHTML = '<span class="nm">' + pl.name + '</span> ' + pl.series.map((r, j) => `<span style="color:${r.spec.color}" data-s="${j}"></span>`).join(' ');
    pl.el = el; box.appendChild(el);
  });
}
function layoutLabels() {
  if (!chart) return;
  const panes = chart.panes(), base = chartEl.getBoundingClientRect().top;
  const used = {};
  paneLabels.forEach(pl => {
    if (pl.overlay) return;
    const p = panes[pl.pane]; if (!p || !pl.el) return;
    const pe = p.getHTMLElement(); if (!pe) return; const top = pe.getBoundingClientRect().top - base + 3; pl.el.style.top = top + 'px'; pl.el.style.display = '';
  });
  // les superposés sont dans la légende principale
  paneLabels.forEach(pl => { if (pl.overlay && pl.el) pl.el.style.display = 'none'; });
  renderLegend(null);
}
let lastParam = null;
function onCrosshair(param) { lastParam = param; renderLegend(param); }
function seriesVal(rec, param) {
  if (param && param.time !== undefined && param.seriesData) { const d = param.seriesData.get(rec.api); return d ? d.value : null; }
  const a = rec.spec.arr; if (a) { for (let i = Math.min(a.length, T.cs.length) - 1; i >= 0; i--) if (nn(a[i])) return a[i]; return null; }
  const p = rec.spec.pts; return p && p.length ? p[p.length - 1].value : null;
}
function renderLegend(param) {
  const hov = param && param.time !== undefined, cs = T.cs; if (!cs.length) return;
  let c = null;
  if (hov) { const d = param.seriesData.get(candleSeries); if (d) c = d; }
  if (!c) { const l = cs[cs.length - 1]; c = l; }
  const prev = hov ? null : (cs.length > 1 ? cs[cs.length - 2] : null);
  const chg = c.close - c.open, col = chg >= 0 ? UP : DN;
  let html = `<div class="row"><b>${S.sym}</b> <span class="mut">${S.market === 'spot' ? 'Spot' : 'Perp'} · ${S.tf}</span> <span style="color:${col}">O ${fmt.p(c.open)} H ${fmt.p(c.high)} L ${fmt.p(c.low)} C ${fmt.p(c.close)} (${fmt.pct(100 * chg / c.open)})</span></div>`;
  paneLabels.forEach(pl => {
    const vals = pl.series.map((r) => { const v = seriesVal(r, hov ? param : null); return `<span style="color:${r.spec.color}">${r.spec.label} ${nn(v) ? fmt.p(v, Math.abs(v) < 10 ? 3 : 1) : '—'}</span>`; });
    if (pl.overlay) html += `<div class="row">${vals.join(' ')}</div>`;
    else if (pl.el) pl.el.querySelectorAll('[data-s]').forEach((sp, j) => { const r = pl.series[j]; const v = seriesVal(r, hov ? param : null); sp.textContent = r.spec.label + ' ' + (nn(v) ? fmt.p(v, Math.abs(v) < 10 ? 3 : 1) : '—'); });
  });
  $('#legend').innerHTML = html;
}

/* --- Fibonacci --- */
/* Retourne les `count` dernières jambes du ZigZag (la plus récente d'abord) et le ZigZag complet.
   Chaque jambe va du pivot précédent (A) au pivot suivant (B) ; tEnd = fin du repli qui suit B (null pour la plus récente). */
function currentLegs() {
  const F = S.fib, cs = T.cs; if (cs.length < 30) return null;
  if (F.mode === 'manual' && F.manual && F.manual.A && F.manual.B && (!F.manual.sym || F.manual.sym === S.sym)) return { legs: [{ A: F.manual.A, B: F.manual.B, manual: true, tEnd: null }], zz: null };
  const X = makeX(), zz = zigzagFor(X, F.mult), legs = [], count = Math.max(1, F.count | 0);
  for (let j = 0; j < count; j++) {
    const k = zz.length - 1 - F.back - j; if (k < 1) break;
    const a = zz[k - 1], b = zz[k], next = zz[k + 1];
    legs.push({ A: { time: X.cs[a.i].time, price: a.price, i: a.i }, B: { time: X.cs[b.i].time, price: b.price, i: b.i, pending: !!b.pending }, tEnd: next ? X.cs[next.i].time : null });
  }
  return legs.length ? { legs, zz } : null;
}
function updateFib() {
  const F = S.fib, box = $('#fibbox');
  // ZigZag tracé
  if (T.zzSeries) { try { chart.removeSeries(T.zzSeries); } catch (e) { } T.zzSeries = null; }
  if (!F.on || (S.hideFib && !evState)) { fibPrim.set(null); box.hidden = true; return; }   // un replay reste toujours visible
  const cur = currentLegs(), leg = cur && cur.legs[0];
  if (!leg) { fibPrim.set(null); box.hidden = F.mode !== 'manual'; box.innerHTML = F.mode === 'manual' ? '<span class="mut">Clique le point A puis le point B sur le graphique.</span>' : ''; return; }
  const lv = I.fibLevels(leg.A.price, leg.B.price), px = T.cs[T.cs.length - 1].close;
  fibPrim.set({ showExt: F.ext, legs: cur.legs.map(l => ({ tA: l.A.time, tB: l.B.time, A: l.A.price, B: l.B.price, tEnd: l.tEnd, levels: I.fibLevels(l.A.price, l.B.price) })) });
  if (F.zz && cur.zz) {
    const X = makeX(); T.zzSeries = chart.addSeries(LW.LineSeries, { color: '#e0e0e0', lineWidth: 1, lastValueVisible: false, priceLineVisible: false, crosshairMarkerVisible: false }, 0);
    T.zzSeries.setData(cur.zz.map(z => ({ time: X.cs[z.i].time, value: z.price })));
  }
  const pos = I.fibPosition(leg.A.price, leg.B.price, px), up = lv.up;
  let near = lv.ret.reduce((m, l) => Math.abs(l.price - px) < Math.abs(m.price - px) ? l : m, lv.ret[0]);
  const rows = lv.ret.map(l => `<tr style="${l.r === near.r ? 'background:#ffffff14' : ''}"><td>${l.r}</td><td class="num">${fmt.p(l.price, 1)}</td><td class="num ${cls(px - l.price)}">${fmt.pct(100 * (l.price / px - 1))}</td></tr>`).join('');
  box.hidden = false;
  box.innerHTML = `<div><b>Fib ${up ? 'jambe haussière' : 'jambe baissière'}</b> ${leg.manual ? '(manuel)' : leg.B.pending ? '(sommet en cours)' : '(confirmée)'}</div>
    <div class="mut">A ${fmt.p(leg.A.price, 1)} → B ${fmt.p(leg.B.price, 1)} · amplitude ${fmt.pct(100 * (leg.B.price / leg.A.price - 1))}</div>
    <div>Prix ${fmt.p(px, 1)} : retracement <b class="gold">${(pos * 100).toFixed(1)} %</b> · niveau proche ${near.r}</div>
    <table><tr class="mut"><td>Niveau</td><td>Prix</td><td>vs prix</td></tr>${rows}</table>`;
}
function onChartClick(param) {
  const F = S.fib; if (!T.picking || !param.point || !param.time) return;
  const price = candleSeries.coordinateToPrice(param.point.y), c = T.cs.find(x => x.time === param.time) || null; if (!nn(price)) return;
  const snap = c ? (Math.abs(price - c.high) < Math.abs(price - c.low) ? c.high : c.low) : price;
  const pt = { time: param.time, price: snap };
  if (T.picking === 1) { F.manual = { A: pt, B: null, sym: S.sym }; T.picking = 2; $('#fibHelp').textContent = 'A placé. Clique maintenant le point B.'; }
  else { F.manual.B = pt; T.picking = 0; F.mode = 'manual'; $('#fibMode').value = 'manual'; $('#fibHelp').textContent = 'Fibonacci manuel placé.'; chartEl.style.cursor = ''; }
  save(); updateFib();
}

/* --- Profil de volume visible --- */
function onRange(r) {
  if (!r) return;
  clearTimeout(vpTimer); vpTimer = setTimeout(updateVP, 150);
  if (r.from < 15 && !loadingMore && !T.loading && T.cs.length < 30000) loadMore();
}
function updateVP() {
  if (!T.hasVP) { vpPrim && vpPrim.set(null); return; }
  const r = chart.timeScale().getVisibleLogicalRange(); if (!r || !T.cs.length) return;
  const d = byId('vp'), P = paramsOf(d);
  const vp = I.volumeProfile(T.cs, Math.floor(r.from), Math.ceil(r.to), P.bins, P.va / 100);
  vpPrim.set(vp); T.vp = vp;
}
async function loadMore() {
  if (S.tf === '30s') return; // l'historique 30s est déjà chargé depuis les sous-bougies 1s.
  loadingMore = true;
  try {
    const first = T.cs[0].time, more = await D.klines(S.sym, S.tf, 1000, first * 1000 - 1, S.market);
    if (more.length) {
      const range = chart.timeScale().getVisibleLogicalRange();
      T.cs = more.concat(T.cs); rebuild();
      if (range) chart.timeScale().setVisibleLogicalRange({ from: range.from + more.length, to: range.to + more.length });
    }
  } catch (e) { } finally { loadingMore = false; }
}

/* ---------- Chargement des données ---------- */
async function loadAll(first) {
  clearEvent(); T.loading = true; banner('');
  if ((S.tf === '30s' || S.tf === '1s') && S.market !== 'spot') { S.market = 'spot'; syncMarketBtn(); save(); banner(S.tf === '1s' ? 'Le mode 1s utilise les bougies natives Binance Spot.' : 'Le mode 30s agrège les bougies 1s natives de Binance Spot.'); }
  T.ver++; const ver = T.ver;
  stopLive();
  try {
    let cs; T.seed1s = [];
    if (S.tf === '30s') {
      const raw = await D.klinesMany(S.sym, '1s', 8000, 'spot');
      const agg = D.aggregate1sTo30s(raw); cs = agg.bars; T.seed1s = agg.seed1s;
      if (cs.length < 262) banner(`Historique 30s disponible : ${cs.length} bougies. Le modèle a besoin d'au moins 262 bougies pour démarrer.`, 8000);
    } else {
      try { cs = await D.klinesMany(S.sym, S.tf, 2000, S.market); }
      catch (e) { if (S.market === 'fut') { banner('Binance Futures injoignable (' + e.message + ') : bascule sur le spot.'); S.market = 'spot'; syncMarketBtn(); cs = await D.klinesMany(S.sym, S.tf, 2000, 'spot'); } else throw e; }
    }
    if (ver !== T.ver) return;
    T.cs = cs;
  } catch (e) { banner('Impossible de charger les bougies : ' + e.message + '. Vérifie la connexion ou le blocage réseau (voir l\'onglet Sources).'); T.loading = false; return; }
  T.der = null; T.trades = []; T.bigTrades = []; T.snaps = []; T.book = null; T.cvdLive = 0; T.flow = [];
  rebuild();
  if (first) chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, T.cs.length - 160), to: T.cs.length + 10 });
  T.loading = false;
  startLive();
  if (!window.APP_LITE) loadDer();
  if (window.TABS) window.TABS.onSymbol();
  if (window.APP_LITE) {
    if (T.cs.length < 262) banner(`Analyseur ${S.sym} : ${T.cs.length}/262 bougies chargées, démarrage automatique dès que l'historique sera suffisant.`, 10000);
    armLiteProjection();
  }
}
async function loadDer() {
  if (S.market === 'spot' && false) return;
  try { const d = await D.derivs(S.sym, S.tf); T.der = d; } catch (e) { T.der = null; }
  if (activeDefs().some(d => d.needDer)) rebuild();
  if (window.TABS) window.TABS.onDer();
}

/* ---------- Temps réel ---------- */
let liveTimer = null, liteBootTimer = null, dirty = false, dirtyClosed = false;
function armLiteProjection() {
  if (!window.APP_LITE || !window.PROJ || typeof window.PROJ.startCalc !== 'function') return;
  clearInterval(liteBootTimer);
  const check = () => {
    if (!window.APP_LITE || (window.PROJ.state && window.PROJ.state.live)) { clearInterval(liteBootTimer); liteBootTimer = null; return; }
    if (!T.loading && T.cs.length >= 262) { clearInterval(liteBootTimer); liteBootTimer = null; window.PROJ.startCalc(); }
  };
  check();
  if (liteBootTimer === null && !(window.PROJ.state && window.PROJ.state.live) && T.cs.length < 262) liteBootTimer = setInterval(check, 1000);
}
function startLive() {
  T.ws = D.live(S.sym, S.tf, S.market, {
    state(s) { const el = $('#wsState'); el.textContent = s; el.className = 'pill ' + (s === 'connecté' ? 'ok' : s.includes('reconn') ? 'bad' : ''); },
    kline(k) {
      const c = { time: Math.floor(k.t / 1000), open: +k.o, high: +k.h, low: +k.l, close: +k.c, volume: +k.v, tbv: +k.V, trades: k.n, quote: +k.q };
      const cs = T.cs, last = cs[cs.length - 1];
      if (last && last.time === c.time) cs[cs.length - 1] = c; else if (!last || c.time > last.time) cs.push(c); else return;
      dirty = true; if (k.x) dirtyClosed = true;
    },
    trade(t) { onTrade(t); },
    book(b, E) { T.book = b; T.bookT = E || Date.now(); },
    mark(m) { T.mark = m; },
    ticker(k) { T.tick = k; },
    liq(l) { T.liqs.unshift(l); if (T.liqs.length > 300) T.liqs.pop(); }
  }, { light: !!window.APP_LITE, seed1s: T.seed1s || [] });
  clearInterval(liveTimer);
  liveTimer = setInterval(() => {
    if (dirty) { const closed = dirtyClosed; dirty = false; dirtyClosed = false; try { liveUpdate(closed); } catch (e) { console.warn(e); } renderLegend(lastParam && lastParam.time !== undefined ? lastParam : null); }
    renderTicker();
  }, 400);
}
function enableFullFeeds() {
  if (!window.APP_LITE) return false;
  window.APP_LITE = false;
  if (!T.loading) { stopLive(); startLive(); }
  banner('Flux temps réel étendus activés pour ' + S.sym + ' (consommation plus élevée).', 7000);
  return true;
}
function stopLive() { if (T.ws) { T.ws.close(); T.ws = null; } clearInterval(liveTimer); }
function onTrade(t) {
  T.trades.unshift(t); if (T.trades.length > 400) T.trades.pop();
  const usd = t.p * t.q, thr = +($('#bigUsd') && $('#bigUsd').value) || 250000;
  if (usd >= thr) { T.bigTrades.unshift(Object.assign({ usd }, t)); if (T.bigTrades.length > 200) T.bigTrades.pop(); }
  const sec = Math.floor(t.t / 1000); let f = T.flow[T.flow.length - 1];
  if (!f || f.sec !== sec) { f = { sec, buy: 0, sell: 0, n: 0, p: t.p }; T.flow.push(f); if (T.flow.length > 3600) T.flow.shift(); }
  if (t.sell) f.sell += t.q; else f.buy += t.q; f.n++; f.p = t.p; T.cvdLive += t.sell ? -t.q : t.q;
}
function renderTicker() {
  const cs = T.cs; if (!cs.length) return;
  const px = cs[cs.length - 1].close, tk = T.tick;
  $('#tPrice').textContent = fmt.p(px); document.title = fmt.p(px, 0) + ' ' + S.sym + ' · Terminal';
  if (tk) { const e = $('#tChg'); e.textContent = fmt.pct(tk.pct) + ' 24h'; e.className = cls(tk.pct); }
  if (T.mark) $('#tMark').textContent = 'mark ' + fmt.p(T.mark.mark) + ' · funding ' + T.mark.funding.toFixed(4) + ' %';
  if (window.TABS) window.TABS.tick();
}

/* ---------- Panneau indicateurs ---------- */
function buildIndPanel() {
  const q = ($('#indQ').value || '').toLowerCase(), box = $('#indList'); box.innerHTML = ''; let cur = '';
  REG.forEach(d => {
    if (q && !(d.name + ' ' + d.group + ' ' + d.id).toLowerCase().includes(q)) return;
    if (d.group !== cur) { cur = d.group; const g = document.createElement('div'); g.className = 'grp'; g.textContent = cur; box.appendChild(g); }
    const row = document.createElement('div'); row.className = 'irow';
    const P = paramsOf(d), on = S.active.includes(d.id);
    row.innerHTML = `<input type="checkbox" id="ck_${d.id}" ${on ? 'checked' : ''}><label for="ck_${d.id}">${d.name}${d.needDer ? ' <span class="src">[Binance futures/data, 30 j]</span>' : ''}</label>` +
      Object.keys(d.params).map(k => `<span class="src">${k}</span><input type="number" step="any" data-k="${k}" value="${P[k]}">`).join('');
    row.querySelector('input[type=checkbox]').onchange = (e) => { toggleInd(d.id, e.target.checked); };
    row.querySelectorAll('input[type=number]').forEach(inp => inp.onchange = () => { S.params[d.id] = Object.assign({}, S.params[d.id] || {}, { [inp.dataset.k]: +inp.value }); save(); if (S.active.includes(d.id)) rebuild(); });
    box.appendChild(row);
  });
}
function toggleInd(id, on) {
  const i = S.active.indexOf(id);
  if (on && i < 0) S.active.push(id); if (!on && i >= 0) S.active.splice(i, 1);
  save(); if (on && byId(id).needDer && !T.der) loadDer(); rebuild();
}

/* ---------- Export CSV (dataset pour le scan) ---------- */
function exportCsv() {
  const X = makeX(), cols = { time: X.t.map(t => new Date(t * 1000).toISOString()), open: X.o, high: X.h, low: X.l, close: X.c, volume: X.v, taker_buy_base: X.tbv };
  REG.forEach(d => {
    if (d.special || d.needDer || d.id === 'pat' || d.id === 'zz' || d.id === 'vp') return;
    let res; try { res = d.calc(X, paramsOf(d)); } catch (e) { return; }
    const P = paramsOf(d), tag = d.id + (Object.keys(P).length ? '_' + Object.values(P).join('_') : '');
    (res.series || []).forEach(sp => { if (sp.arr) cols[tag + '_' + sp.key] = sp.arr.slice(0, X.n); });
  });
  if (T.der) {  // dérivés : dernière valeur connue à chaque bougie
    [['funding', 'funding_pct'], ['oi', 'oi_usd'], ['lsr', 'lsr_global'], ['topAcc', 'lsr_top_acc'], ['topPos', 'lsr_top_pos'], ['taker', 'taker_ratio'], ['basis', 'basis_pct']].forEach(([k, name]) => {
      const a = T.der[k] || []; let j = -1; const col = X.t.map(t => { while (j + 1 < a.length && a[j + 1].time <= t) j++; return j >= 0 && a[0].time <= t ? a[j].value : null; }); cols[name] = col;
    });
  }
  const names = Object.keys(cols), lines = [names.join(',')];
  for (let i = 0; i < X.n; i++) lines.push(names.map(k => { const v = cols[k][i]; return v === null || v === undefined ? '' : typeof v === 'number' ? +v.toFixed(8) : v; }).join(','));
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `${S.sym}_${S.tf}_${S.market}_dataset.csv`; document.body.appendChild(a); a.click(); a.remove();
  banner(`CSV exporté : ${X.n} lignes, ${names.length} colonnes.`, 4000);
}

/* ---------- Replay d'un mouvement étudié (panneau « Mouvements étudiés ») ---------- */
let evState = null, evLines = [], fibBackup = null;
function evMarkerList() {
  if (!evState) return [];
  if (evState.fib) {                       // replay d'une jambe Fibonacci : A, B, C, D
    const f = evState.fib, up = f.B > f.A, hi = (isHigh) => isHigh ? 'aboveBar' : 'belowBar', mk = (t, p, isHigh, txt) => ({ time: t, position: hi(isHigh), color: '#f7c948', shape: isHigh ? 'arrowDown' : 'arrowUp', text: txt + ' ' + fmt.p(p, 0) });
    return [mk(f.tA, f.A, !up, 'A'), mk(f.tB, f.B, up, 'B'), mk(f.tC, f.C, !up, 'C'), mk(f.tD, f.D, up, 'D')];
  }
  if (evState.trade) {                     // replay d'un trade sur retracement : A, B, entrée, sortie
    const t = evState.trade, long = t.s > 0, x = evState.exit;
    const mk = (time, price, isHigh, txt, col, shape) => ({ time, position: isHigh ? 'aboveBar' : 'belowBar', color: col, shape: shape || (isHigh ? 'arrowDown' : 'arrowUp'), text: txt });
    return [mk(t.tA, t.A, !long, 'A ' + fmt.p(t.A, 0), '#f7c948'), mk(t.tB, t.B, long, 'B ' + fmt.p(t.B, 0), '#f7c948'),
      mk(t.tF, t.e, !long, 'Entrée ' + fmt.p(t.e, 0), '#4fc3f7', long ? 'arrowUp' : 'arrowDown'),
      mk(x[0], x[1], long, (x[2] > 0 ? 'Objectif ' : x[2] < 0 ? 'Stop ' : 'Fin de délai ') + fmt.p(x[1], 0), x[2] > 0 ? UP : x[2] < 0 ? DN : '#b0b3bf', 'circle')];
  }
  if (evState.gen) {                       // replay d'un trade quelconque (onglet Stratégie Bollinger…)
    const g = evState.gen, long = g.side > 0, bar = (t) => Math.floor(t / D.TF[S.tf]) * D.TF[S.tf];
    if (g.markers) return g.markers.map(m => Object.assign({}, m, { time: bar(m.time) })).sort((x, y) => x.time - y.time);
    return [{ time: bar(g.tIn), position: long ? 'belowBar' : 'aboveBar', color: '#4fc3f7', shape: long ? 'arrowUp' : 'arrowDown', text: (long ? 'Achat ' : 'Vente ') + fmt.p(g.entry) },
      { time: bar(g.tOut), position: long ? 'aboveBar' : 'belowBar', color: g.pnl >= 0 ? UP : DN, shape: 'circle', text: 'Sortie ' + fmt.p(g.exit) + (g.R !== undefined ? ` (${g.R >= 0 ? '+' : ''}${g.R.toFixed(2)} R)` : '') }];
  }
  const e = evState.ev, up = evState.dir === 'up';
  return [
    { time: e.t, position: up ? 'belowBar' : 'aboveBar', color: '#f7c948', shape: up ? 'arrowUp' : 'arrowDown', text: 'X ' + fmt.p(e.X, 0) },
    { time: e.tHit, position: up ? 'aboveBar' : 'belowBar', color: up ? UP : DN, shape: 'circle', text: (up ? '+' : '−') + evState.N + ' %' }
  ];
}
function clearEvent() {
  evState = null;
  if (fibBackup) { Object.assign(S.fib, fibBackup); fibBackup = null; }   // remet le réglage Fibonacci d'avant le replay (pas de save() : rien n'est écrasé)
  evLines.forEach(l => { try { candleSeries.removePriceLine(l); } catch (e) { } });
  evLines = [];
  const b = $('#evBack'); if (b) b.hidden = true;
}
async function showEvent(ev, tf, N, dir) {
  stopLive(); T.ver++; clearEvent(); banner('Chargement du mouvement…');
  S.sym = 'BTCUSDT'; S.market = 'spot'; S.tf = tf;
  $('#sym').value = S.sym; syncMarketBtn();
  $$('#tfs button').forEach(b => b.classList.toggle('on', b.dataset.tf === tf));
  const ts = D.TF[tf], before = 160, after = 40;
  const total = Math.min(6000, Math.round((ev.tHit - ev.t) / ts) + before + after + 5);
  try { T.cs = await D.klinesMany('BTCUSDT', tf, total, 'spot', (ev.tHit + after * ts) * 1000); }
  catch (e) { banner('Chargement impossible : ' + e.message); return; }
  T.der = null; evState = { ev, N, dir }; rebuild();
  const up = dir === 'up', tol = N / 3;
  evLines.push(candleSeries.createPriceLine({ price: ev.X, color: '#e0e0e0', lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: 'X' }));
  evLines.push(candleSeries.createPriceLine({ price: ev.tgt, color: up ? UP : DN, lineWidth: 1, lineStyle: 0, axisLabelVisible: true, title: (up ? '+' : '−') + N + ' %' }));
  evLines.push(candleSeries.createPriceLine({ price: ev.X * (up ? 1 - tol / 100 : 1 + tol / 100), color: '#78909c', lineWidth: 1, lineStyle: 3, axisLabelVisible: true, title: 'tolérance' }));
  const iS = T.cs.findIndex(c => c.time === ev.t), iH = T.cs.findIndex(c => c.time === ev.tHit);
  if (iS >= 0 && iH >= 0) chart.timeScale().setVisibleLogicalRange({ from: Math.max(-5, iS - 50), to: iH + 25 });
  const hours = ev.bars * ts / 3600, dur = hours < 48 ? hours.toFixed(hours < 10 ? 1 : 0) + ' h' : (hours / 24).toFixed(1) + ' j';
  banner(`Replay ${up ? 'HAUSSE' : 'BAISSE'} de ${N} % (${tf}) : X = ${fmt.p(ev.X, 0)} le ${fmt.dt(ev.t * 1000)} UTC, cible ${fmt.p(ev.tgt, 0)} atteinte après ${ev.bars} bougies (${dur}). Excursion adverse maximale ${ev.adv.toFixed(2)} % pour une tolérance de ${tol.toFixed(2)} %. Le direct est coupé en mode replay.`);
  const b = $('#evBack'); if (b) b.hidden = false;
}

/* Replay d'une jambe Fibonacci étudiée : f = {tA,A,tB,B,tC,C,tD,D,rC,lr,gC,rD,le,gD}. La jambe A→B est posée en manuel,
   les extensions sont tracées depuis C (définition « 3 points » des études). */
async function showFib(f, tf, mult) {
  stopLive(); T.ver++; clearEvent(); banner('Chargement de la jambe…');
  S.sym = 'BTCUSDT'; S.market = 'spot'; S.tf = tf;
  $('#sym').value = S.sym; syncMarketBtn();
  $$('#tfs button').forEach(b => b.classList.toggle('on', b.dataset.tf === tf));
  const ts = D.TF[tf], before = 40, after = 40, first = Math.min(f.tA, f.tB);
  const total = Math.min(6000, Math.round((f.tD - first) / ts) + before + after + 5);
  try { T.cs = await D.klinesMany('BTCUSDT', tf, total, 'spot', (f.tD + after * ts) * 1000); }
  catch (e) { banner('Chargement impossible : ' + e.message); return; }
  const F = S.fib; fibBackup = { on: F.on, mode: F.mode, manual: F.manual, ext: F.ext, zz: F.zz };
  F.on = true; F.mode = 'manual'; F.ext = false; F.zz = false; F.manual = { A: { time: f.tA, price: f.A }, B: { time: f.tB, price: f.B }, sym: S.sym };
  T.der = null; evState = { fib: f }; rebuild();
  const up = f.B > f.A, leg = Math.abs(f.B - f.A), s = up ? 1 : -1;
  [1, 1.272, 1.618, 2, 2.618].forEach(e => evLines.push(candleSeries.createPriceLine({ price: f.C + s * leg * e, color: '#b39ddb', lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: 'ext ' + e })));
  const iA = T.cs.findIndex(c => c.time === f.tA), iD = T.cs.findIndex(c => c.time === f.tD);
  if (iA >= 0 && iD >= 0) chart.timeScale().setVisibleLogicalRange({ from: Math.max(-5, iA - 15), to: iD + 25 });
  banner(`Replay Fibonacci ${up ? 'HAUSSIER' : 'BAISSIER'} (${tf}, seuil ×${mult}) : A ${fmt.p(f.A, 0)} → B ${fmt.p(f.B, 0)} (${f.leg} %). Repli C = ${(f.rC * 100).toFixed(1)} % de la jambe, palier le plus proche ${f.lr} (écart ${f.gC} % du prix). Fin D = extension ${f.rD} depuis C, palier le plus proche ${f.le} (écart ${f.gD} % du prix). Le direct est coupé en mode replay.`);
  const b = $('#evBack'); if (b) b.hidden = false;
}

/* Replay d'un trade sur retracement (panneau « Fibos étudiés », mode trades). t = {s,tA,A,tB,B,tF,L,e,st,o}, q = numéro de règle, rule = « stop-objectif ».
   Le stop et l'objectif sont recalculés ici comme dans study/fib_trade.js. */
async function showFibTrade(t, tf, mult, lvl, q, rule, cost) {
  stopLive(); T.ver++; clearEvent(); banner('Chargement du trade…');
  S.sym = 'BTCUSDT'; S.market = 'spot'; S.tf = tf;
  $('#sym').value = S.sym; syncMarketBtn();
  $$('#tfs button').forEach(b => b.classList.toggle('on', b.dataset.tf === tf));
  const x = t.o[q]; if (!x) { banner('Cette règle n\'existe pas pour ce niveau (doublon).'); return; }
  const ts = D.TF[tf], before = 40, after = 30, first = Math.min(t.tA, t.tB), last = Math.max(x[0], t.tF);
  const total = Math.min(6000, Math.round((last - first) / ts) + before + after + 5);
  try { T.cs = await D.klinesMany('BTCUSDT', tf, total, 'spot', (last + after * ts) * 1000); }
  catch (e) { banner('Chargement impossible : ' + e.message); return; }
  const F = S.fib; fibBackup = { on: F.on, mode: F.mode, manual: F.manual, ext: F.ext, zz: F.zz };
  F.on = true; F.mode = 'manual'; F.ext = false; F.zz = false; F.manual = { A: { time: t.tA, price: t.A }, B: { time: t.tB, price: t.B }, sym: S.sym };
  const [sk, tk] = rule.split('-'), S0 = sk === 'nxt' ? t.st[0] : t.st[1], leg = Math.abs(t.B - t.A), risk = Math.abs(t.L - S0);
  const T0 = tk === 'B' ? t.B : tk === 'E127' ? t.B + t.s * leg * 0.272 : t.L + t.s * (tk === '1R' ? 1 : 2) * risk;
  T.der = null; evState = { trade: t, exit: x }; rebuild();
  evLines.push(candleSeries.createPriceLine({ price: t.L, color: '#4fc3f7', lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: 'entrée ' + lvl }));
  evLines.push(candleSeries.createPriceLine({ price: S0, color: DN, lineWidth: 1, lineStyle: 0, axisLabelVisible: true, title: 'stop' }));
  evLines.push(candleSeries.createPriceLine({ price: T0, color: UP, lineWidth: 1, lineStyle: 0, axisLabelVisible: true, title: 'objectif' }));
  const iA = T.cs.findIndex(c => c.time === t.tA), iX = T.cs.findIndex(c => c.time === x[0]);
  if (iA >= 0 && iX >= 0) chart.timeScale().setVisibleLogicalRange({ from: Math.max(-5, iA - 10), to: iX + 20 });
  const ret = 100 * t.s * (x[1] - t.e) / t.e, why = x[2] > 0 ? 'objectif atteint' : x[2] < 0 ? 'stop touché' : 'sortie à la clôture après le délai maximal';
  banner(`Replay TRADE ${t.s > 0 ? 'ACHAT' : 'VENTE'} sur retracement ${lvl} (${tf}, seuil ×${mult}, règle ${rule}) : jambe A ${fmt.p(t.A, 0)} → B ${fmt.p(t.B, 0)}, ordre limite à ${fmt.p(t.L, 0)} exécuté le ${fmt.dt(t.tF * 1000)} UTC, stop ${fmt.p(S0, 0)}, objectif ${fmt.p(T0, 0)}. Sortie : ${why} à ${fmt.p(x[1], 0)} le ${fmt.dt(x[0] * 1000)} UTC. Résultat brut ${ret >= 0 ? '+' : ''}${ret.toFixed(2)} %, net après ${cost} % de coûts : ${(ret - cost) >= 0 ? '+' : ''}${(ret - cost).toFixed(2)} %. Le direct est coupé en mode replay.`);
  const b = $('#evBack'); if (b) b.hidden = false;
}

/* Replay générique : tr = { sym, tf, market, tIn, tOut, side, entry, exit, sl, tp?, pnl?, R?, label? } (temps en secondes).
   Charge la période (150 bougies avant, 60 après), dessine entrée / stop / sortie ; tous les outils (Fibonacci, indicateurs…) restent utilisables. */
async function showTrade(tr) {
  stopLive(); T.ver++; clearEvent(); banner('Chargement du trade…');
  S.sym = tr.sym; S.market = tr.market || 'spot'; S.tf = tr.tf;
  const sel = $('#sym'); if (sel && ![...sel.options].some(o => o.value === tr.sym)) { const o = document.createElement('option'); o.value = o.textContent = tr.sym; sel.appendChild(o); } if (sel) sel.value = tr.sym;
  syncMarketBtn(); $$('#tfs button').forEach(b => b.classList.toggle('on', b.dataset.tf === tr.tf));
  const ts = D.TF[tr.tf], before = 150, after = 60, total = Math.min(6000, Math.round((tr.tOut - tr.tIn) / ts) + before + after + 5);
  try { T.cs = await D.klinesMany(tr.sym, tr.tf, total, S.market, (tr.tOut + after * ts) * 1000); } catch (e) { banner('Chargement impossible : ' + e.message); return; }
  if (tr.indicators) { Object.entries(tr.indicators).forEach(([id, P]) => { if (!REG.some(d => d.id === id)) return; S.params[id] = Object.assign({}, S.params[id] || {}, P); if (!S.active.includes(id)) S.active.push(id); }); save(); const ni = $('#nInd'); if (ni) ni.textContent = S.active.length; }
  T.der = null; evState = { gen: tr }; rebuild();
  const line = (price, color, style, title) => { if (Number.isFinite(price)) evLines.push(candleSeries.createPriceLine({ price, color, lineWidth: 1, lineStyle: style, axisLabelVisible: true, title })); };
  if (tr.lines) tr.lines.forEach(l => line(l.price, l.color, l.style || 0, l.title));
  else { line(tr.entry, '#4fc3f7', 2, 'entrée'); line(tr.sl, DN, 0, 'stop initial'); if (tr.tp) line(tr.tp, UP, 0, 'objectif'); line(tr.exit, tr.pnl >= 0 ? UP : DN, 2, 'sortie'); }
  const bar = (t) => Math.floor(t / ts) * ts, iA = T.cs.findIndex(c => c.time === bar(tr.tIn)), iX = T.cs.findIndex(c => c.time === bar(tr.tOut));
  if (iA >= 0) chart.timeScale().setVisibleLogicalRange({ from: Math.max(-5, iA - 60), to: (iX >= 0 ? iX : iA) + 25 });
  if (tr.text) banner(tr.text); else banner(`Replay ${tr.label || 'trade'} : ${tr.side > 0 ? 'ACHAT' : 'VENTE'} ${tr.sym} ${tr.tf} le ${fmt.dt(tr.tIn * 1000)} UTC à ${fmt.p(tr.entry)}, stop initial ${fmt.p(tr.sl)}, sortie le ${fmt.dt(tr.tOut * 1000)} UTC à ${fmt.p(tr.exit)}${tr.why ? ' (' + tr.why + ')' : ''}${tr.R !== undefined ? `, ${tr.R >= 0 ? '+' : ''}${tr.R.toFixed(2)} R` : ''}. Fibonacci, indicateurs et zones restent utilisables. Le direct est coupé : « Retour au direct » pour reprendre.`);
  const b = $('#evBack'); if (b) b.hidden = false;
}

/* ---------- Divers UI ---------- */
function banner(msg, ms) { const b = $('#banner'); b.hidden = !msg; b.textContent = msg || ''; if (msg && ms) setTimeout(() => { if (b.textContent === msg) b.hidden = true; }, ms); }
function syncMarketBtn() {
  const spotOnly = S.tf === '1s' || S.tf === '30s';
  $$('#mkt button').forEach(b => {
    b.classList.toggle('on', b.dataset.m === S.market);
    b.disabled = spotOnly && b.dataset.m === 'fut';
    if (b.dataset.m === 'fut') b.title = spotOnly ? 'Indisponible en 1s/30s : Binance fournit ces bougies via Spot.' : 'Perpétuel USDⓈ-M';
  });
}
function init() {
  ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT'].forEach(s => { const o = document.createElement('option'); o.value = o.textContent = s; $('#sym').appendChild(o); });
  if (!Array.from($('#sym').options).some(o => o.value === S.sym)) { const o = document.createElement('option'); o.value = o.textContent = S.sym; $('#sym').appendChild(o); }
  $('#sym').value = S.sym; $('#sym').onchange = (e) => { S.sym = e.target.value; save(); loadAll(true); };
  Object.keys(D.TF).forEach(tf => { const b = document.createElement('button'); b.textContent = tf; b.dataset.tf = tf; b.onclick = () => { S.tf = tf; if (S.tf === '1s' || S.tf === '30s') S.market = 'spot'; save(); syncTf(); syncMarketBtn(); loadAll(true); }; $('#tfs').appendChild(b); });
  const syncTf = () => {
    $$('#tfs button').forEach(b => b.classList.toggle('on', b.dataset.tf === S.tf));
    if (chart) chart.timeScale().applyOptions({ secondsVisible: S.tf === '1s' });
  }; syncTf();
  syncMarketBtn(); $$('#mkt button').forEach(b => b.onclick = () => { S.market = b.dataset.m; save(); syncMarketBtn(); loadAll(true); });
  $('#bInd').onclick = () => { const p = $('#indPanel'); p.hidden = !p.hidden; $('#fibPanel').hidden = true; if (!p.hidden) buildIndPanel(); };
  $('#indX').onclick = () => $('#indPanel').hidden = true; $('#indQ').oninput = buildIndPanel;
  $('#indAll').onclick = () => { chart.priceScale('right').applyOptions({ autoScale: true }); const q = ($('#indQ').value || '').toLowerCase(); REG.forEach(d => { if (q && !(d.name + ' ' + d.group + ' ' + d.id).toLowerCase().includes(q)) return; if (!S.active.includes(d.id)) S.active.push(d.id); }); save(); buildIndPanel(); rebuild(); };
  $('#bHideInd').onclick = () => { S.hideInd = !S.hideInd; save(); syncHide(); chart.priceScale('right').applyOptions({ autoScale: true }); rebuild(); };
  syncHide();
  $('#bHideFib').onclick = () => { S.hideFib = !S.hideFib; save(); syncHideDraw(); updateFib(); if (window.PROJ) window.PROJ.update(); };
  $('#bHideZones').onclick = () => { S.hideZones = !S.hideZones; save(); syncHideDraw(); if (window.ZONES) window.ZONES.update(); };
  syncHideDraw();
  $('#indNone').onclick = () => { chart.priceScale('right').applyOptions({ autoScale: true }); S.active = []; save(); buildIndPanel(); rebuild(); };
  $('#bFib').onclick = () => { const p = $('#fibPanel'); p.hidden = !p.hidden; $('#indPanel').hidden = true; };
  $('#fibX').onclick = () => $('#fibPanel').hidden = true;
  const F = S.fib; syncFibUI();
  const fchg = () => { F.on = $('#fibOn').checked; F.mode = $('#fibMode').value; F.mult = +$('#fibMult').value || 3; F.back = Math.max(0, +$('#fibBack').value | 0); F.count = Math.min(30, Math.max(1, +$('#fibCount').value | 0 || 1)); F.ext = $('#fibExt').checked; F.zz = $('#fibZz').checked; save(); updateFib(); if (window.PROJ) window.PROJ.update(); };
  ['fibOn', 'fibMode', 'fibMult', 'fibCount', 'fibBack', 'fibExt', 'fibZz'].forEach(id => $('#' + id).onchange = fchg);
  $('#fibPick').onclick = () => { if (S.hideFib) { S.hideFib = false; save(); syncHideDraw(); } T.picking = 1; F.on = true; $('#fibOn').checked = true; $('#fibHelp').textContent = 'Clique le point A (début de la jambe) sur le graphique.'; chartEl.style.cursor = 'crosshair'; };
  $('#bExp').onclick = exportCsv;
  $$('#tabs button').forEach(b => b.onclick = () => { $$('#tabs button').forEach(x => x.classList.toggle('on', x === b)); $$('.tab').forEach(t => t.classList.toggle('on', t.id === 'tab-' + b.dataset.t)); if (window.TABS) window.TABS.show(b.dataset.t); setTimeout(layoutLabels, 50); });
  createChartObj();
  syncTf(); // Affiche les secondes lorsque le timeframe 1s est sélectionné.
  // Le mode léger ne masque plus aucune partie de l'interface : il limite uniquement
  // les flux secondaires au démarrage. Les flux détaillés peuvent être activés à la demande.
  loadAll(true);
}
function syncFibUI() { const F = S.fib; $('#fibOn').checked = F.on; $('#fibMode').value = F.mode; $('#fibMult').value = F.mult; $('#fibBack').value = F.back; $('#fibCount').value = F.count; $('#fibExt').checked = F.ext; $('#fibZz').checked = F.zz; }
/* utilisé par app_keys.js (annuler / rétablir, Échap, Suppr) */
function syncUI() { syncFibUI(); buildIndPanel(); $('#nInd').textContent = S.active.length; }
function cancelPick() { const was = !!T.picking; T.picking = 0; if (chartEl) chartEl.style.cursor = ''; const h = $('#fibHelp'); if (h && was) h.textContent = 'Placement annulé.'; return was; }
function clearManualFib() { const F = S.fib; if (!F.manual) return false; F.manual = null; if (F.mode === 'manual') F.mode = 'auto'; $('#fibMode').value = F.mode; save(); updateFib(); return true; }
let botLns = [];
/* marqueurs des trades du bot, ajoutés aux marqueurs du graphique */
/* prix affiché en direct (dernière clôture du graphique, mise à jour par le flux) */
function livePrice() { const cs = T.cs; return cs && cs.length ? cs[cs.length - 1].close : null; }
function setBotMarkers(a) { botMk = a || []; if (markersApi) markersApi.setMarkers(lastMk.concat(evMarkerList(), botMk).sort((x, y) => x.time - y.time)); }
/* déplace le graphique principal dans host (onglet Portefeuille) ; null le ramène à sa place */
function moveChart(host) { if (!chartEl) return; if (!chartHome) chartHome = chartEl.parentElement; const to = host || chartHome; if (to && chartEl.parentElement !== to) to.appendChild(chartEl); }
/* lignes de prix du bot (entrée, TP, SL) sur le graphique principal ; list vide = effacer */
function botLines(list) { botLns.forEach(l => { try { candleSeries.removePriceLine(l); } catch (e) { } }); botLns = []; if (!candleSeries) return; (list || []).forEach(o => botLns.push(candleSeries.createPriceLine({ price: o.price, color: o.color, lineWidth: 2, lineStyle: o.style || 0, axisLabelVisible: true, title: o.title }))); }
window.CORE = { botLines, livePrice, setBotMarkers, moveChart, syncUI, cancelPick, clearManualFib, replaying: () => !!evState, S, T, fmt, cls, save, banner, rebuild, loadAll, loadDer, enableFullFeeds, REG, showEvent, showFib, showFibTrade, showTrade, clearEvent, makeX, zigzagFor, chart: () => chart, series: () => candleSeries, activeDefs, paramsOf, stopLive, startLive };
window.addEventListener('load', init);
