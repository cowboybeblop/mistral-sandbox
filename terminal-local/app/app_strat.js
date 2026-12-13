/* Onglet « Stratégie Bollinger » : simulation de portefeuille de la continuation Bollinger, avec et sans le bot, et liste de tous les trades.
   Cliquer un trade le rejoue dans le graphique principal (Fibonacci, indicateurs, zones restent utilisables). Calculs : strat_engine.js ;
   prévisions du bot : bot_engine.js (prepareStudy, tactique swing, 80 voisins) dans des Web Workers. */
'use strict';
(function () {
  const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
  const CORE = window.CORE, D = window.DATA, ST = window.STRAT, LW = window.LightweightCharts; if (!CORE || !D || !ST || !window.BotEngineFactory) return;
  const KEY = 'strat_boll_v1', DEF = { syms: 'BTCUSDT,ETHUSDT', tfs: ['4h', '1h'], mult: 2.5, bars: 8000, market: 'spot', capital: 10000, risk: 1, lev: 5, maxPos: 4, cost: 0.05, filter: true, be: true, size: false };
  const cfg = Object.assign({}, DEF, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  const R = { busy: false, res: null, view: 'bot', sort: 'tIn', chart: null, s1: null, s2: null };
  const usd = (v) => (v >= 0 ? '' : '−') + Math.abs(v).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' $', pc = (v, d = 1) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(d).replace('.', ',') + ' %';
  const dt = (t) => new Date(t * 1000).toISOString().slice(0, 16).replace('T', ' '), fx = (v) => CORE.fmt.p(v), msg = (t) => { $('#stMsg').textContent = t; };
  function botWorker() {
    const src = 'var BotEngineFactory = ' + window.BotEngineFactory.toString() + ';\nself.onmessage = function (e) { try { var E = BotEngineFactory(); var st = E.prepareStudy(e.data.candles, e.data.cfg); self.postMessage({ ok: 1, ws: st.ws, mu: st.ens.mu }); } catch (err) { self.postMessage({ ok: 0, err: err.message }); } };';
    return new Worker(URL.createObjectURL(new Blob([src], { type: 'application/javascript' })));
  }
  const predict = (candles, tf) => new Promise((ok, ko) => { let w; try { w = botWorker(); } catch (e) { const E = window.BotEngineFactory(), st = E.prepareStudy(candles, { tf, K: 80, pool: 10000, tactic: 'swing', from: 3000 }); return ok({ ws: st.ws, mu: st.ens.mu }); }
    w.onmessage = (e) => { w.terminate(); e.data.ok ? ok(e.data) : ko(new Error(e.data.err)); }; w.onerror = (e) => { w.terminate(); ko(new Error(e.message || 'Worker')); };
    w.postMessage({ candles, cfg: { tf, K: 80, pool: 10000, tactic: 'swing', from: 3000 } }); });

  async function run() {
    if (R.busy) return; R.busy = true; $('#stRun').disabled = true; readUI();
    try {
      const syms = cfg.syms.split(/[,\s;]+/).map(s => s.trim().toUpperCase()).filter(Boolean), list = []; syms.forEach(s => cfg.tfs.forEach(tf => list.push({ sym: s, tf })));
      if (!list.length) throw new Error('choisis au moins un marché et un timeframe');
      let done = 0; const now = Date.now() / 1000;
      msg(`Téléchargement de ${list.length} marché(s)…`);
      for (const m of list) { m.candles = (await D.klinesMany(m.sym, m.tf, cfg.bars, cfg.market)).filter(c => c.time + D.TF[m.tf] <= now).map(c => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close, volume: c.volume, tbv: c.tbv })); if (m.candles.length < 3500) throw new Error(`${m.sym} ${m.tf} : historique trop court (${m.candles.length} bougies, il en faut 3 500)`); }
      msg(`Prévisions du bot (walk-forward, tactique swing) sur ${list.length} marché(s) en parallèle… cela peut prendre une minute.`);
      await Promise.all(list.map(async m => { m.bot = await predict(m.candles, D.TF[m.tf]); done++; msg(`Prévisions du bot : ${done} / ${list.length} marché(s) terminés…`); }));
      const cost = cfg.cost / 100, mk = (useBot) => list.map(m => ({ sym: m.sym, tf: m.tf, market: cfg.market, trades: ST.trades(m.candles, { mult: cfg.mult, cost, from: m.bot.ws, bot: m.bot, useBot }) }));
      const opt = { capital: cfg.capital, risk: cfg.risk, lev: cfg.lev, maxPos: cfg.maxPos, cost };
      R.res = { plain: ST.portfolio(mk({}), opt), bot: ST.portfolio(mk({ filter: cfg.filter, be: cfg.be, size: cfg.size }), opt), list: list.map(m => `${m.sym} ${m.tf}`) };
      msg(`Simulation terminée : ${R.res.list.join(', ')}. Période commune : à partir de la 3 000e bougie de chaque marché (le bot a besoin de cet historique), soit du ${dt(R.res.plain.stats.from)} au ${dt(R.res.plain.stats.to)}.`);
      render();
    } catch (e) { console.error(e); msg('Échec : ' + e.message); } finally { R.busy = false; $('#stRun').disabled = false; }
  }
  function kpis(nm, P, cls) {
    const s = P.stats, k = (l, v, sub, c) => `<div class="bt-kpi ${c || ''}"><span>${l}</span><b>${v}</b><small>${sub || ''}</small></div>`;
    return `<div class="st-col ${cls}"><h4>${nm}</h4><div class="st-kpis">` + k('Capital final', usd(s.capital), `départ ${usd(s.capital0)}`) + k('Résultat', pc(s.ret, 0), '', s.ret >= 0 ? 'up' : 'dn') + k('Pire baisse', pc(-s.maxDD, 0), 'depuis le plus haut', 'dn') +
      k('Trades', String(s.n), `${(s.win * 100).toFixed(0)} % gagnants${s.skipped ? ` · ${s.skipped} sautés (positions max)` : ''}`) + k('Espérance', (s.avgR >= 0 ? '+' : '') + s.avgR.toFixed(2) + ' R', `t ${s.t.toFixed(1)}`, s.avgR >= 0 ? 'up' : 'dn') + k('Profit factor', s.pf === Infinity ? '∞' : s.pf.toFixed(2), 'gains / pertes') + '</div></div>';
  }
  function render() {
    const P = R.res; if (!P) { $('#stOut').hidden = true; return; } $('#stOut').hidden = false;
    $('#stKpis').innerHTML = kpis('Sans bot', P.plain, 'plain') + kpis(`Avec bot (${[cfg.filter && 'filtre', cfg.be && 'protection', cfg.size && 'dosage'].filter(Boolean).join(' + ') || 'aucune aide'})`, P.bot, 'bot');
    const ys = [...new Set(P.plain.years.map(y => y.year).concat(P.bot.years.map(y => y.year)))].sort(), fy = (L, y) => { const r = L.find(x => x.year === y); return r ? `<span class="${r.pnl >= 0 ? 'up' : 'dn'}">${pc(r.pct, 0)}</span> <small>(${r.n})</small>` : '—'; };
    $('#stYears').innerHTML = `<table class="bt-t"><tr><th>Année</th>${ys.map(y => `<th>${y}</th>`).join('')}</tr><tr><td>Sans bot</td>${ys.map(y => `<td>${fy(P.plain.years, y)}</td>`).join('')}</tr><tr><td>Avec bot</td>${ys.map(y => `<td>${fy(P.bot.years, y)}</td>`).join('')}</tr></table>`;
    drawChart(); renderTrades();
  }
  function drawChart() {
    const el = $('#stEq'); if (!el || !LW || !el.clientWidth) return;
    if (!R.chart) { R.chart = LW.createChart(el, { autoSize: true, layout: { background: { type: 'solid', color: 'transparent' }, textColor: '#9aa0ae', fontSize: 11 }, grid: { vertLines: { color: '#20253a' }, horzLines: { color: '#20253a' } }, rightPriceScale: { borderColor: '#2a2e39', mode: 1 }, timeScale: { borderColor: '#2a2e39', timeVisible: true } });
      R.s1 = R.chart.addSeries(LW.LineSeries, { color: '#8a93a8', lineWidth: 2, priceLineVisible: false, title: 'sans bot' }); R.s2 = R.chart.addSeries(LW.LineSeries, { color: '#26a69a', lineWidth: 2, priceLineVisible: false, title: 'avec bot' }); }
    const u = (c) => { const m = new Map(); c.forEach(p => m.set(p.time, p.value)); return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([time, value]) => ({ time, value })); };
    R.s1.setData(u(R.res.plain.curve)); R.s2.setData(u(R.res.bot.curve)); R.chart.timeScale().fitContent();
  }
  function renderTrades() {
    const P = R.view === 'bot' ? R.res.bot : R.res.plain, T = P.trades.slice().sort((a, b) => R.sort === 'R' ? b.R - a.R : R.sort === 'pnl' ? b.pnl - a.pnl : b.tIn - a.tIn);
    $$('#stView button').forEach(b => b.classList.toggle('on', b.dataset.v === R.view));
    $('#stTrades').innerHTML = `<table class="bt-t st-tt"><tr><th>Entrée (UTC)</th><th>Marché</th><th>Sens</th><th>Prix d’entrée</th><th>Stop initial</th><th>Sortie (UTC)</th><th>Prix de sortie</th><th>Raison</th><th>R</th><th>Résultat</th><th>Capital après</th>${R.view === 'bot' ? '<th>Avis du bot</th>' : ''}</tr>` +
      T.map((t, k) => `<tr data-k="${P.trades.indexOf(t)}" title="Cliquer pour rejouer ce trade dans le graphique principal"><td>${dt(t.tIn)}</td><td>${t.sym} ${t.tf}</td><td class="${t.side > 0 ? 'up' : 'dn'}">${t.side > 0 ? 'Achat' : 'Vente'}</td><td>${fx(t.entry)}</td><td>${fx(t.sl)}</td><td>${dt(t.tOut)}</td><td>${fx(t.exit)}</td><td>${t.why}</td><td class="${t.R >= 0 ? 'up' : 'dn'}">${(t.R >= 0 ? '+' : '') + t.R.toFixed(2)}</td><td class="${t.pnl >= 0 ? 'up' : 'dn'}">${usd(t.pnl)}</td><td>${usd(t.eqAfter)}</td>${R.view === 'bot' ? `<td>${t.score === null ? '—' : (t.score >= 0 ? '+' : '') + t.score.toFixed(2) + ' ATR'}</td>` : ''}</tr>`).join('') + '</table>';
    $('#stCount').textContent = `${T.length} trades — cliquer une ligne pour la rejouer dans le graphique principal`;
  }
  function replay(t) {
    const b = $('#tabs button[data-t="chart"]'); if (b) b.click();
    CORE.showTrade({ sym: t.sym, tf: t.tf, market: t.market, tIn: t.tIn, tOut: t.tOut, side: t.side, entry: t.entry, exit: t.exit, sl: t.sl, pnl: t.pnl, R: t.R, why: t.why, label: 'Stratégie Bollinger' });
  }
  function exportCsv() {
    if (!R.res) return; const P = R.view === 'bot' ? R.res.bot : R.res.plain;
    const L = ['entree_utc,marche,timeframe,sens,prix_entree,stop_initial,sortie_utc,prix_sortie,raison,R,resultat_usd,capital_apres,avis_bot_atr'].concat(P.trades.map(t => [dt(t.tIn), t.sym, t.tf, t.side > 0 ? 'achat' : 'vente', t.entry, t.sl, dt(t.tOut), t.exit, `"${t.why}"`, t.R.toFixed(3), t.pnl.toFixed(2), t.eqAfter.toFixed(2), t.score === null ? '' : t.score.toFixed(3)].join(',')));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\n')], { type: 'text/csv' })); a.download = `strategie_bollinger_${R.view === 'bot' ? 'avec' : 'sans'}_bot.csv`; a.click();
  }
  function readUI() {
    const num = (id, d) => { const v = parseFloat($('#' + id).value); return Number.isFinite(v) ? v : d; };
    Object.assign(cfg, { syms: $('#stSyms').value, tfs: $$('#stTfs input:checked').map(i => i.value), mult: num('stMult', 2.5), bars: +$('#stBars').value, market: $('#stMkt').value, capital: num('stCap', 10000), risk: num('stRisk', 1), lev: num('stLev', 5), maxPos: num('stMax', 4), cost: num('stCost', 0.05), filter: $('#stFilter').checked, be: $('#stBe').checked, size: $('#stSize').checked });
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { }
  }
  function toUI() {
    $('#stSyms').value = cfg.syms; $$('#stTfs input').forEach(i => { i.checked = cfg.tfs.includes(i.value); }); $('#stMult').value = String(cfg.mult); $('#stBars').value = String(cfg.bars); $('#stMkt').value = cfg.market;
    $('#stCap').value = cfg.capital; $('#stRisk').value = cfg.risk; $('#stLev').value = cfg.lev; $('#stMax').value = cfg.maxPos; $('#stCost').value = cfg.cost; $('#stFilter').checked = cfg.filter; $('#stBe').checked = cfg.be; $('#stSize').checked = cfg.size;
  }
  window.addEventListener('load', () => {
    if (!$('#tab-strat')) return; toUI();
    $('#stRun').onclick = run; $('#stCsv').onclick = exportCsv;
    $$('#stView button').forEach(b => b.onclick = () => { R.view = b.dataset.v; renderTrades(); });
    $('#stSort').onchange = (e) => { R.sort = e.target.value; renderTrades(); };
    $('#stTrades').addEventListener('click', (e) => { const tr = e.target.closest('tr[data-k]'); if (!tr) return; const P = R.view === 'bot' ? R.res.bot : R.res.plain; replay(P.trades[+tr.dataset.k]); });
    $('#tabs button[data-t="strat"]').addEventListener('click', () => setTimeout(() => { if (R.res) drawChart(); }, 50));
    msg('Règle : entrée à la 1re clôture hors des bandes de Bollinger, dans le sens de la sortie ; stop de l’autre côté de la bougie de sortie (+ 0,5 ATR) ; sortie au retour de l’autre côté de la moyenne des bandes (40 bougies max). Clique « Lancer la simulation ».');
  });

  /* ---------- Compressions des bandes (squeeze) : la liste des cas étudiés, rejouables ---------- */
  const SQK = 'strat_squeeze_v1', SQD = { syms: 'BTCUSDT,ETHUSDT,SOLUSDT,BNBUSDT,XRPUSDT,ADAUSDT,ANKRUSDT,CELRUSDT,COTIUSDT,CTSIUSDT,DENTUSDT,HOTUSDT,IOSTUSDT,OGNUSDT,ONEUSDT,SKLUSDT', tf: '4h', p: 0.05, bars: 15000, costL: 0.05, costS: 0.1 };
  const sq = Object.assign({}, SQD, (() => { try { return JSON.parse(localStorage.getItem(SQK)) || {}; } catch (e) { return {}; } })());
  const Q = { busy: false, ev: [], mk: [], grp: 'all', sort: 'time', one: '' };
  const PRN = { pb: 'Prix au-dessus du milieu des bandes', rsi: 'RSI 14 > 50', sma: 'Prix au-dessus de la SMA 50', flux: 'Flux acheteur (10 bougies)' };
  const sqMsg = (t) => { $('#sqMsg').textContent = t; };
  async function sqRun() {
    if (Q.busy) return; Q.busy = true; $('#sqRun').disabled = true;
    const num = (id, d) => { const v = parseFloat($('#' + id).value); return Number.isFinite(v) ? v : d; };
    Object.assign(sq, { syms: $('#sqSyms').value, tf: $('#sqTf').value, p: +$('#sqP').value, bars: +$('#sqBars').value, costL: num('sqCostL', 0.05), costS: num('sqCostS', 0.1) });
    try { localStorage.setItem(SQK, JSON.stringify(sq)); } catch (e) { }
    try {
      const syms = sq.syms.split(/[,\s;]+/).map(x => x.trim().toUpperCase()).filter(Boolean); if (!syms.length) throw new Error('aucun symbole');
      const ev = [], mk = [], now = Date.now() / 1000; let k = 0;
      for (const sym of syms) {
        sqMsg(`Téléchargement et analyse ${++k} / ${syms.length} : ${sym} ${sq.tf}…`);
        let c; try { c = (await D.klinesMany(sym, sq.tf, sq.bars, 'spot')).filter(x => x.time + D.TF[sq.tf] <= now); } catch (e) { mk.push({ sym, err: e.message }); continue; }
        if (c.length < 400) { mk.push({ sym, err: `historique trop court (${c.length} bougies)` }); continue; }
        const qv = c.reduce((a, x) => a + x.close * (x.volume || 0), 0) / c.length * 86400 / D.TF[sq.tf], small = qv < 50e6;
        const r = ST.squeezes(c, { p: sq.p, cost: (small ? sq.costS : sq.costL) / 100 });
        mk.push({ sym, qv, small, n: r.events.length, ampR: r.ampMedRandom, ctl: r.ctl, from: c[0].time, to: c[c.length - 1].time });
        r.events.forEach(e => ev.push(Object.assign(e, { sym, tf: sq.tf, small })));
        await new Promise(r => setTimeout(r, 0));
      }
      Q.ev = ev; Q.mk = mk; Q.one = '';
      const bad = mk.filter(m => m.err);
      sqMsg(`${ev.length} compressions trouvées sur ${mk.length - bad.length} marché(s)${bad.length ? ` · ignorés : ${bad.map(m => m.sym + ' (' + m.err + ')').join(', ')}` : ''}.`);
      $('#sqMk').innerHTML = '<option value="">tous</option>' + mk.filter(m => !m.err).map(m => `<option value="${m.sym}">${m.sym} (${m.small ? 'petite' : 'grosse'}, ${m.n})</option>`).join('');
      sqSummary(); sqList();
    } catch (e) { console.error(e); sqMsg('Échec : ' + e.message); } finally { Q.busy = false; $('#sqRun').disabled = false; }
  }
  const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, medi = (a) => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN;
  const tstat = (a) => { if (a.length < 2) return 0; const m = mean(a), sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); return sd ? m / sd * Math.sqrt(a.length) : 0; };
  const fRr = (a) => a.length ? `${(mean(a) >= 0 ? '+' : '') + mean(a).toFixed(2)} R <small>(t ${tstat(a).toFixed(1)}, ${a.length})</small>` : '—';
  function sqSummary() {
    const groups = [['Petites cryptos', Q.ev.filter(e => e.small), Q.mk.filter(m => !m.err && m.small)], ['Grosses cryptos', Q.ev.filter(e => !e.small), Q.mk.filter(m => !m.err && !m.small)], ['Toutes', Q.ev, Q.mk.filter(m => !m.err)]].filter(g => g[1].length);
    const row = ([nm, E, M]) => {
      const B = E.filter(e => e.brk), am = medi(E.filter(e => e.amp !== null).map(e => e.amp)), ar = medi(M.map(m => m.ampR).filter(Number.isFinite));
      const hit = (k) => { const z = B.filter(e => e.pred[k]); return z.length ? (z.filter(e => e.pred[k] === e.brk.side).length / z.length * 100).toFixed(1) + ' %' : '—'; };
      const ctl = (k) => { let h = 0, t = 0; M.forEach(m => { if (m.ctl) { h += m.ctl[k][0]; t += m.ctl[k][1]; } }); return t ? ` <small class="bt-dim">(témoin ${(h / t * 100).toFixed(1)} %)</small>` : ''; };
      return `<tr><td>${nm}</td><td>${E.length}</td><td>${am.toFixed(2)} ATR</td><td>${Number.isFinite(ar) ? ar.toFixed(2) + ' ATR' : '—'}</td><td>×${(am / ar).toFixed(2)}</td><td>${(B.filter(e => e.brk.side > 0).length / Math.max(1, B.length) * 100).toFixed(0)} %</td>` +
        Object.keys(PRN).map(k => `<td>${hit(k)}${ctl(k)}</td>`).join('') + `<td>${fRr(E.filter(e => e.cont).map(e => e.cont.R))}</td><td>${fRr(E.filter(e => e.anti && e.anti.R !== null).map(e => e.anti.R))}</td></tr>`;
    };
    $('#sqSum').innerHTML = `<table class="bt-t"><tr><th>Groupe</th><th>Compressions</th><th>Mouvement des 20 bougies suivantes (médiane)</th><th>Instants quelconques (médiane)</th><th>Rapport</th><th>Cassures vers le haut</th>${Object.values(PRN).map(t => `<th>Bon côté : ${t}</th>`).join('')}<th>Trade sur la cassure</th><th>Trade anticipé (sens SMA 50)</th></tr>${groups.map(row).join('')}</table>
      <div class="bt-small bt-dim">« Bon côté » : part des compressions où l’indice, lu à la clôture de la compression, annonçait le côté de la 1re clôture hors bande. 50 % = pile ou face. Entre parenthèses, le témoin : le même indice lu à des instants hors compression (largeur au-dessus de sa médiane) ; s’il fait aussi bien, ce n’est pas la compression qui informe. Frais comptés dans les R.</div>`;
  }
  const sgn = (v) => v > 0 ? '▲' : v < 0 ? '▼' : '·';
  function sqView() {
    let E = Q.ev.filter(e => (Q.grp === 'all' || (Q.grp === 'small') === e.small) && (!Q.one || e.sym === Q.one));
    return E.slice().sort((a, b) => Q.sort === 'amp' ? (b.amp || 0) - (a.amp || 0) : Q.sort === 'rank' ? a.bw - b.bw : b.time - a.time);
  }
  function sqList() {
    $$('#sqGrp button').forEach(b => b.classList.toggle('on', b.dataset.v === Q.grp));
    const E = sqView(), cell = (e, k) => { const p = e.pred[k]; if (!p || !e.brk) return `<td class="nz">${sgn(p)}</td>`; return `<td class="${p === e.brk.side ? 'ok' : 'ko'}">${sgn(p)}</td>`; };
    const R = (x) => x && x.R !== null && x.R !== undefined ? `<td class="${x.R >= 0 ? 'up' : 'dn'}">${(x.R >= 0 ? '+' : '') + x.R.toFixed(2)}</td>` : '<td>—</td>';
    const show = E.slice(0, 1500);
    $('#sqList').innerHTML = `<table class="bt-t st-tt"><tr><th>Compression (UTC)</th><th>Marché</th><th>Type</th><th>Largeur</th><th>Rang (250 bougies)</th><th>1re cassure</th><th>Après</th><th>Mouvement 20 bougies</th><th title="${PRN.pb}">%B</th><th title="${PRN.rsi}">RSI</th><th title="${PRN.sma}">SMA 50</th><th title="${PRN.flux}">Flux</th><th>R cassure</th><th>R anticipé</th></tr>` +
      show.map(e => `<tr data-k="${Q.ev.indexOf(e)}" title="Cliquer pour rejouer cette compression dans le graphique principal"><td>${dt(e.time)}</td><td>${e.sym} ${e.tf}</td><td>${e.small ? 'petite' : 'grosse'}</td><td>${(e.bw * 100).toFixed(2).replace('.', ',')} %</td><td>${(e.rank * 100).toFixed(1).replace('.', ',')} %</td>` +
        (e.brk ? `<td class="${e.brk.side > 0 ? 'up' : 'dn'}">${e.brk.side > 0 ? 'par le haut' : 'par le bas'}</td><td>${e.brk.bars} b.</td>` : '<td class="nz">en cours / aucune</td><td>—</td>') +
        `<td>${e.amp === null ? '—' : e.amp.toFixed(1) + ' ATR'}</td>${['pb', 'rsi', 'sma', 'flux'].map(k => cell(e, k)).join('')}${R(e.cont)}${R(e.anti)}</tr>`).join('') + '</table>';
    $('#sqCount').textContent = `${E.length} compressions${E.length > show.length ? ` (${show.length} affichées)` : ''} — ▲▼ : sens annoncé par l’indice, vert s’il a eu raison`;
  }
  function sqReplay(e) {
    const b = $('#tabs button[data-t="chart"]'); if (b) b.click();
    const ts = D.TF[e.tf], up = e.brk && e.brk.side > 0, end = e.cont ? e.cont.t : e.brk ? e.brk.time : e.time + 20 * ts;
    const mks = [{ time: e.time, position: 'aboveBar', color: '#f7c948', shape: 'square', text: `Compression : largeur ${(e.bw * 100).toFixed(2)} %, rang ${(e.rank * 100).toFixed(1)} %` }];
    if (e.brk) mks.push({ time: e.brk.time, position: up ? 'belowBar' : 'aboveBar', color: up ? '#26a69a' : '#ef5350', shape: up ? 'arrowUp' : 'arrowDown', text: `Cassure ${up ? 'haute' : 'basse'} après ${e.brk.bars} b.` });
    if (e.cont) mks.push({ time: e.cont.t, position: up ? 'aboveBar' : 'belowBar', color: e.cont.R >= 0 ? '#26a69a' : '#ef5350', shape: 'circle', text: `Sortie (${e.cont.why}) ${(e.cont.R >= 0 ? '+' : '') + e.cont.R.toFixed(2)} R` });
    const pr = Object.keys(PRN).map(k => `${PRN[k]} ${sgn(e.pred[k])}`).join(' · ');
    CORE.showTrade({ sym: e.sym, tf: e.tf, market: 'spot', tIn: e.time, tOut: Math.max(end, e.time + ts), side: e.brk ? e.brk.side : 1, entry: e.close, exit: e.cont ? e.cont.px : e.close, sl: NaN, pnl: e.cont ? e.cont.R : 0, label: 'compression Bollinger',
      indicators: { bb: { p: 20, m: 2 }, bbwd: { p: 20, m: 2 } }, markers: mks,
      lines: [{ price: e.up, color: '#42a5f5', style: 2, title: 'bande haute à la compression' }, { price: e.lo, color: '#42a5f5', style: 2, title: 'bande basse à la compression' }].concat(e.cont ? [{ price: e.cont.sl, color: '#ef5350', style: 0, title: 'stop du trade sur cassure' }] : []),
      text: `Compression ${e.sym} ${e.tf} le ${dt(e.time)} UTC : largeur ${(e.bw * 100).toFixed(2)} % (rang ${(e.rank * 100).toFixed(1)} % des 250 dernières), ${e.brk ? `1re clôture hors bande ${up ? 'par le HAUT' : 'par le BAS'} ${e.brk.bars} bougie(s) plus tard` : 'pas de cassure dans les données'}${e.amp !== null ? `, mouvement des 20 bougies suivantes ${e.amp.toFixed(1)} ATR` : ''}. Indices à la compression : ${pr}. Bandes de Bollinger 20 × 2 et largeur affichées ; Fibonacci et indicateurs restent utilisables. « Retour au direct » pour quitter.` });
  }
  function sqCsv() {
    if (!Q.ev.length) return;
    const L = ['compression_utc,marche,timeframe,type,cloture,bande_haute,bande_basse,largeur_pct,rang_pct,cassure_utc,cassure_sens,cassure_apres_bougies,mouvement_20b_atr,indice_pctB,indice_rsi,indice_sma50,indice_flux,R_cassure,sortie_cassure,R_anticipe,sens_anticipe'].concat(sqView().map(e => [dt(e.time), e.sym, e.tf, e.small ? 'petite' : 'grosse', e.close, e.up, e.lo, (e.bw * 100).toFixed(3), (e.rank * 100).toFixed(1), e.brk ? dt(e.brk.time) : '', e.brk ? (e.brk.side > 0 ? 'haut' : 'bas') : '', e.brk ? e.brk.bars : '', e.amp === null ? '' : e.amp.toFixed(2), e.pred.pb, e.pred.rsi, e.pred.sma, e.pred.flux, e.cont ? e.cont.R.toFixed(3) : '', e.cont ? `"${e.cont.why}"` : '', e.anti && e.anti.R !== null ? e.anti.R.toFixed(3) : '', e.anti ? e.anti.side : ''].join(',')));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\n')], { type: 'text/csv' })); a.download = `compressions_bollinger_${sq.tf}.csv`; a.click();
  }
  function sqInit() {
    if (!$('#sqCard')) return;
    $('#sqSyms').value = sq.syms; $('#sqTf').value = sq.tf; $('#sqP').value = String(sq.p); $('#sqBars').value = String(sq.bars); $('#sqCostL').value = sq.costL; $('#sqCostS').value = sq.costS;
    $('#sqRun').onclick = sqRun; $('#sqCsv').onclick = sqCsv;
    $$('#sqGrp button').forEach(b => b.onclick = () => { Q.grp = b.dataset.v; sqList(); });
    $('#sqMk').onchange = (e) => { Q.one = e.target.value; sqList(); }; $('#sqSort').onchange = (e) => { Q.sort = e.target.value; sqList(); };
    $('#sqList').addEventListener('click', (e) => { const tr = e.target.closest('tr[data-k]'); if (tr) sqReplay(Q.ev[+tr.dataset.k]); });
    sqMsg('Clique « Lister les compressions » : le terminal télécharge l’historique de chaque symbole (spot) et retrouve toutes les compressions avec les règles de l’étude.');
  }
  window.addEventListener('load', sqInit);
  window.STRATUI = { run, sqRun, state: () => ({ cfg, R, Q }) };
})();
