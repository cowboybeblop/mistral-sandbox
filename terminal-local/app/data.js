/* Couche de données : REST + WebSocket Binance, Bybit, OKX, Hyperliquid, Deribit, Coinbase, alternative.me, FRED.
   Chaque appel passe par track() qui alimente l'onglet « Sources » (statut, latence, dernière réponse). */
(function (root) {
'use strict';
const TF = { '1s': 1, '30s': 30, '1m': 60, '3m': 180, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '2h': 7200, '4h': 14400, '1d': 86400 };
const PERIODS = ['5m', '15m', '30m', '1h', '2h', '4h', '1d'];   // périodes acceptées par /futures/data/*
const FAPI = 'https://fapi.binance.com', SPOT = 'https://api.binance.com';
const STATUS = {};   // nom -> {ok, ms, t, err, n}
const listeners = new Set();
function onStatus(f) { listeners.add(f); }
function setStatus(name, o) { STATUS[name] = Object.assign({}, STATUS[name], o, { t: Date.now() }); listeners.forEach(f => { try { f(name, STATUS[name]); } catch (e) { } }); }

async function track(name, fn) {
  const t0 = performance.now();
  try {
    const r = await fn();
    setStatus(name, { ok: true, ms: Math.round(performance.now() - t0), err: '', n: (STATUS[name] && STATUS[name].n || 0) + 1 });
    return r;
  } catch (e) {
    setStatus(name, { ok: false, ms: Math.round(performance.now() - t0), err: String(e.message || e).slice(0, 140) });
    throw e;
  }
}
async function jget(url, opt, tries = 3) {
  let last;
  for (let k = 0; k < tries; k++) {
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
      const r = await fetch(url, Object.assign({ signal: ctl.signal }, opt || {}));
      clearTimeout(to);
      if (r.status === 429 || r.status === 418 || r.status >= 500) { last = new Error('HTTP ' + r.status); await new Promise(s => setTimeout(s, Math.min(1000 * 2 ** k, 8000))); continue; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const txt = await r.text();
      try { return JSON.parse(txt); } catch (e) { return txt; }
    } catch (e) { last = e; if (String(e.message).startsWith('HTTP 4')) throw e; await new Promise(s => setTimeout(s, 500 * (k + 1))); }
  }
  throw last;
}
const num = (x) => x === null || x === undefined || x === '' ? null : +x;

/* ---------- Bougies ---------- */
function parseKlines(k) {
  return k.map(x => ({ time: Math.floor(x[0] / 1000), open: +x[1], high: +x[2], low: +x[3], close: +x[4], volume: +x[5], quote: +x[7], trades: x[8], tbv: +x[9] }));
}
async function klines(sym, tf, limit, endTime, market) {
  const base = market === 'spot' ? SPOT + '/api/v3/klines' : FAPI + '/fapi/v1/klines';
  const q = `?symbol=${sym}&interval=${tf}&limit=${Math.min(limit, 1000)}` + (endTime ? `&endTime=${endTime}` : '');
  return track('Bougies ' + (market === 'spot' ? 'spot' : 'futures'), async () => parseKlines(await jget(base + q)));
}
async function klinesMany(sym, tf, total, market, endTime) {
  let out = [], end = endTime || null;
  while (out.length < total) {
    const part = await klines(sym, tf, Math.min(1000, total - out.length), end, market);
    if (!part.length) break;
    out = part.concat(out); end = part[0].time * 1000 - 1;
    if (part.length < 2) break;
  }
  return out;
}

/* Construit des bougies 30s exactes à partir des 1s klines Spot Binance.
   Aucun OHLC n'est inventé : chaque bougie agrège les 1s réellement reçues. */
function aggregate1sTo30s(rows) {
  const groups = new Map();
  rows.slice().sort((a, b) => a.time - b.time).forEach(c => {
    const time = Math.floor(c.time / 30) * 30; let g = groups.get(time);
    if (!g) groups.set(time, g = { time, open: c.open, high: c.high, low: c.low, close: c.close, volume: 0, quote: 0, trades: 0, tbv: 0 });
    g.high = Math.max(g.high, c.high); g.low = Math.min(g.low, c.low); g.close = c.close;
    g.volume += c.volume || 0; g.quote += c.quote || 0; g.trades += c.trades || 0; g.tbv += c.tbv || 0;
  });
  const bars = [...groups.values()].sort((a, b) => a.time - b.time);
  const lastTime = bars.length ? bars[bars.length - 1].time : 0;
  const seed1s = lastTime ? rows.filter(c => Math.floor(c.time / 30) * 30 === lastTime) : [];
  return { bars, seed1s };
}

/* ---------- Dérivés Binance USDⓈ-M ---------- */
const dperiod = (tf) => PERIODS.includes(tf) ? tf : (TF[tf] < 300 ? '5m' : '1h');
async function futData(path, sym, tf, limit) {
  const p = dperiod(tf);
  return track('Binance ' + path, () => jget(`${FAPI}/futures/data/${path}?symbol=${sym}&period=${p}&limit=${limit || 500}`));
}
async function derivs(sym, tf) {
  const get = async (f) => { try { return await f(); } catch (e) { return []; } };
  const [fund, oi, lsr, topA, topP, taker, basis] = await Promise.all([
    get(() => track('Binance fundingRate', () => jget(`${FAPI}/fapi/v1/fundingRate?symbol=${sym}&limit=1000`))),
    get(() => futData('openInterestHist', sym, tf)),
    get(() => futData('globalLongShortAccountRatio', sym, tf)),
    get(() => futData('topLongShortAccountRatio', sym, tf)),
    get(() => futData('topLongShortPositionRatio', sym, tf)),
    get(() => futData('takerlongshortRatio', sym, tf)),
    get(() => track('Binance basis', () => jget(`${FAPI}/futures/data/basis?pair=${sym}&contractType=PERPETUAL&period=${dperiod(tf)}&limit=500`)))
  ]);
  const ts = (x) => Math.floor((x.timestamp || x.time || x.fundingTime) / 1000);
  return {
    period: dperiod(tf),
    funding: fund.map(x => ({ time: Math.floor(x.fundingTime / 1000), value: +x.fundingRate * 100 })),
    oi: oi.map(x => ({ time: ts(x), value: +x.sumOpenInterestValue, coins: +x.sumOpenInterest })),
    lsr: lsr.map(x => ({ time: ts(x), value: +x.longShortRatio, long: +x.longAccount, short: +x.shortAccount })),
    topAcc: topA.map(x => ({ time: ts(x), value: +x.longShortRatio })),
    topPos: topP.map(x => ({ time: ts(x), value: +x.longShortRatio })),
    taker: taker.map(x => ({ time: ts(x), value: +x.buySellRatio, buy: +x.buyVol, sell: +x.sellVol })),
    basis: basis.map(x => ({ time: ts(x), value: +x.basisRate * 100, abs: +x.basis }))
  };
}
async function premium(sym) { return track('Binance premiumIndex', () => jget(`${FAPI}/fapi/v1/premiumIndex?symbol=${sym}`)); }
async function ticker24(sym, market) {
  return track('Ticker 24h', () => jget(market === 'spot' ? `${SPOT}/api/v3/ticker/24hr?symbol=${sym}` : `${FAPI}/fapi/v1/ticker/24hr?symbol=${sym}`));
}
async function depthSnapshot(sym, market) {
  return track('Carnet snapshot', () => jget(market === 'spot' ? `${SPOT}/api/v3/depth?symbol=${sym}&limit=1000` : `${FAPI}/fapi/v1/depth?symbol=${sym}&limit=1000`));
}

/* ---------- Autres exchanges (comparaison funding / OI / prix) ---------- */
async function otherExchanges(sym) {
  const base = sym.replace('USDT', '');
  const out = {};
  const jobs = [
    ['Bybit', async () => { const j = await track('Bybit tickers', () => jget(`https://api.bybit.com/v5/market/tickers?category=linear&symbol=${sym}`)); const t = j.result.list[0]; return { price: +t.lastPrice, mark: +t.markPrice, funding: +t.fundingRate * 100, oiUsd: +t.openInterestValue, vol24: +t.turnover24h }; }],
    ['OKX', async () => {
      const id = `${base}-USDT-SWAP`;
      const [f, o, m] = await Promise.all([
        track('OKX funding', () => jget(`https://www.okx.com/api/v5/public/funding-rate?instId=${id}`)),
        track('OKX open-interest', () => jget(`https://www.okx.com/api/v5/public/open-interest?instType=SWAP&instId=${id}`)),
        track('OKX mark-price', () => jget(`https://www.okx.com/api/v5/public/mark-price?instType=SWAP&instId=${id}`))]);
      return { mark: +m.data[0].markPx, price: +m.data[0].markPx, funding: +f.data[0].fundingRate * 100, oiUsd: +o.data[0].oiUsd };
    }],
    ['Hyperliquid', async () => {
      const j = await track('Hyperliquid metaAndAssetCtxs', () => jget('https://api.hyperliquid.xyz/info', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'metaAndAssetCtxs' }) }));
      const i = j[0].universe.findIndex(u => u.name === base); if (i < 0) throw new Error('actif absent');
      const c = j[1][i]; return { price: +c.midPx || +c.markPx, mark: +c.markPx, funding: +c.funding * 100, oiUsd: +c.openInterest * +c.markPx, vol24: +c.dayNtlVlm };
    }],
    ['Coinbase (spot USD)', async () => { const j = await track('Coinbase ticker', () => jget(`https://api.exchange.coinbase.com/products/${base}-USD/ticker`)); return { price: +j.price }; }],
    ['Binance spot', async () => { const j = await track('Binance spot ticker', () => jget(`${SPOT}/api/v3/ticker/price?symbol=${sym}`)); return { price: +j.price }; }]
  ];
  await Promise.all(jobs.map(async ([n, f]) => { try { out[n] = await f(); } catch (e) { out[n] = { err: String(e.message || e) }; } }));
  return out;
}

