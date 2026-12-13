/* Onglet « Stratégie Bollinger » : simulation de portefeuille de la continuation Bollinger, avec et sans le bot, et liste de tous les trades.
   Cliquer un trade le rejoue dans le graphique principal (Fibonacci, indicateurs, zones restent utilisables). Calculs : strat_engine.js ;
   prévisions du bot : bot_engine.js (prepareStudy, tactique swing, 80 voisins) dans des Web Workers. */
'use strict';
(function () {
  const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
  const CORE = window.CORE, D = window.DATA, ST = window.STRAT, LW = window.LightweightCharts; if (!CORE || !D || !ST || !window.BotEngineFactory) return;
  const KEY = 'strat_boll_v1', DEF = { v: 5, fresh: 25, fr: true, ac: true, tb: true, bg: false, slA: 0.5, maxB: 0, minV: 0, risk: 0.75, maxPos: 5, syms: 'BTCUSDT,ETHUSDT', tfs: ['4h'], period: 65, mult: 2.9, exit: 'mid', pre: false, preRank: 50, preS0: 0.3, preS1: 2, minDur: 0, side: 0, align: false, ws: 5, wsAuto: false, nsim: 1000, mcVer: 'bot', mcCrit: 'safe', zp0: 60, zp1: 70, zm0: 2.8, zm1: 3, zn: 3, bars: 8000, market: 'spot', capital: 10000, risk: 1, lev: 5, maxPos: 4, cost: 0.05, filter: true, be: true, size: false };
  const cfg = Object.assign({}, DEF, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  /* v2 : les réglages de base deviennent les meilleurs mesurés (zone 65 × 2,9, 4h seul) ; appliqué une seule fois aux anciens réglages */
  if (cfg.v === 4) { Object.assign(cfg, { v: 5, fresh: cfg.period === 260 ? 100 : 25 }); try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { } }   // v5 : « première cassure » (3e autocritique)
  if (cfg.v === 3) { Object.assign(cfg, { v: 4, tb: true }); try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { } }   // v4 : filtre « vraie cassure » (2e autocritique)
  if (cfg.v === 2) { Object.assign(cfg, { v: 4, fr: true, ac: true, tb: true }); try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { } }   // v3 : filtres de l'autocritique activés une fois
  if (!(cfg.v >= 2)) { Object.assign(cfg, { v: 4, period: 65, mult: 2.9, exit: 'mid', pre: false, minDur: 0, side: 0, tfs: ['4h'], fr: true, ac: true, tb: true }); try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { } }
  const R = { busy: false, res: null, view: 'bot', sort: 'tIn', chart: null, s1: null, s2: null, list: null, dataKey: '', zone: null, zView: 'bot', zPer: 'all' };
  const SPLIT = Date.UTC(2024, 6, 1) / 1000, dataKey = () => [cfg.syms, cfg.tfs.join('+'), cfg.bars, cfg.market].join('|');
  const usd = (v) => (v >= 0 ? '' : '−') + Math.abs(v).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' $', pc = (v, d = 1) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(d).replace('.', ',') + ' %';
  const dt = (t) => new Date(t * 1000).toISOString().slice(0, 16).replace('T', ' '), fx = (v) => CORE.fmt.p(v), msg = (t) => { $('#stMsg').textContent = t; };
  function botWorker() {
    const src = 'var BotEngineFactory = ' + window.BotEngineFactory.toString() + ';\nself.onmessage = function (e) { try { var E = BotEngineFactory(); var st = E.prepareStudy(e.data.candles, e.data.cfg); self.postMessage({ ok: 1, ws: st.ws, mu: st.ens.mu }); } catch (err) { self.postMessage({ ok: 0, err: err.message }); } };';
    return new Worker(URL.createObjectURL(new Blob([src], { type: 'application/javascript' })));
  }
  const predict = (candles, tf) => new Promise((ok, ko) => { let w; try { w = botWorker(); } catch (e) { const E = window.BotEngineFactory(), st = E.prepareStudy(candles, { tf, K: 80, pool: 10000, tactic: 'swing', from: 3000 }); return ok({ ws: st.ws, mu: st.ens.mu }); }
    w.onmessage = (e) => { w.terminate(); e.data.ok ? ok(e.data) : ko(new Error(e.data.err)); }; w.onerror = (e) => { w.terminate(); ko(new Error(e.message || 'Worker')); };
    w.postMessage({ candles, cfg: { tf, K: 80, pool: 10000, tactic: 'swing', from: 3000 } }); });

  async function run(keepBusy) {
    if (R.busy && !keepBusy) return; R.busy = true; $('#stRun').disabled = true; $('#stZone').disabled = true; if (!keepBusy) readUI();
    try {
      const syms = cfg.syms.split(/[,\s;]+/).map(s => s.trim().toUpperCase()).filter(Boolean), list = []; syms.forEach(s => cfg.tfs.forEach(tf => list.push({ sym: s, tf })));
      if (!list.length) throw new Error('choisis au moins un marché et un timeframe');
      let done = 0; const now = Date.now() / 1000;
      msg(`Téléchargement de ${list.length} marché(s)…`);
      for (const m of list) { m.candles = (await D.klinesMany(m.sym, m.tf, cfg.bars, cfg.market)).filter(c => c.time + D.TF[m.tf] <= now).map(c => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close, volume: c.volume, tbv: c.tbv })); if (m.candles.length < 3500) throw new Error(`${m.sym} ${m.tf} : historique trop court (${m.candles.length} bougies, il en faut 3 500)`); }
      msg(`Prévisions du bot (walk-forward, tactique swing) sur ${list.length} marché(s) en parallèle… cela peut prendre une minute.`);
      await Promise.all(list.map(async m => { m.bot = await predict(m.candles, D.TF[m.tf]); done++; msg(`Prévisions du bot : ${done} / ${list.length} marché(s) terminés…`); }));
      /* bougies BTC de chaque timeframe, pour la protection BTC */
      R.btc = {}; for (const tf of cfg.tfs) { const own = list.find(m => m.sym === 'BTCUSDT' && m.tf === tf); try { R.btc[tf] = own ? own.candles : (await D.klinesMany('BTCUSDT', tf, cfg.bars, cfg.market)).filter(c => c.time + D.TF[tf] <= now).map(c => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close })); } catch (e) { R.btc[tf] = null; } }
      list.forEach(m => { m.guard = m.sym === 'BTCUSDT' ? null : ST.btcGuard(m.candles, R.btc[m.tf]); });
      R.list = list; R.dataKey = dataKey(); compute();
      msg(`Simulation terminée (bandes ${cfg.period} × ${cfg.mult}, ${exitName()}) : ${R.res.list.join(', ')}. Période commune : à partir de la 3 000e bougie de chaque marché (le bot a besoin de cet historique), soit du ${dt(R.res.plain.stats.from)} au ${dt(R.res.plain.stats.to)}.`);
      render(); return true;
    } catch (e) { console.error(e); msg('Échec : ' + e.message); return false; } finally { if (!keepBusy) { R.busy = false; $('#stRun').disabled = false; $('#stZone').disabled = false; } }
  }
  /* portefeuilles sans / avec bot pour un réglage de bandes (les prévisions du bot ne dépendent pas des bandes : elles sont réutilisées) */
  function simulate(period, mult, filt) {
    const cost = cfg.cost / 100, f = filt || (() => true), opt = { capital: cfg.capital, risk: cfg.risk, lev: cfg.lev, maxPos: cfg.maxPos, cost, ws: cfg.ws / 100 };
    const mk = (useBot) => R.list.map(m => ({ sym: m.sym, tf: m.tf, market: cfg.market, trades: ST.trades(m.candles, Object.assign({ period, mult, cost, from: fromOf(m), bot: m.bot, useBot, exitFn: cfg.bg && m.guard ? m.guard : undefined, exitWhy: 'protection BTC (BTC repart à l’inverse)' }, exitOpt())).filter(f) }));
    return { plain: ST.portfolio(mk({}), opt), bot: ST.portfolio(mk({ filter: cfg.filter, be: cfg.be, size: cfg.size }), opt) };
  }
  function exitOpt() {
    const o = cfg.exit === 'band' ? { exit: 'band' } : cfg.exit === 'bandR' ? { exit: 'band', ratchet: true } : cfg.exit === 'bandClose' ? { exit: 'bandClose', ratchet: true } : cfg.exit === 'trail' ? { exit: 'trail' } : { exit: 'mid' };
    if (cfg.pre || cfg.minDur > 0 || cfg.side || cfg.fr || cfg.ac || cfg.tb) { o.pre = cfg.pre ? { maxRank: cfg.preRank / 100, minSlope: cfg.preS0, maxSlope: cfg.preS1 } : {}; if (cfg.minDur > 0) o.pre.minDur = cfg.minDur; if (cfg.side) o.pre.side = cfg.side; if (cfg.fr) { o.pre.minBeyond20 = 0.3; o.pre.trend200 = true; } if (cfg.ac) o.pre.antiClimax = true; if (cfg.tb) o.pre.trueBreak = true; }
    if (cfg.slA !== 0.5) o.stopATR = cfg.slA; if (cfg.maxB > 0) o.maxBars = cfg.maxB; if (cfg.minV > 0) { o.pre = o.pre || {}; o.pre.minVolR = cfg.minV; } if (cfg.fresh > 0) { o.pre = o.pre || {}; o.pre.fresh = cfg.fresh; }
    return o;
  }
  const exitName = () => ({ mid: 'sortie à la moyenne', band: 'stop à la bande opposée', bandR: 'stop à la bande opposée (ne recule pas)', bandClose: 'clôture au-delà de la bande opposée', trail: 'laisser courir (stop suiveur 3 ATR)' }[cfg.exit] || '') + (cfg.pre ? `, après compression faible (rang ≤ ${cfg.preRank} %, pente ${cfg.preS0} à ${cfg.preS1} ATR)` : '') + (cfg.minDur > 0 ? `, compression ≥ ${cfg.minDur} bougies` : '') + (cfg.side ? (cfg.side > 0 ? ', achats seulement' : ', ventes seulement') : '') + (cfg.fr ? ', cassure franche' : '') + (cfg.ac ? ', anti-épuisement' : '') + (cfg.tb ? ', vraie cassure' : '') + (cfg.bg ? ', protection BTC' : '') + (cfg.fresh > 0 ? `, première cassure (${cfg.fresh} b.)` : '') + (cfg.minV > 0 ? `, volume ≥ ${cfg.minV} ×` : '') + (cfg.slA !== 0.5 ? `, stop ${cfg.slA} ATR` : '') + (cfg.maxB > 0 ? `, ${cfg.maxB} bougies max` : '');
  const PRESETS = { orig: { period: 20, mult: 2.5, exit: 'mid', pre: false, minDur: 0, side: 0, fr: false, ac: false, tb: false, slA: 0.5, maxB: 0, minV: 0, fresh: 0 }, zone: { period: 65, mult: 2.9, exit: 'mid', pre: false, minDur: 0, side: 0, tfs: ['4h'], fr: true, ac: true, tb: true, slA: 0.5, maxB: 0, minV: 0, fresh: 25 },
    h1: { period: 260, mult: 2.9, exit: 'mid', pre: false, minDur: 0, side: 0, tfs: ['1h'], fr: true, ac: true, tb: true, slA: 2, maxB: 160, minV: 2, fresh: 100 },
    long: { period: 20, mult: 2, exit: 'trail', pre: false, minDur: 20, side: 0, tfs: ['4h'], fr: false, ac: false, tb: false, slA: 0.5, maxB: 0, minV: 0, fresh: 0 }, opp: { period: 20, mult: 2, exit: 'band', pre: true, preRank: 50, preS0: 0.3, preS1: 2, minDur: 0, side: 0, fr: false, ac: false, tb: false, slA: 0.5, maxB: 0, minV: 0, fresh: 0 } };
  /* départ commun : avec « même période », tous les marchés commencent à la date du marché qui commence le plus tard */
  const fromOf = (m) => { if (!cfg.align || !R.list) return m.bot.ws; const t0 = Math.max(...R.list.map(x => x.candles[Math.min(x.candles.length - 1, x.bot.ws)].time)); const k = m.candles.findIndex(c => c.time >= t0); return Math.max(m.bot.ws, k < 0 ? m.candles.length : k); };
  /* N simulations : stratégie fixée (meilleure), gestion du risque tirée au hasard */
  async function monteCarlo() {
    if (R.busy) return; readUI();
    R.busy = true; $('#stMc').disabled = true; $('#stRun').disabled = true;
    try {
      if (!R.list || R.dataKey !== dataKey()) { const ok = await run(true); if (!ok) return; }
      const best = { period: 65, mult: 2.9, exit: 'mid', pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: 25 } }, cost = cfg.cost / 100, ver = cfg.mcVer, M4 = R.list.filter(m => m.tf === '4h'), ML = M4.length ? M4 : R.list;
      const useBot = ver === 'bot' ? { filter: cfg.filter, be: cfg.be, size: cfg.size } : {};
      const mk = ML.map(m => ({ sym: m.sym, tf: m.tf, market: cfg.market, trades: ST.trades(m.candles, Object.assign({ cost, from: fromOf(m), bot: m.bot, useBot }, best)) }));
      const SPL = Date.UTC(2024, 6, 1) / 1000, mkH = mk.map(m => Object.assign({}, m, { trades: m.trades.filter(t => t.tIn >= SPL) }));
      let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const N = cfg.nsim, res = [];
      for (let k = 0; k < N; k++) {
        const o = { capital: cfg.capital, cost, risk: +(0.25 + rnd() * 4.75).toFixed(2), lev: 1 + Math.floor(rnd() * 20), maxPos: 1 + Math.floor(rnd() * 10), ws: cfg.wsAuto ? Math.round(rnd() * 50) / 100 : cfg.ws / 100 };
        if (k === 0) Object.assign(o, { risk: cfg.risk, lev: cfg.lev, maxPos: cfg.maxPos });   // la 1re = tes réglages actuels, pour comparer
        const st = ST.portfolio(mk, o).stats; res.push({ o, st, mine: k === 0 });
        if (k % 50 === 49) { msg(`Simulations : ${k + 1} / ${N}…`); await new Promise(r => setTimeout(r, 0)); }
      }
      const score = (r) => cfg.mcCrit === 'safe' ? Math.log(Math.max(1e-9, r.st.capital / cfg.capital)) / Math.max(0.05, r.st.maxDD) : r.st.capital;   // prudent : croissance (log) par unité de pire baisse
      res.sort((a, b) => score(b) - score(a));
      res.slice(0, 25).forEach(r => { r.hold = ST.portfolio(mkH, r.o).stats; });
      const mine = res.find(r => r.mine); if (!mine.hold) mine.hold = ST.portfolio(mkH, mine.o).stats;
      R.mc = { res, ver, N, markets: ML.map(m => `${m.sym} ${m.tf}`) }; renderMc();
      msg(`${N} simulations terminées (${ver === 'bot' ? 'avec' : 'sans'} bot, 65 × 2,9, ${R.mc.markets.join(', ')}). Clique une ligne pour appliquer ses réglages.`);
    } catch (e) { console.error(e); msg('Échec : ' + e.message); } finally { R.busy = false; $('#stMc').disabled = false; $('#stRun').disabled = false; $('#stZone').disabled = false; }
  }
  function renderMc() {
    const M = R.mc; if (!M) return; $('#stMcCard').hidden = false; $('#stOut').hidden = false;
    const tots = M.res.map(r => r.st.capital).sort((a, b) => a - b), q = (p) => tots[Math.min(tots.length - 1, Math.floor(p * tots.length))], prof = tots.filter(v => v > cfg.capital).length;
    const ruin = M.res.filter(r => r.st.maxDD > 0.5).length;
    $('#stMcSum').innerHTML = `${M.N} simulations · <b>${(prof / M.N * 100).toFixed(0)} % finissent gagnantes</b> · total final médian <b>${usd(q(0.5))}</b> (10 % des cas sous ${usd(q(0.1))}, 10 % au-dessus de ${usd(q(0.9))}) · ${(ruin / M.N * 100).toFixed(0)} % ont subi une baisse de plus de 50 %. ${cfg.mcCrit === 'tot' ? '<br><span class="dn">Classer par total final pousse toujours vers le risque le plus élevé : le plus rentable sur le passé, mais aussi le plus dangereux. « Total ÷ pire baisse » est plus prudent.</span> ' : ''}<span class="bt-dim">La colonne « Après juillet 2024 » rejoue les mêmes réglages sur la seule période récente (départ ${usd(cfg.capital)}).</span>`;
    const row = (r, k) => `<tr data-k="${k}" class="${r.mine ? 'st-mine' : ''}"><td>${r.mine ? 'tes réglages' : '#' + (k + 1)}</td><td>${r.o.risk.toFixed(2).replace('.', ',')} %</td><td>${r.o.lev}</td><td>${r.o.maxPos}</td><td>${Math.round(r.o.ws * 100)} %</td><td class="${r.st.capital >= cfg.capital ? 'up' : 'dn'}"><b>${usd(r.st.capital)}</b></td><td class="st-wsc"><b>${usd(r.st.ws)}</b></td><td>${usd(r.st.trading)}</td><td class="dn">${pc(-r.st.maxDD, 0)}</td><td>${r.st.n}${r.st.skipped ? ` <small>(${r.st.skipped} sautés)</small>` : ''}</td><td>${r.hold ? `<span class="${r.hold.ret >= 0 ? 'up' : 'dn'}">${pc(r.hold.ret, 0)}</span> <small>WS ${usd(r.hold.ws)} · baisse ${pc(-r.hold.maxDD, 0)}</small>` : '—'}</td></tr>`;
    const top = M.res.slice(0, 25), mineK = M.res.findIndex(r => r.mine);
    $('#stMcTab').innerHTML = `<table class="bt-t st-tt"><tr><th>Rang</th><th>Risque / trade</th><th>Levier max</th><th>Positions max</th><th>Wallet saver</th><th>Total final</th><th>dont wallet saver</th><th>Capital de trading</th><th>Pire baisse</th><th>Trades</th><th>Après juillet 2024</th></tr>` + top.map((r, k) => row(r, k)).join('') + (mineK >= 25 ? row(M.res[mineK], mineK).replace('tes réglages', `tes réglages (rang ${mineK + 1})`) : '') + '</table>';
  }
  function compute() { const r = simulate(cfg.period, cfg.mult); R.res = Object.assign(r, { period: cfg.period, mult: cfg.mult, list: R.list.map(m => `${m.sym} ${m.tf}`) }); }
  async function zone() {
    if (R.busy) return; readUI();
    if (!(cfg.zp1 >= cfg.zp0) || !(cfg.zm1 >= cfg.zm0)) { msg('Zone : le début doit être inférieur ou égal à la fin.'); return; }
    R.busy = true; $('#stRun').disabled = true; $('#stZone').disabled = true;
    try {
      if (!R.list || R.dataKey !== dataKey()) { const ok = await run(true); if (!ok) return; }
      const n = cfg.zn, lin = (a, b, d) => [...new Set(Array.from({ length: n }, (_, k) => +(n === 1 ? a : a + (b - a) * k / (n - 1)).toFixed(d)))];
      const PS = lin(cfg.zp0, cfg.zp1, 0), MS = lin(cfg.zm0, cfg.zm1, 2), cells = []; let k = 0;
      for (const p of PS) for (const m of MS) {
        msg(`Zone : réglage ${++k} / ${PS.length * MS.length} (${p} × ${m})…`); await new Promise(r => setTimeout(r, 0));
        const all = simulate(p, m), cal = simulate(p, m, t => t.tIn < SPLIT), hold = simulate(p, m, t => t.tIn >= SPLIT);
        cells.push({ p, m, plain: { all: all.plain.stats, cal: cal.plain.stats, hold: hold.plain.stats }, bot: { all: all.bot.stats, cal: cal.bot.stats, hold: hold.bot.stats } });
      }
      R.zone = { PS, MS, cells }; renderZone();
      msg(`Zone testée (${exitName()}) : ${cells.length} réglages (période ${PS.join(', ')} × multiplicateur ${MS.join(', ')}) sur les mêmes bougies. Clique une case pour afficher ses trades.`);
    } catch (e) { console.error(e); msg('Échec : ' + e.message); } finally { R.busy = false; $('#stRun').disabled = false; $('#stZone').disabled = false; }
  }
  function renderZone() {
    const Z = R.zone; if (!Z) return; $('#stZoneCard').hidden = false; $('#stOut').hidden = false;
    $$('#stZView button').forEach(b => b.classList.toggle('on', b.dataset.v === R.zView)); $$('#stZPer button').forEach(b => b.classList.toggle('on', b.dataset.v === R.zPer));
    const st = (c) => c[R.zView][R.zPer], get = (p, m) => Z.cells.find(c => c.p === p && c.m === m);
    const smooth = (c) => { const a = Z.PS.indexOf(c.p), b = Z.MS.indexOf(c.m), v = []; for (let x = a - 1; x <= a + 1; x++) for (let y = b - 1; y <= b + 1; y++) { const q = Z.PS[x] !== undefined && Z.MS[y] !== undefined ? get(Z.PS[x], Z.MS[y]) : null; if (q && st(q).n) v.push(st(q).avgR); } return v.length ? v.reduce((s, x) => s + x, 0) / v.length : NaN; };
    const good = Z.cells.filter(c => st(c).n), pos = good.filter(c => st(c).avgR > 0).length, avg = good.reduce((s, c) => s + st(c).avgR, 0) / Math.max(1, good.length);
    const best = good.slice().sort((a, b) => smooth(b) - smooth(a))[0];
    $('#stZoneSum').innerHTML = `${good.length} réglages · <b>${pos} gagnants</b> · espérance moyenne de la zone <b>${(avg >= 0 ? '+' : '') + avg.toFixed(3)} R</b> par trade` + (best ? ` · meilleur voisinage : <b>${best.p} × ${best.m}</b> (${(smooth(best) >= 0 ? '+' : '') + smooth(best).toFixed(3)} R en moyenne avec ses voisins)` : '') + ` · <span class="bt-dim">Pour un test honnête : choisir sur « Avant juillet 2024 », puis regarder « Après ».</span>`;
    const cell = (c) => { const s = st(c); if (!s.n) return '<td class="bt-dim">0 trade</td>'; const a = Math.max(-1, Math.min(1, s.avgR / 0.4)), bg = a >= 0 ? `rgba(38,166,154,${(0.12 + 0.5 * a).toFixed(2)})` : `rgba(239,83,80,${(0.12 - 0.5 * a).toFixed(2)})`, cur = c.p === cfg.period && c.m === cfg.mult;
      return `<td class="st-zc${cur ? ' cur' : ''}" data-p="${c.p}" data-m="${c.m}" style="background:${bg}" title="${s.n} trades · ${(s.win * 100).toFixed(0)} % gagnants · PF ${s.pf === Infinity ? '∞' : s.pf.toFixed(2)}"><b>${(s.avgR >= 0 ? '+' : '') + s.avgR.toFixed(2)} R</b> <small>t ${s.t.toFixed(1)}</small><br><small>${pc(s.ret, 0)} · baisse ${pc(-s.maxDD, 0)} · ${s.n} tr.</small></td>`; };
    $('#stZoneGrid').innerHTML = `<table class="bt-t st-zone"><tr><th>période / multiplicateur</th>${Z.MS.map(m => `<th>${m}</th>`).join('')}</tr>` + Z.PS.map(p => `<tr><th>${p}</th>${Z.MS.map(m => cell(get(p, m))).join('')}</tr>`).join('') + '</table>';
  }
  function kpis(nm, P, cls) {
    const s = P.stats, k = (l, v, sub, c) => `<div class="bt-kpi ${c || ''}"><span>${l}</span><b>${v}</b><small>${sub || ''}</small></div>`;
    return `<div class="st-col ${cls}"><h4>${nm}</h4><div class="st-kpis">` + k('Total final', usd(s.capital), s.ws > 0 ? `dont wallet saver ${usd(s.ws)} · départ ${usd(s.capital0)}` : `départ ${usd(s.capital0)}`) + k('Résultat', pc(s.ret, 0), '', s.ret >= 0 ? 'up' : 'dn') + k('Pire baisse', pc(-s.maxDD, 0), 'depuis le plus haut', 'dn') +
      k('Trades', String(s.n), `${(s.win * 100).toFixed(0)} % gagnants${s.skipped ? ` · ${s.skipped} sautés (positions max)` : ''}`) + k('Espérance', (s.avgR >= 0 ? '+' : '') + s.avgR.toFixed(2) + ' R', `t ${s.t.toFixed(1)}`, s.avgR >= 0 ? 'up' : 'dn') + k('Profit factor', s.pf === Infinity ? '∞' : s.pf.toFixed(2), 'gains / pertes') + '</div></div>';
  }
  function render() {
    const P = R.res; if (!P) { $('#stOut').hidden = true; return; } $('#stOut').hidden = false;
    const wsCard = (nm, st) => `<div class="st-wsv"><span>${nm}</span><b>${usd(st.ws)}</b><small>à l’abri · capital de trading ${usd(st.trading)} · total ${usd(st.capital)}</small></div>`;
    $('#stWsBox').innerHTML = cfg.ws > 0 ? `<div class="st-wsh">Wallet saver à la fin <small>${cfg.ws} % des gains de chaque trade gagnant mis de côté</small></div>` + wsCard('Avec bot', P.bot.stats) + wsCard('Sans bot', P.plain.stats) : '<div class="st-wsh bt-dim">Wallet saver désactivé (0 %) <small>règle-le dans « Gestion du risque »</small></div>';
    $('#stKpis').innerHTML = kpis('Sans bot', P.plain, 'plain') + kpis(`Avec bot (${[cfg.filter && 'filtre', cfg.be && 'protection', cfg.size && 'dosage'].filter(Boolean).join(' + ') || 'aucune aide'})`, P.bot, 'bot');
    const ys = [...new Set(P.plain.years.map(y => y.year).concat(P.bot.years.map(y => y.year)))].sort(), fy = (L, y) => { const r = L.find(x => x.year === y); return r ? `<span class="${r.pnl >= 0 ? 'up' : 'dn'}">${pc(r.pct, 0)}</span> <small>(${r.n})</small>` : '—'; };
    $('#stYears').innerHTML = `<table class="bt-t"><tr><th>Année</th>${ys.map(y => `<th>${y}</th>`).join('')}</tr><tr><td>Sans bot</td>${ys.map(y => `<td>${fy(P.plain.years, y)}</td>`).join('')}</tr><tr><td>Avec bot</td>${ys.map(y => `<td>${fy(P.bot.years, y)}</td>`).join('')}</tr></table>`;
    /* détail par timeframe quand plusieurs timeframes sont simulés : résultat en dollars et nombre de trades */
    const V = R.view === 'bot' ? P.bot : P.plain, tfs = [...new Set(V.trades.map(t => t.tf))];
    if (tfs.length > 1) { const cellTf = (tf, y) => { const T = V.trades.filter(t => t.tf === tf && new Date(t.tOut * 1000).getUTCFullYear() === y); if (!T.length) return '—'; const p = T.reduce((a, t) => a + t.pnl, 0); return `<span class="${p >= 0 ? 'up' : 'dn'}">${usd(p)}</span> <small>(${T.length})</small>`; };
      $('#stYears').innerHTML = $('#stYears').innerHTML.replace('</table>', tfs.map(tf => `<tr class="bt-dim"><td>dont ${tf} (${R.view === 'bot' ? 'avec' : 'sans'} bot)</td>${ys.map(y => `<td>${cellTf(tf, y)}</td>`).join('')}</tr>`).join('') + '</table>'); }
    renderMarkets(); drawChart(); renderTrades();
  }
  function renderMarkets() {
    const V = R.view === 'bot' ? R.res.bot : R.res.plain, cost = cfg.cost / 100, keys = [...new Set(V.trades.map(t => t.sym + ' ' + t.tf))], med = (a) => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN;
    const starts = R.list ? Object.fromEntries(R.list.map(m => [m.sym + ' ' + m.tf, m.candles[Math.min(m.candles.length - 1, fromOf(m))].time])) : {};
    const rows = keys.map(k => { const T = V.trades.filter(t => t.sym + ' ' + t.tf === k), n = T.length, Rm = T.reduce((a, t) => a + t.R, 0) / n, pnl = T.reduce((a, t) => a + t.pnl, 0), fees = T.reduce((a, t) => a + t.notional * 2 * cost, 0), sd = Math.sqrt(T.reduce((a, t) => a + (t.R - Rm) ** 2, 0) / Math.max(1, n - 1));
      const st = med(T.map(t => t.stopDist)), feeR = 2 * cost / st;
      return `<tr><td>${k}</td><td>${starts[k] ? dt(starts[k]).slice(0, 10) : '—'}</td><td>${n}</td><td>${(T.filter(t => t.pnl > 0).length / n * 100).toFixed(0)} %</td><td class="${Rm >= 0 ? 'up' : 'dn'}">${(Rm >= 0 ? '+' : '') + Rm.toFixed(2)} R <small>(t ${(sd ? Rm / sd * Math.sqrt(n) : 0).toFixed(1)})</small></td><td class="${pnl >= 0 ? 'up' : 'dn'}">${usd(pnl)}</td><td>${usd(fees)}</td><td>${(st * 100).toFixed(2).replace('.', ',')} %</td><td class="${feeR > 0.15 ? 'dn' : ''}">${feeR.toFixed(2)} R</td></tr>`; });
    const t0s = Object.values(starts), spread = t0s.length ? (Math.max(...t0s) - Math.min(...t0s)) / 86400 : 0;
    $('#stMarkets').innerHTML = `<table class="bt-t"><tr><th>Marché</th><th>Trades depuis</th><th>Trades</th><th>Gagnants</th><th>Espérance</th><th>Résultat</th><th>Frais payés</th><th>Stop médian</th><th>Frais aller-retour, en R</th></tr>${rows.join('')}</table>` +
      (spread > 60 && !cfg.align ? `<div class="bt-small dn">Attention : les marchés ne commencent pas à la même date (écart de ${Math.round(spread)} jours). Les timeframes courts n’ont que les dernières années : dans « Résultat par année », les années récentes mélangent plus de marchés et de trades que les anciennes. Coche « Même période pour tous les marchés » pour comparer à armes égales.</div>` : '') +
      `<div class="bt-small bt-dim">« Frais aller-retour, en R » : part du risque mangée par les frais à chaque trade (frais × 2 ÷ stop médian). Au-delà de 0,15 R (en rouge), les frais pèsent lourd : c’est le cas des petits timeframes, où le stop est serré.</div>`;
  }
  function drawChart() {
    const el = $('#stEq'); if (!el || !LW || !el.clientWidth) return;
    if (!R.chart) { R.chart = LW.createChart(el, { autoSize: true, layout: { background: { type: 'solid', color: 'transparent' }, textColor: '#9aa0ae', fontSize: 11 }, grid: { vertLines: { color: '#20253a' }, horzLines: { color: '#20253a' } }, rightPriceScale: { borderColor: '#2a2e39', mode: 1 }, timeScale: { borderColor: '#2a2e39', timeVisible: true } });
      R.s1 = R.chart.addSeries(LW.LineSeries, { color: '#8a93a8', lineWidth: 2, priceLineVisible: false, title: 'sans bot' }); R.s2 = R.chart.addSeries(LW.LineSeries, { color: '#26a69a', lineWidth: 2, priceLineVisible: false, title: 'avec bot' }); }
    const u = (c) => { const m = new Map(); c.forEach(p => m.set(p.time, p.value)); return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([time, value]) => ({ time, value })); };
    R.s1.setData(u(R.res.plain.curve)); R.s2.setData(u(R.res.bot.curve));
    if (!R.s3) R.s3 = R.chart.addSeries(LW.LineSeries, { color: '#f7c948', lineWidth: 2, lineStyle: 2, priceLineVisible: false, title: 'wallet saver (avec bot)' });
    const wsc = R.res.bot.curve.filter(p => p.ws > 0).map(p => ({ time: p.time, value: p.ws })); R.s3.setData(cfg.ws > 0 ? u(wsc) : []); R.chart.timeScale().fitContent();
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
    CORE.showTrade({ sym: t.sym, tf: t.tf, market: t.market, tIn: t.tIn, tOut: t.tOut, side: t.side, entry: t.entry, exit: t.exit, sl: t.sl, pnl: t.pnl, R: t.R, why: t.why, label: `Stratégie Bollinger ${R.res.period || cfg.period} × ${R.res.mult || cfg.mult} (${exitName()})`, indicators: { bb: { p: R.res.period || cfg.period, m: R.res.mult || cfg.mult } } });
  }
  function exportCsv() {
    if (!R.res) return; const P = R.view === 'bot' ? R.res.bot : R.res.plain;
    const L = ['entree_utc,marche,timeframe,sens,prix_entree,stop_initial,sortie_utc,prix_sortie,raison,R,resultat_usd,capital_apres,avis_bot_atr'].concat(P.trades.map(t => [dt(t.tIn), t.sym, t.tf, t.side > 0 ? 'achat' : 'vente', t.entry, t.sl, dt(t.tOut), t.exit, `"${t.why}"`, t.R.toFixed(3), t.pnl.toFixed(2), t.eqAfter.toFixed(2), t.score === null ? '' : t.score.toFixed(3)].join(',')));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\n')], { type: 'text/csv' })); a.download = `strategie_bollinger_${R.view === 'bot' ? 'avec' : 'sans'}_bot.csv`; a.click();
  }
  function readUI() {
    const num = (id, d) => { const v = parseFloat($('#' + id).value); return Number.isFinite(v) ? v : d; };
    Object.assign(cfg, { ws: Math.min(100, Math.max(0, num('stWs', 5))), wsAuto: $('#stWsAuto').checked, nsim: Math.min(10000, Math.max(1, Math.round(num('stNsim', 1000)))), mcVer: $('#stMcVer').value, mcCrit: $('#stMcCrit').value });
    Object.assign(cfg, { minDur: Math.max(0, Math.round(num('stMinDur', 0))), side: +$('#stSide').value || 0, align: $('#stAlign').checked });
    Object.assign(cfg, { slA: Math.max(0, num('stSlA', 0.5)), maxB: Math.max(0, Math.round(num('stMaxB', 0))), minV: Math.max(0, num('stMinV', 0)), fresh: Math.max(0, Math.round(num('stFresh', 0))) });
    Object.assign(cfg, { fr: $('#stFr').checked, ac: $('#stAc').checked, tb: $('#stTb').checked, bg: $('#stBg').checked });
    Object.assign(cfg, { exit: $('#stExit').value, pre: $('#stPre').checked, preRank: Math.min(100, Math.max(1, num('stPreRank', 50))), preS0: num('stPreS0', 0.3), preS1: num('stPreS1', 2) });
    Object.assign(cfg, { period: Math.max(5, Math.round(num('stPer', 20))), zp0: Math.max(5, Math.round(num('stZp0', 60))), zp1: Math.max(5, Math.round(num('stZp1', 70))), zm0: num('stZm0', 2.8), zm1: num('stZm1', 3), zn: +$('#stZn').value || 3 });
    Object.assign(cfg, { syms: $('#stSyms').value, tfs: $$('#stTfs input:checked').map(i => i.value), mult: Math.max(0.5, num('stMult', 2.5)), bars: +$('#stBars').value, market: $('#stMkt').value, capital: num('stCap', 10000), risk: num('stRisk', 1), lev: num('stLev', 5), maxPos: num('stMax', 4), cost: num('stCost', 0.05), filter: $('#stFilter').checked, be: $('#stBe').checked, size: $('#stSize').checked });
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { }
  }
  function toUI() {
    $('#stSyms').value = cfg.syms; $$('#stTfs input').forEach(i => { i.checked = cfg.tfs.includes(i.value); }); $('#stMult').value = String(cfg.mult); $('#stPer').value = String(cfg.period); $('#stExit').value = cfg.exit; $('#stFr').checked = !!cfg.fr; $('#stAc').checked = !!cfg.ac; $('#stTb').checked = !!cfg.tb; $('#stSlA').value = cfg.slA ?? 0.5; $('#stMaxB').value = cfg.maxB || 0; $('#stMinV').value = cfg.minV || 0; $('#stFresh').value = cfg.fresh || 0; $('#stBg').checked = !!cfg.bg; $('#stMinDur').value = cfg.minDur; $('#stWs').value = cfg.ws; $('#stWsAuto').checked = cfg.wsAuto; $('#stNsim').value = cfg.nsim; $('#stMcVer').value = cfg.mcVer; $('#stMcCrit').value = cfg.mcCrit; $('#stSide').value = String(cfg.side); $('#stAlign').checked = cfg.align; $('#stPre').checked = cfg.pre; $('#stPreRank').value = cfg.preRank; $('#stPreS0').value = cfg.preS0; $('#stPreS1').value = cfg.preS1; $('#stZp0').value = cfg.zp0; $('#stZp1').value = cfg.zp1; $('#stZm0').value = cfg.zm0; $('#stZm1').value = cfg.zm1; $('#stZn').value = String(cfg.zn); $('#stBars').value = String(cfg.bars); $('#stMkt').value = cfg.market;
    $('#stCap').value = cfg.capital; $('#stRisk').value = cfg.risk; $('#stLev').value = cfg.lev; $('#stMax').value = cfg.maxPos; $('#stCost').value = cfg.cost; $('#stFilter').checked = cfg.filter; $('#stBe').checked = cfg.be; $('#stSize').checked = cfg.size;
  }
  window.addEventListener('load', () => {
    if (!$('#tab-strat')) return; toUI();
    $('#stPreset').addEventListener('change', (e) => { const P = PRESETS[e.target.value]; if (!P) return; Object.assign(cfg, P); toUI(); $('#stPreset').value = ''; try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (er) { }
      if (R.list && !R.busy && R.dataKey === dataKey()) { compute(); render(); R.zone = null; $('#stZoneCard').hidden = true; msg(`Stratégie appliquée : bandes ${cfg.period} × ${cfg.mult}, ${exitName()}.`); } else msg(`Stratégie choisie : bandes ${cfg.period} × ${cfg.mult}, ${exitName()}. Clique « Lancer la simulation ».`); });
    ['#stSlA', '#stMaxB', '#stMinV', '#stFresh', '#stFr', '#stAc', '#stTb', '#stBg', '#stExit', '#stPre', '#stPreRank', '#stPreS0', '#stPreS1', '#stMinDur', '#stSide', '#stAlign', '#stWs', '#stCap', '#stRisk', '#stLev', '#stMax', '#stCost'].forEach(id => $(id).addEventListener('change', () => { if (R.busy || !R.list || R.dataKey !== (readUI(), dataKey())) return; try { compute(); render(); R.zone = null; $('#stZoneCard').hidden = true; msg(`Recalculé : bandes ${cfg.period} × ${cfg.mult}, ${exitName()}. Relance « Tester la zone » pour la grille.`); } catch (e) { console.error(e); } }));
    $('#stMc').onclick = monteCarlo;
    $('#stMcTab').addEventListener('click', (e) => { const tr = e.target.closest('tr[data-k]'); if (!tr || !R.mc || R.busy) return; const r = R.mc.res[+tr.dataset.k];
      Object.assign(cfg, { risk: r.o.risk, lev: r.o.lev, maxPos: r.o.maxPos, ws: Math.round(r.o.ws * 100), period: 65, mult: 2.9, exit: 'mid', pre: false, minDur: 0, side: 0, fr: true, ac: true, tb: true }); toUI(); try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (er) { }
      compute(); render(); msg(`Réglages appliqués : risque ${r.o.risk} %, levier ${r.o.lev}, ${r.o.maxPos} positions, wallet saver ${Math.round(r.o.ws * 100)} %, stratégie 65 × 2,9.`); });
    $('#stRun').onclick = () => run(); $('#stCsv').onclick = exportCsv; $('#stZone').onclick = zone;
    $$('#stZView button').forEach(b => b.onclick = () => { R.zView = b.dataset.v; renderZone(); }); $$('#stZPer button').forEach(b => b.onclick = () => { R.zPer = b.dataset.v; renderZone(); });
    $('#stZoneGrid').addEventListener('click', (e) => { const td = e.target.closest('td[data-p]'); if (!td || R.busy || !R.list) return; cfg.period = +td.dataset.p; cfg.mult = +td.dataset.m; toUI(); try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (er) { }
      compute(); render(); renderZone(); msg(`Réglage ${cfg.period} × ${cfg.mult} affiché (trades et courbe ci-dessous).`); });
    $$('#stView button').forEach(b => b.onclick = () => { R.view = b.dataset.v; render(); });
    $('#stSort').onchange = (e) => { R.sort = e.target.value; renderTrades(); };
    $('#stTrades').addEventListener('click', (e) => { const tr = e.target.closest('tr[data-k]'); if (!tr) return; const P = R.view === 'bot' ? R.res.bot : R.res.plain; replay(P.trades[+tr.dataset.k]); });
    $('#tabs button[data-t="strat"]').addEventListener('click', () => setTimeout(() => { if (R.res) drawChart(); }, 50));
    msg('Règle : entrée à la 1re clôture hors des bandes de Bollinger (période × multiplicateur au choix), dans le sens de la sortie ; stop de l’autre côté de la bougie de sortie (+ 0,5 ATR) ; sortie au retour de l’autre côté de la moyenne des bandes (40 bougies max). Clique « Lancer la simulation ».');
  });

  /* ---------- Compressions des bandes (squeeze) : la liste des cas étudiés, rejouables ---------- */
  const SQK = 'strat_squeeze_v2', SQD = { mode: 'break', minDur: 0, syms: 'BTCUSDT,ETHUSDT,SOLUSDT,BNBUSDT,XRPUSDT,ADAUSDT,ANKRUSDT,CELRUSDT,COTIUSDT,CTSIUSDT,DENTUSDT,HOTUSDT,IOSTUSDT,OGNUSDT,ONEUSDT,SKLUSDT', tf: '4h', p: 0.2, bars: 15000, costL: 0.05, costS: 0.1 };
  const sq = Object.assign({}, SQD, (() => { try { return JSON.parse(localStorage.getItem(SQK)) || {}; } catch (e) { return {}; } })());
  const Q = { busy: false, ev: [], mk: [], grp: 'all', sort: 'time', one: '' };
  const PRN = { pb: 'Prix au-dessus du milieu des bandes', rsi: 'RSI 14 > 50', sma: 'Prix au-dessus de la SMA 50', flux: 'Flux acheteur (10 bougies)' };
  const sqMsg = (t) => { $('#sqMsg').textContent = t; };
  async function sqRun() {
    if (Q.busy) return; Q.busy = true; $('#sqRun').disabled = true;
    const num = (id, d) => { const v = parseFloat($('#' + id).value); return Number.isFinite(v) ? v : d; };
    Object.assign(sq, { mode: $('#sqMode').value, minDur: Math.max(0, num('sqDur', 0)), syms: $('#sqSyms').value, tf: $('#sqTf').value, p: +$('#sqP').value, bars: +$('#sqBars').value, costL: num('sqCostL', 0.05), costS: num('sqCostS', 0.1) });
    try { localStorage.setItem(SQK, JSON.stringify(sq)); } catch (e) { }
    try {
      const syms = sq.syms.split(/[,\s;]+/).map(x => x.trim().toUpperCase()).filter(Boolean); if (!syms.length) throw new Error('aucun symbole');
      const ev = [], mk = [], now = Date.now() / 1000; let k = 0;
      for (const sym of syms) {
        sqMsg(`Téléchargement et analyse ${++k} / ${syms.length} : ${sym} ${sq.tf}…`);
        let c; try { c = (await D.klinesMany(sym, sq.tf, sq.bars, 'spot')).filter(x => x.time + D.TF[sq.tf] <= now); } catch (e) { mk.push({ sym, err: e.message }); continue; }
        if (c.length < 400) { mk.push({ sym, err: `historique trop court (${c.length} bougies)` }); continue; }
        const qv = c.reduce((a, x) => a + x.close * (x.volume || 0), 0) / c.length * 86400 / D.TF[sq.tf], small = qv < 50e6;
        const cost = (small ? sq.costS : sq.costL) / 100;
        if (sq.mode === 'break') { const E = ST.squeezeBreaks(c, { p: sq.p, cost, minDur: sq.minDur }); mk.push({ sym, qv, small, n: E.length, from: c[0].time, to: c[c.length - 1].time }); E.forEach(e => ev.push(Object.assign(e, { kind: 'break', sym, tf: sq.tf, small }))); }
        else { const r = ST.squeezes(c, { p: sq.p, cost });
          mk.push({ sym, qv, small, n: r.events.length, ampR: r.ampMedRandom, ctl: r.ctl, from: c[0].time, to: c[c.length - 1].time });
          r.events.forEach(e => ev.push(Object.assign(e, { kind: 'start', sym, tf: sq.tf, small }))); }
        await new Promise(r => setTimeout(r, 0));
      }
      Q.ev = ev; Q.mk = mk; Q.one = ''; Q.mode = sq.mode;
      const bad = mk.filter(m => m.err);
      sqMsg(`${ev.length} ${sq.mode === 'break' ? 'cassures pendant une compression' : 'compressions'} trouvées sur ${mk.length - bad.length} marché(s)${bad.length ? ` · ignorés : ${bad.map(m => m.sym + ' (' + m.err + ')').join(', ')}` : ''}.`);
      $('#sqMk').innerHTML = '<option value="">tous</option>' + mk.filter(m => !m.err).map(m => `<option value="${m.sym}">${m.sym} (${m.small ? 'petite' : 'grosse'}, ${m.n})</option>`).join('');
      sqSummary(); sqList();
    } catch (e) { console.error(e); sqMsg('Échec : ' + e.message); } finally { Q.busy = false; $('#sqRun').disabled = false; }
  }
  const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, medi = (a) => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN;
  const tstat = (a) => { if (a.length < 2) return 0; const m = mean(a), sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); return sd ? m / sd * Math.sqrt(a.length) : 0; };
  const fRr = (a) => a.length ? `${(mean(a) >= 0 ? '+' : '') + mean(a).toFixed(2)} R <small>(t ${tstat(a).toFixed(1)}, ${a.length})</small>` : '—';
  function sqSummary() {
    if (Q.mode === 'break') return sqSummaryBreak();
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
  function sqSummaryBreak() {
    const groups = [['Petites cryptos', Q.ev.filter(e => e.small)], ['Grosses cryptos', Q.ev.filter(e => !e.small)], ['Toutes', Q.ev]].filter(g => g[1].length);
    const pc1 = (x) => (x * 100).toFixed(1).replace('.', ',') + ' %', row = (nm, E) => { const D = E.filter(e => e.done);
      return `<tr><td>${nm}</td><td>${E.length}</td><td>${(E.filter(e => e.side > 0).length / Math.max(1, E.length) * 100).toFixed(0)} %</td><td>${pc1(medi(E.map(e => e.R1)))}</td><td>${medi(D.map(e => e.mfeR)).toFixed(2)} R</td><td>${pc1(medi(D.map(e => e.mfeP)))}</td><td>${pc1(D.filter(e => e.mfeR >= 3).length / Math.max(1, D.length))}</td><td>${pc1(D.filter(e => e.mfeR >= 5).length / Math.max(1, D.length))}</td><td>${pc1(D.filter(e => e.mfeR >= 10).length / Math.max(1, D.length))}</td><td>${fRr(E.filter(e => e.mid).map(e => e.mid.R))}</td><td>${fRr(E.filter(e => e.run).map(e => e.run.R))}</td></tr>`; };
    $('#sqSum').innerHTML = `<table class="bt-t"><tr><th>Groupe</th><th>Cassures</th><th>Vers le haut</th><th>Stop initial (médiane)</th><th>Va le plus loin avant le stop (médiane)</th><th>Soit en %</th><th>Atteint 3 R</th><th>Atteint 5 R</th><th>Atteint 10 R</th><th>Sortie à la moyenne</th><th>Laisser courir (stop suiveur 3 ATR)</th></tr>` +
      groups.map(([nm, E]) => row(nm, E) + row(nm + ' · vers le haut', E.filter(e => e.side > 0)) + row(nm + ' · vers le bas', E.filter(e => e.side < 0))).join('') + '</table>' +
      `<div class="bt-small bt-dim">1 R = distance entre l’entrée (clôture de la cassure) et le stop initial (autre côté de la bougie + 0,5 ATR). « Va le plus loin » : meilleur prix atteint dans le sens de la cassure avant que le stop soit touché (50 bougies). Frais comptés dans les R. Repère (étude, grosses cryptos 4h) : une cassure ordinaire atteint 10 R dans 2,4 % des cas ; les longues compressions (≥ 20 bougies) ont fait +0,42 R puis +0,98 R par trade avant/après juillet 2024 — à confirmer.</div>`;
  }
  const sgn = (v) => v > 0 ? '▲' : v < 0 ? '▼' : '·';
  function sqView() {
    let E = Q.ev.filter(e => (Q.grp === 'all' || (Q.grp === 'small') === e.small) && (!Q.one || e.sym === Q.one));
    const amp = (e) => e.kind === 'break' ? e.mfeR : (e.amp || 0);
    return E.slice().sort((a, b) => Q.sort === 'amp' ? amp(b) - amp(a) : Q.sort === 'rank' ? a.rank - b.rank : Q.sort === 'dur' ? (b.dur || 0) - (a.dur || 0) : b.time - a.time);
  }
  function sqList() {
    if (Q.mode === 'break') return sqListBreak();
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
  function sqListBreak() {
    $$('#sqGrp button').forEach(b => b.classList.toggle('on', b.dataset.v === Q.grp));
    const E = sqView(), show = E.slice(0, 1500), R = (x) => x ? `<td class="${x.R >= 0 ? 'up' : 'dn'}" title="${x.why}">${(x.R >= 0 ? '+' : '') + x.R.toFixed(2)}</td>` : '<td>—</td>';
    $('#sqList').innerHTML = `<table class="bt-t st-tt"><tr><th>Cassure (UTC)</th><th>Marché</th><th>Type</th><th>Sens</th><th>Largeur avant</th><th>Rang (250 bougies)</th><th>Compression depuis</th><th>Stop initial</th><th>Va jusqu’à (avant le stop)</th><th>R sortie à la moyenne</th><th>R laisser courir</th></tr>` +
      show.map(e => `<tr data-k="${Q.ev.indexOf(e)}" title="Cliquer pour rejouer cette cassure dans le graphique principal"><td>${dt(e.time)}</td><td>${e.sym} ${e.tf}</td><td>${e.small ? 'petite' : 'grosse'}</td><td class="${e.side > 0 ? 'up' : 'dn'}">${e.side > 0 ? 'par le haut' : 'par le bas'}</td><td>${(e.bw * 100).toFixed(2).replace('.', ',')} %</td><td>${(e.rank * 100).toFixed(1).replace('.', ',')} %</td><td>${e.dur} b.</td><td>${(e.R1 * 100).toFixed(2).replace('.', ',')} %</td>` +
        `<td class="${e.mfeR >= 3 ? 'up' : ''}">${e.mfeR.toFixed(1)} R <small>(${(e.mfeP * 100).toFixed(1).replace('.', ',')} %)</small>${e.done ? '' : ' <small>en cours</small>'}</td>${R(e.mid)}${R(e.run)}</tr>`).join('') + '</table>';
    $('#sqCount').textContent = `${E.length} cassures${E.length > show.length ? ` (${show.length} affichées)` : ''}`;
  }
  function sqReplayBreak(e) {
    const b = $('#tabs button[data-t="chart"]'); if (b) b.click();
    const up = e.side > 0, ts = D.TF[e.tf], end = Math.max(e.run ? e.run.t : 0, e.mid ? e.mid.t : 0, e.mfeT || 0, e.time + ts), col = (r) => r >= 0 ? '#26a69a' : '#ef5350';
    const mks = [{ time: e.t0, position: 'aboveBar', color: '#f7c948', shape: 'square', text: `Compression (${e.dur} b. sous 20 %)` },
      { time: e.time, position: up ? 'belowBar' : 'aboveBar', color: '#4fc3f7', shape: up ? 'arrowUp' : 'arrowDown', text: `Cassure ${up ? 'haute' : 'basse'} · rang ${(e.rank * 100).toFixed(1)} %` }];
    if (e.mfeT) mks.push({ time: e.mfeT, position: up ? 'aboveBar' : 'belowBar', color: '#f7c948', shape: 'circle', text: `Plus loin avant le stop : ${e.mfeR.toFixed(1)} R` });
    if (e.mid) mks.push({ time: e.mid.t, position: up ? 'aboveBar' : 'belowBar', color: col(e.mid.R), shape: 'circle', text: `Sortie moyenne ${(e.mid.R >= 0 ? '+' : '') + e.mid.R.toFixed(2)} R` });
    if (e.run) mks.push({ time: e.run.t, position: up ? 'aboveBar' : 'belowBar', color: col(e.run.R), shape: 'circle', text: `Sortie « courir » ${(e.run.R >= 0 ? '+' : '') + e.run.R.toFixed(2)} R` });
    CORE.showTrade({ sym: e.sym, tf: e.tf, market: 'spot', tIn: Math.min(e.t0, e.time), tOut: end, side: e.side, entry: e.close, exit: e.mid ? e.mid.px : e.close, sl: e.sl, pnl: e.mid ? e.mid.R : 0, label: 'cassure après compression',
      indicators: { bb: { p: 20, m: 2 }, bbwd: { p: 20, m: 2 } }, markers: mks,
      lines: [{ price: e.close, color: '#4fc3f7', style: 2, title: 'entrée (clôture de la cassure)' }, { price: e.sl, color: '#ef5350', style: 0, title: 'stop initial (1 R)' }, { price: e.close * (1 + e.side * 3 * e.R1), color: '#26a69a', style: 2, title: '3 R' }, { price: e.close * (1 + e.side * 10 * e.R1), color: '#26a69a', style: 2, title: '10 R' }],
      text: `Cassure ${up ? 'par le HAUT' : 'par le BAS'} ${e.sym} ${e.tf} le ${dt(e.time)} UTC après ${e.dur} bougie(s) de compression (largeur ${(e.bw * 100).toFixed(2)} %, rang ${(e.rank * 100).toFixed(1)} % des 250 dernières). Stop initial ${(e.R1 * 100).toFixed(2)} % (1 R). Le prix est allé jusqu’à ${e.mfeR.toFixed(1)} R (${(e.mfeP * 100).toFixed(1)} %) avant le stop. Sortie à la moyenne : ${e.mid ? (e.mid.R >= 0 ? '+' : '') + e.mid.R.toFixed(2) + ' R' : '—'} ; laisser courir : ${e.run ? (e.run.R >= 0 ? '+' : '') + e.run.R.toFixed(2) + ' R' : '—'}. « Retour au direct » pour quitter.` });
  }
  function sqReplay(e) {
    if (e.kind === 'break') return sqReplayBreak(e);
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
    if (Q.mode === 'break') { const L = ['cassure_utc,marche,timeframe,type,sens,cloture,stop_initial,stop_pct,largeur_avant_pct,rang_pct,compression_bougies,va_jusqua_R,va_jusqua_pct,R_sortie_moyenne,R_laisser_courir'].concat(sqView().map(e => [dt(e.time), e.sym, e.tf, e.small ? 'petite' : 'grosse', e.side > 0 ? 'haut' : 'bas', e.close, e.sl, (e.R1 * 100).toFixed(3), (e.bw * 100).toFixed(3), (e.rank * 100).toFixed(1), e.dur, e.mfeR.toFixed(2), (e.mfeP * 100).toFixed(2), e.mid ? e.mid.R.toFixed(3) : '', e.run ? e.run.R.toFixed(3) : ''].join(',')));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\n')], { type: 'text/csv' })); a.download = `cassures_compression_${sq.tf}.csv`; a.click(); return; }
    const L = ['compression_utc,marche,timeframe,type,cloture,bande_haute,bande_basse,largeur_pct,rang_pct,cassure_utc,cassure_sens,cassure_apres_bougies,mouvement_20b_atr,indice_pctB,indice_rsi,indice_sma50,indice_flux,R_cassure,sortie_cassure,R_anticipe,sens_anticipe'].concat(sqView().map(e => [dt(e.time), e.sym, e.tf, e.small ? 'petite' : 'grosse', e.close, e.up, e.lo, (e.bw * 100).toFixed(3), (e.rank * 100).toFixed(1), e.brk ? dt(e.brk.time) : '', e.brk ? (e.brk.side > 0 ? 'haut' : 'bas') : '', e.brk ? e.brk.bars : '', e.amp === null ? '' : e.amp.toFixed(2), e.pred.pb, e.pred.rsi, e.pred.sma, e.pred.flux, e.cont ? e.cont.R.toFixed(3) : '', e.cont ? `"${e.cont.why}"` : '', e.anti && e.anti.R !== null ? e.anti.R.toFixed(3) : '', e.anti ? e.anti.side : ''].join(',')));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\n')], { type: 'text/csv' })); a.download = `compressions_bollinger_${sq.tf}.csv`; a.click();
  }
  function sqInit() {
    if (!$('#sqCard')) return;
    $('#sqMode').value = sq.mode; $('#sqDur').value = sq.minDur; const syncMode = () => { $('#sqDurL').style.display = $('#sqMode').value === 'break' ? '' : 'none'; }; $('#sqMode').onchange = syncMode; syncMode();
    $('#sqSyms').value = sq.syms; $('#sqTf').value = sq.tf; $('#sqP').value = String(sq.p); $('#sqBars').value = String(sq.bars); $('#sqCostL').value = sq.costL; $('#sqCostS').value = sq.costS;
    $('#sqRun').onclick = sqRun; $('#sqCsv').onclick = sqCsv;
    $$('#sqGrp button').forEach(b => b.onclick = () => { Q.grp = b.dataset.v; sqList(); });
    $('#sqMk').onchange = (e) => { Q.one = e.target.value; sqList(); }; $('#sqSort').onchange = (e) => { Q.sort = e.target.value; sqList(); };
    $('#sqList').addEventListener('click', (e) => { const tr = e.target.closest('tr[data-k]'); if (tr) sqReplay(Q.ev[+tr.dataset.k]); });
    sqMsg('Clique « Lister les compressions » : le terminal télécharge l’historique de chaque symbole (spot) et retrouve toutes les compressions avec les règles de l’étude.');
  }
  window.addEventListener('load', sqInit);
  window.STRATUI = { run, zone, sqRun, state: () => ({ cfg, R, Q }) };
})();
