/* Onglets : carnet, flux, dérivés, options, macro, corrélations, sources, dock du graphique. */
'use strict';
(function () {
const { S, T, fmt, cls, save, banner } = window.CORE;
const I = window.IND, D = window.DATA, LW = window.LightweightCharts;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const nn = (v) => v !== null && v !== undefined && !Number.isNaN(v);
const UP = '#26a69a', DN = '#ef5350';
let cur = 'chart', dockTab = 'book';

/* ---------- Aides ---------- */
function ctx2d(el, h) {
  const dpr = window.devicePixelRatio || 1, w = el.clientWidth || 400; h = h || +el.dataset.h || +el.getAttribute('height') || 200; el.dataset.h = h;
  el.style.height = h + 'px'; el.width = Math.round(w * dpr); el.height = Math.round(h * dpr);
  const c = el.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); return { c, w, h };
}
const minis = {};
function mini(id) {
  const el = $('#' + id); if (!el) return null;
  if (!minis[id]) {
    const ch = LW.createChart(el, { autoSize: true, layout: { background: { type: 'solid', color: '#1c2030' }, textColor: '#9aa0ae', fontSize: 11 }, grid: { vertLines: { color: '#232838' }, horzLines: { color: '#232838' } }, rightPriceScale: { borderColor: '#2a2e39' }, timeScale: { borderColor: '#2a2e39', timeVisible: true, secondsVisible: false }, crosshair: { mode: 0 }, localization: { timeFormatter: (t) => new Date(t * 1000).toISOString().replace('T', ' ').slice(0, 16) } });
    minis[id] = { ch, s: {} };
  }
  return minis[id];
}
function miniSeries(m, key, type, opt) {
  if (!m.s[key]) m.s[key] = m.ch.addSeries(type, Object.assign({ priceLineVisible: false }, opt || {}));
  return m.s[key];
}
function kpi(l, v, s, c) { return `<div class="kpi"><div class="l">${l}</div><div class="v ${c || ''}">${v}</div><div class="s">${s || ''}</div></div>`; }
const sortedBook = (() => { let memo = { t: -1, at: 0, v: null }; return () => { const b = T.book; if (!b) return null; if (memo.t === T.bookT && Date.now() - memo.at < 200) return memo.v; const bids = [...b.bids.entries()].sort((x, y) => y[0] - x[0]), asks = [...b.asks.entries()].sort((x, y) => x[0] - y[0]); memo = { t: T.bookT, at: Date.now(), v: { bids, asks } }; return memo.v; }; })();
const last = (a) => a && a.length ? a[a.length - 1] : null;

/* ---------- Dock du graphique ---------- */
function ladderHtml(n, big) {
  const bk = sortedBook(); if (!bk) return '<div class="mut" style="padding:8px">Carnet en synchronisation…</div>';
  const A = bk.asks.slice(0, n), B = bk.bids.slice(0, n); let ca = 0, cb = 0;
  const ac = A.map(x => (ca += x[1])), bc = B.map(x => (cb += x[1])), mx = Math.max(ca, cb) || 1;
  const dp = Math.abs(B[0][0]) >= 1000 ? 1 : 2, mid = (A[0][0] + B[0][0]) / 2;
  const row = (cls, p, q, c) => `<div class="r ${cls}"><i style="width:${(100 * c / mx).toFixed(1)}%"></i><span>${fmt.p(p, dp)}</span><span>${fmt.n(q, q < 10 ? 3 : 1)}</span><span>${fmt.n(c, c < 10 ? 2 : 1)}</span></div>`;
  const m = I.bookMetrics(B, A, 10, 10);
  return `<div class="ladder"><div class="hd"><span>Prix</span><span>Taille</span><span>Cumul</span></div>` +
    A.map((x, i) => row('a', x[0], x[1], ac[i])).reverse().join('') +
    `<div class="mid"><b>${fmt.p(mid, dp)}</b><span class="mut">spread ${m.spreadBps.toFixed(2)} pb</span></div>` +
    B.map((x, i) => row('b', x[0], x[1], bc[i])).join('') +
    `<div class="imb" title="Déséquilibre sur 10 niveaux"><i style="width:${(50 + 50 * m.imbN).toFixed(1)}%"></i></div><div class="mut" style="font-size:11px">Déséquilibre 10 niveaux ${(100 * m.imbN).toFixed(1)} % · L1 ${(100 * m.imbL1).toFixed(1)} %</div></div>`;
}
function tapeHtml(list, n) {
  return list.slice(0, n).map(t => `<div class="r ${t.sell ? 's' : 'bu'} ${t.p * t.q > 250000 ? 'big' : ''}"><span>${fmt.t(t.t)}</span><span>${fmt.p(t.p)}</span><span>${fmt.n(t.q, 4)}</span></div>`).join('');
}
function dockRender() {
  const el = $('#dockBody'); if (!el || cur !== 'chart') return;
  if (dockTab === 'book') el.innerHTML = ladderHtml(14);
  else if (dockTab === 'trades') el.innerHTML = `<div class="tape" style="max-height:none">${tapeHtml(T.trades, 80)}</div>`;
  else {
    const cs = T.cs, c = last(cs), tk = T.tick, m = T.mark, d = T.der;
    const k = [['Dernier', fmt.p(c && c.close)], ['24 h', tk ? fmt.pct(tk.pct) : '—'], ['Haut 24 h', tk ? fmt.p(tk.high) : '—'], ['Bas 24 h', tk ? fmt.p(tk.low) : '—'], ['Volume 24 h', tk ? fmt.k(tk.quote) + ' $' : '—'],
      ['Mark', m ? fmt.p(m.mark) : '—'], ['Index', m ? fmt.p(m.index) : '—'], ['Premium', m ? ((m.mark / m.index - 1) * 1e4).toFixed(2) + ' pb' : '—'], ['Funding (direct)', m ? m.funding.toFixed(4) + ' %' : '—'],
      ['Funding annualisé', m ? (m.funding * 3 * 365).toFixed(1) + ' %' : '—'], ['Prochain funding', m ? countdown(m.next) : '—'],
      ['OI (USD)', d && last(d.oi) ? fmt.k(last(d.oi).value) : '—'], ['L/S comptes', d && last(d.lsr) ? last(d.lsr).value.toFixed(3) : '—'], ['Taker ratio', d && last(d.taker) ? last(d.taker).value.toFixed(3) : '—'],
      ['Δ CVD direct', fmt.n(T.cvdLive, 2)], ['Trades/s (10 s)', fmt.n(flowWin(10).n / 10, 1)]];
    el.innerHTML = '<table class="t">' + k.map(x => `<tr><td class="mut">${x[0]}</td><td class="num">${x[1]}</td></tr>`).join('') + '</table>';
  }
}
function countdown(ts) { const s = Math.max(0, Math.floor((ts - Date.now()) / 1000)); return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function flowWin(sec) {
  const now = Math.floor(Date.now() / 1000), r = { buy: 0, sell: 0, n: 0 };
  for (let i = T.flow.length - 1; i >= 0; i--) { const f = T.flow[i]; if (f.sec < now - sec) break; r.buy += f.buy; r.sell += f.sell; r.n += f.n; }
  return r;
}

/* ---------- Onglet Carnet ---------- */
let depthR = 0.5;
function bookTab() {
  const bk = sortedBook();
  $('#bkState').textContent = bk ? '· ' + (T.ws && T.ws.synced ? 'synchronisé' : 'sync…') + ' · ' + bk.bids.length + '/' + bk.asks.length + ' niveaux' : '· en attente';
  $('#ladder').innerHTML = ladderHtml(24);
  if (!bk) return;
  const m = I.bookMetrics(bk.bids, bk.asks, 10, 10), mid = m.mid;
  const km = [['Mid', fmt.p(mid, 2)], ['Spread', fmt.p(m.spread, 2) + ' (' + m.spreadBps.toFixed(2) + ' pb)'], ['Microprix', fmt.p(m.microprice, 2) + ' (' + ((m.microprice / mid - 1) * 1e4).toFixed(2) + ' pb)'],
    ['Imbalance L1', (100 * m.imbL1).toFixed(1) + ' %'], ['Imbalance 10 niv.', (100 * m.imbN).toFixed(1) + ' %'], ['Profondeur ±10 pb bids', fmt.n(m.depthBid, 2) + ' ' + S.sym.replace('USDT', '')], ['Profondeur ±10 pb asks', fmt.n(m.depthAsk, 2)], ['Imbalance ±10 pb', (100 * m.imbBand).toFixed(1) + ' %']];
  const b50 = I.bookMetrics(bk.bids, bk.asks, 50, 50); km.push(['Imbalance ±50 pb', (100 * b50.imbBand).toFixed(1) + ' %']);
  $('#bkMetrics').innerHTML = '<table class="t">' + km.map(x => `<tr><td class="mut">${x[0]}</td><td class="num">${x[1]}</td></tr>`).join('') + '</table>';
  $('#bkSlip').innerHTML = '<table class="t"><tr><th>Taille</th><th>Achat (pb)</th><th>Vente (pb)</th></tr>' + [1e4, 1e5, 1e6, 5e6].map(u => {
    const b = I.slippage(bk.asks, u, mid), s = I.slippage(bk.bids, u, mid), f = (r) => r ? (r.bps.toFixed(2) + (r.filled ? '' : ' (partiel)')) : '—';
    return `<tr><td>${fmt.k(u)} $</td><td class="num">${f(b)}</td><td class="num">${f(s)}</td></tr>`;
  }).join('') + '</table>';
  const k = +$('#wallK').value || 8, wa = I.findWalls(bk.asks.slice(0, 300), k), wb = I.findWalls(bk.bids.slice(0, 300), k);
  $('#bkWalls').innerHTML = '<table class="t"><tr><th>Côté</th><th>Prix</th><th>Taille</th><th>Dist.</th></tr>' +
    wa.map(w => `<tr><td class="dn">Ask</td><td class="num">${fmt.p(w[0], 1)}</td><td class="num">${fmt.n(w[1], 2)}</td><td class="num">${((w[0] / mid - 1) * 1e4).toFixed(1)} pb</td></tr>`).join('') +
    wb.map(w => `<tr><td class="up">Bid</td><td class="num">${fmt.p(w[0], 1)}</td><td class="num">${fmt.n(w[1], 2)}</td><td class="num">${((w[0] / mid - 1) * 1e4).toFixed(1)} pb</td></tr>`).join('') + '</table>';
  drawDepth(bk, mid); drawHeat();
}
function drawDepth(bk, mid) {
  const { c, w, h } = ctx2d($('#depthCv'), 300), lo = mid * (1 - depthR / 100), hi = mid * (1 + depthR / 100);
  let cb = 0, ca = 0; const B = [], A = [];
  bk.bids.forEach(([p, q]) => { cb += q; if (p >= lo) B.push([p, cb]); }); bk.asks.forEach(([p, q]) => { ca += q; if (p <= hi) A.push([p, ca]); });
  const mx = Math.max(B.length ? B[B.length - 1][1] : 0, A.length ? A[A.length - 1][1] : 0) || 1, X = (p) => (p - lo) / (hi - lo) * (w - 50) + 4, Y = (v) => h - 20 - v / mx * (h - 34);
  const area = (pts, col, base) => {
    c.beginPath(); c.moveTo(X(pts[0][0]), Y(0)); pts.forEach((p, i) => { if (i) c.lineTo(X(p[0]), Y(pts[i - 1][1])); c.lineTo(X(p[0]), Y(p[1])); }); c.lineTo(X(pts[pts.length - 1][0]), Y(0)); c.closePath();
    c.fillStyle = col + '40'; c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke();
  };
  if (B.length) area(B, UP); if (A.length) area(A, DN);
  c.strokeStyle = '#555'; c.beginPath(); c.moveTo(X(mid), 4); c.lineTo(X(mid), h - 20); c.stroke();
  c.fillStyle = '#9aa0ae'; c.font = '11px system-ui'; c.textAlign = 'center';
  [lo, mid, hi].forEach(p => c.fillText(fmt.p(p, 0), Math.min(w - 30, Math.max(24, X(p))), h - 6));
  c.textAlign = 'right'; c.fillText(fmt.n(mx, 1), w - 4, 12);
}
const snapTimer = setInterval(() => {
  const bk = sortedBook(); if (!bk || !bk.bids.length || !bk.asks.length) return;
  T.snaps.push({ t: Date.now(), mid: (bk.bids[0][0] + bk.asks[0][0]) / 2, bids: bk.bids.slice(0, 250), asks: bk.asks.slice(0, 250) });
  if (T.snaps.length > 900) T.snaps.shift();
}, 1000);
function drawHeat() {
  const { c, w, h } = ctx2d($('#heatCv'), 260), sn = T.snaps; if (sn.length < 3) { c.fillStyle = '#9aa0ae'; c.fillText('Accumulation des snapshots du carnet (1 par seconde)…', 10, 20); return; }
  const mid = sn[sn.length - 1].mid, band = 0.0012, lo = mid * (1 - band), hi = mid * (1 + band), Y = (p) => h - 14 - (p - lo) / (hi - lo) * (h - 20), cw = (w - 56) / Math.max(sn.length, 120);
  let mx = 0; sn.forEach(s => { s.bids.concat(s.asks).forEach(([p, q]) => { if (p >= lo && p <= hi) mx = Math.max(mx, q); }); });
  const rowH = Math.max(1.5, (h - 20) / 80);
  sn.forEach((s, i) => {
    const x = 4 + i * cw;
    const draw = (arr) => arr.forEach(([p, q]) => { if (p < lo || p > hi) return; const v = Math.min(1, Math.sqrt(q / (mx * 0.6))); c.fillStyle = `rgba(${Math.round(80 + 175 * v)},${Math.round(40 + 190 * v * v)},${Math.round(120 - 90 * v)},${0.15 + 0.85 * v})`; c.fillRect(x, Y(p) - rowH / 2, cw + 0.5, rowH); });
    draw(s.bids); draw(s.asks);
  });
  c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); sn.forEach((s, i) => { const x = 4 + i * cw + cw / 2, y = Y(Math.min(hi, Math.max(lo, s.mid))); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
  c.fillStyle = '#9aa0ae'; c.font = '11px system-ui'; c.textAlign = 'right'; [lo, mid, hi].forEach(p => c.fillText(fmt.p(p, 0), w - 2, Y(p) + 4));
  $('#hmInfo').textContent = `· ${sn.length} s · ±${(band * 100).toFixed(2)} % · intensité max ${fmt.n(mx, 1)}`;
}

/* ---------- Onglet Flux ---------- */
function flowTab() {
  $('#tapeBig').innerHTML = tapeHtml(T.trades, 90);
  $('#bigTrades').innerHTML = T.bigTrades.length ? T.bigTrades.slice(0, 80).map(t => `<div class="r ${t.sell ? 's' : 'bu'}"><span>${fmt.t(t.t)}</span><span>${t.sell ? 'VENTE' : 'ACHAT'} ${fmt.n(t.q, 2)}</span><span>${fmt.k(t.usd)} $</span></div>`).join('') : '<div class="mut">Aucun trade au-dessus du seuil pour l\'instant.</div>';
  $('#flowStats').innerHTML = '<table class="t"><tr><th>Fenêtre</th><th>Achats</th><th>Ventes</th><th>Delta</th><th>Ratio</th><th>Trades</th></tr>' + [10, 60, 300, 900].map(s => {
    const f = flowWin(s), d = f.buy - f.sell; return `<tr><td>${s >= 60 ? s / 60 + ' min' : s + ' s'}</td><td class="num up">${fmt.n(f.buy, 2)}</td><td class="num dn">${fmt.n(f.sell, 2)}</td><td class="num ${cls(d)}">${fmt.n(d, 2)}</td><td class="num">${f.sell > 0 ? (f.buy / f.sell).toFixed(2) : '—'}</td><td class="num">${f.n}</td></tr>`; }).join('') + '</table>';
  const now = Date.now(); if (now - (flowTab.t || 0) > 2000) { flowTab.t = now; flowChart(); }
}
function flowChart() {
  const m = mini('flowChart'); if (!m || !T.cs.length) return;
  const cs = T.cs.slice(-400), dl = cs.map(c => 2 * c.tbv - c.volume); let s = 0; const cvd = dl.map(x => (s += x));
  const h = miniSeries(m, 'd', LW.HistogramSeries, { priceScaleId: 'left', lastValueVisible: false }), l = miniSeries(m, 'c', LW.LineSeries, { color: '#42a5f5', lineWidth: 2 });
  m.ch.priceScale('left').applyOptions({ visible: true, scaleMargins: { top: 0.6, bottom: 0 } });
  h.setData(cs.map((c, i) => ({ time: c.time, value: dl[i], color: dl[i] >= 0 ? UP : DN }))); l.setData(cs.map((c, i) => ({ time: c.time, value: cvd[i] })));
}

/* ---------- Onglet Dérivés ---------- */
let xch = {}, xchT = 0;
async function loadX() { if (Date.now() - xchT < 25000) return; xchT = Date.now(); xch = await D.otherExchanges(S.sym); derTab(); }
function derTab() {
  const d = T.der, m = T.mark, c = last(T.cs); if (!c) return;
  const oi = d && d.oi, oiL = last(oi), oiP = oi && oi.length > 24 ? oi[oi.length - 25] : (oi && oi[0]);
  const price24 = T.cs.length > 1 ? c.close : null;
  const kp = [];
  kp.push(kpi('Mark / index', m ? fmt.p(m.mark) : '—', m ? 'index ' + fmt.p(m.index) : ''));
  kp.push(kpi('Premium perp', m ? ((m.mark / m.index - 1) * 1e4).toFixed(2) + ' pb' : '—', 'mark vs index', m ? cls(m.mark - m.index) : ''));
  kp.push(kpi('Funding direct', m ? m.funding.toFixed(4) + ' %' : '—', m ? 'annualisé ' + (m.funding * 3 * 365).toFixed(1) + ' % · dans ' + countdown(m.next) : '', m ? cls(m.funding) : ''));
  kp.push(kpi('Open interest', oiL ? fmt.k(oiL.value) + ' $' : '—', oiP && oiL ? 'Δ ' + fmt.pct(100 * (oiL.value / oiP.value - 1)) + ' sur ' + Math.min(24, oi.length - 1) + ' pér.' : '', oiP && oiL ? cls(oiL.value - oiP.value) : ''));
  kp.push(kpi('Long/short comptes', d && last(d.lsr) ? last(d.lsr).value.toFixed(3) : '—', d && last(d.lsr) ? (100 * last(d.lsr).long).toFixed(1) + ' % long' : ''));
  kp.push(kpi('Top traders (positions)', d && last(d.topPos) ? last(d.topPos).value.toFixed(3) : '—', d && last(d.topAcc) ? 'comptes ' + last(d.topAcc).value.toFixed(3) : ''));
  kp.push(kpi('Taker buy/sell', d && last(d.taker) ? last(d.taker).value.toFixed(3) : '—', 'période ' + (d ? d.period : '')));
  kp.push(kpi('Basis', d && last(d.basis) ? last(d.basis).value.toFixed(3) + ' %' : '—', 'perp vs index'));
  // heuristique prix / OI / funding (partie 4 de V6)
  let heur = '—', hs = '';
  if (oiL && oiP && m) {
    const pr = T.cs.length > 24 ? c.close / T.cs[T.cs.length - 25].close - 1 : 0, oc = oiL.value / oiP.value - 1, f = m.funding;
    const t = pr > 0 && oc > 0 ? (f > 0 ? 'Hausse forte (prix↑ OI↑ funding+)' : 'Hausse sans excès de levier (funding ≤ 0)') : pr < 0 && oc > 0 ? (f < 0 ? 'Baisse forte (prix↓ OI↑ funding−)' : 'Shorts qui entrent, funding encore +') : pr > 0 && oc < 0 ? 'Rebond par fermeture de shorts' : pr < 0 && oc < 0 ? 'Baisse par fermeture de longs (capitulation)' : 'Neutre';
    heur = t; hs = 'heuristique prix/OI/funding, 24 pér.';
  }
  kp.push(kpi('Lecture combinée', `<span style="font-size:13px">${heur}</span>`, hs));
  $('#derCards').innerHTML = kp.join('');
  if (d) {
    let m1 = mini('chFund'), s1 = miniSeries(m1, 'v', LW.HistogramSeries, { lastValueVisible: true }); s1.setData(d.funding.map(x => ({ time: x.time, value: x.value, color: x.value >= 0 ? UP : DN })));
    let m2 = mini('chOi'), s2 = miniSeries(m2, 'v', LW.AreaSeries, { lineColor: '#42a5f5', topColor: '#42a5f566', bottomColor: '#42a5f505' }); s2.setData(d.oi.map(x => ({ time: x.time, value: x.value })));
    let m3 = mini('chLsr'); [['g', d.lsr, '#f7c948'], ['a', d.topAcc, '#42a5f5'], ['p', d.topPos, '#ab47bc']].forEach(([k, arr, col]) => miniSeries(m3, k, LW.LineSeries, { color: col, lineWidth: 1.5 }).setData(arr.map(x => ({ time: x.time, value: x.value }))));
    let m4 = mini('chTaker'); miniSeries(m4, 't', LW.LineSeries, { color: '#26c6da', lineWidth: 1.5 }).setData(d.taker.map(x => ({ time: x.time, value: x.value })));
    const bs = miniSeries(m4, 'b', LW.LineSeries, { color: '#9ccc65', lineWidth: 1.5, priceScaleId: 'left' }); m4.ch.priceScale('left').applyOptions({ visible: true }); bs.setData(d.basis.map(x => ({ time: x.time, value: x.value })));
  }
  // exchanges
  const rows = [], bPx = c.close;
  rows.push(['Binance perp', bPx, T.mark ? T.mark.funding : null, oiL ? oiL.value : null, null]);
  Object.entries(xch).forEach(([n, v]) => rows.push([n, v.price, v.funding, v.oiUsd, v.err]));
  $('#xch').innerHTML = '<table class="t"><tr><th>Exchange</th><th>Prix</th><th>vs Binance</th><th>Funding %</th><th>OI (USD)</th></tr>' + rows.map(r => r[4] ? `<tr><td>${r[0]}</td><td colspan="4" class="dn">${r[4]}</td></tr>` : `<tr><td>${r[0]}</td><td class="num">${fmt.p(r[1])}</td><td class="num ${cls(r[1] - bPx)}">${r[0] === 'Binance perp' ? '—' : ((r[1] / bPx - 1) * 1e4).toFixed(1) + ' pb'}</td><td class="num ${cls(r[2])}">${nn(r[2]) ? r[2].toFixed(4) : '—'}</td><td class="num">${nn(r[3]) ? fmt.k(r[3]) : '—'}</td></tr>`).join('') + '</table>' +
    '<div class="mut" style="font-size:11px;margin-top:4px">Les prix Coinbase (USD) et Binance spot permettent le premium Coinbase ; les écarts de funding servent aux signaux d\'arbitrage.</div>';
  liqRender();
}
function liqRender() {
  const all = $('#liqAll').checked, list = T.liqs.filter(l => all || l.sym === S.sym), cut = Date.now() - 15 * 60000;
  const w = list.filter(l => l.t >= cut), longs = w.filter(l => l.side === 'SELL').reduce((s, l) => s + l.usd, 0), shorts = w.filter(l => l.side === 'BUY').reduce((s, l) => s + l.usd, 0);
  $('#liqSum').innerHTML = `<div class="mut">15 dernières minutes : <span class="dn">longs liquidés ${fmt.k(longs)} $</span> · <span class="up">shorts liquidés ${fmt.k(shorts)} $</span> · ${w.length} ordres</div>`;
  $('#liqFeed').innerHTML = list.slice(0, 80).map(l => `<div class="r ${l.side === 'SELL' ? 's' : 'bu'}"><span>${fmt.t(l.t)}</span><span>${l.sym} ${l.side === 'SELL' ? 'long liq.' : 'short liq.'}</span><span>${fmt.k(l.usd)} $</span></div>`).join('') || '<div class="mut">Aucune liquidation reçue (flux !forceOrder@arr, Perp uniquement).</div>';
}

/* ---------- Onglet Options ---------- */
let OPT = null;
function barChart(el, items, opt) {
  const { c, w, h } = ctx2d(el, opt && opt.h), n = items.length; if (!n) { c.fillStyle = '#9aa0ae'; c.fillText('Pas de données', 10, 20); return; }
  const mx = Math.max(...items.map(i => Math.abs(i.y))) || 1, signed = items.some(i => i.y < 0), zero = signed ? (h - 24) / 2 + 4 : h - 20, scale = signed ? (h - 40) / 2 / mx : (h - 34) / mx, bw = (w - 20) / n;
  items.forEach((it, i) => { c.fillStyle = it.color || (it.y >= 0 ? UP : DN); const hh = it.y * scale; c.fillRect(10 + i * bw, hh >= 0 ? zero - hh : zero, Math.max(1, bw - 1), Math.abs(hh)); });
  c.strokeStyle = '#444'; c.beginPath(); c.moveTo(10, zero); c.lineTo(w - 10, zero); c.stroke();
  c.fillStyle = '#9aa0ae'; c.font = '10px system-ui'; c.textAlign = 'center'; const step = Math.max(1, Math.ceil(n / 12));
  items.forEach((it, i) => { if (i % step === 0) c.fillText(it.x, 10 + i * bw + bw / 2, h - 5); });
  if (opt && opt.mark !== undefined) { const i = items.findIndex(it => it.xv >= opt.mark); if (i >= 0) { c.strokeStyle = '#f7c948'; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(10 + i * bw, 4); c.lineTo(10 + i * bw, h - 16); c.stroke(); c.setLineDash([]); c.fillStyle = '#f7c948'; c.fillText('spot', 10 + i * bw, 12); } }
}
async function optTab() {
  const cur = $('#optCur').value; $('#optInfo').textContent = 'chargement…';
  try {
    const [opts, dv] = await Promise.all([D.deribitOptions(cur), D.dvol(cur, 30).catch(() => [])]);
    OPT = { opts, dv, cur }; renderOpt(); $('#optInfo').textContent = `${opts.length} options · ${fmt.t(Date.now())} UTC`;
  } catch (e) { $('#optInfo').textContent = 'erreur : ' + e.message; }
}
function expStats(list, S0) {
  const calls = list.filter(o => o.call), puts = list.filter(o => !o.call), T0 = list[0].T;
  const atmK = list.reduce((m, o) => Math.abs(o.strike - S0) < Math.abs(m - S0) ? o.strike : m, list[0].strike), atm = list.filter(o => o.strike === atmK && o.iv > 0);
  const atmIv = atm.length ? atm.reduce((s, o) => s + o.iv, 0) / atm.length : null;
  const dl = (o) => { const g = I.bsGreeks(S0, o.strike, o.T, o.iv, o.call); return g ? g.delta : null; };
  const near = (arr, tgt) => arr.filter(o => o.iv > 0 && nn(dl(o))).reduce((m, o) => !m || Math.abs(dl(o) - tgt) < Math.abs(dl(m) - tgt) ? o : m, null);
  const p25 = near(puts, -0.25), c25 = near(calls, 0.25);
  return { oiC: calls.reduce((s, o) => s + o.oi, 0), oiP: puts.reduce((s, o) => s + o.oi, 0), vC: calls.reduce((s, o) => s + o.vol, 0), vP: puts.reduce((s, o) => s + o.vol, 0), maxPain: I.maxPain(list), atmIv, skew: p25 && c25 ? 100 * (p25.iv - c25.iv) : null, T: T0 };
}
function renderOpt() {
  if (!OPT) return; const { opts, dv, cur } = OPT, S0 = opts.length ? opts[0].S : 0;
  const exps = [...new Set(opts.map(o => o.exp))].sort((a, b) => a - b), by = {}; exps.forEach(e => by[e] = opts.filter(o => o.exp === e));
  const st = exps.map(e => Object.assign({ exp: e, label: by[e][0].expLabel }, expStats(by[e], S0)));
  const oiC = st.reduce((s, x) => s + x.oiC, 0), oiP = st.reduce((s, x) => s + x.oiP, 0), vC = st.reduce((s, x) => s + x.vC, 0), vP = st.reduce((s, x) => s + x.vP, 0);
  let gexNet = 0; opts.forEach(o => { const g = I.bsGreeks(o.S, o.strike, o.T, o.iv, o.call); if (g) gexNet += (o.call ? 1 : -1) * g.gamma * o.oi * o.S * o.S * 0.01; });
  $('#optCards').innerHTML = [kpi('Spot (sous-jacent)', fmt.p(S0, 0), cur), kpi('OI total', fmt.n(oiC + oiP, 0) + ' ' + cur, fmt.k((oiC + oiP) * S0) + ' $'), kpi('Put/call (OI)', (oiP / oiC).toFixed(3), 'volume ' + (vP / vC).toFixed(3)),
    kpi('DVOL', dv.length ? dv[dv.length - 1].close.toFixed(1) : '—', dv.length > 24 ? 'Δ24h ' + (dv[dv.length - 1].close - dv[dv.length - 25].close).toFixed(1) : ''), kpi('GEX net (convention calls +)', fmt.k(gexNet) + ' $', 'par 1 % de mouvement', cls(gexNet)),
    kpi('Max pain (1ère échéance)', st[0] ? fmt.p(st[0].maxPain, 0) : '—', st[0] ? st[0].label : '')].join('');
  $('#optTable').innerHTML = '<table class="t"><tr><th>Échéance</th><th>Jours</th><th>OI calls</th><th>OI puts</th><th>P/C</th><th>Max pain</th><th>IV ATM</th><th>Skew 25Δ</th></tr>' + st.slice(0, 14).map(x => `<tr><td>${x.label}</td><td class="num">${(x.T * 365).toFixed(1)}</td><td class="num">${fmt.n(x.oiC, 0)}</td><td class="num">${fmt.n(x.oiP, 0)}</td><td class="num">${(x.oiP / x.oiC).toFixed(2)}</td><td class="num">${fmt.p(x.maxPain, 0)}</td><td class="num">${nn(x.atmIv) ? (100 * x.atmIv).toFixed(1) + ' %' : '—'}</td><td class="num ${cls(-x.skew)}">${nn(x.skew) ? x.skew.toFixed(1) : '—'}</td></tr>`).join('') + '</table><div class="mut" style="font-size:11px">Skew 25Δ = IV(put 25Δ) − IV(call 25Δ), delta Black-Scholes avec l\'IV de marque. Positif = les puts sont plus chers.</div>';
  if (dv.length) { const m = mini('chDvol'); miniSeries(m, 'v', LW.LineSeries, { color: '#f7c948', lineWidth: 2 }).setData(dv.map(x => ({ time: x.time, value: x.close }))); }
  const tt = st.filter(x => nn(x.atmIv) && x.T > 0.002); const { c, w, h } = ctx2d($('#termCv'), 170);
  if (tt.length > 1) {
    const mxT = Math.max(...tt.map(x => x.T)), ivs = tt.map(x => 100 * x.atmIv), lo = Math.min(...ivs) - 2, hi = Math.max(...ivs) + 2, X = (t) => 36 + Math.sqrt(t / mxT) * (w - 50), Y = (v) => h - 20 - (v - lo) / (hi - lo) * (h - 32);
    c.strokeStyle = '#42a5f5'; c.lineWidth = 2; c.beginPath(); tt.forEach((x, i) => { const px = X(x.T), py = Y(100 * x.atmIv); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke();
    c.fillStyle = '#9aa0ae'; c.font = '10px system-ui'; c.textAlign = 'center'; tt.forEach(x => { c.beginPath(); c.arc(X(x.T), Y(100 * x.atmIv), 3, 0, 7); c.fillStyle = '#42a5f5'; c.fill(); c.fillStyle = '#9aa0ae'; c.fillText((x.T * 365).toFixed(0) + 'j', X(x.T), h - 6); });
    c.textAlign = 'left'; c.fillText(hi.toFixed(0) + ' %', 2, 12); c.fillText(lo.toFixed(0) + ' %', 2, h - 22);
  }
  const sel = $('#optExp'), prev = sel.value; sel.innerHTML = '<option value="all">Toutes</option>' + exps.map((e, i) => `<option value="${e}">${by[e][0].expLabel}</option>`).join(''); if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
  renderStrikes();
}
function renderStrikes() {
  if (!OPT) return; const v = $('#optExp').value, S0 = OPT.opts[0].S, list = OPT.opts.filter(o => (v === 'all' || o.exp === +v) && o.strike > S0 * 0.7 && o.strike < S0 * 1.3);
  const ks = [...new Set(list.map(o => o.strike))].sort((a, b) => a - b), oi = {}, gx = {}; ks.forEach(k => { oi[k] = { c: 0, p: 0 }; gx[k] = 0; });
  list.forEach(o => { oi[o.strike][o.call ? 'c' : 'p'] += o.oi; const g = I.bsGreeks(o.S, o.strike, o.T, o.iv, o.call); if (g) gx[o.strike] += (o.call ? 1 : -1) * g.gamma * o.oi * o.S * o.S * 0.01; });
  barChart($('#oiCv'), ks.map(k => ({ x: fmt.k(k), xv: k, y: oi[k].c + oi[k].p, color: oi[k].c >= oi[k].p ? UP : DN })), { h: 240, mark: S0 });
  barChart($('#gexCv'), ks.map(k => ({ x: fmt.k(k), xv: k, y: gx[k] })), { h: 240, mark: S0 });
  const tot = ks.reduce((s, k) => s + gx[k], 0), flip = ks.find((k, i) => i > 0 && Math.sign(gx[k]) !== Math.sign(gx[ks[i - 1]]));
  $('#gexInfo').textContent = `GEX net ${fmt.k(tot)} $ · bascule de signe vers ${flip ? fmt.p(flip, 0) : '—'} · convention simplifiée (dealers longs calls, courts puts) : à valider avant usage.`;
}

/* ---------- Onglet Macro ---------- */
const FRED = [['DGS10', 'Taux US 10 ans (%)'], ['DGS2', 'Taux US 2 ans (%)'], ['T10Y2Y', 'Courbe 10 ans − 2 ans'], ['DFII10', 'Taux réel 10 ans (%)'], ['BAMLH0A0HYM2', 'Spread high yield'], ['T10YIE', 'Point mort inflation 10 ans'],
  ['DTWEXBGS', 'Dollar pondéré large (≠ DXY)'], ['VIXCLS', 'VIX'], ['SP500', 'S&P 500'], ['NASDAQ100', 'Nasdaq-100'], ['WALCL', 'Bilan Fed (M$)'], ['WTREGEN', 'TGA (M$)'], ['RRPONTSYD', 'Reverse repo (Md$)'], ['M2SL', 'M2 (Md$)'], ['NFCI', 'Conditions financières Chicago'], ['STLFSI4', 'Stress financier St. Louis'], ['DEXKOUS', 'USD/KRW']];
const MACRO = {};
function spark(el, pts) {
  const { c, w, h } = ctx2d(el, 36), v = pts.map(p => p.value), lo = Math.min(...v), hi = Math.max(...v); c.strokeStyle = '#42a5f5'; c.lineWidth = 1.3; c.beginPath();
  v.forEach((x, i) => { const px = i / (v.length - 1) * (w - 2) + 1, py = h - 3 - (x - lo) / ((hi - lo) || 1) * (h - 6); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke();
}
async function macroTab() {
  const key = ($('#fredKey').value || '').trim(); S.fredKey = key; save();
  $('#macroInfo').textContent = 'chargement…'; let ok = 0, ko = 0;
  D.fearGreed(365).then(fg => { const m = mini('chFng'); miniSeries(m, 'v', LW.AreaSeries, { lineColor: '#f7c948', topColor: '#f7c94855', bottomColor: '#f7c94805' }).setData(fg.map(x => ({ time: x.time, value: x.value }))); const l = fg[fg.length - 1]; $('#chFng').title = l.label; macroInfoFng(l); }).catch(() => { });
  premiumRefresh();
  const mc = window.MACRO_CACHE;
  if (!key && !(mc && mc.fred && Object.keys(mc.fred).length)) { $('#macroInfo').textContent = 'Pas de données macro : lance mettre_a_jour_macro.bat (voir GUIDE_MACRO.md). Le navigateur ne peut pas appeler FRED directement.'; return; }
  await Promise.all(FRED.map(async ([id]) => { try { MACRO[id] = await D.fred(id, key, 500); ok++; } catch (e) { MACRO[id] = null; ko++; } }));
  D.cboeVix().then(v => { MACRO.CBOE_VIX = v; }).catch(() => { });
  $('#macroInfo').textContent = `${ok} séries chargées, ${ko} en échec` + (mc ? ` (fichier macro_data.js du ${mc.updated.slice(0, 16).replace('T', ' ')} UTC ; relance mettre_a_jour_macro.bat pour l'actualiser)` : ' (appel direct : probablement bloqué par le navigateur, voir GUIDE_MACRO.md)') + '.';
  const cards = FRED.map(([id, name]) => { const s = MACRO[id]; if (!s || s.length < 2) return `<div class="kpi"><div class="l">${name}</div><div class="v mut">—</div><div class="s">${id} indisponible</div></div>`; const a = s[s.length - 1], b = s[s.length - 2]; return `<div class="kpi"><div class="l">${name} · ${id}</div><div class="v">${fmt.n(a.value, Math.abs(a.value) < 100 ? 2 : 0)}</div><div class="s ${cls(a.value - b.value)}">${fmt.pct(100 * (a.value / b.value - 1))} · ${new Date(a.time * 1000).toISOString().slice(0, 10)}</div><canvas data-sp="${id}" height="36"></canvas></div>`; });
  const w = MACRO.WALCL, t = MACRO.WTREGEN, r = MACRO.RRPONTSYD;
  if (w && t && r) { const nl = w[w.length - 1].value / 1000 - t[t.length - 1].value / 1000 - r[r.length - 1].value; cards.push(kpi('Liquidité nette (Md$)', fmt.n(nl, 0), 'WALCL − TGA − RRP (unités converties : à vérifier)')); }
  $('#macroCards').innerHTML = cards.join(''); $$('canvas[data-sp]').forEach(cv => { const s = MACRO[cv.dataset.sp]; if (s) spark(cv, s.slice(-120)); });
  premiumRefresh();
}
function macroInfoFng(l) { const el = $('#premBox'); el.dataset.fng = `Fear & Greed : <b>${l.value}</b> (${l.label})`; }
async function premiumRefresh() {
  try {
    const base = S.sym.replace('USDT', ''), [cb, bn] = await Promise.all([D.jget(`https://api.exchange.coinbase.com/products/${base}-USD/ticker`), D.jget(`https://api.binance.com/api/v3/ticker/price?symbol=${S.sym}`)]);
    D.setStatus('Coinbase ticker', { ok: true }); const prem = (+cb.price / +bn.price - 1) * 1e4; let kim = '<span class="mut">taux USD/KRW absent (clé FRED requise : série DEXKOUS)</span>';
    try {
      const up = await D.jget(`https://api.upbit.com/v1/ticker?markets=KRW-${base}`), krw = MACRO.DEXKOUS && last(MACRO.DEXKOUS);
      if (krw) { const k = (up[0].trade_price / krw.value / +bn.price - 1) * 100; kim = `Kimchi premium <b class="${cls(k)}">${k.toFixed(2)} %</b> <span class="mut">(Upbit ${fmt.n(up[0].trade_price, 0)} KRW, taux ${krw.value.toFixed(1)}, J−1)</span>`; }
    } catch (e) { kim += ' <span class="dn">Upbit injoignable</span>'; }
    $('#premBox').innerHTML = `<div class="kpi" style="margin-bottom:6px"><div class="l">Premium Coinbase (USD) vs Binance spot (USDT)</div><div class="v ${cls(prem)}">${prem.toFixed(2)} pb</div><div class="s">Coinbase ${fmt.p(+cb.price)} · Binance ${fmt.p(+bn.price)}</div></div><div>${kim}</div><div style="margin-top:6px">${$('#premBox').dataset.fng || ''}</div>`;
  } catch (e) { $('#premBox').innerHTML = '<span class="dn">Prix Coinbase/Binance indisponibles : ' + e.message + '</span>'; }
}

/* ---------- Onglet Corrélations ---------- */
const SYMS = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT'];
async function corrTab() {
  $('#corrInfo').textContent = 'chargement des 5 symboles…'; const w = +$('#corrW').value || 48;
  try {
    const data = {}; await Promise.all(SYMS.map(async s => { data[s] = await D.klinesMany(s, S.tf, 1000, 'spot'); }));
    const times = data[S.sym].map(c => c.time), maps = {}; SYMS.forEach(s => { maps[s] = new Map(data[s].map(c => [c.time, c.close])); });
    const common = times.filter(t => SYMS.every(s => maps[s].has(t))), R = {};
    SYMS.forEach(s => { const cl = common.map(t => maps[s].get(t)); R[s] = I.logret(cl); });
    const others = SYMS.filter(s => s !== S.sym), m = mini('chCorr'), cols = ['#f7c948', '#42a5f5', '#ab47bc', '#26c6da'];
    others.forEach((s, k) => { const rc = I.rollingCorr(R[S.sym], R[s], w); miniSeries(m, s, LW.LineSeries, { color: cols[k], lineWidth: 1.5, title: s.replace('USDT', '') }).setData(common.map((t, i) => nn(rc[i]) ? { time: t, value: rc[i] } : null).filter(Boolean)); });
    const heat = (v) => { const a = Math.abs(v); return `rgba(${v >= 0 ? '38,166,154' : '239,83,80'},${(0.15 + 0.7 * a).toFixed(2)})`; };
    $('#corrMat').innerHTML = '<table class="t"><tr><th></th>' + SYMS.map(s => `<th>${s.replace('USDT', '')}</th>`).join('') + '</tr>' + SYMS.map(a => `<tr><td>${a.replace('USDT', '')}</td>` + SYMS.map(b => { const v = I.pearson(R[a], R[b]); return `<td><span class="heat num" style="background:${heat(v)}">${v.toFixed(2)}</span></td>`; }).join('') + '</tr>').join('') + '</table>';
    const lags = [-3, -2, -1, 0, 1, 2, 3];
    $('#corrLag').innerHTML = '<table class="t"><tr><th></th>' + lags.map(k => `<th>k=${k}</th>`).join('') + '</tr>' + others.map(s => '<tr><td>' + s.replace('USDT', '') + '</td>' + lags.map(k => {
      const a = [], b = []; for (let i = 0; i < R[s].length; i++) { const j = i - k; if (j >= 1 && j < R[s].length && i >= 1) { a.push(R[S.sym][i]); b.push(R[s][j]); } }
      const v = I.pearson(a, b); return `<td><span class="heat num" style="background:${heat(v)}">${nn(v) ? v.toFixed(2) : '—'}</span></td>`; }).join('') + '</tr>').join('') + '</table>' + macroCorr();
    $('#corrInfo').textContent = `${common.length} bougies communes (${S.tf}), rendements log, spot.`;
  } catch (e) { $('#corrInfo').textContent = 'erreur : ' + e.message; }
}
function macroCorr() {
  const ids = ['SP500', 'NASDAQ100', 'VIXCLS', 'DTWEXBGS', 'DGS10', 'DFII10']; if (!ids.some(i => MACRO[i])) return '<div class="mut" style="margin-top:8px">Corrélation BTC / macro : charge d\'abord les séries FRED (onglet Macro).</div>';
  return '<h3>BTC vs macro (variations quotidiennes sur les dates FRED, 250 derniers points)</h3><div class="mut" id="mcorr">calcul…</div>';
}
async function macroCorrCompute() {
  const el = $('#mcorr'); if (!el) return;
  try {
    const bt = await D.klinesMany('BTCUSDT', '1d', 1000, 'spot'), px = new Map(bt.map(c => [c.time, c.close])), rows = [];
    ['SP500', 'NASDAQ100', 'VIXCLS', 'DTWEXBGS', 'DGS10', 'DFII10'].forEach(id => {
      const s = MACRO[id]; if (!s) return; const pts = s.filter(p => px.has(p.time)).slice(-250), a = [], b = [];
      for (let i = 1; i < pts.length; i++) { a.push(Math.log(px.get(pts[i].time) / px.get(pts[i - 1].time))); b.push(id === 'DGS10' || id === 'DFII10' ? pts[i].value - pts[i - 1].value : Math.log(pts[i].value / pts[i - 1].value)); }
      rows.push([id, I.pearson(a, b), a.length]);
    });
    el.outerHTML = '<table class="t"><tr><th>Série</th><th>Corrélation</th><th>n</th></tr>' + rows.map(r => `<tr><td>${r[0]}</td><td class="num ${cls(r[1])}">${nn(r[1]) ? r[1].toFixed(2) : '—'}</td><td class="num">${r[2]}</td></tr>`).join('') + '</table>';
  } catch (e) { el.textContent = 'erreur : ' + e.message; }
}

/* ---------- Onglet Sources ---------- */
let srcT = 0;
function srcTab() {
  const rows = Object.entries(D.STATUS).sort((a, b) => a[0].localeCompare(b[0]));
  $('#srcTable').innerHTML = '<table class="t"><tr><th>Source</th><th>État</th><th>Latence</th><th>Appels</th><th>Dernier appel</th><th>Erreur</th></tr>' + rows.map(([n, s]) => `<tr><td>${n}</td><td class="${s.ok ? 'ok' : 'bad'}">${s.ok ? 'OK' : 'ÉCHEC'}</td><td class="num">${nn(s.ms) ? s.ms + ' ms' : '—'}</td><td class="num">${s.n || ''}</td><td class="num">${fmt.t(s.t)}</td><td class="mut">${s.err || ''}</td></tr>`).join('') + '</table>' +
    '<div class="mut" style="margin-top:8px">Vérifié depuis cette machine : <code>/fapi/v1/allForceOrders</code> renvoie 404 (route retirée par Binance) ; les liquidations passent par le flux WebSocket <code>!forceOrder@arr</code>.</div>';
}

/* ---------- Orchestration ---------- */
function show(t) {
  // En mode Top 100, on garde toute la navigation visible et on active les flux
  // lourds uniquement quand l'utilisateur ouvre Carnet, Flux ou Dérivés.
  if ((t === 'book' || t === 'flow' || t === 'deriv') && window.APP_LITE && CORE.enableFullFeeds) CORE.enableFullFeeds();
  cur = t;
  if (t === 'deriv') { if (CORE.loadDer) CORE.loadDer(); derTab(); loadX(); }
  if (t === 'opt' && !OPT) optTab();
  if (t === 'macro') { $('#fredKey').value = S.fredKey || ''; if (!show.macro) { show.macro = 1; macroTab(); } }
  if (t === 'corr' && !show.corr) { show.corr = 1; corrTab().then(macroCorrCompute); }
  if (t === 'src') srcTab();
  if (t === 'book' || t === 'flow') tick();
}
let tk = 0;
function tick() {
  const now = Date.now(); if (now - tk < 250) return; tk = now;
  try {
    if (cur === 'chart') dockRender();
    else if (cur === 'book') bookTab();
    else if (cur === 'flow') flowTab();
    else if (cur === 'deriv') { if (now - (tick.d || 0) > 2000) { tick.d = now; derTab(); } }
    else if (cur === 'src' && now - srcT > 1000) { srcT = now; srcTab(); }
  } catch (e) { console.warn(e); }
}
$$('#dock .dtabs button').forEach(b => b.onclick = () => { if ((b.dataset.d === 'book' || b.dataset.d === 'trades') && window.APP_LITE && CORE.enableFullFeeds) CORE.enableFullFeeds(); dockTab = b.dataset.d; $$('#dock .dtabs button').forEach(x => x.classList.toggle('on', x === b)); dockRender(); });
$$('#depthRange button').forEach(b => b.onclick = () => { depthR = +b.dataset.r; $$('#depthRange button').forEach(x => x.classList.toggle('on', x === b)); });
$('#optGo').onclick = () => { OPT = null; optTab(); }; $('#optCur').onchange = () => { OPT = null; optTab(); }; $('#optExp').onchange = renderStrikes;
$('#macroGo').onclick = () => { show.macro = 1; macroTab(); }; $('#corrGo').onclick = () => corrTab().then(macroCorrCompute); $('#liqAll').onchange = liqRender;

window.TABS = {
  show, tick,
  onSymbol() { xchT = 0; OPT = null; show.corr = 0; Object.values(minis).forEach(m => { try { Object.values(m.s).forEach(s => m.ch.removeSeries(s)); } catch (e) { } m.s = {}; }); if (cur === 'deriv') { derTab(); loadX(); } if (cur === 'corr') { show.corr = 1; corrTab(); } },
  onDer() { if (cur === 'deriv') derTab(); }
};
})();