/* ---------- Deribit ---------- */
const MONTHS = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
function parseInstrument(name) {
  const m = name.match(/^([A-Z]+)-(\d{1,2})([A-Z]{3})(\d{2})-(\d+)-([CP])$/); if (!m) return null;
  return { under: m[1], exp: Date.UTC(2000 + +m[4], MONTHS[m[3]], +m[2], 8), expLabel: m[2] + m[3] + m[4], strike: +m[5], call: m[6] === 'C' };
}
async function deribitOptions(cur) {
  const j = await track('Deribit options', () => jget(`https://www.deribit.com/api/v2/public/get_book_summary_by_currency?currency=${cur}&kind=option`));
  const now = Date.now(), out = [];
  j.result.forEach(r => {
    const p = parseInstrument(r.instrument_name); if (!p || p.exp <= now) return;
    out.push(Object.assign(p, { name: r.instrument_name, iv: num(r.mark_iv) / 100, oi: +r.open_interest, vol: +r.volume, S: +r.underlying_price, mark: +r.mark_price, T: (p.exp - now) / (365 * 864e5) }));
  });
  return out;
}
async function dvol(cur, days) {
  const now = Date.now();
  const j = await track('Deribit DVOL', () => jget(`https://www.deribit.com/api/v2/public/get_volatility_index_data?currency=${cur}&start_timestamp=${now - days * 864e5}&end_timestamp=${now}&resolution=3600`));
  return j.result.data.map(x => ({ time: Math.floor(x[0] / 1000), open: x[1], high: x[2], low: x[3], close: x[4] }));
}

