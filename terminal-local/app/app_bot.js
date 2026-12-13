/* Bot de trading fictif (v3) : interface, flux en direct et gestion de la position. Aucun ordre réel.
   Les calculs lourds (walk-forward, recherche de politique, traders au hasard) tournent en continu dans un Web Worker (bot_engine.js).
   La page suit le prix toutes les 400 ms : stop et objectif vérifiés à chaque mise à jour, stop suiveur, et une nouvelle prévision
   « comme si la bougie fermait maintenant » plusieurs fois par seconde pour ajuster la position en cours de bougie. */
'use strict';
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const CORE = window.CORE, D = window.DATA, PC = window.PC, IND = window.IND, LW = window.LightweightCharts;
  if (!CORE || !D || !window.BotEngineFactory) return;
  const ENG = window.BotEngineFactory(), HM = 5, KEY = 'bot_v3';
  const DEF = { tactic: 'auto', hist: 10000, K: 40, walk: 5000, cost: 0.05, risk: 1, lev: 10, capital: 10000, mode: 'auto', manual: { thr: 0.1, h: 0, tp: 1.5, sl: 1, trail: 0, be: 0, flip: 1, ext: 0, agree: 0, fees: 1, give: 0.25 }, gate: true, intra: false, chartExpert: true, forceFees: true, give: 0.25, v: 2 };
  const store = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  const cfg = Object.assign({}, DEF, store.cfg || {}); cfg.manual = Object.assign({}, DEF.manual, (store.cfg || {}).manual);
  if (cfg.v !== 2) { cfg.intra = false; cfg.walk = Math.max(cfg.walk, 5000); cfg.v = 2; }   // V9.1 : ajustements en cours de bougie (non simulés) désactivés par défaut
  const freshAcct = () => ({ eq: cfg.capital, peak: cfg.capital, dd: 0, start: Date.now(), trades: [], pos: null, sym: null, tf: null, market: null, seq: 0 });
  let acct = Object.assign(freshAcct(), store.acct || {});
  const R = { on: false, ready: false, busy: false, sym: null, tf: null, market: null, tfs: 60, hist: [], w: null, sum: null, live: null, lastClosed: null, ext: null,
    timer: 0, querying: false, appending: false, lastQ: 0, qN: 0, qT0: Date.now(), qps: 0, restAt: 0, rest: null, price: null, forming: null, src: '', lineSig: '', mkSig: '', eqMode: 'live', note: '' };

  /* ---------- outils ---------- */
  const cost = () => cfg.cost / 100;
  const HS = () => (R.live && R.live.hs) || (R.sum && R.sum.hs) || [1, 2, 3, 4, 5], bars = (k) => HS()[k - 1] || k, nbB = (n) => `${n} bougie${n > 1 ? 's' : ''}`;
  const fx = (v, d) => CORE.fmt.p(v, d), sgn = (v, d = 2) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d);
  const pc = (v, d = 1) => (v * 100).toFixed(d).replace('.', ',') + ' %', spc = (v, d = 2) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(d).replace('.', ',') + ' %';
  const usd = (v) => (v >= 0 ? '' : '−') + Math.abs(v).toLocaleString('fr-FR', { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + ' $';
  const when = (s) => new Date(s * 1000).toISOString().slice(5, 16).replace('T', ' ');
  const clock = (ms) => new Date(ms).toLocaleTimeString('fr-FR');
  const esc = (t) => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const pause = () => new Promise(r => setTimeout(r, 0));
  let saveT = 0; const save = (now) => { clearTimeout(saveT); const f = () => { try { localStorage.setItem(KEY, JSON.stringify({ cfg, acct })); } catch (e) { msg('Mémoire du navigateur pleine : exporte puis efface le journal.'); } }; if (now) f(); else saveT = setTimeout(f, 800); };
  const msg = (t) => { const el = $('#btMsg'); if (el) el.textContent = t; };
  function progress(f, label) {
    const box = $('#btProg'); if (!box) return;
    if (f === null) { box.hidden = true; return; }
    box.hidden = false; $('#btProgBar').style.width = (Math.max(0, Math.min(1, f)) * 100).toFixed(1) + '%'; $('#btProgTxt').textContent = label + ' · ' + Math.round(f * 100) + ' %';
  }
  const polText = (p) => !p ? '—' : [p.h ? `horizon ${nbB(bars(p.h))}` : `meilleur horizon (${HS()[0]} à ${HS()[4]} bougies)`, `seuil ${p.thr.toFixed(2)} ATR au-delà des frais`, p.tp ? `objectif ${p.tp} ATR` : 'sans objectif fixe', `stop ${p.sl} ATR`,
    p.trail ? `stop suiveur ${p.trail} ATR` : null, p.be ? `point mort à +${p.be} ATR` : null, p.flip ? 'sortie si la prévision se retourne' : null, p.ext ? 'prolongation si elle reste favorable' : null, p.agree ? 'horizons concordants exigés' : null, p.fees ? `frais remboursés d’abord, puis on laisse courir (au plus ${p.give || 0.25} % rendus)` : null, p.tp ? 'ratio minimum 1:1' : null].filter(Boolean).join(' · ');

  /* ---------- Worker ---------- */
  function makeWorker(onMsg) {
    try {
      const src = 'var BotEngineFactory = ' + window.BotEngineFactory.toString() + ';\nvar core = BotEngineFactory().create(function (m) { self.postMessage(m); });\nself.onmessage = function (e) { core(e.data); };';
      const url = URL.createObjectURL(new Blob([src], { type: 'application/javascript' })), w = new Worker(url);
      w.onmessage = (e) => onMsg(e.data); w.onerror = (e) => onMsg({ type: 'error', message: 'Worker : ' + (e.message || 'erreur') });
      return { post: (m) => w.postMessage(m), kill: () => w.terminate(), kind: 'Web Worker' };
    } catch (e) {
      const core = window.BotEngineFactory().create(m => setTimeout(() => onMsg(m), 0));
      return { post: (m) => setTimeout(() => core(m), 0), kill: () => core({ type: 'stop' }), kind: 'page (Worker indisponible)' };
    }
  }
  const engCfg = () => ({ tactic: cfg.tactic === 'auto' ? ENG.tacticFor(R.tfs) : cfg.tactic, tf: R.tfs, K: cfg.K, pool: 10000, walk: cfg.walk, cost: cost(), risk: cfg.risk / 100, lev: cfg.lev, mode: cfg.mode, manual: Object.assign({}, cfg.manual), forceFees: cfg.forceFees, give: cfg.give });

  /* ---------- indicateurs du graphique principal comme expert supplémentaire ---------- */
  function mkX(k) {
    const tf = R.tfs, col = (f) => k.map(f), X = { cs: k, n: k.length, der: CORE.S.sym === R.sym && CORE.S.tf === R.tf ? CORE.T.der : null, tfMin: tf / 60, ppy: 365 * 86400 / tf, o: col(c => c.open), h: col(c => c.high), l: col(c => c.low), c: col(c => c.close), v: col(c => c.volume), t: col(c => c.time), tbv: col(c => c.tbv) };
    X.timeAt = (i) => X.t[0] + i * tf; return X;
  }
  function extSpec() {
    let defs = CORE.activeDefs().filter(d => !d.needDer && !['pat', 'zz', 'vp'].includes(d.id));
    if (!defs.length) defs = ['ema1', 'rsi', 'macd'].map(id => CORE.REG.find(d => d.id === id)).filter(Boolean);
    return { defs: defs.map(d => ({ id: d.id, P: Object.assign({}, CORE.paramsOf(d)) })), fib: (CORE.S.proj && CORE.S.proj.mult) || 3 };
  }
  function extCompute(k, spec) {
    const X = mkX(k), atr = IND.atr(X.h, X.l, X.c, 14), series = [], names = [];
    spec.defs.forEach(s => {
      const d = CORE.REG.find(r => r.id === s.id); if (!d) return; let res; try { res = d.calc(X, s.P); } catch (e) { return; }
      if (!res || res.special || !res.series) return;
      res.series.forEach(sp => { if (!sp.arr || !sp.arr.length) return; series.push({ arr: sp.arr, overlay: !d.sub }); names.push(d.name + (res.series.length > 1 ? ' ' + (sp.label || '') : '')); });
    });
    const cols = PC.buildFeatures(series, X.c, atr), fb = PC.fibFeatures(X.h, X.l, X.c, atr, spec.fib); cols.push(...fb.cols); names.push(...fb.names);
    return { cols, names };
  }
  /* garde-fou : une colonne qui change quand on ajoute des bougies (elle « voit le futur ») ou quand on la calcule sur une queue de 1 500 bougies est retirée */
  function extBuild(k) {
    const spec = extSpec(), full = extCompute(k, spec), n = k.length, bad = new Set(), diff = (a, b) => (Number.isFinite(a) !== Number.isFinite(b)) || (Number.isFinite(a) && Math.abs(a - b) > 1e-3 * (1 + Math.abs(a)));
    const cut = n - 200, part = extCompute(k.slice(0, cut), spec);
    for (let j = cut - 150; j < cut; j++) full.cols.forEach((col, q) => { if (diff(col[j], part.cols[q][j])) bad.add(q); });
    [n - 1, n - 301].forEach(i => { const t = extCompute(k.slice(Math.max(0, i - 1499), i + 1), spec), m = t.cols[0] ? t.cols[0].length - 1 : 0; full.cols.forEach((col, q) => { if (diff(col[i], t.cols[q][m])) bad.add(q); }); });
    const keep = full.names.map((_, q) => q).filter(q => !bad.has(q));
    return { spec, keep, names: keep.map(q => full.names[q]), removed: [...bad].map(q => full.names[q]), cols: keep.map(q => Float32Array.from(full.cols[q], v => Number.isFinite(v) ? v : NaN)) };
  }
  /* lignes « graphique » des dernières bougies de k (calculées sur une queue de 1 500 bougies) */
  function extRows(k, count) {
    if (!R.ext || !R.ext.keep.length) return null;
    const t = extCompute(k.slice(Math.max(0, k.length - 1500 - count)), R.ext.spec), m = t.cols[0] ? t.cols[0].length : 0, out = [];
    for (let r = m - count; r < m; r++) out.push(R.ext.keep.map(q => { const v = t.cols[q] ? t.cols[q][r] : NaN; return Number.isFinite(v) ? v : NaN; }));
    return out;
  }

  /* ---------- démarrage ---------- */
  const slim = (c) => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close, volume: c.volume || 0, tbv: c.tbv || 0 });
  async function start() {
    if (R.busy) return;
    const S = CORE.S;
    if (S.tf === '30s') { msg('Le bot ne fonctionne pas sur le 30s agrégé : choisis 1s, 1m ou plus dans la barre des timeframes.'); return; }
    if (acct.pos && (acct.pos.sym !== S.sym || acct.pos.tf !== S.tf)) { msg(`Une position est ouverte sur ${acct.pos.sym} ${acct.pos.tf} : remets le graphique sur ce marché ou clôture-la.`); return; }
    R.busy = true; R.ready = false; R.on = false; R.lastValid = undefined; R.live = null; R.lastClosed = null; stopLoop(); if (R.w) { R.w.kill(); R.w = null; }
    R.sym = S.sym; R.tf = S.tf; R.market = S.market; R.tfs = D.TF[S.tf];
    if (acct.sym !== R.sym || acct.tf !== R.tf) { if (acct.trades.length && acct.sym) R.note = `Nouveau marché (${R.sym} ${R.tf}) : le journal précédent (${acct.sym} ${acct.tf}) est conservé.`; acct.sym = R.sym; acct.tf = R.tf; acct.market = R.market; }
    renderHead();
    try {
      progress(0.01, `Téléchargement de ${cfg.hist.toLocaleString('fr-FR')} bougies ${R.sym} ${R.tf}`); msg('Téléchargement de l’historique…');
      const now = Date.now() / 1000, k = (await D.klinesMany(R.sym, R.tf, cfg.hist, R.market)).filter(c => c.time + R.tfs <= now).map(slim);
      if (k.length < 2000) throw new Error(`historique insuffisant (${k.length} bougies, il en faut 2 000)`);
      R.hist = k; R.ext = null;
      if (cfg.chartExpert) {
        progress(0.04, 'Indicateurs du graphique (contrôle anti-triche)'); await pause();
        try { R.ext = extBuild(k); } catch (e) { console.warn('expert graphique', e); R.ext = null; }
      }
      R.w = makeWorker(onWorker);
      R.w.post({ type: 'init', candles: k, ext: R.ext && R.ext.cols.length ? { names: R.ext.names, cols: R.ext.cols } : null, cfg: engCfg() });
      msg(`Calcul en cours (${R.w.kind}) : chaque bougie des ${cfg.walk.toLocaleString('fr-FR')} dernières est reprévue avec les seules données de l’époque…`);
    } catch (e) { console.error(e); progress(null); msg('Échec du démarrage : ' + e.message); R.busy = false; renderHead(); }
  }
  function stop() {
    R.on = false; R.ready = false; R.busy = false; stopLoop(); if (R.w) { R.w.kill(); R.w = null; } progress(null);
    CORE.botLines([]); R.lineSig = ''; prim.set(null); msg(acct.pos ? 'Bot arrêté : la position reste ouverte mais n’est plus gérée.' : 'Bot arrêté.'); renderAll();
  }
  function onWorker(m) {
    if (m.type === 'progress') { progress(0.06 + 0.94 * m.f, m.label); return; }
    if (m.type === 'error') { if (m.soft) return; console.error('moteur', m.message); msg('Moteur : ' + m.message); if (!R.ready) { R.busy = false; progress(null); renderHead(); } return; }
    if (m.type === 'ready' || m.type === 'bg') {
      const first = !R.ready; R.sum = m.summary;
      if (m.note) R.note = m.note;
      if (first) { R.ready = true; R.on = true; R.busy = false; progress(null); startLoop(); msg(R.sum.validated ? 'Prêt : avantage validé hors échantillon, le bot trade.' : (cfg.gate ? 'Prêt : aucun avantage prouvé hors échantillon pour l’instant, le bot observe (garde-fou actif).' : 'Prêt : avantage non prouvé, le bot trade quand même (garde-fou désactivé).')); }
      if (!first && R.lastValid !== undefined && R.lastValid !== R.sum.validated) msg(R.sum.validated ? 'Avantage désormais validé hors échantillon : entrées automatiques actives.' : (cfg.gate ? 'L’avantage n’est plus validé hors échantillon : le bot repasse en observation.' : 'L’avantage n’est plus validé (garde-fou désactivé, le bot continue).'));
      R.lastValid = R.sum.validated;
      if (first || m.type === 'ready') renderSummary(); else renderCounters();
      return;
    }
    if (m.type === 'closed') { R.appending = false; onClosed(m.list); sendQuery(); return; }
    if (m.type === 'live') { R.querying = false; if (!m.error) onLive(m); sendQuery(); return; }
  }

  /* ---------- flux en direct ---------- */
  function chartOk() {
    const S = CORE.S, T = CORE.T;
    if (S.sym !== R.sym || S.tf !== R.tf || S.market !== R.market || T.loading || !T.cs.length) return false;
    if (CORE.replaying && CORE.replaying()) return false;
    if (window.PROJ && window.PROJ.state && window.PROJ.state.on) return false;   // mode projection : le futur est caché sur le graphique
    const last = T.cs[T.cs.length - 1], now = Date.now() / 1000; return last.time + 2 * R.tfs > now;
  }
  async function source() {
    const now = Date.now() / 1000, tf = R.tfs;
    if (chartOk()) {
      const cs = CORE.T.cs, n = cs.length, last = cs[n - 1], lastDone = last.time + tf + 3 <= now;
      R.src = 'graphique (flux temps réel)';
      return { closed: cs.slice(Math.max(0, n - 60), lastDone ? n : n - 1).map(slim), forming: lastDone ? null : slim(last) };
    }
    R.src = 'Binance REST (le graphique affiche un autre marché)';
    if (Date.now() - R.restAt > 2000) {
      R.restAt = Date.now();
      const lastT = R.hist[R.hist.length - 1].time, gap = Math.ceil((now - lastT) / tf) + 3;
      try { R.rest = (await D.klinesMany(R.sym, R.tf, Math.min(1000, Math.max(3, gap)), R.market)).map(slim); } catch (e) { msg('Flux REST indisponible : ' + e.message); }
    }
    const k = R.rest || [], done = k.filter(c => c.time + tf <= now), cur = k.find(c => c.time + tf > now);
    return { closed: done, forming: cur || null };
  }
  async function tick() {
    if (!R.on || !R.ready) return;
    let s; try { s = await source(); } catch (e) { return; }
    const tf = R.tfs, lastT = R.hist[R.hist.length - 1].time;
    let fresh = s.closed.filter(c => c.time > lastT);
    if (fresh.length && fresh[0].time > lastT + tf) {   // trou (onglet en veille…) : on complète par REST
      try { const fill = (await D.klinesMany(R.sym, R.tf, Math.min(1000, Math.ceil((fresh[0].time - lastT) / tf) + 3), R.market)).map(slim), m = new Map(fill.concat(fresh).map(c => [c.time, c])); fresh = [...m.values()].filter(c => c.time > lastT && c.time + tf <= Date.now() / 1000).sort((a, b) => a.time - b.time); } catch (e) { return; }
    }
    if (fresh.length && !R.appending) {
      fresh.forEach(c => R.hist.push(c)); if (R.hist.length > cfg.hist + 5000) R.hist.splice(0, R.hist.length - cfg.hist - 5000);
      R.pendingBars = fresh; R.appending = true;
      R.w.post({ type: 'append', candles: fresh, extRows: extRows(R.hist, fresh.length) });
    }
    const f = s.forming; R.forming = f; R.price = f ? f.close : R.hist[R.hist.length - 1].close;
    if (acct.pos && f) tickManage(f);
    sendQuery();
    renderLive();
  }
  /* prévision « comme si la bougie fermait maintenant » : relancée dès que la précédente est revenue (au plus 4 par seconde) */
  function sendQuery() {
    const f = R.forming; if (!R.on || !R.ready || !R.w || !f || R.querying || R.appending) return;
    const wait = 250 - (Date.now() - R.lastQ); if (wait > 0) { clearTimeout(R.qTimer); R.qTimer = setTimeout(sendQuery, wait); return; }
    R.querying = true; R.lastQ = Date.now();
    let row = null; if (R.ext && R.ext.keep.length) { try { row = extRows(R.hist.concat([f]), 1)[0]; } catch (e) { row = null; } }
    R.w.post({ type: 'query', id: R.lastQ, forming: f, extRow: row });
  }
  function startLoop() { stopLoop(); R.timer = setInterval(tick, 400); tick(); }
  function stopLoop() { clearInterval(R.timer); R.timer = 0; clearTimeout(R.qTimer); R.querying = false; R.appending = false; }

  /* ---------- gestion de la position ---------- */
  function logPos(P, text, kind) { P.log.push({ t: Date.now(), text, kind: kind || '' }); if (P.log.length > 80) P.log.splice(1, 1); }
  function applyMoves(P, moves) { (moves || []).forEach(mv => logPos(P, mv.what === 'durée' ? `Durée ${mv.from} → ${mv.to} bougies : ${mv.why}` : mv.what === 'TP' && !mv.to ? `Objectif ${fx(mv.from)} retiré : ${mv.why}` : `${mv.what} ${fx(mv.from)} → ${fx(mv.to)} : ${mv.why}`, 'move')); }
  function tickManage(f) {
    const P = acct.pos; if (!P || P.sym !== R.sym) return;
    let hi = f.close, lo = f.close;
    if (f.time >= P.barStart) { const prev = P.seen && P.seen.t === f.time ? P.seen : null; hi = prev ? (f.high > prev.h ? f.high : f.close) : f.high; lo = prev ? (f.low < prev.l ? f.low : f.close) : f.low; P.seen = { t: f.time, h: f.high, l: f.low }; }
    const r = ENG.onPrice(P, { o: P.lastPx || f.close, h: Math.max(hi, f.close), l: Math.min(lo, f.close), c: f.close, tick: true }, P.pol, cost());
    P.lastPx = f.close;
    applyMoves(P, r.moves);
    if (r.exit !== undefined) closeTrade(r.exit, r.why); else if (r.moves && r.moves.length) save();
  }
  function onClosed(list) {
    const bars = R.pendingBars || []; R.pendingBars = null;
    list.forEach((it, q) => {
      const bar = bars.find(b => b.time === it.time) || null, P = acct.pos;
      if (P && bar && P.sym === R.sym && bar.time >= P.barStart) {
        let r = { moves: [] };
        if (!(P.seen && P.seen.t === bar.time)) r = ENG.onPrice(P, { o: bar.open, h: bar.high, l: bar.low, c: bar.close }, P.pol, cost());
        else { const hi = bar.high > P.seen.h ? bar.high : bar.close, lo = bar.low < P.seen.l ? bar.low : bar.close; r = ENG.onPrice(P, { o: P.lastPx || bar.close, h: Math.max(hi, bar.close), l: Math.min(lo, bar.close), c: bar.close, tick: true }, P.pol, cost()); }
        applyMoves(P, r.moves);
        if (r.exit === undefined) { r = ENG.onBarEnd(P, { o: bar.open, h: bar.high, l: bar.low, c: bar.close }, P.pol, cost()); applyMoves(P, r.moves); }
        if (r.exit !== undefined) closeTrade(r.exit, r.why);
        else {
          const r2 = ENG.onClose(P, bar.close, it.sig, P.pol); applyMoves(P, r2.moves);
          if (r2.exit !== undefined) closeTrade(r2.exit, r2.why);
          else if (it.sig) logPos(P, `Clôture ${when(bar.time + R.tfs)} : moteur ${it.sig.side === P.side ? 'toujours favorable' : 'défavorable'} (${sgn(it.sig.mu)} ATR à ${nbB(it.sig.bars)})`, 'eval');
        }
      }
      if (q === list.length - 1) {
        R.lastClosed = it;
        const auto = it.validated || !cfg.gate;
        if (!acct.pos && it.sig && auto) openTrade(it.sig.side, R.price || it.price, it.atr, it.policy, it.sig.h, it, false);
      }
    });
    renderAll();
  }
  function onLive(m) {
    R.live = m; R.qN++; const dt = (Date.now() - R.qT0) / 1000; if (dt > 3) { R.qps = R.qN / dt; R.qN = 0; R.qT0 = Date.now(); }
    const P = acct.pos;
    if (P && cfg.intra && P.sym === R.sym && R.forming && R.forming.time >= P.barStart) {
      const rem = Math.max(1, P.H - P.age), hs = m.hs || [1, 2, 3, 4, 5], ix = Math.max(0, hs.findIndex(h => h >= rem)), left = hs[ix], mu = m.mu[ix], edge = Math.abs(mu) - m.costATR, px = m.price, c2 = 2 * cost(), bar = R.forming.time;
      P.evals.push([Date.now(), P.side * mu]); if (P.evals.length > 240) P.evals.shift();
      if (Math.sign(mu) === -P.side && edge >= P.pol.thr && P.intraBar !== bar) {
        P.intraBar = bar; let v = P.sl + (px - P.sl) * 0.5;
        if (P.side * (px - P.entry) > 0) v = P.side > 0 ? Math.max(v, P.entry * (1 + c2)) : Math.min(v, P.entry * (1 - c2));
        if (P.side * (v - P.sl) > 0 && P.side * (px - v) > 0) { logPos(P, `SL ${fx(P.sl)} → ${fx(v)} : prévision retournée en cours de bougie (${sgn(mu)} ATR à ${nbB(left)})`, 'move'); P.sl = v; save(); }
      }
      if (Math.sign(mu) === P.side && edge >= P.pol.thr && P.tp && (P.tpExt || 0) < 2 && Math.abs(P.tp - px) < 0.25 * P.a) {
        const v = P.tp + P.side * 0.5 * P.a; logPos(P, `TP ${fx(P.tp)} → ${fx(v)} : objectif presque atteint et prévision toujours favorable`, 'move'); P.tp = v; P.tpExt = (P.tpExt || 0) + 1; save();
      }
    } else if (P) { P.evals = P.evals || []; }
    renderLive();
  }
  function topReasons(it, side, h) {
    if (!it || !it.experts) return '';
    return it.experts.map(e => ({ n: `${e.name} (${e.K} v.)`, w: e.w[h - 1], mu: e.mu[h - 1] })).filter(e => e.w > 0).sort((a, b) => b.w - a.w).slice(0, 3)
      .map(e => `${e.n} ${sgn(e.mu)} ATR`).join(', ');
  }
  function openTrade(side, px, atr, pol, k, it, forced) {
    if (!(atr > 0) || !(px > 0)) return; const H = bars(k);
    const P = ENG.openPos(side, px, atr, pol, H, cost()), c = cost(), dist = Math.abs(px - P.sl0), risk = acct.eq * cfg.risk / 100;
    const notional = Math.min(risk / (dist + 2 * c * px) * px, cfg.lev * acct.eq), qty = notional / px, cur = R.forming ? R.forming.time : Math.floor(Date.now() / 1000 / R.tfs) * R.tfs;
    Object.assign(P, { id: ++acct.seq, sym: R.sym, tf: R.tf, t: Date.now(), barStart: forced ? cur + R.tfs : cur, qty, notional, riskUsd: qty * (dist + 2 * c * px), pol: Object.assign({}, pol), forced: !!forced, log: [], evals: [], tpExt: 0, lastPx: px,
      mu0: it && it.mu ? it.mu.slice() : null, p0: it && it.p ? it.p[k - 1] : null, hs: HS().slice() });
    acct.pos = P;
    const pUp = it && it.p ? it.p[k - 1] : null;
    logPos(P, `${forced ? 'Entrée FORCÉE' : 'Entrée'} ${side > 0 ? 'ACHAT' : 'VENTE'} à ${fx(px)} · horizon ${nbB(H)} · mouvement attendu ${it && it.mu ? sgn(it.mu[k - 1]) : '—'} ATR` +
      (pUp !== null ? ` · hausse ${pc(pUp, 0)}` : '') + ` · stop ${fx(P.sl0)}` + (P.tp ? ` · objectif ${fx(P.tp0)}` : '') + (pol.fees ? ` · frais remboursés à ${fx(P.fee)}` : '') + ` · exposition ${usd(notional)} (levier effectif ×${(notional / acct.eq).toFixed(2)})` +
      (it ? ` · experts moteurs : ${topReasons(it, side, k) || 'poids égaux'}` : '') + (it && it.scen ? ` · scénario visé : ${it.scen.list[it.scen.bet].name} (${pc(it.scen.list[it.scen.bet].prob, 0)} des voisins)` : ''), 'open');
    save(true); renderAll();
  }
  function closeTrade(px, why) {
    const P = acct.pos; if (!P) return; const c = cost();
    const gross = P.side * P.qty * (px - P.entry), fees = c * (P.notional + P.qty * px), pnl = gross - fees;
    acct.eq += pnl; acct.peak = Math.max(acct.peak, acct.eq); acct.dd = Math.max(acct.dd, 1 - acct.eq / acct.peak);
    const R0 = pnl / (P.riskUsd || 1), dur = (Date.now() - P.t) / 1000;
    let lesson = pnl > 0 ? 'Gagnant.' : P.side * (P.best - P.entry) >= Math.abs(P.entry - P.sl0) ? 'Était en gain d’au moins 1 R avant de perdre : protection trop tardive.' : 'Le mouvement prévu n’a pas eu lieu.';
    logPos(P, `Sortie ${why} à ${fx(px)} · ${usd(pnl)} (${sgn(R0)} R) · ${lesson}`, pnl > 0 ? 'win' : 'loss');
    acct.trades.push(Object.assign({}, P, { exit: px, why, tOut: Date.now(), pnl, fees, R: R0, ret: pnl / P.notional, eqAfter: acct.eq, dur, evals: undefined, seen: undefined }));
    if (acct.trades.length > 400) acct.trades.splice(0, acct.trades.length - 400);
    acct.pos = null; save(true); renderAll();
  }
  function force(dir) {
    if (!R.on || !R.ready) { msg('Démarre d’abord le bot.'); return; }
    if (acct.pos) { msg('Une position est déjà ouverte : clôture-la d’abord.'); return; }
    const L = R.live || R.lastClosed; if (!L) { msg('Attends la première prévision en direct.'); return; }
    let side = dir, H = (L.policy && L.policy.h) || 2;
    if (!dir) { const s = ENG.decide(L.mu, L.costATR, Object.assign({}, L.policy, { thr: -Infinity, agree: 0 }), L.hs); if (!s) { msg('Prévision nulle : aucun sens à prendre.'); return; } side = s.side; H = s.h; }
    openTrade(side, R.price || L.price, L.atr, L.policy, H, L, true);
  }

  /* ---------- trajectoire prévue dessinée sur le graphique principal ---------- */
  class BotPrim {
    constructor() { this.d = null; }
    attached(p) { this.chart = p.chart; this.series = p.series; this.req = p.requestUpdate; }
    detached() { }
    set(d) { this.d = d; this.req && this.req(); }
    updateAllViews() { }
    paneViews() { return [{ zOrder: () => 'top', renderer: () => ({ draw: (t) => this.draw(t) }) }]; }
    draw(target) {
      const d = this.d; if (!d) return;
      target.useBitmapCoordinateSpace((s) => {
        const ctx = s.context, hr = s.horizontalPixelRatio, vr = s.verticalPixelRatio, ts = this.chart.timeScale();
        const X = (i) => { const c = ts.logicalToCoordinate(i); return c === null ? null : c * hr; }, Y = (p) => { const c = this.series.priceToCoordinate(p); return c === null ? null : c * vr; };
        const up = [], dn = [], mid = []; for (let h = 0; h <= HM; h++) { const x = X(d.i + (h ? d.hs[h - 1] : 0)); if (x === null) return; const m = h ? d.mu[h - 1] : 0, sd = h ? d.sd[h - 1] * 0.674 : 0; up.push([x, Y(d.p + (m + sd) * d.a)]); dn.push([x, Y(d.p + (m - sd) * d.a)]); mid.push([x, Y(d.p + m * d.a)]); }
        if (mid.some(q => q[1] === null)) return;
        const col = d.mu[d.h - 1] >= 0 ? [38, 166, 154] : [239, 83, 80], rgb = (a) => `rgba(${col[0]},${col[1]},${col[2]},${a})`;
        ctx.beginPath(); up.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); dn.slice().reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fillStyle = rgb(0.13); ctx.fill();
        ctx.setLineDash([5 * hr, 3 * hr]); ctx.lineWidth = 2 * hr; ctx.strokeStyle = rgb(0.95); ctx.beginPath(); mid.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]);
        mid.forEach(([x, y], k) => { if (!k) return; ctx.beginPath(); ctx.arc(x, y, (k === d.h ? 3.6 : 2.2) * hr, 0, 6.283); ctx.fillStyle = k === d.h ? '#fff' : rgb(1); ctx.fill(); });
        const [xe, ye] = mid[d.h]; ctx.font = `600 ${10.5 * vr}px system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = rgb(1);
        ctx.fillText(`bot ${d.hs[d.h - 1]} b. ${spc(d.mu[d.h - 1] * d.a / d.p)}`, xe + 7 * hr, ye);
      });
    }
  }
  const prim = new BotPrim(); let primHost = null;
  function drawPrim() {
    const ser = CORE.series && CORE.series(); if (!ser) return;
    if (primHost !== ser) { try { if (primHost) primHost.detachPrimitive(prim); } catch (e) { } ser.attachPrimitive(prim); primHost = ser; }
    const L = R.live; if (!R.on || !L || !chartOk() || CORE.S.hidePred) { prim.set(null); return; }
    const best = ENG.decide(L.mu, 0, { thr: -Infinity, h: (L.policy && L.policy.h) || 0 }, L.hs), h = best ? best.h : 1;
    prim.set({ i: CORE.T.cs.length - 1, p: L.price, a: L.atr, mu: L.mu, sd: L.sd, h, hs: L.hs || [1, 2, 3, 4, 5] });
  }
  function drawLines() {
    const P = acct.pos, show = P && P.sym === CORE.S.sym && P.tf === CORE.S.tf, sig = show ? [P.entry, P.sl, P.tp].join() : '';
    if (sig === R.lineSig) return; R.lineSig = sig;
    if (!show) { CORE.botLines([]); return; }
    CORE.botLines([{ price: P.entry, color: '#4fc3f7', title: 'bot ' + (P.side > 0 ? 'ACHAT' : 'VENTE'), style: 0 }, { price: P.sl, color: '#ef5350', title: 'bot stop', style: 2 }].concat(P.tp ? [{ price: P.tp, color: '#26a69a', title: 'bot objectif', style: 2 }] : []));
  }
  function drawMarkers() {
    const tf = D.TF[CORE.S.tf], bar = (ms) => Math.floor(ms / 1000 / tf) * tf, list = acct.trades.filter(t => t.sym === CORE.S.sym && t.tf === CORE.S.tf).slice(-60);
    const sig = list.length + '|' + (acct.pos ? acct.pos.id : '') + CORE.S.sym + CORE.S.tf; if (sig === R.mkSig) return; R.mkSig = sig;
    const mk = [];
    list.forEach(t => { mk.push({ time: bar(t.t), position: t.side > 0 ? 'belowBar' : 'aboveBar', color: t.side > 0 ? '#4fc3f7' : '#ffb300', shape: t.side > 0 ? 'arrowUp' : 'arrowDown', text: (t.side > 0 ? 'A ' : 'V ') + sgn(t.R) + 'R' }); mk.push({ time: bar(t.tOut), position: 'inBar', color: t.pnl > 0 ? '#26a69a' : '#ef5350', shape: 'circle', text: '' }); });
    if (acct.pos && acct.pos.sym === CORE.S.sym) mk.push({ time: bar(acct.pos.t), position: acct.pos.side > 0 ? 'belowBar' : 'aboveBar', color: '#4fc3f7', shape: acct.pos.side > 0 ? 'arrowUp' : 'arrowDown', text: 'bot' });
    const first = CORE.T.cs.length ? CORE.T.cs[0].time : 0; CORE.setBotMarkers(mk.filter(m => m.time >= first).sort((a, b) => a.time - b.time));
  }

  /* ---------- rendu ---------- */
  function stats() {
    const T = acct.trades.filter(t => t.sym === acct.sym && t.tf === acct.tf), n = T.length, w = T.filter(t => t.pnl > 0), gp = w.reduce((s, t) => s + t.pnl, 0), gl = -T.filter(t => t.pnl <= 0).reduce((s, t) => s + t.pnl, 0);
    return { T, n, win: n ? w.length / n : 0, avgR: n ? T.reduce((s, t) => s + t.R, 0) / n : 0, pf: gl > 0 ? gp / gl : (gp > 0 ? Infinity : 0), fees: T.reduce((s, t) => s + (t.fees || 0), 0) };
  }
  function upnl() { const P = acct.pos; if (!P || !R.price || P.sym !== R.sym) return null; const c = cost(), g = P.side * P.qty * (R.price - P.entry), f = c * (P.notional + P.qty * R.price); return { pnl: g - f, R: (g - f) / (P.riskUsd || 1) }; }
  function renderHead() {
    const pill = $('#btPill'), st = R.busy ? ['Calcul', 'run'] : !R.on ? ['Arrêté', ''] : acct.pos ? ['En position', 'pos'] : (R.sum && (R.sum.validated || !cfg.gate)) ? ['À l’affût', 'ok'] : ['Observation', 'obs'];
    pill.textContent = st[0]; pill.className = 'bt-pill ' + st[1];
    $('#btStart').textContent = R.on || R.busy ? '■ Arrêter' : '▶ Démarrer'; $('#btStart').classList.toggle('bt-stop', R.on || R.busy);
    const S = CORE.S; $('#btMkt').innerHTML = R.on || R.busy ? `<b>${R.sym}</b> ${R.tf} · ${R.market === 'spot' ? 'spot' : 'perp'}${R.sum ? ' · ' + R.sum.tacticName : ''}` : `<b>${S.sym}</b> ${S.tf} · ${S.market === 'spot' ? 'spot' : 'perp'} <span class="bt-dim">(graphique)</span>`;
    ['btForce', 'btBuy', 'btSell'].forEach(id => { $('#' + id).disabled = !R.on || !!acct.pos; }); $('#btClose').disabled = !acct.pos;
    renderCounters();
  }
  function renderCounters() {
    const c = R.sum && R.sum.counters, el = $('#btCount'); if (!el) return;
    el.innerHTML = c ? `<span title="Prévisions d’experts calculées depuis le démarrage">🧮 ${c.preds.toLocaleString('fr-FR')} prévisions</span><span title="Politiques testées sur la période de calibration">⚙ ${c.policies.toLocaleString('fr-FR')} politiques</span><span title="Traders au hasard simulés sur la période hors échantillon">🎲 ${(R.sum.nRand || 0).toLocaleString('fr-FR')} hasards</span><span title="Prévisions en direct par seconde">⚡ ${R.qps.toFixed(1)}/s</span>` + (R.src && R.on ? `<span class="bt-dim">source : ${R.src}</span>` : '') : '';
  }
  function kpi(label, value, sub, cls, tip) { return `<div class="bt-kpi ${cls || ''}" ${tip ? `title="${esc(tip)}"` : ''}><span>${label}</span><b>${value}</b><small>${sub || ''}</small></div>`; }
  function renderKpis() {
    const s = stats(), u = upnl(), tot = acct.eq / cfg.capital - 1, Sm = R.sum;
    $('#btKpis').innerHTML = kpi('Capital fictif', usd(acct.eq + (u ? u.pnl : 0)), `départ ${usd(cfg.capital)}${u ? ' · latent ' + usd(u.pnl) : ''}`) +
      kpi('Résultat réalisé', spc(tot), `${usd(acct.eq - cfg.capital)} · frais ${usd(s.fees)}`, tot >= 0 ? 'up' : 'dn') +
      kpi('Trades', String(s.n), s.n ? `${pc(s.win, 0)} gagnants` : 'aucun pour l’instant') +
      kpi('Espérance', s.n ? sgn(s.avgR) + ' R' : '—', 'gain moyen par trade, en risque initial', s.avgR > 0 ? 'up' : s.avgR < 0 ? 'dn' : '') +
      kpi('Profit factor', s.n ? (s.pf === Infinity ? '∞' : s.pf.toFixed(2)) : '—', 'gains / pertes') +
      kpi('Pire baisse', pc(acct.dd), 'depuis le plus haut') +
      kpi('Hors échantillon', Sm ? spc(Sm.hold.total) : '—', Sm ? `${Sm.hold.n} trades simulés · t = ${Sm.hold.t.toFixed(2)}` : 'lance le bot', Sm ? (Sm.hold.total > 0 ? 'up' : 'dn') : '', 'Résultat de la politique sur la période la plus récente, jamais utilisée pour la choisir') +
      kpi('Contre le hasard', Sm && Sm.pct !== null ? pc(Sm.pct, 0) : '—', Sm && Sm.pct !== null ? `des traders au hasard battus · p = ${Sm.pval.toFixed(3)}` : 'mêmes instants, sens tiré au sort', Sm && Sm.validated ? 'up' : '', 'Part des traders qui entrent aux mêmes instants dans un sens tiré à pile ou face et font moins bien');
  }
  function renderLadder() {
    const L = R.live || R.lastClosed, el = $('#btLadder');
    if (!L) { el.innerHTML = '<div class="bt-empty">Prévisions à 1, 2, 3, 4 et 5 bougies : elles apparaissent ici une fois le bot démarré.</div>'; return; }
    const pol = L.policy || {}, best = ENG.decide(L.mu, L.costATR, Object.assign({}, pol, { thr: -Infinity, agree: 0 }), L.hs), acc = R.sum ? R.sum.acc : [];
    el.innerHTML = `<div class="bt-lhead"><b>Prévision ${R.live ? 'en direct' : 'à la clôture'}</b><span>prix ${fx(L.price)} · ATR ${fx(L.atr)} · frais aller-retour ${L.costATR.toFixed(2)} ATR</span></div><div class="bt-cells">` +
      L.mu.map((m, k) => {
        const h = k + 1, mv = m * L.atr / L.price, edge = Math.abs(m) - L.costATR, a = acc[k], on = best && best.h === h, int = Math.min(1, Math.abs(m) / 0.6);
        const bg = m >= 0 ? `rgba(38,166,154,${0.08 + 0.32 * int})` : `rgba(239,83,80,${0.08 + 0.32 * int})`;
        return `<div class="bt-cell ${on ? 'on' : ''}" style="background:${bg}"><small>${nbB(bars(h))} (${dur(bars(h))})${pol.h === h ? ' · politique' : ''}</small><b class="${m >= 0 ? 'up' : 'dn'}">${m >= 0 ? '▲' : '▼'} ${spc(mv, 3)}</b>` +
          `<span>${sgn(m)} ATR · hausse ${pc(L.p[k], 0)}</span><span class="${edge > 0 ? 'up' : 'bt-dim'}">avantage net ${sgn(edge)} ATR</span>` +
          (a && a.n ? `<em title="Justesse du sens sur la période hors échantillon (intervalle à 95 %)">juste ${pc(a.hit)} ± ${pc(a.ci)}</em>` : '') + `</div>`;
      }).join('') + '</div>';
  }
  const dur = (n) => { const x = n * R.tfs; return x >= 86400 ? (x / 86400).toFixed(x % 86400 ? 1 : 0) + ' j' : x >= 3600 ? (x / 3600).toFixed(x % 3600 ? 1 : 0) + ' h' : x >= 60 ? Math.round(x / 60) + ' min' : x + ' s'; };
  function renderScen() {
    const el = $('#btScen'), L = R.live || R.lastClosed; if (!el) return;
    if (!L || !L.scen) { el.innerHTML = '<h4>Scénarios</h4><div class="bt-empty">Les 3 scénarios (haut, médian, bas) apparaissent avec la prévision en direct.</div>'; return; }
    const S = L.scen, hs = L.hs || HS(), all = S.list.flatMap(x => x.path).concat([0]), lo = Math.min(...all), hi = Math.max(...all), W = 230, Hh = 70, X = (k) => 4 + k / hs.length * (W - 8), Y = (v) => 4 + (hi - v) / ((hi - lo) || 1) * (Hh - 8), col = ['#26a69a', '#ffb300', '#ef5350'];
    const svg = `<svg viewBox="0 0 ${W} ${Hh}" class="bt-scsvg"><line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="#3a4157" stroke-dasharray="3 3"/>` + S.list.map((x, k) => `<polyline points="${[[X(0), Y(0)]].concat(x.path.map((v, t) => [X(t + 1), Y(v)])).map(q => q.join(',')).join(' ')}" fill="none" stroke="${col[k % 3]}" stroke-width="${k === S.bet ? 3 : 1.4}" opacity="${k === S.bet ? 1 : 0.55}"/>`).join('') + `<polyline points="${[[X(0), Y(0)]].concat(L.mu.map((v, t) => [X(t + 1), Y(v)])).map(q => q.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="4 3"/></svg>`;
    el.innerHTML = `<div class="bt-h"><h4>Scénarios</h4><small class="bt-dim">${esc(S.expert)}</small></div>${svg}` +
      S.list.map((x, k) => { const t = x.path[x.path.length - 1]; return `<div class="bt-scrow ${k === S.bet ? 'on' : ''}"><i style="background:${col[k % 3]}"></i><b>${x.name}</b><span title="part des situations voisines dans ce groupe">${pc(x.prob, 0)}</span><span class="${t >= 0 ? 'up' : 'dn'}">${sgn(t)} ATR · ${spc(t * L.atr / L.price)} en ${dur(hs[hs.length - 1])}</span>${k === S.bet ? '<em>visé</em>' : ''}</div>`; }).join('') +
      `<div class="bt-dim bt-small">Pointillés blancs : prévision combinée des experts. « Visé » = le scénario dont elle est la plus proche. Sur l’historique réel de BTC et ETH, le scénario le plus probable n’est le bon qu’environ 2 points plus souvent que le scénario médian seul (voir docs/RECHERCHE_SCENARIOS.md).</div>`;
  }
  function renderSignal() {
    const el = $('#btSig'), L = R.lastClosed, Lv = R.live;
    if (!R.on) { el.innerHTML = '<h4>Décision</h4><div class="bt-empty">Bot arrêté.</div>'; return; }
    const pol = (Lv || L || {}).policy, gateOk = R.sum && (R.sum.validated || !cfg.gate);
    let h = '<h4>Décision</h4>';
    if (Lv) {
      const s = ENG.decide(Lv.mu, Lv.costATR, pol, Lv.hs), b = ENG.decide(Lv.mu, Lv.costATR, Object.assign({}, pol, { thr: -Infinity, agree: 0 }), Lv.hs), edge = b ? b.edge : 0, thr = pol.thr, span = Math.max(0.6, thr * 2, Math.abs(edge) * 1.2);
      const x = (v) => Math.max(0, Math.min(100, 50 + 50 * v / span));
      h += `<div class="bt-gauge"><div class="bt-gz" style="left:${x(-thr)}%;width:${x(thr) - x(-thr)}%"></div><i style="left:${x(b ? b.side * edge : 0)}%" class="${b && b.side > 0 ? 'up' : 'dn'}"></i><span style="left:${x(thr)}%">seuil</span></div>`;
      h += `<div class="bt-sigtxt">${s ? `<b class="${s.side > 0 ? 'up' : 'dn'}">${s.side > 0 ? 'ACHAT' : 'VENTE'}</b> si la bougie fermait maintenant (horizon ${nbB(s.bars)}, avantage ${s.edge.toFixed(2)} ATR)` : `Pas de signal en cours de bougie : meilleur avantage net ${edge.toFixed(2)} ATR < seuil ${thr.toFixed(2)} ATR`}</div>`;
    }
    if (L) h += `<div class="bt-dim">Dernière clôture (${when(L.time + R.tfs)}) : ${L.sig ? `${L.sig.side > 0 ? 'achat' : 'vente'} à ${nbB(L.sig.bars)}, avantage ${L.sig.edge.toFixed(2)} ATR` : 'aucun signal'}.</div>`;
    h += `<div class="bt-gate ${gateOk ? 'ok' : 'no'}">${R.sum && R.sum.validated ? '✔ Avantage validé hors échantillon : entrées automatiques actives.' : cfg.gate ? '⏸ Garde-fou : pas d’avantage prouvé hors échantillon, le bot observe (entrées forcées possibles).' : '⚠ Garde-fou désactivé : le bot trade sans avantage prouvé.'}</div>`;
    h += `<div class="bt-pol"><small>Politique ${cfg.mode === 'manual' ? 'manuelle' : 'choisie sur la calibration'}</small>${polText(pol)}</div>`;
    el.innerHTML = h;
  }
  function spark(vals, w, h) {
    if (!vals || vals.length < 2) return ''; const lo = Math.min(0, ...vals), hi = Math.max(0, ...vals), y = (v) => h - 2 - (v - lo) / ((hi - lo) || 1) * (h - 4);
    const pts = vals.map((v, i) => `${(i / (vals.length - 1) * w).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    return `<svg width="${w}" height="${h}" class="bt-spark"><line x1="0" x2="${w}" y1="${y(0)}" y2="${y(0)}" stroke="#3a4157" stroke-dasharray="3 3"/><polyline points="${pts}" fill="none" stroke="${vals[vals.length - 1] >= 0 ? '#26a69a' : '#ef5350'}" stroke-width="1.6"/></svg>`;
  }
  function renderPos() {
    const el = $('#btPos'), P = acct.pos;
    if (!P) { el.innerHTML = `<h4>Position</h4><div class="bt-empty">Aucune position ouverte.${R.on ? ' Le bot entre à la clôture d’une bougie quand l’avantage dépasse le seuil.' : ''}</div>`; return; }
    const px = P.sym === R.sym && R.price ? R.price : P.lastPx, u = upnl(), lo = Math.min(P.sl, P.tp || P.entry + P.side * 3 * P.a, px, P.entry), hi = Math.max(P.sl, P.tp || P.entry + P.side * 3 * P.a, px, P.entry), X = (v) => ((v - lo) / ((hi - lo) || 1) * 100).toFixed(1);
    const left = Math.max(0, P.H - P.age), ev = (P.evals || []).map(e => e[1]);
    el.innerHTML = `<div class="bt-poshead"><h4>Position ${P.forced ? '<span class="bt-tag">forcée</span>' : ''}</h4><span class="bt-side ${P.side > 0 ? 'buy' : 'sell'}">${P.side > 0 ? 'ACHAT' : 'VENTE'}</span></div>` +
      `<div class="bt-pnl ${u && u.pnl >= 0 ? 'up' : 'dn'}">${u ? usd(u.pnl) : '—'} <small>${u ? sgn(u.R) + ' R' : ''}</small></div>` +
      `<div class="bt-track"><div class="bt-zone sl" style="left:${Math.min(X(P.sl), X(P.entry))}%;width:${Math.abs(X(P.entry) - X(P.sl))}%"></div>${P.tp ? `<div class="bt-zone tp" style="left:${Math.min(X(P.tp), X(P.entry))}%;width:${Math.abs(X(P.tp) - X(P.entry))}%"></div>` : ''}` +
      `<i class="e" style="left:${X(P.entry)}%" title="entrée"></i><i class="p" style="left:${X(px)}%" title="prix"></i></div>` +
      `<div class="bt-lv"><span class="dn">stop ${fx(P.sl)}</span><span>entrée ${fx(P.entry)}</span><span class="up">${P.tp ? 'objectif ' + fx(P.tp) : 'sans objectif'}</span></div>` +
      `<div class="bt-grid"><span>Prix<b>${fx(px)}</b></span><span>Exposition<b>${usd(P.notional)}</b></span><span>Risque<b>${usd(P.riskUsd)}</b></span><span>Bougies restantes<b>${left} / ${P.H}</b></span><span>Ajustements<b>${P.moves + (P.log || []).filter(l => l.kind === 'move' && /cours de bougie|presque/.test(l.text)).length}</b></span><span>Ouverte<b>${clock(P.t)}</b></span></div>` +
      (ev.length > 1 ? `<div class="bt-evals"><small>Avantage prévu dans le sens de la position (ATR), mis à jour en direct</small>${spark(ev, 260, 38)}</div>` : '') +
      `<div class="bt-plog">${P.log.slice(-6).reverse().map(l => `<div class="${l.kind}"><time>${clock(l.t)}</time>${esc(l.text)}</div>`).join('')}</div>`;
  }
  function renderExperts() {
    const el = $('#btExp'), Sm = R.sum; if (!Sm) { el.innerHTML = '<h4>Experts</h4><div class="bt-empty">—</div>'; return; }
    const hf = Sm.hFocus || 1, L = R.live, list = Sm.experts.map((e, k) => Object.assign({ live: L && L.experts[k] ? L.experts[k].mu[hf - 1] : null }, e)), W = list.reduce((s, e) => s + e.w[hf - 1], 0) || 1, Wm = Math.max(...list.map(e => e.w[hf - 1])) || 1;
    el.innerHTML = `<h4>Experts <small class="bt-dim">poids à ${nbB(bars(hf))}</small></h4><table class="bt-t"><tr><th>Expert</th><th>Poids</th><th title="Ratio d’information récent : gain moyen / écart-type quand on suit son sens">Qualité h1…h5</th><th>Avis</th></tr>` +
      list.sort((a, b) => b.w[hf - 1] - a.w[hf - 1]).map(e => `<tr><td>${e.name}<small> ${e.K} v.</small></td><td title="${(e.w[hf - 1] / W * 100).toFixed(1)} % du vote"><div class="bt-bar"><i style="width:${(e.w[hf - 1] / Wm * 100).toFixed(0)}%"></i></div></td><td class="bt-irs">${e.ir.map(v => `<i style="background:${v > 0 ? `rgba(38,166,154,${Math.min(1, v * 8)})` : `rgba(239,83,80,${Math.min(1, -v * 8)})`}" title="${v.toFixed(3)}"></i>`).join('')}</td><td class="${e.live > 0 ? 'up' : 'dn'}">${e.live === null ? '—' : sgn(e.live)}</td></tr>`).join('') + '</table>' +
      (Sm.extNames && Sm.extNames.length ? `<div class="bt-dim bt-small">Indicateurs du graphique utilisés : ${Sm.extNames.join(', ')}${R.ext && R.ext.removed.length ? ` · retirés (voient le futur) : ${R.ext.removed.join(', ')}` : ''}.</div>` : '');
  }
  function renderVal() {
    const el = $('#btVal'), Sm = R.sum; if (!Sm) { el.innerHTML = '<h4>Validation hors échantillon</h4><div class="bt-empty">Démarre le bot pour lancer le walk-forward.</div>'; return; }
    const row = (k, f) => `<tr><td>${k}</td><td>${f(Sm.cal)}</td><td>${f(Sm.hold)}</td></tr>`;
    el.innerHTML = `<div class="bt-h"><h4>Validation hors échantillon</h4><span class="bt-badge ${Sm.validated ? 'ok' : 'no'}">${Sm.validated ? 'avantage validé' : 'pas d’avantage prouvé'}</span></div>` +
      `<div class="bt-dim bt-small">Walk-forward sur ${(Sm.n - Sm.ws).toLocaleString('fr-FR')} bougies (depuis le ${when(Sm.tWs)}). Calibration : ${when(Sm.tA)} → ${when(Sm.tSp)} · hors échantillon : ${when(Sm.tSp)} → ${when(Sm.tEnd)}. Frais ${cfg.cost.toLocaleString('fr-FR')} % par côté inclus.</div>` +
      `<table class="bt-t bt-tv"><tr><th></th><th>Calibration<br><small>(sert à choisir)</small></th><th>Hors échantillon<br><small>(jamais vue)</small></th></tr>` +
      row('Trades', r => r.n) + row('Gagnants', r => r.n ? pc(r.winRate, 0) : '—') + row('Espérance', r => r.n ? sgn(r.avgR) + ' R' : '—') + row('Profit factor', r => r.n ? (r.pf === Infinity || r.pf === null ? '∞' : r.pf.toFixed(2)) : '—') +
      row('Résultat (risque ' + cfg.risk + ' %)', r => `<span class="${r.total >= 0 ? 'up' : 'dn'}">${spc(r.total)}</span>`) + row('Pire baisse', r => pc(r.maxDD)) + row('t de Student', r => r.t.toFixed(2)) + '</table>' +
      `<div class="bt-pol"><small>Politique retenue</small>${polText(Sm.policy)}</div>` +
      (Sm.cal.total <= 0 && cfg.mode !== 'manual' ? `<div class="bt-warn">Même sur la calibration, aucune des ${Sm.counters.policies.toLocaleString('fr-FR')} politiques testées n’est rentable après frais : le coût aller-retour (${R.live ? R.live.costATR.toFixed(2) + ' ATR' : 'frais'}) dépasse le mouvement que le bot sait prévoir sur ce marché et ce timeframe. Un timeframe plus long ou des frais plus bas (ordres limites) changent la donne.</div>` : '') +
      `<div class="bt-dim bt-small">Critère « validé » : au moins 30 trades hors échantillon, résultat positif après frais, t ≥ 2 et moins de ${(Sm.pNeed * 100).toFixed(Sm.pNeed < 0.01 ? 2 : 1)} % des traders au hasard (mêmes instants d’entrée, mêmes trades — sens et durée — mais redistribués au hasard entre ces instants) qui font aussi bien. Ce seuil se durcit à chaque nouveau jugement de la même période (${Sm.nJudge} jusqu’ici). La calibration est toujours flatteuse (la politique y a été choisie parmi des milliers) : seule la colonne de droite compte.${Sm.cand && cfg.mode !== 'manual' ? ' Une meilleure politique candidate a été trouvée en arrière-plan : elle sera jugée à la prochaine réévaluation (toutes les 240 bougies).' : ''}</div>`;
  }
  function renderAcc() {
    const el = $('#btAcc'), Sm = R.sum; if (!Sm) { el.innerHTML = '<h4>Justesse par horizon</h4><div class="bt-empty">—</div>'; return; }
    el.innerHTML = `<h4>Justesse par horizon <small class="bt-dim">hors échantillon, prévision combinée</small></h4><table class="bt-t"><tr><th>Horizon</th><th>Prévisions</th><th>Sens juste</th><th>20 % les plus sûres</th><th>Corrélation</th><th title="Gain moyen en ATR si on suivait le sens de chaque prévision, avant frais">Gain / prévision</th><th title="Erreur absolue moyenne de la prévision / erreur en supposant que le prix ne bouge pas">Erreur vs « prix inchangé »</th></tr>` +
      Sm.acc.map(a => !a.n ? `<tr><td>${a.h}</td><td colspan="6">—</td></tr>` : `<tr><td>${a.h} bougie${a.h > 1 ? 's' : ''}</td><td>${a.n}</td><td class="${a.hit - a.ci > 0.5 ? 'up' : a.hit + a.ci < 0.5 ? 'dn' : ''}">${pc(a.hit)} <small>± ${pc(a.ci)}</small></td><td>${pc(a.hitTop)} <small>(${a.nTop})</small></td><td>${a.corr.toFixed(3)}</td><td class="${a.gain > 0 ? 'up' : 'dn'}">${sgn(a.gain, 3)}</td><td class="${a.mae < a.mae0 ? 'up' : 'dn'}">${(a.mae / a.mae0 * 100).toFixed(1)} %</td></tr>`).join('') + '</table>' +
      `<div class="bt-dim bt-small">Vert : la justesse dépasse 50 % même en bas de l’intervalle à 95 %. Une erreur sous 100 % bat l’hypothèse « le prix ne bouge pas ». Les prévisions à 2 bougies et plus se chevauchent : l’intervalle réel est un peu plus large.</div>`;
  }
  function renderRand() {
    const cv = $('#btRand'), Sm = R.sum, txt = $('#btRandTxt'); if (!cv) return;
    const w = cv.clientWidth || 400, h = 200, dpr = window.devicePixelRatio || 1; cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px'; const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr); ctx.clearRect(0, 0, w, h);
    if (!Sm || !Sm.randHist.length) { txt.innerHTML = '<div class="bt-empty">Les traders au hasard apparaissent après la validation.</div>'; return; }
    const v = Sm.randHist, bot = Sm.hold.avgRet, lo = Math.min(v[0], bot), hi = Math.max(v[v.length - 1], bot), B = 40, bins = new Array(B).fill(0), X = (x) => 10 + (x - lo) / ((hi - lo) || 1) * (w - 20);
    v.forEach(x => bins[Math.min(B - 1, Math.floor((x - lo) / ((hi - lo) || 1) * B))]++); const mx = Math.max(...bins);
    bins.forEach((b, k) => { const x0 = 10 + k / B * (w - 20), bw = (w - 20) / B - 1, bh = b / mx * (h - 40); ctx.fillStyle = (lo + (k + 0.5) / B * (hi - lo)) < bot ? '#3a4a6b' : '#5b6b8f'; ctx.fillRect(x0, h - 22 - bh, bw, bh); });
    ctx.strokeStyle = '#3a4157'; ctx.beginPath(); ctx.moveTo(X(0), 8); ctx.lineTo(X(0), h - 22); ctx.stroke();
    ctx.strokeStyle = bot >= 0 ? '#26a69a' : '#ef5350'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X(bot), 6); ctx.lineTo(X(bot), h - 22); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = '#d1d4dc'; ctx.font = '600 11px system-ui,sans-serif'; ctx.textAlign = X(bot) > w - 90 ? 'right' : 'left'; ctx.fillText('bot ' + spc(bot, 3), X(bot) + (ctx.textAlign === 'right' ? -5 : 5), 16);
    ctx.fillStyle = '#787b86'; ctx.font = '10px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.fillText(spc(lo, 3), 10, h - 6); ctx.textAlign = 'right'; ctx.fillText(spc(hi, 3), w - 10, h - 6); ctx.textAlign = 'center'; ctx.fillText('0 %', X(0), h - 6);
    txt.innerHTML = `<div class="bt-randtxt"><b class="${Sm.validated ? 'up' : ''}">${pc(Sm.pct, 1)}</b> des ${Sm.nRand.toLocaleString('fr-FR')} traders au hasard ont un rendement moyen par trade inférieur à celui du bot (${spc(Sm.hold.avgRet, 3)} par trade, p = ${Sm.pval.toFixed(3)}). Ils entrent aux mêmes instants que lui avec exactement les mêmes trades (sens, durée, stop, objectif), mais redistribués au hasard entre ces instants : l’écart mesure uniquement si le bot choisit le bon sens au bon moment, pas une simple tendance de fond.</div>`;
  }
  let eqChart = null, eqS = {};
  function renderEq() {
    const el = $('#btEq'); if (!el || !LW || !el.clientWidth) return;
    if (!eqChart) {
      eqChart = LW.createChart(el, { autoSize: true, layout: { background: { type: 'solid', color: 'transparent' }, textColor: '#9aa0ae', fontSize: 11 }, grid: { vertLines: { color: '#20253a' }, horzLines: { color: '#20253a' } }, rightPriceScale: { borderColor: '#2a2e39' }, timeScale: { borderColor: '#2a2e39', timeVisible: true, secondsVisible: false }, crosshair: { mode: 0 } });
      const ln = (color, w, st) => eqChart.addSeries(LW.LineSeries, { color, lineWidth: w, lineStyle: st || 0, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
      eqS = { p95: ln('#5b6b8f', 1, 2), p50: ln('#8a93a8', 1, 2), p5: ln('#5b6b8f', 1, 2), bot: eqChart.addSeries(LW.AreaSeries, { lineColor: '#26a69a', topColor: '#26a69a44', bottomColor: '#26a69a00', lineWidth: 2, priceLineVisible: false }) };
    }
    const uniq = (pts) => { const m = new Map(); pts.forEach(p => m.set(p.time, p)); return [...m.values()].sort((a, b) => a.time - b.time); }, note = $('#btEqNote');
    if (R.eqMode === 'val' && R.sum && R.sum.band) {
      const b = R.sum.band; eqS.bot.setData(uniq(b.map(r => ({ time: r[0], value: (r[1] - 1) * 100 })))); ['p5', 'p50', 'p95'].forEach((k, q) => eqS[k].setData(uniq(b.map(r => ({ time: r[0], value: (r[2 + q] - 1) * 100 })))));
      note.textContent = 'Période hors échantillon (%) : courbe pleine = politique du bot ; pointillés = 5e, 50e et 95e centiles des traders au hasard.';
    } else {
      const T = stats().T, pts = [{ time: Math.floor(acct.start / 1000), value: 0 }].concat(T.map(t => ({ time: Math.floor(t.tOut / 1000), value: (t.eqAfter / cfg.capital - 1) * 100 })));
      const u = upnl(); if (u) pts.push({ time: Math.floor(Date.now() / 1000), value: ((acct.eq + u.pnl) / cfg.capital - 1) * 100 });
      eqS.bot.setData(uniq(pts)); ['p5', 'p50', 'p95'].forEach(k => eqS[k].setData([]));
      note.textContent = R.eqMode === 'val' ? 'Validation pas encore disponible.' : 'Capital fictif en direct (%), latent compris.';
    }
    try { eqChart.timeScale().fitContent(); } catch (e) { }
  }
  function renderLog() {
    const el = $('#btLog'), T = acct.trades.slice(-120).reverse();
    el.innerHTML = `<div class="bt-h"><h4>Journal des trades</h4><span class="bt-dim">${acct.trades.length} trade(s) enregistrés · cliquer une ligne pour le détail</span></div>` +
      (!T.length ? '<div class="bt-empty">Aucun trade clôturé.</div>' : `<div class="bt-logs"><div class="bt-lrow bt-lhd"><span>Ouverture</span><span>Marché</span><span>Sens</span><span>Entrée</span><span>Sortie</span><span>Raison</span><span>Durée</span><span>R</span><span>Résultat</span></div>` +
        T.map(t => `<details class="bt-lrow-d"><summary class="bt-lrow"><span>${new Date(t.t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span><span>${t.sym} ${t.tf}</span><span class="bt-side ${t.side > 0 ? 'buy' : 'sell'}">${t.side > 0 ? 'Achat' : 'Vente'}${t.forced ? ' *' : ''}</span><span>${fx(t.entry)}</span><span>${fx(t.exit)}</span><span>${t.why}</span><span>${t.dur >= 3600 ? (t.dur / 3600).toFixed(1) + ' h' : t.dur >= 60 ? Math.round(t.dur / 60) + ' min' : Math.round(t.dur) + ' s'}</span><span class="${t.R >= 0 ? 'up' : 'dn'}">${sgn(t.R)}</span><span class="${t.pnl >= 0 ? 'up' : 'dn'}">${usd(t.pnl)}</span></summary>` +
          `<div class="bt-plog">${(t.log || []).map(l => `<div class="${l.kind}"><time>${clock(l.t)}</time>${esc(l.text)}</div>`).join('')}</div></details>`).join('') + '</div>');
  }
  function renderLive() { renderHead(); renderKpis(); renderLadder(); renderSignal(); renderScen(); renderPos(); drawPrim(); drawLines(); }
  function renderSummary() { renderHead(); renderExperts(); renderVal(); renderAcc(); renderRand(); renderEq(); renderLadder(); renderSignal(); renderKpis(); if (R.note) { msg(R.note); R.note = ''; } }
  function renderAll() { renderLive(); renderExperts(); renderVal(); renderAcc(); renderRand(); renderEq(); renderLog(); drawMarkers(); }

  /* ---------- réglages ---------- */
  const F = (id) => $('#' + id);
  function cfgToUI() {
    F('btTactic').value = cfg.tactic; F('btHist').value = String(cfg.hist); F('btK').value = cfg.K; F('btWalk').value = String(cfg.walk); F('btCost').value = cfg.cost; F('btRisk').value = cfg.risk; F('btLev').value = cfg.lev; F('btCap').value = cfg.capital;
    F('btMode').value = cfg.mode; F('btForceFees').checked = !!cfg.forceFees; F('btGive').value = cfg.give; F('btGate').checked = cfg.gate; F('btIntra').checked = cfg.intra; F('btChartExp').checked = cfg.chartExpert;
    const m = cfg.manual; F('btThr').value = m.thr; F('btHz').value = String(m.h); F('btTp').value = m.tp; F('btSl').value = m.sl; F('btTrail').value = m.trail; F('btBe').value = m.be; F('btFlip').checked = !!m.flip; F('btExt').checked = !!m.ext; F('btAgree').checked = !!m.agree; F('btFees').checked = !!m.fees;
    $('#btManual').classList.toggle('off', cfg.mode !== 'manual');
  }
  function cfgFromUI() {
    const num = (id, lo, hi, d) => { const v = parseFloat(F(id).value); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
    const before = JSON.stringify([cfg.tactic, cfg.hist, cfg.K, cfg.walk, cfg.chartExpert]);
    Object.assign(cfg, { tactic: F('btTactic').value, hist: +F('btHist').value, K: Math.round(num('btK', 10, 150, 40)), walk: +F('btWalk').value, cost: num('btCost', 0, 1, 0.05), risk: num('btRisk', 0.1, 10, 1), lev: num('btLev', 1, 50, 10), mode: F('btMode').value, gate: F('btGate').checked, forceFees: F('btForceFees').checked, give: num('btGive', 0.05, 5, 0.25), intra: F('btIntra').checked, chartExpert: F('btChartExp').checked });
    const cap = num('btCap', 100, 1e9, 10000); if (cap !== cfg.capital && !acct.trades.length && !acct.pos) { cfg.capital = cap; acct.eq = acct.peak = cap; }
    cfg.manual = { thr: num('btThr', 0, 2, 0.1), h: +F('btHz').value, tp: num('btTp', 0, 10, 1.5), sl: num('btSl', 0.2, 10, 1), trail: num('btTrail', 0, 10, 0), be: num('btBe', 0, 10, 0), flip: F('btFlip').checked ? 1 : 0, ext: F('btExt').checked ? 1 : 0, agree: F('btAgree').checked ? 1 : 0, fees: F('btFees').checked ? 1 : 0, give: num('btGive', 0.05, 5, 0.25) };
    $('#btManual').classList.toggle('off', cfg.mode !== 'manual'); save(true);
    const restart = before !== JSON.stringify([cfg.tactic, cfg.hist, cfg.K, cfg.walk, cfg.chartExpert]);
    if (R.w && R.ready) { R.w.post({ type: 'config', cfg: { cost: cost(), risk: cfg.risk / 100, lev: cfg.lev, mode: cfg.mode, manual: Object.assign({}, cfg.manual), forceFees: cfg.forceFees, give: cfg.give } }); }
    msg(restart && (R.on || R.busy) ? 'Réglages enregistrés : tactique, historique, voisins et indicateurs seront pris en compte au prochain démarrage.' : 'Réglages appliqués.');
    renderAll();
  }

  /* ---------- branchement ---------- */
  window.addEventListener('load', () => {
    if (!$('#tab-bot') || !$('#btStart')) return;
    cfgToUI();
    $('#btStart').onclick = () => (R.on || R.busy) ? stop() : start();
    $('#btForce').onclick = () => force(0); $('#btBuy').onclick = () => force(1); $('#btSell').onclick = () => force(-1);
    $('#btClose').onclick = () => { const P = acct.pos; if (!P) return; const px = P.sym === R.sym && R.price ? R.price : (CORE.S.sym === P.sym ? CORE.livePrice() : P.lastPx); closeTrade(px, 'clôture manuelle'); };
    $('#btCfgBtn').onclick = () => { const c = $('#btCfg'); c.hidden = !c.hidden; $('#btCfgBtn').classList.toggle('on', !c.hidden); };
    $$('#btCfg input, #btCfg select').forEach(i => i.addEventListener('change', cfgFromUI));
    $('#btExport').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ cfg, acct, validation: R.sum }, null, 1)], { type: 'application/json' })); a.download = `bot_fictif_${acct.sym || 'journal'}.json`; a.click(); };
    $('#btReset').onclick = () => { const b = $('#btReset'); if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Confirmer l’effacement'; setTimeout(() => { delete b.dataset.ok; b.textContent = 'Effacer le journal'; }, 4000); return; } delete b.dataset.ok; b.textContent = 'Effacer le journal'; acct = Object.assign(freshAcct(), { sym: R.sym, tf: R.tf, market: R.market }); R.lineSig = ''; R.mkSig = ''; save(true); renderAll(); msg('Journal et capital fictif remis à zéro.'); };
    $$('#btEqMode button').forEach(b => b.onclick = () => { R.eqMode = b.dataset.m; $$('#btEqMode button').forEach(x => x.classList.toggle('on', x === b)); renderEq(); });
    const host = $('#botChartHost');
    if (host && CORE.moveChart && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(en => CORE.moveChart(en.isIntersecting ? host : null))).observe(host);
    $('#tabs button[data-t="bot"]').addEventListener('click', () => setTimeout(() => { renderAll(); if (eqChart) eqChart.applyOptions({}); }, 30));
    window.addEventListener('resize', () => { if ($('#tab-bot').classList.contains('on')) renderRand(); });
    renderAll();
    if (acct.pos) msg(`Position ${acct.pos.side > 0 ? 'acheteuse' : 'vendeuse'} ouverte sur ${acct.pos.sym} ${acct.pos.tf} : elle sera gérée dès le démarrage du bot sur ce marché.`);
    else msg('Clique « Démarrer » : le bot télécharge l’historique du marché affiché, refait toutes ses prévisions passées, puis trade en fictif.');
  });
  window.BOT = { start, stop, state: () => ({ cfg, acct, R }), force };
})();
