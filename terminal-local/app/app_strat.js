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
  window.STRATUI = { run, state: () => ({ cfg, R }) };
})();