/* ---------- Sentiment / macro ---------- */
async function fearGreed(n) { const j = await track('Fear & Greed', () => jget(`https://api.alternative.me/fng/?limit=${n || 365}`)); return j.data.map(x => ({ time: +x.timestamp, value: +x.value, label: x.value_classification })).reverse(); }
async function fred(id, key, n) {
  const mc = root.MACRO_CACHE && root.MACRO_CACHE.fred && root.MACRO_CACHE.fred[id];   // fichier macro_data.js (sync_macro.js) : le navigateur ne peut pas appeler FRED directement
  if (mc) return track('FRED ' + id + ' (fichier)', async () => mc.slice(-(n || 400)));
  const j = await track('FRED ' + id, () => jget(`https://api.stlouisfed.org/fred/series/observations?series_id=${id}&api_key=${key}&file_type=json&sort_order=desc&limit=${n || 400}`));
  return j.observations.filter(o => o.value !== '.').map(o => ({ time: Math.floor(Date.parse(o.date + 'T00:00:00Z') / 1000), value: +o.value })).reverse();
}
async function cboeVix() {
  if (root.MACRO_CACHE && root.MACRO_CACHE.vix) return track('Cboe VIX (fichier)', async () => root.MACRO_CACHE.vix);
  const t = await track('Cboe VIX csv', () => jget('https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX_History.csv'));
  if (typeof t !== 'string') throw new Error('réponse non CSV');
  return t.trim().split(/\r?\n/).slice(1).map(l => { const c = l.split(','); const d = c[0].split('/'); return { time: Math.floor(Date.UTC(+d[2], +d[0] - 1, +d[1]) / 1000), value: +c[4] }; }).filter(x => isFinite(x.value)).slice(-400);
}

/* ---------- WebSocket temps réel ---------- */
/* Gère : kline, aggTrade, carnet (snapshot + diffs), markPrice, liquidations (futures), ticker 24 h.
   handlers : {kline, trade, book, mark, liq, ticker, state} */
function live(sym, tf, market, h, options) {
  const s = sym.toLowerCase(), fut = market !== 'spot', opts = options || {}, is30 = tf === '30s';
  // Les 30s sont agrégées localement depuis les vraies bougies 1s Spot : Binance ne fournit pas d'intervalle natif 30s.
  const baseTf = is30 ? '1s' : tf;
  const mkt = [`${s}@kline_${baseTf}`], urls = [];
  if (!opts.light) {
    mkt.push(`${s}@aggTrade`, `${s}@ticker`);
    if (fut) mkt.push(`${s}@markPrice@1s`, '!forceOrder@arr');
  }
  if (fut) { urls.push('wss://fstream.binance.com/market/stream?streams=' + mkt.join('/')); if (!opts.light) urls.push('wss://fstream.binance.com/public/stream?streams=' + `${s}@depth@100ms`); }
  else urls.push('wss://stream.binance.com:9443/stream?streams=' + (opts.light ? mkt.join('/') : mkt.concat(`${s}@depth@100ms`).join('/')));

  // Agrégateur exact 30s : conserve les sous-bougies 1s par timestamp pour remplacer les mises à jour, pas les additionner.
  let bucket30 = null, seconds30 = new Map(), sentClose30 = false;
  if (is30) {
    (opts.seed1s || []).forEach(c => { const b = Math.floor(c.time / 30) * 30; if (bucket30 === null || b > bucket30) { bucket30 = b; seconds30 = new Map(); } if (b === bucket30) seconds30.set(c.time, c); });
  }
  const build30 = (time, closed) => {
    const a = [...seconds30.values()].sort((x, y) => x.time - y.time); if (!a.length) return null;
    return { t: time * 1000, o: a[0].open, h: Math.max(...a.map(x => x.high)), l: Math.min(...a.map(x => x.low)), c: a[a.length - 1].close,
      v: a.reduce((n, x) => n + (x.volume || 0), 0), q: a.reduce((n, x) => n + (x.quote || 0), 0),
      n: a.reduce((n, x) => n + (x.trades || 0), 0), V: a.reduce((n, x) => n + (x.tbv || 0), 0), x: !!closed };
  };
  const handleKline = (k) => {
    if (!is30) { h.kline && h.kline(k); return; }
    const sec = Math.floor(k.t / 1000), b = Math.floor(sec / 30) * 30;
    if (bucket30 !== null && b < bucket30) return;
    if (bucket30 !== null && b > bucket30) {
      if (!sentClose30) { const old = build30(bucket30, true); if (old) h.kline && h.kline(old); }
      seconds30 = new Map(); sentClose30 = false;
    }
    bucket30 = b;
    seconds30.set(sec, { time: sec, open: +k.o, high: +k.h, low: +k.l, close: +k.c, volume: +k.v || 0, quote: +k.q || 0, trades: +k.n || 0, tbv: +k.V || 0 });
    const closed = !!k.x && sec >= b + 29;
    const out = build30(b, closed); if (out) h.kline && h.kline(out);
    if (closed) sentClose30 = true;
  };
  let socks = [], closed = false, book = null, buffer = [], synced = false, lastU = 0, snapBusy = false;
  const name = 'WebSocket ' + (fut ? 'futures' : 'spot');

  function applyLevels(side, arr) { arr.forEach(([p, q]) => { const pp = +p, qq = +q; if (qq === 0) side.delete(pp); else side.set(pp, qq); }); }
  async function resync() {
    if (snapBusy) return; snapBusy = true; synced = false;
    try {
      const snap = await depthSnapshot(sym, market);
      book = { bids: new Map(), asks: new Map(), id: snap.lastUpdateId };
      applyLevels(book.bids, snap.bids); applyLevels(book.asks, snap.asks);
      // appliquer les diffs bufferisés : premier événement tel que U <= lastUpdateId+1 <= u
      let ok = false;
      for (const d of buffer) {
        if (d.u < snap.lastUpdateId) continue;
        if (!ok) { if (d.U <= snap.lastUpdateId + 1 && d.u >= snap.lastUpdateId + 1) ok = true; else continue; }
        applyLevels(book.bids, d.b); applyLevels(book.asks, d.a); lastU = d.u;
      }
      if (!ok && buffer.length) { /* aucun événement ne chevauche : on attend le prochain */ }
      if (!lastU) lastU = snap.lastUpdateId;
      buffer = []; synced = true;
    } catch (e) { setStatus('Carnet diffs', { ok: false, err: String(e.message) }); setTimeout(resync, 3000); }
    snapBusy = false;
  }
  function onDepth(d) {
    if (!synced) { buffer.push(d); if (buffer.length > 2000) buffer.shift(); if (!snapBusy) resync(); return; }
    if (d.u <= lastU) return;
    const broken = fut ? (d.pu !== undefined && d.pu !== lastU) : (d.U > lastU + 1);
    if (broken) { buffer = [d]; synced = false; resync(); return; }
    applyLevels(book.bids, d.b); applyLevels(book.asks, d.a); lastU = d.u;
    h.book && h.book(book, d.E);
  }
  function connect(url) {
    let ws = null, retry = 0, lastMsg = Date.now(), wd = null;
    const open = () => {
      if (closed) return; h.state && h.state('connexion…');
      ws = new WebSocket(url); socks.push(ws); lastMsg = Date.now();
      ws.onopen = () => { retry = 0; h.state && h.state('connecté'); setStatus(name, { ok: true, err: '' }); };
      ws.onmessage = (ev) => {
        lastMsg = Date.now();
        let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        const d = m.data, st = m.stream || ''; if (!d) return;
        if (st.includes('@kline')) handleKline(d.k);
        else if (st.includes('@aggTrade')) h.trade && h.trade({ t: d.T, p: +d.p, q: +d.q, sell: d.m, id: d.a });
        else if (st.includes('@depth')) onDepth(d);
        else if (st.includes('@markPrice')) h.mark && h.mark({ mark: +d.p, index: +d.i, funding: +d.r * 100, next: d.T });
        else if (st.includes('@ticker')) h.ticker && h.ticker({ last: +d.c, pct: +d.P, high: +d.h, low: +d.l, vol: +d.v, quote: +d.q });
        else if (st.includes('forceOrder')) { const o = d.o; h.liq && h.liq({ t: o.T, sym: o.s, side: o.S, p: +o.ap || +o.p, q: +o.z || +o.q, usd: (+o.ap || +o.p) * (+o.z || +o.q) }); }
      };
      ws.onerror = () => setStatus(name, { ok: false, err: 'erreur WebSocket' });
      ws.onclose = () => {
        clearInterval(wd); if (closed) return;
        h.state && h.state('reconnexion…'); setStatus(name, { ok: false, err: 'fermé, reconnexion' });
        synced = false; retry++; setTimeout(open, Math.min(1000 * 2 ** retry, 30000));
      };
      clearInterval(wd); wd = setInterval(() => { if (!closed && ws.readyState === 1 && Date.now() - lastMsg > 20000) { try { ws.close(); } catch (e) { } } }, 10000);   // silence = reconnexion (la connexion Binance dure 24 h max)
    };
    open();
  }
  urls.forEach(connect);
  return { close() { closed = true; socks.forEach(w => { try { w.close(); } catch (e) { } }); }, get synced() { return synced; } };
}

root.DATA = { TF, PERIODS, STATUS, onStatus, setStatus, track, jget, klines, klinesMany, aggregate1sTo30s, derivs, premium, ticker24, otherExchanges, deribitOptions, dvol, fearGreed, fred, cboeVix, live, parseInstrument };
})(window);
