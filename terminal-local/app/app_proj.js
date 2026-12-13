/* Mode projection : on choisit un point du graphique, tout ce qui est à droite est caché (le terminal revient à l'état qu'il avait à cet instant), puis
   - 3 scénarios de bougies à partir des indicateurs actifs (analogues historiques, voir proj_calc.js), recalculés en direct quand on change les indicateurs ;
   - des zones de projection géométriques (PRZ des harmoniques avant D, B / C d'une correction ABC, ondes 3-4-5 d'une impulsion, D d'un ABCD, X / Y d'un WXY) ;
   - des boutons pour dévoiler la suite bougie par bougie et comparer au réel.
   Rien ici ne prédit le futur : les scénarios décrivent ce qui a suivi des situations passées ressemblantes (leur pouvoir prédictif mesuré est nul). */
'use strict';
(function () {
  const $ = (s) => document.querySelector(s), CORE = window.CORE, PC = window.PC;
  if (!CORE || !PC) return;
  const DEF = { anchor1: true, H: 20, K: 60, mult: 3, tol: 10, thr: 1, liveDelta: 0.25, scen: true, proj: true, letters: true, types: { harm: true, abc: true, imp: true, abcd: false, wxy: false, fib: true } };
  const S = CORE.S, P = S.proj = Object.assign({}, DEF, S.proj || {}, { types: Object.assign({}, DEF.types, (S.proj || {}).types) });
  P.liveDelta = [0.25, 0.5].includes(+P.liveDelta) ? +P.liveDelta : 0.25;
  const FINAL_WINDOW_SEC = 30;
  const finalWindow = (samples, step) => (samples || []).filter(e => e.sec >= Math.max(0, step - FINAL_WINDOW_SEC) && e.sec < step);
  const finalDelta = (samples, time) => {
    const cs = CORE.T.cs, real = cs.find(c => c.time === time), last = samples && samples.length ? samples[samples.length - 1] : null;
    const open = real ? real.open : last && last.open, price = real ? real.close : last && last.price;
    return Number.isFinite(open) && open > 0 && Number.isFinite(price) ? 100 * Math.abs(price - open) / open : Infinity;
  };
  const meanOhlc = (samples, getter) => {
    if (!samples.length) return null;
    const out = [0, 0, 0, 0]; samples.forEach(e => { const v = getter(e); for (let i = 0; i < 4; i++) out[i] += v[i]; });
    return out.map(v => v / samples.length);
  };
  const M = { on: false, full: null, anchor: -1, picking: false, res: null, projs: [], error: '', clickBound: false, scen: [], gsel: null, nowPred: null, nowPredFinal: false };
  const SCOL = ['#26a69a', '#ffb300', '#ef5350'], PCOL = { XABCD: '#26c6da', ABC: '#ff9800', IMP: '#42a5f5', ABCD: '#ab47bc', WXY: '#ffd54f', FIB: '#b39ddb' };
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  class ProjPrim {
    constructor() { this.d = null; }
    attached(p) { this.chart = p.chart; this.series = p.series; this.req = p.requestUpdate; }
    detached() { }
    set(d) { this.d = d; this.req && this.req(); }
    updateAllViews() { }
    autoscaleInfo() {
      const d = this.d; if (!d) return null; let lo = Infinity, hi = -Infinity;
      if (d.scenOn) d.scen.forEach(s => s.candles.forEach(c => { lo = Math.min(lo, c.l); hi = Math.max(hi, c.h); }));
      (d.ghosts || []).forEach(g => g.path.forEach(k => { const v = d.base + k.c * d.atr; lo = Math.min(lo, v); hi = Math.max(hi, v); }));
      if (d.projOn && !d.trails) d.projs.filter(p => p.type !== 'FIB').forEach(p => p.bands.forEach(b => { lo = Math.min(lo, b.lo); hi = Math.max(hi, b.hi); }));
      if (d.liveNow) { lo = Math.min(lo, d.liveNow.l); hi = Math.max(hi, d.liveNow.h); }
      return Number.isFinite(lo) ? { priceRange: { minValue: lo, maxValue: hi } } : null;
    }
    paneViews() { return [{ zOrder: () => 'top', renderer: () => ({ draw: (t) => this.draw(t) }) }]; }
    draw(target) {
      const d = this.d; if (!d) return;
      target.useBitmapCoordinateSpace((s) => {
        const ctx = s.context, hr = s.horizontalPixelRatio, vr = s.verticalPixelRatio, ts = this.chart.timeScale();
        const X = (lg) => { const c = ts.logicalToCoordinate(lg); return c === null ? null : c * hr; }, Y = (p) => { const c = this.series.priceToCoordinate(p); return c === null ? null : c * vr; };
        const xa = X(d.anchor), xa1 = X(d.anchor + 1); if (xa === null || xa1 === null) return; const sp = xa1 - xa, xEnd = xa + sp * (d.H + 0.8);
        ctx.lineJoin = 'round';
        (d.trails || []).forEach(tr => {
          ctx.strokeStyle = tr.col; ctx.lineWidth = tr.w * hr; ctx.setLineDash([]); ctx.beginPath(); let pen = false;
          tr.pts.forEach(q => { const x = X(q.i), y = Y(q.price); if (x === null || y === null) { pen = false; return; } if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y); pen = true; });
          ctx.stroke();
        });
        // bougie EN COURS (pas encore clôturée) : prédiction live de sa clôture, affichée sur le graphique de base
        if (d.liveNow) {
          const ln = d.liveNow, x = X(ln.i);
          if (x !== null) {
            const yo = Y(ln.o), yc = Y(ln.c), yh = Y(ln.h), yl = Y(ln.l);
            if (yh !== null && yl !== null && yo !== null && yc !== null) {
              const bw = Math.max(3 * hr, sp * 0.5), up = ln.c >= ln.o;
              ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(1, hr); ctx.beginPath(); ctx.moveTo(x, yh); ctx.lineTo(x, yl); ctx.stroke();
              ctx.fillStyle = up ? 'rgba(38,166,154,0.75)' : 'rgba(239,83,80,0.75)'; ctx.strokeStyle = 'rgba(255,255,255,0.9)';
              ctx.fillRect(x - bw / 2, Math.min(yo, yc), bw, Math.max(1.5 * vr, Math.abs(yc - yo)));
              ctx.strokeRect(x - bw / 2, Math.min(yo, yc), bw, Math.max(1.5 * vr, Math.abs(yc - yo)));
              ctx.font = `${9.5 * vr}px system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillStyle = 'rgba(255,255,255,0.85)';
              ctx.fillText(`${ln.final ? 'moyenne finale' : 'estimation live'} → ${fmtP(ln.c)}`, x + bw / 2 + 4 * hr, Math.min(yh, Math.min(yo, yc)) - 3 * vr);
            }
          }
        }
        // ligne verticale du point choisi
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1, hr); ctx.setLineDash([3 * hr, 4 * hr]); ctx.beginPath(); ctx.moveTo(xa, 0); ctx.lineTo(xa, s.bitmapSize.height); ctx.stroke(); ctx.setLineDash([]);
        if (d.projOn) d.projs.forEach((p) => {
          const col = PCOL[p.type] || '#e0e0e0', pts = p.pivots.map(k => ({ x: X(k.i), y: Y(k.price) }));
          if (pts.every(q => q.x !== null && q.y !== null)) { ctx.strokeStyle = rgba(col, 0.7); ctx.lineWidth = 1.3 * hr; ctx.setLineDash([2 * hr, 3 * hr]); ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke(); ctx.setLineDash([]); }
          if (d.letters) { ctx.font = `bold ${11 * vr}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = col; p.labels.forEach(([k, l]) => { const q = { x: X(k.i), y: Y(k.price) }; if (q.x === null || q.y === null) return; ctx.textBaseline = k.hi ? 'bottom' : 'top'; ctx.fillText(l, q.x, q.y + (k.hi ? -4 : 4) * vr); }); }
          const x0 = pts.length && pts[pts.length - 1].x !== null ? pts[pts.length - 1].x : xa;
          p.bands.forEach((b) => {
            const y1 = Y(b.hi), y2 = Y(b.lo); if (y1 === null || y2 === null) return;
            if (Math.abs(y2 - y1) < 2 * vr) { ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = Math.max(1, hr); ctx.setLineDash([5 * hr, 4 * hr]); ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(xEnd, y1); ctx.stroke(); ctx.setLineDash([]); }
            else { ctx.fillStyle = rgba(col, 0.2); ctx.fillRect(x0, Math.min(y1, y2), xEnd - x0, Math.abs(y2 - y1)); ctx.strokeStyle = rgba(col, 0.8); ctx.lineWidth = Math.max(1, hr); ctx.strokeRect(x0, Math.min(y1, y2), xEnd - x0, Math.abs(y2 - y1)); }
            ctx.font = `${10 * vr}px system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillStyle = col; ctx.fillText(b.label, Math.max(x0, xa) + 4 * hr, Math.min(y1, y2) - 2 * vr);
          });
        });
        if (d.scenOn && d.gsel !== null) (d.ghosts || []).forEach(g => {
          const col = SCOL[d.gsel % 3], y0 = Y(d.base); if (y0 === null) return;
          ctx.strokeStyle = rgba(col, Math.min(0.85, 0.3 + 0.1 * g.ids.length)); ctx.lineWidth = 1.3 * hr; ctx.setLineDash([6 * hr, 3 * hr]); ctx.beginPath(); ctx.moveTo(xa, y0); let end = null;
          g.path.forEach((c, t) => { const x = X(d.anchor + 1 + t), y = Y(d.base + c.c * d.atr); if (x === null || y === null) return; ctx.lineTo(x, y); end = [x, y]; });
          ctx.stroke(); ctx.setLineDash([]);
          if (end) { ctx.font = `${9 * vr}px system-ui,sans-serif`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillStyle = col; ctx.fillText(g.ids.join(','), end[0], end[1] - 2 * vr); }
        });
        if (d.scenOn) d.scen.forEach((sc, si) => {
          ctx.globalAlpha = d.gsel === null || d.gsel === si ? 1 : 0.2;
          const col = SCOL[si % 3], dx = (si - 1) * 0.28 * sp, w = Math.max(2 * hr, sp * 0.2); let prev = { x: xa, y: Y(d.base) };
          ctx.strokeStyle = rgba(col, 0.55); ctx.lineWidth = 1.2 * hr; ctx.setLineDash([]); ctx.beginPath(); if (prev.y !== null) ctx.moveTo(prev.x, prev.y);
          sc.candles.forEach((c, t) => { const x = X(d.anchor + 1 + t), y = Y(c.c); if (x === null || y === null) return; ctx.lineTo(x + dx, y); }); ctx.stroke();
          sc.candles.forEach((c, t) => {
            const x = X(d.anchor + 1 + t); if (x === null) return; const yo = Y(c.o), yc = Y(c.c), yh = Y(c.h), yl = Y(c.l); if ([yo, yc, yh, yl].some(v => v === null)) return;
            ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = Math.max(1, hr); ctx.beginPath(); ctx.moveTo(x + dx, yh); ctx.lineTo(x + dx, yl); ctx.stroke();
            ctx.fillStyle = c.c >= c.o ? rgba(col, 0.55) : rgba(col, 0.25); ctx.fillRect(x + dx - w / 2, Math.min(yo, yc), w, Math.max(1, Math.abs(yc - yo))); ctx.strokeRect(x + dx - w / 2, Math.min(yo, yc), w, Math.max(1, Math.abs(yc - yo)));
          });
          if (d.letters) { ctx.font = `bold ${11 * vr}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = col; sc.labels.forEach((q) => { const x = X(d.anchor + 1 + q.k), y = Y(q.price); if (x === null || y === null) return; ctx.beginPath(); ctx.arc(x + dx, y, 2.4 * hr, 0, 6.2832); ctx.fill(); ctx.textBaseline = q.hi ? 'bottom' : 'top'; ctx.fillText(q.label, x + dx, y + (q.hi ? -5 : 5) * vr); }); }
          const last = sc.candles[sc.candles.length - 1], xl = X(d.anchor + sc.candles.length), yl = Y(last.c); if (xl !== null && yl !== null) { ctx.font = `bold ${10 * vr}px system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(`${sc.name} ${Math.round(sc.prob * 100)} %${sc.wave ? ' · ' + sc.wave : ''}`, xl + dx + 8 * hr, yl); }
        });
        ctx.globalAlpha = 1;
      });
    }
  }

  let prim = null, host = null;
  function ensurePrim() { const ser = CORE.series && CORE.series(); if (!ser) return false; if (!prim || host !== ser) { if (prim && host) { try { host.detachPrimitive(prim); } catch (e) { } } prim = new ProjPrim(); ser.attachPrimitive(prim); host = ser; } return true; }
  const fmtP = (v) => CORE.fmt.p(v, Math.abs(v) < 10 ? 3 : 1);
  const info = (h) => { const el = $('#pjInfo'); if (el) el.innerHTML = h; };

  /* données coupées au point + séries des indicateurs actifs (communes au calcul principal et aux fantômes) */
  function prepare(cut, ids) {
    const F0 = CORE.makeX(), up = (a) => a.slice(0, cut + 1);
    // tout est calculé sur les données coupées au point : certains indicateurs (Chikou) lisent sinon les bougies suivantes
    const X = Object.assign({}, F0, { cs: up(F0.cs), n: Math.min(F0.n, cut + 1), o: up(F0.o), h: up(F0.h), l: up(F0.l), c: up(F0.c), v: up(F0.v), t: up(F0.t), tbv: up(F0.tbv) });
    if (cut < 0 || cut >= X.n) return null;
    const atr = IND_.atr(X.h, X.l, X.c, 14), series = [], used = [];
    (ids ? CORE.REG.filter(d => ids.includes(d.id)) : CORE.activeDefs()).forEach(d => {
      if (d.needDer) return; let res; try { res = d.calc(X, CORE.paramsOf(d)); } catch (e) { return; } if (!res || res.special || !res.series) return;
      res.series.forEach(sp => { if (sp.arr && sp.arr.length) { series.push({ name: d.name + (res.series.length > 1 ? ' ' + sp.label : ''), arr: sp.arr, overlay: !d.sub }); } }); used.push(d.name);
    });
    return { X, atr, series, used, cut };
  }
  const baseCfg = () => { const Z = CORE.S.zones || {}; return { fvg: Object.assign({ on: false }, Z.fvg), ob: Object.assign({ on: false }, Z.ob), fib: !!P.types.fib, fibMult: P.mult, wave: 0 }; };
  /* un calcul d'analogues avec un jeu de réglages donné ; ne modifie rien dans M */
  function solve(D, cfg) {
    const { X, atr, cut } = D, series = D.series.slice(), used = D.used.slice();
    const zf = (cfg.fvg.on || cfg.ob.on) ? PC.zoneFeatures(X.o, X.h, X.l, X.c, atr, cfg.fvg, cfg.ob) : { cols: [], names: [] };
    let dflt = false;
    if (!series.length && !zf.cols.length) { // aucun indicateur actif : jeu par défaut pour que les scénarios existent quand même
      series.push({ name: 'RSI 14', arr: IND_.rsi(X.c, 14), overlay: false }, { name: 'MACD hist', arr: IND_.macd(X.c, 12, 26, 9).hist, overlay: false }, { name: 'EMA 20', arr: IND_.ema(X.c, 20), overlay: true });
      used.push('RSI 14', 'MACD', 'EMA 20 (jeu par défaut)'); dflt = true;
    }
    if (cfg.fib) { const fb = PC.fibFeatures(X.h, X.l, X.c, atr, cfg.fibMult); zf.cols.push(...fb.cols); zf.names.push(...fb.names); }
    if (cfg.wave) { const wv = PC.fibFeatures(X.h, X.l, X.c, atr, cfg.wave); zf.cols.push(...wv.cols); zf.names.push('Vague position', 'Vague sens', 'Vague écart au niveau'); }
    zf.names.forEach(nm => used.push(nm));
    const allCols = PC.buildFeatures(series, X.c, atr).concat(zf.cols), allNames = series.map(s => s.name).concat(zf.names), cols = [];
    const dropped = []; allCols.forEach((col, i) => { if (Number.isFinite(col[cut])) cols.push(col); else dropped.push(allNames[i]); });   // indicateur sans valeur à ce point (ex. lignes décalées d'Ichimoku) : ignoré, pas bloquant
    // trop peu de bougies passées où TOUTES les colonnes ont une valeur : on écarte les plus incomplètes jusqu'à en avoir assez
    const need = Math.max(3 * P.K, 150), names = allNames.filter((_, i) => Number.isFinite(allCols[i][cut]));
    const rows = []; for (let j = 60; j + P.H <= cut; j++) if (atr[j] > 0) rows.push(j);
    const holes = cols.map(col => rows.reduce((s, j) => s + (Number.isFinite(col[j]) ? 0 : 1), 0));
    while (cols.length > 1 && rows.filter(j => cols.every(col => Number.isFinite(col[j]))).length < need) {
      const w = holes.indexOf(Math.max(...holes)); if (!holes[w]) break;
      dropped.push(names[w]); cols.splice(w, 1); names.splice(w, 1); holes.splice(w, 1);
    }
    return { r: PC.analogs(cols, atr, X.o, X.h, X.l, X.c, cut, { H: P.H, K: P.K }), used, dflt, dropped };
  }

  /* ---- fantômes : le scénario cliqué recalculé avec 10 autres réglages Fibonacci / zones / vagues (un seul réglage change à chaque fois) ---- */
  const G = { list: [], rows: [], key: '', job: 0, busy: false };
  function variants() {
    const b = baseCfg(), fm = CORE.S.fib.mult || 3, wm = (CORE.S.zones && CORE.S.zones.w.mult) || 3, gap = b.fvg.gap || 0.5, disp = b.ob.disp || 1.5;
    const r = (v) => Math.round(v * 100) / 100, fvg = (o) => ({ fvg: Object.assign({}, b.fvg, { on: true }, o) }), ob = (o) => ({ ob: Object.assign({}, b.ob, { on: true }, o) });
    const fMode = b.fvg.mode === 'touch' ? 'fill' : 'touch', oMode = b.ob.mode === 'close' ? 'touch' : 'close';
    return [
      [`Fibo seuil ${r(fm * 0.66)} ATR`, { fib: true, fibMult: r(fm * 0.66) }], [`Fibo seuil ${r(fm * 1.6)} ATR`, { fib: true, fibMult: r(fm * 1.6) }],
      [`FVG écart ${r(gap * 0.5)} ATR`, fvg({ gap: r(gap * 0.5) })], [`FVG écart ${r(gap * 2)} ATR`, fvg({ gap: r(gap * 2) })],
      [`FVG fin de vie : ${fMode === 'touch' ? 'touché' : 'mèche'}`, fvg({ mode: fMode })],
      [`OB déplacement ${r(disp * 0.67)} ATR`, ob({ disp: r(disp * 0.67) })], [`OB déplacement ${r(disp * 1.7)} ATR`, ob({ disp: r(disp * 1.7) })],
      [`OB fin de vie : ${oMode === 'close' ? 'clôture' : 'mitigé'}`, ob({ mode: oMode })],
      [`Vagues seuil ${r(wm * 0.66)} ATR`, { wave: r(wm * 0.66) }], [`Vagues seuil ${r(wm * 1.6)} ATR`, { wave: r(wm * 1.6) }]
    ].map(([name, o]) => ({ name, cfg: Object.assign({}, b, o) }));
  }
  const ghostKey = () => JSON.stringify([M.gsel, M.anchor >= 0 && CORE.T.cs[M.anchor] && CORE.T.cs[M.anchor].time, S.sym, S.tf, S.market, S.active, S.params, S.zones, S.fib.mult, P.H, P.K, P.mult, P.types.fib]);
  function ghosts() {
    if (M.gsel === null || L.busy || !M.scen.length || (!M.on && !M.live)) return;
    const key = ghostKey(); if (key === G.key) return;
    G.key = key; const job = ++G.job, D = prepare(M.anchor), V = variants(), sel = M.gsel, found = new Map(), rows = []; G.busy = true;
    const next = (i) => {
      if (job !== G.job || !D) return;
      if (i >= V.length) { G.busy = false; G.list = [...found.values()]; G.rows = rows; render(); return; }
      try {
        const res = solve(D, V[i].cfg).r;
        if (!res.error) { const s = res.scen[Math.min(sel, res.scen.length - 1)], g = found.get(s.analog) || { path: s.candles, ids: [] }; g.ids.push(i + 1); found.set(s.analog, g); rows.push({ n: i + 1, name: V[i].name, prob: s.prob, term: s.candles[s.candles.length - 1].c }); }
        else rows.push({ n: i + 1, name: V[i].name, error: true });
      } catch (e) { console.error('fantôme', e); rows.push({ n: i + 1, name: V[i].name, error: true }); }
      setTimeout(() => next(i + 1), 0);
    };
    setTimeout(() => next(0), 0);
  }
  function clearGhosts() { if (M.gsel === null) return false; M.gsel = null; G.job++; G.list = []; G.rows = []; G.key = ''; G.busy = false; render(); return true; }
  function select(i) { if (M.gsel === i) return clearGhosts(); G.job++; G.list = []; G.rows = []; G.key = ''; M.gsel = i; render(); }
  function ghostHtml() {
    if (!M.scen.length) return '';
    if (M.gsel === null || !M.scen[M.gsel]) return '<div class="mut">👻 Clique un scénario (vert, jaune ou rouge) sur le graphique ou ci-dessous pour voir ses fantômes. ' + M.scen.map((s, i) => `<button class="btn s" data-sc="${i}" style="color:${SCOL[i]}">${s.name}</button>`).join(' ') + '</div>';
    let h = `<div style="margin-top:6px"><b style="color:${SCOL[M.gsel]}">👻 Fantômes du ${M.scen[M.gsel].name.toLowerCase()}</b> <button class="btn s" data-sc="${M.gsel}">Effacer</button></div>`;
    const ok = G.rows.filter(r => !r.error);
    if (!ok.length) return h + `<div class="mut">${G.busy ? 'Calcul…' : 'Aucun fantôme calculable à ce point.'}</div>`;
    const pct = (t) => (t >= 0 ? '+' : '') + (100 * t * M.atr / M.base).toFixed(2) + ' %', terms = ok.map(r => r.term);
    h += `<div>${ok.filter(r => r.term > 0).length} sur ${ok.length} finissent en hausse · de ${pct(Math.min(...terms))} à ${pct(Math.max(...terms))} · ${G.list.length} trajectoire(s) distincte(s)</div>`;
    return h + '<table class="pjt"><tr class="mut"><td>N°</td><td>Réglage changé</td><td>Prob.</td><td>Fin</td></tr>' + G.rows.map(r => `<tr><td>${r.n}</td><td>${r.name}</td><td class="num">${r.error ? '—' : Math.round(r.prob * 100) + ' %'}</td><td class="num">${r.error ? '—' : pct(r.term)}</td></tr>`).join('') + '</table>';
  }

  function compute() {
    const cut = M.anchor; M.error = ''; M.res = null; M.projs = []; M.scen = []; M.nowPred = null; M.nowPredFinal = false;
    const D = prepare(cut); if (!D) return;
    const { X, atr } = D, Zs = CORE.S.zones || {}, sol = solve(D, baseCfg()), r = sol.r;
    M.used = sol.used; M.dflt = sol.dflt; M.dropped = sol.dropped;
    // pivots ZigZag CONFIRMÉS avec les seules bougies ≤ cut
    const Xs = { h: X.h.slice(0, cut + 1), l: X.l.slice(0, cut + 1), c: X.c.slice(0, cut + 1) }, zz = CORE.zigzagFor(Xs, P.mult).filter(p => !p.pending), piv = zz.map(p => ({ i: p.i, t: X.cs[p.i].time, price: p.price, hi: p.type === 'H' }));
    if (r.error) M.error = r.error; else {
      M.res = r; const base = X.c[cut], A = atr[cut], realN = piv.slice(-7).map(p => ({ i: p.i - cut, price: (p.price - base) / A, hi: p.hi }));
      const real = { o: X.o.slice(0, cut + 1), h: X.h.slice(0, cut + 1), l: X.l.slice(0, cut + 1), c: X.c.slice(0, cut + 1) };
      M.scen = r.scen.map(s => { const w = PC.scenarioWaves(s.candles, realN, Math.max(0, P.tol) / 100, P.thr), cp = s.candles.map(c => ({ o: base + c.o * A, h: base + c.h * A, l: base + c.l * A, c: base + c.c * A })),
          lab = w.labels.map(q => ({ k: q.k, price: base + q.price * A, hi: q.hi, label: q.label })), v = (Zs.v && Zs.v.on) ? PC.scenarioV(real, cp, Zs.v) : null;
        if (v) lab.push(v.label);
        return { name: s.name, prob: s.prob, term: s.term, size: s.size, termMed: s.termMed, norm: s.candles, wave: [w.name, v && v.name].filter(Boolean).join(' · ') || null, candles: cp, labels: lab }; });
    }
    M.projs = PC.projections(piv, Math.max(0, P.tol) / 100, P.types).map(p => ({ type: p.type, name: p.name, dir: p.dir, bands: p.bands, pivots: p.pivots.map(k => piv[k]), labels: p.labels.map(([k, l]) => [piv[k], l]) }));
    if (P.types.fib) {   // Fibonacci manuel s'il est antérieur au point choisi, sinon dernière jambe confirmée
      const F = CORE.S.fib, m = F && F.mode === 'manual' && F.manual, ok = m && m.A && m.B && m.A.time <= X.t[cut] && m.B.time <= X.t[cut];
      const at = (p) => ({ i: X.t.findIndex(t => t >= p.time), price: p.price });
      let A = ok ? at(m.A) : piv[piv.length - 2], B = ok ? at(m.B) : piv[piv.length - 1];
      if (A && B && A.price !== B.price) { const up = B.price > A.price; A = Object.assign({ hi: !up }, A); B = Object.assign({ hi: up }, B);
        M.projs.push({ type: 'FIB', name: `Fibonacci ${up ? '↑' : '↓'}${ok ? ' (manuel)' : ''}`, dir: up ? 1 : -1, bands: PC.fibProjection(A.price, B.price), pivots: [A, B], labels: [[A, 'A'], [B, 'B']] }); }
    }
    M.base = X.c[cut]; M.atr = atr[cut];
  }
  const IND_ = window.IND;

  function render() {
    if (!ensurePrim()) return;
    ghosts();
    if (!M.on && !M.live) { prim.set(null); renderPanel(); return; }
    prim.set(S.hidePred ? null : { anchor: M.anchor, H: P.H, base: M.base, scen: M.scen, projs: CORE.S.hideFib ? M.projs.filter(p => p.type !== 'FIB') : M.projs, atr: M.atr, ghosts: G.list, gsel: M.gsel !== null && M.scen[M.gsel] ? M.gsel : null, trails: M.live ? trails() : null, liveNow: M.live && M.nowPred ? { i: M.anchor, o: M.nowPred[0], h: M.nowPred[1], l: M.nowPred[2], c: M.nowPred[3], final: !!M.nowPredFinal } : null, scenOn: P.scen && M.scen.length > 0, projOn: P.proj, letters: P.letters });
    renderPanel();
  }
  function renderPanel() {
    const T = CORE.T;
    if (M.live) { livePanel(); setBtns(); return; }
    if (!M.on) { info('<div class="mut">Mode inactif. Clique « Choisir un point », puis une bougie du graphique : tout ce qui est à sa droite est caché.</div>'); setBtns(); return; }
    const n = T.cs.length, revealed = n - 1 - M.anchor, when = new Date(T.cs[M.anchor].time * 1000).toISOString().slice(0, 16).replace('T', ' ');
    let h = `<div>Point choisi : <b>${when} UTC</b> · prix ${fmtP(M.base)} · ATR ${fmtP(M.atr)} · ${revealed > 0 ? `<b>${revealed}</b> bougie(s) dévoilée(s)` : 'futur caché'}</div>`;
    h += `<div class="mut">Données utilisées (${(M.used || []).length}) : ${(M.used || []).join(', ') || 'aucun'}. Change-les dans « Indicateurs » : les scénarios se recalculent.${M.dflt ? ' <b>Aucun indicateur actif : jeu par défaut utilisé.</b>' : ''}</div>`;
    if (M.dropped && M.dropped.length) h += `<div class="mut">Ignorés (pas assez de valeurs à ce point) : ${M.dropped.join(', ')}.</div>`;
    if (M.error) h += `<div class="warn">${M.error}</div>`;
    if (M.res) {
      const r = M.res, d = (r.cond.pUp - r.base.pUp) * 100;
      h += `<table class="pjt"><tr class="mut"><td>Scénario</td><td>Prob.</td><td>Mouvement à ${P.H} bougies</td></tr>` + M.scen.map((s, i) => `<tr><td><span style="color:${SCOL[i % 3]}">■</span> ${s.name}${s.wave ? ' <span class="mut">' + s.wave + '</span>' : ''}</td><td class="num">${Math.round(s.prob * 100)} %</td><td class="num">${s.term >= 0 ? '+' : ''}${s.term.toFixed(1)} ATR (${s.term >= 0 ? '+' : ''}${(100 * s.term * M.atr / M.base).toFixed(1)} %)</td></tr>`).join('') + '</table>';
      h += `<div>Situations passées ressemblantes : <b>${r.K}</b> sur ${r.nCand}. Part de hausses : <b>${Math.round(r.cond.pUp * 100)} %</b> (toutes situations : ${Math.round(r.base.pUp * 100)} %, écart ${d >= 0 ? '+' : ''}${d.toFixed(1)} pts).</div>`;
      if (revealed > 0) {
        const X = CORE.makeX(), rr = Math.min(revealed, P.H); const real = []; for (let t = 1; t <= rr; t++) real.push((X.c[M.anchor + t] - M.base) / M.atr);
        const sc = M.scen.map((s, i) => ({ i, e: Math.sqrt(real.reduce((a, v, t) => a + (v - s.norm[t].c) ** 2, 0) / rr) })).sort((a, b) => a.e - b.e);
        h += `<div>Réel après ${rr} bougie(s) : ${real[rr - 1] >= 0 ? '+' : ''}${real[rr - 1].toFixed(2)} ATR · scénario le plus proche : <b style="color:${SCOL[sc[0].i % 3]}">${M.scen[sc[0].i].name}</b> (écart ${sc[0].e.toFixed(2)} ATR)</div>`;
      }
    }
    h += ghostHtml();
    if (M.projs.length) h += '<div style="margin-top:6px"><b>Projections géométriques</b></div>' + M.projs.map(p => `<div><span style="color:${PCOL[p.type]}">■</span> ${p.name} <span class="mut">${p.bands.map(b => (p.type === 'FIB' ? b.label + ' : ' : '') + (b.lo === b.hi ? fmtP(b.lo) : fmtP(b.lo) + '–' + fmtP(b.hi))).join(' · ')}</span></div>`).join('');
    else h += '<div class="mut">Aucune projection géométrique avec les derniers pivots à ce point (seuil ZigZag ' + P.mult + ' × ATR).</div>';
    h += '<div class="mut" style="margin-top:6px">Les scénarios sont des trajectoires réelles de situations passées similaires, pas des prévisions : sur l\'historique, leur probabilité de hausse n\'a pas prédit la direction réelle mieux que le hasard (AUC mesurée ≈ 0,44 sur BTC 1h). Les zones géométriques sont des niveaux, pas des signaux.</div>';
    info(h); setBtns();
  }
  function setBtns() { const on = M.on; ['pjR1', 'pjR5', 'pjR20', 'pjRall', 'pjExit'].forEach(id => { const b = $('#' + id); if (b) b.disabled = !on; }); const pb = $('#pjStart'); if (pb) pb.textContent = M.picking ? 'Clique une bougie sur le graphique…' : (M.on ? 'Choisir un autre point' : 'Choisir un point sur le graphique'); }

  /* ---- calcul en direct ----
     hist : heure de la bougie de départ (clôturée) → trajectoires calculées à ce moment-là. La traînée d'une bougie = moyenne de tous les calculs qui la visaient. */
  const L = { hist: new Map(), sig: '', last: 0, at: 0, price: 0, job: 0, busy: false, timer: 0, BACK: 100 };
  const liveSig = () => JSON.stringify([S.sym, S.tf, S.market, S.active, S.params, S.zones, P.H, P.K, P.mult, P.types.fib]);
  /* ---- journal : moyenne de CHAQUE recalcul fait après le clic (les bougies reconstituées avant le clic n'y sont pas) ; gardé après l'arrêt, remis à zéro au clic suivant ---- */
  const J = { books: new Map(), start: 0 };
  const jKey = () => S.sym + '|' + S.tf + '|' + S.market;
  const book = () => { let b = J.books.get(jKey()); if (!b) J.books.set(jKey(), b = { rows: new Map(), calcs: 0, samples: new Map(), frozen: new Map() }); return b; };
  function logCalc() {
    const cs = CORE.T.cs, n = cs.length; if (!M.scen.length || n < 2) return;
    const step = window.DATA.TF[S.tf], t0 = cs[n - 1].time, b = book(), w = M.scen.reduce((a, s) => a + s.prob, 0); b.calcs++;
    const sec = Math.max(0, Math.min(step - 1, Math.floor(Date.now() / 1000) - t0));   // seconde écoulée dans la bougie en formation
    for (let t = 0; t < M.scen[0].candles.length; t++) {
      const time = t0 + (t + 1) * step; let r = b.rows.get(time);
      if (!r) b.rows.set(time, r = { t: time, n: [0, 0, 0, 0], v: [0, 1, 2, 3].map(() => [0, 0, 0, 0]), base: 0, bn: 0, real: null });
      r.base += M.base; r.bn++;
      const add = (k, c) => { r.n[k]++; ['o', 'h', 'l', 'c'].forEach((key, i) => r.v[k][i] += c[key]); };
      M.scen.slice(0, 3).forEach((s, k) => add(k, s.candles[t]));
      const m = {}; ['o', 'h', 'l', 'c'].forEach(key => m[key] = M.scen.reduce((a, s) => a + s.prob * s.candles[t][key], 0) / w); add(3, m);
      /* prévision à 1 bougie : on garde le MOUVEMENT prévu (prix − prix de départ du calcul), pour le réancrer ensuite sur la vraie clôture précédente */
      if (t === 0) { if (!r.l1) r.l1 = { n: 0, d: [0, 1, 2, 3].map(() => [0, 0, 0, 0]) }; r.l1.n++; [0, 1, 2, 3].forEach(k => { const c = k === 3 ? m : M.scen[k] ? M.scen[k].candles[0] : m; ['o', 'h', 'l', 'c'].forEach((key, i) => r.l1.d[k][i] += c[key] - M.base); }); }
    }
    /* prédiction de la bougie EN COURS (pas encore clôturée) : sa clôture est estimée À PARTIR DE L'ÉVOLUTION RÉELLE
       DE SON PRIX : extrapolation de la tendance courante (pente depuis l'open, bornée à ±1 ATR sur le temps restant),
       à laquelle on ajoute le scénario de la bougie suivante au prorata du temps DÉJÀ écoulé (sec/step).
       Ainsi la bougie prédite démarre sur le prix actuel (pas de pic artificiel) et suit le prix seconde par seconde.
       Les bougies futures (boucle ci-dessus) gardent le même calcul que les premières versions : base + ATR × candles[t].
       Un échantillon par calcul (toutes les 1 s) est enregistré pour t0. Seuls ceux des 30 dernières secondes entrent dans la prévision finale, affichée à la dernière seconde si le delta clôture/ouverture respecte le seuil. */
    const cur = cs[n - 1], elapsed = Math.max(1, sec);
    const slope = (cur.close - cur.open) / elapsed;   // évolution du prix par seconde depuis l'open
    const extrap = cur.close + Math.max(-M.atr, Math.min(M.atr, slope * (step - sec)));   // clôture extrapolée, bornée à ±1 ATR
    const nowVals = [0, 1, 2, 3].map(k => {
      const pc = k === 3 ? M.scen.reduce((a, s) => a + s.prob * s.candles[0].c, 0) / w : M.scen[k].candles[0].c;
      const pred = extrap + (pc - M.base) * (sec / step);   // pc est déjà un prix (base + ATR x norm) : on ajoute le déplacement prévu, pas prix x ATR
      return [cur.open, Math.max(cur.high, pred), Math.min(cur.low, pred), pred];
    });
    let smp = b.samples.get(t0); if (!smp) b.samples.set(t0, smp = []);
    smp.push({ sec, v: nowVals, base: M.base, open: cur.open, price: cur.close });
    // Estimation live de la bougie en cours : elle reste visible pendant toute la bougie
    // et est actualisée à chaque calcul. Elle ne doit pas être effacée entre deux secondes.
    M.nowPred = nowVals[3];
    M.nowPredFinal = false;
    // À la dernière seconde, on remplace l'estimation instantanée par la moyenne des recalculs
    // de la fenêtre [clôture - 30 s, clôture), uniquement si le filtre de delta est respecté.
    if (sec >= step - 1) {
      const tail = finalWindow(smp, step), deltaPct = finalDelta(smp, t0);
      if (tail.length && deltaPct <= P.liveDelta) {
        M.nowPred = meanOhlc(tail, e => e.v[3]);
        M.nowPredFinal = true;
      }
    }

    // Instantané causal de TOUT l'horizon : toutes les bougies futures sont figées sur les informations disponibles à cette seconde.
    // Si le clustering ne fournit que 1 ou 2 groupes, on réutilise le dernier groupe disponible au lieu de faire planter l'analyse.
    if (!b.anchorSamples) b.anchorSamples = new Map();
    let history = b.anchorSamples.get(t0); if (!history) b.anchorSamples.set(t0, history = []);
    const scenarioSet = [0, 1, 2].map(k => M.scen[k] || M.scen[M.scen.length - 1]);
    const horizon = M.scen[0].candles.map((_, i) => {
      const models = scenarioSet.map(sc => { const c = sc.candles[i]; return [c.o, c.h, c.l, c.c]; });
      const weighted = ['o', 'h', 'l', 'c'].map(key => M.scen.reduce((a, sc) => a + sc.prob * sc.candles[i][key], 0) / w);
      models.push(weighted); return models;
    });
    history.push({ sec, horizon });
    if (history.length > Math.max(40, step + 2)) history.splice(0, history.length - Math.max(40, step + 2));
    // Limite la mémoire : on garde les instantanés les plus récents pour les 1 000 dernières bougies.
    if (b.anchorSamples.size > 1000) b.anchorSamples.delete(b.anchorSamples.keys().next().value);

    if (!b.rows.has(t0)) b.rows.set(t0, { t: t0, n: [0, 0, 0, 0], v: [0, 1, 2, 3].map(() => [0, 0, 0, 0]), base: 0, bn: 0, real: null });
    logVariants(t0, step);
  }
  /* À la clôture, fige uniquement la moyenne des recalculs des 30 dernières secondes.
     La prévision finale est ignorée si le delta clôture/ouverture dépasse le seuil choisi. */
  function freeze(time) {
    const b = J.books.get(jKey()); if (!b || b.frozen.has(time)) return;
    const all = b.samples.get(time); if (!all || !all.length) return;
    const step = window.DATA.TF[S.tf], s = finalWindow(all, step), deltaPct = finalDelta(all, time);
    if (!s.length || deltaPct > P.liveDelta) return;
    const n = s.length, v = [0, 1, 2, 3].map(() => [0, 0, 0, 0]); let base = 0;
    s.forEach(e => { base += e.base; for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) v[k][i] += e.v[k][i]; });
    b.frozen.set(time, { t: time, n, v: v.map(a => a.map(x => x / n)), base: base / n, samples: s, windowSec: Math.min(FINAL_WINDOW_SEC, step), deltaPct, deltaLimit: P.liveDelta });
  }
  /* ---- variantes : 5 modèles avec 2 à 4 indicateurs tirés au sort, sans FVG, order blocks ni Fibonacci ---- */
  const V = { list: [] };
  function roll() {
    const pool = CORE.REG.filter(d => !d.needDer && !['pat', 'zz', 'vp'].includes(d.id)), seen = new Set(); V.list = [];
    while (V.list.length < 5) {
      const k = 2 + Math.floor(Math.random() * 3), ids = pool.map(d => [Math.random(), d.id]).sort((a, b) => a[0] - b[0]).slice(0, k).map(x => x[1]), key = ids.slice().sort().join();
      if (!seen.has(key)) { seen.add(key); V.list.push({ ids, last: null }); }
    }
    J.books.forEach(b => { b.vars = null; b.varsSamples = null; b.varsFrozen = null; });
  }
  function logVariants(t0, step) {
    if (!V.list.length) return; const b = book();
    if (!b.vars) { b.vars = V.list.map(() => new Map()); b.varsSamples = V.list.map(() => new Map()); b.varsFrozen = V.list.map(() => new Map()); }
    const sec = Math.max(0, Math.min(step - 1, Math.floor(Date.now() / 1000) - t0));
    V.list.forEach((v, i) => {
      try {
        const D = prepare(M.anchor, v.ids), sol = solve(D, { fvg: { on: false }, ob: { on: false }, fib: false, wave: 0 }), r = sol.r, base = D.X.c[M.anchor], A = D.atr[M.anchor];
        v.last = { used: sol.used, dropped: sol.dropped, error: r.error, K: r.K, nCand: r.nCand, pUp: r.cond && r.cond.pUp, dist: r.avgDist, scen: r.error ? [] : r.scen.map(s => ({ prob: s.prob, pct: 100 * s.candles[s.candles.length - 1].c * A / base })) };
        if (r.error) return;
        const w = r.scen.reduce((a, s) => a + s.prob, 0);
        for (let t = 0; t < r.scen[0].candles.length; t++) {
          const time = t0 + (t + 1) * step; let q = b.vars[i].get(time); if (!q) b.vars[i].set(time, q = { n: 0, o: 0, h: 0, l: 0, c: 0 });
          const cand = ['o', 'h', 'l', 'c'].map(key => base + A * r.scen.reduce((a, s) => a + s.prob * s.candles[t][key], 0) / w);
          q.n++; q.o += cand[0]; q.h += cand[1]; q.l += cand[2]; q.c += cand[3];
          if (t === 0) {   // échantillon sur la bougie EN COURS (comme logCalc) : clôture estimée selon l'évolution réelle de son prix + scénario au prorata du temps écoulé
            const cs2 = CORE.T.cs, cur = cs2[cs2.length - 1], el2 = Math.max(1, sec);
            const slope = (cur.close - cur.open) / el2;
            const extrap = cur.close + Math.max(-A, Math.min(A, slope * (step - sec)));
            const pc0 = r.scen.reduce((a, s) => a + s.prob * s.candles[0].c, 0) / w;
            const pred = extrap + A * pc0 * (sec / step);
            let smp = b.varsSamples[i].get(t0); if (!smp) b.varsSamples[i].set(t0, smp = []);
            smp.push({ sec, v: [cur.open, Math.max(cur.high, pred), Math.min(cur.low, pred), pred], open: cur.open, price: cur.close });
          }
        }
      } catch (e) { console.error('variante', e); v.last = { used: v.ids, error: e.message, scen: [] }; }
    });
  }
  /* Même règle pour les variantes : moyenne de la fenêtre finale de 30 s + filtre de delta. */
  function freezeVars(time) {
    const b = J.books.get(jKey()); if (!b || !b.varsSamples) return;
    const step = window.DATA.TF[S.tf];
    b.varsSamples.forEach((m, i) => {
      const all = m.get(time); if (!all || !all.length) return;
      if (!b.varsFrozen[i]) b.varsFrozen[i] = new Map();
      if (b.varsFrozen[i].has(time)) return;
      const s = finalWindow(all, step), deltaPct = finalDelta(all, time);
      if (!s.length || deltaPct > P.liveDelta) return;
      const n = s.length, v = [0, 0, 0, 0]; s.forEach(e => { for (let j = 0; j < 4; j++) v[j] += e.v[j]; });
      b.varsFrozen[i].set(time, { t: time, n, v: v.map(x => x / n), samples: s, windowSec: Math.min(FINAL_WINDOW_SEC, step), deltaPct, deltaLimit: P.liveDelta });
    });
  }
  const variantsApi = {
    start() { if (!V.list.length) { roll(); if (M.live) tick(true); } },
    reroll() { roll(); if (M.live) tick(true); },
    get() { const b = J.books.get(jKey()); return V.list.map((v, i) => ({ ids: v.ids, last: v.last,
      at: (t) => { const q = b && b.vars && b.vars[i].get(t); return q ? q.c / q.n : null; },
      ohlc: (t) => { const q = b && b.vars && b.vars[i].get(t); return q && q.n ? [q.o / q.n, q.h / q.n, q.l / q.n, q.c / q.n] : null; },
      frozenAt: (t) => { const f = b && b.varsFrozen && b.varsFrozen[i] && b.varsFrozen[i].get(t); return f ? f.v : null; },
      samplesAt: (t) => { const s = b && b.varsSamples && b.varsSamples[i] && b.varsSamples[i].get(t); return s || null; } })); },
    main: () => ({ used: M.used || [], K: M.res && M.res.K, nCand: M.res && M.res.nCand, pUp: M.res && M.res.cond.pUp, dist: M.res && M.res.avgDist, H: P.H, scen: M.res ? M.scen.map(s => ({ prob: s.prob, pct: 100 * (s.candles[s.candles.length - 1].c / M.base - 1) })) : [] }),
    liveSettings: () => ({ windowSec: FINAL_WINDOW_SEC, deltaLimit: P.liveDelta })
  };
  function fillReal() {
    const cs = CORE.T.cs; if (CORE.T.loading || (CORE.replaying && CORE.replaying())) return;
    const b = J.books.get(jKey()); if (!b) return;
    cs.slice(0, -1).forEach(c => { const r = b.rows.get(c.time); if (r) r.real = { open: c.open, high: c.high, low: c.low, close: c.close }; });
  }
  /* Ligne réancrée : clôture réelle de la bougie précédente (ou prix actuel si elle est en cours) + mouvement moyen prévu à 1 bougie.
     Sans cela, la moyenne de milliers de recalculs faits à des prix différents devient une moyenne mobile des prix passés :
     elle traîne derrière le marché et semble toujours parier contre la dernière bougie (pente mesurée ≈ −0,86 × son corps sur BTC 15m). */
  const anchorOn = () => P.anchor1 !== false;
  function anchorRow(r, closeAt, step, live) {
    if (!anchorOn() || !r.l1 || !r.l1.n) return r;
    const ref = closeAt.has(r.t - step) ? closeAt.get(r.t - step) : live; if (!Number.isFinite(ref)) return r;
    const n = r.l1.n; return Object.assign({}, r, { n: [n, n, n, n], v: r.l1.d.map(a => a.map(x => (ref + x / n) * n)), base: ref, bn: 1, anchored: true });
  }
  const closeMap = () => { const cs = CORE.T.cs; return { m: new Map(cs.map(c => [c.time, c.close])), live: cs.length ? cs[cs.length - 1].close : NaN, step: window.DATA.TF[S.tf] }; };
  function journal() {
    fillReal(); const b = J.books.get(jKey()), last = CORE.T.cs.length ? CORE.T.cs[CORE.T.cs.length - 1].time : 0;
    // les bougies passées sans clôture réelle connue sont écartées ; on montre l'horizon à venir
    const rows = b ? [...b.rows.values()].filter(r => r.real || r.t >= last).sort((a, c) => a.t - c.t) : [];
    if (b) rows.forEach(r => { r.frozen = b.frozen.get(r.t) || null; r.samples = b.samples.get(r.t) || null; });
    const cm = closeMap();
    return { id: jKey(), start: J.start, calcs: b ? b.calcs : 0, rows: rows.map(r => anchorRow(r, cm.m, cm.step, cm.live)), current: !CORE.T.loading, anchored: anchorOn() };
  }
  /* état des prévisions intra-bougie : échantillons seconde par seconde + valeurs figées, pour l'onglet Prévisions */
  function snap() {
    const b = J.books.get(jKey()), step = window.DATA.TF[S.tf];
    const cs = CORE.T.cs, cur = cs.length ? cs[cs.length - 1].time : 0;
    const keys = b ? [...new Set([...b.samples.keys(), ...b.frozen.keys(), ...((b.anchorSamples && b.anchorSamples.keys()) || [])])] : [];
    const items = keys.sort((a, z) => a - z).map(t => ({ t, frozen: b.frozen.get(t) || null, samples: b.samples.get(t) || null, analysis: b.anchorSamples && b.anchorSamples.get(t) || null }));
    return { step, current: cur ? { t: cur, sec: Math.max(0, Math.min(step - 1, Math.floor(Date.now() / 1000) - cur)) } : null, items };
  }
  function record(idx) {
    const cs = CORE.T.cs; M.anchor = idx; compute(); if (!M.scen.length || idx < 1) return;
    const candle = cs[idx], time = candle.time, step = candle.time - cs[idx - 1].time, w = M.scen.reduce((a, s) => a + s.prob, 0);
    const scenarioSet = [0, 1, 2].map(k => M.scen[k] || M.scen[M.scen.length - 1]);
    const paths = scenarioSet.map(sc => sc.candles.map(c => c.c));
    paths.push(M.scen[0].candles.map((_, t) => M.scen.reduce((a, s) => a + s.prob * s.candles[t].c, 0) / w));
    L.hist.set(time, { base: candle.close, step, paths });

    // Les bougies historiques recalculées ne disposent pas d'un historique intrabougie seconde par seconde.
    // On conserve donc un instantané causal unique à la clôture (OHLC connu), sans inventer le chemin intrabougie.
    const b = book(); if (!b.anchorSamples) b.anchorSamples = new Map();
    if (!b.anchorSamples.has(time)) {
      const horizon = M.scen[0].candles.map((_, i) => {
        const models = scenarioSet.map(sc => { const c = sc.candles[i]; return [c.o, c.h, c.l, c.c]; });
        const weighted = ['o', 'h', 'l', 'c'].map(key => M.scen.reduce((a, sc) => a + sc.prob * sc.candles[i][key], 0) / w);
        models.push(weighted); return models;
      });
      b.anchorSamples.set(time, [{ sec: Math.max(0, step - 1), horizon }]);
    }
    let r = b.rows.get(time);
    if (!r) {
      r = { t: time, n: [0, 0, 0, 0], v: [0, 1, 2, 3].map(() => [0, 0, 0, 0]), base: candle.close, bn: 1, real: null, anchorOnly: true };
      b.rows.set(time, r);
    }
    r.real = { open: candle.open, high: candle.high, low: candle.low, close: candle.close };
  }
  function averages() {   // heure visée → [haut, médian, bas, moyenne pondérée, prix de départ moyen]
    const acc = new Map();
    L.hist.forEach((e, t0) => e.paths[3].forEach((_, t) => {
      if (anchorOn() && t > 0) return;   // mode réancré : seulement la prévision à 1 bougie, faite à la clôture de la bougie précédente
      const key = t0 + (t + 1) * e.step; let a = acc.get(key); if (!a) acc.set(key, a = { s: [0, 0, 0, 0, 0], n: [0, 0, 0, 0, 0] });
      e.paths.concat([null]).forEach((p, k) => { const v = k === 4 ? e.base : p && p[t]; if (Number.isFinite(v)) { a.s[k] += v; a.n[k]++; } });
    }));
    const out = new Map([...acc.keys()].map(k => [k, acc.get(k).s.map((v, i) => acc.get(k).n[i] ? v / acc.get(k).n[i] : null)]));
    const b = J.books.get(jKey());   // depuis le clic, la traînée est la moyenne de tous les recalculs
    const cm = closeMap();
    if (b) b.rows.forEach((r0, t) => { const r = anchorRow(r0, cm.m, cm.step, cm.live); if (anchorOn() && !r.anchored) return; out.set(t, [0, 1, 2, 3].map(k => r.n[k] ? r.v[k][3] / r.n[k] : null).concat(r.base / r.bn)); });
    return new Map([...out].sort((a, b) => a[0] - b[0]));
  }
  function trails() {
    const cs = CORE.T.cs, n = cs.length; if (n < 2 || !P.scen) return [];
    const step = cs[n - 1].time - cs[n - 2].time, idx = new Map(cs.map((c, i) => [c.time, i])), av = [...averages()];
    return [[0, rgba(SCOL[0], 0.7), 1.3], [1, rgba(SCOL[1], 0.7), 1.3], [2, rgba(SCOL[2], 0.7), 1.3], [3, '#ffffff', 2.4]].map(([k, col, w]) => ({ col, w,
      pts: av.map(([t, v]) => ({ i: t > cs[n - 1].time ? n - 1 + (t - cs[n - 1].time) / step : idx.get(t), price: v[k] })).filter(q => q.i !== undefined && q.price !== null) }));
  }
  function livePanel() {
    const cs = CORE.T.cs, byT = new Map(cs.slice(0, -1).map(c => [c.time, c.close])); let e = 0, e0 = 0, n = 0;
    averages().forEach((v, t) => { const c = byT.get(t); if (c === undefined || v[3] === null) return; e += Math.abs(v[3] - c); e0 += Math.abs(v[4] - c); n++; });
    let h = `<div><b>Calcul en direct</b>${L.busy ? ` · reconstruction de l'historique ${L.hist.size}/${L.BACK}…` : ` · dernier calcul ${new Date(L.at).toLocaleTimeString('fr-FR')}`}</div>`;
    h += '<div class="mut">Traînées : moyenne de ce qui avait été calculé pour chaque bougie (vert haut, orange médian, rouge bas, <b>blanc = moyenne pondérée</b>). Les ' + L.BACK + ' dernières bougies sont recalculées avec les seules données de l\'époque.</div>';
    if (M.error) h += `<div class="warn">${M.error}</div>`;
    if (n) h += `<div>Écart moyen au réel sur ${n} bougies : <b>${fmtP(e / n)}</b> pour la ligne blanche, <b>${fmtP(e0 / n)}</b> en supposant que le prix ne bouge pas. ${e < e0 ? 'La projection fait mieux ici.' : 'La projection ne fait pas mieux ici.'}</div>`;
    const sec = window.DATA.TF[S.tf];
    h += `<div class="mut">Recalcul toutes les 1 s. La prédiction finale n'apparaît qu'à la dernière seconde : moyenne des recalculs des ${Math.min(FINAL_WINDOW_SEC, sec)} dernières secondes de la bougie, uniquement si l'écart clôture/ouverture reste ≤ ${P.liveDelta.toLocaleString('fr-FR')} %. Sur une bougie plus courte que 30 s, toute sa durée est utilisée. Fantômes : recalculés à chaque nouvelle bougie ou réglage modifié.</div>`;
    h += ghostHtml();
    info(h);
  }
  function backfill() {
    const job = ++L.job, n = CORE.T.cs.length; L.hist.clear(); L.sig = liveSig(); L.busy = true;
    let i = Math.max(260, n - 1 - L.BACK);
    const next = () => {
      if (job !== L.job || !M.live) return;
      if (i > CORE.T.cs.length - 2) { L.busy = false; L.price = 0; tick(); return; }
      try { record(i++); } catch (e) { console.error('projection direct', e); M.error = 'Erreur de calcul : ' + e.message; }
      M.scen = []; M.projs = []; if ((i & 7) === 0) render(); setTimeout(next, 0);
    };
    render(); next();
  }
  function tick(force) {
    const T = CORE.T, n = T.cs.length; if (!M.live || L.busy || T.loading || n < 262) return;
    if (CORE.replaying && CORE.replaying()) { stopCalc(); return; }
    if (liveSig() !== L.sig) { backfill(); return; }
    const c = T.cs[n - 1], fresh = c.time !== L.last;
    if (fresh && L.last) { freeze(L.last); freezeVars(L.last); }   // clôture : moyenne des 30 dernières secondes, retenue seulement si le delta clôture/ouverture respecte le seuil
    if (!force && !fresh && Date.now() - L.at < 900) return;   // recalcul au plus toutes les 1 s (un tick par seconde, marge anti-jitter)
    try {
      for (let i = n - 2; i > n - 2 - L.BACK && i >= 260 && !L.hist.has(T.cs[i].time); i--) record(i);   // bougies clôturées pas encore enregistrées
      M.anchor = n - 1; compute();   // projection courante, bougie en formation comprise
      logCalc(); fillReal();
    } catch (e) { console.error('projection direct', e); M.error = 'Erreur de calcul : ' + e.message; }
    L.last = c.time; L.price = c.close; L.at = Date.now(); render();
  }
  function stopCalc() { if (!M.live) return; clearGhosts(); M.live = false; L.job++; L.busy = false; clearInterval(L.timer); L.hist.clear(); M.scen = []; M.projs = []; M.nowPred = null; M.nowPredFinal = false; const b = $('#pjLive'); if (b) b.classList.remove('on'); render(); }
  function startCalc() {
    if (M.on) exit(); J.books.clear(); J.start = Date.now(); M.live = true; M.picking = false; $('#pjLive').classList.add('on'); L.sig = ''; L.last = 0;
    M.nowPred = null; M.nowPredFinal = false;
    L.timer = setInterval(tick, 1000); const n = CORE.T.cs.length, c = CORE.chart(); if (c) c.timeScale().setVisibleLogicalRange({ from: n - 110, to: n + P.H + 8 });
    render(); tick();
  }
  function setRange() { const c = CORE.chart(); if (!c) return; try { c.timeScale().setVisibleLogicalRange({ from: Math.max(0, M.anchor - 110), to: M.anchor + P.H + 10 }); } catch (e) { } }
  function enter(idx) {
    const T = CORE.T; clearGhosts(); stopCalc(); if (!M.on) { M.full = T.cs.slice(); CORE.stopLive(); M.on = true; }
    if (idx < 260) { info('<div class="warn">Choisis un point plus à droite : il faut au moins 260 bougies d\'historique avant lui.</div>'); M.picking = false; setBtns(); return; }
    M.anchor = Math.min(idx, M.full.length - 1); M.picking = false; { const ce = document.querySelector('#chart'); if (ce) ce.style.cursor = ''; }
    T.cs = M.full.slice(0, M.anchor + 1); CORE.rebuild(); setRange(); compute(); render();
  }
  function reveal(k) {
    if (!M.on) return; const T = CORE.T, nl = Math.max(M.anchor + 1, Math.min(M.full.length, T.cs.length + k)); if (nl === T.cs.length) return;
    T.cs = M.full.slice(0, nl); CORE.rebuild(); setRange();
  }
  function exit() {
    if (!M.on) return; clearGhosts(); const T = CORE.T; M.on = false; M.picking = false; M.scen = []; M.projs = []; if (prim) prim.set(null);
    T.cs = M.full; M.full = null; CORE.loadAll(false); renderPanel();
  }
  /* distance (px) d'un clic aux tracés des scénarios et des traînées ; renvoie 0, 1, 2 ou -1 */
  function hit(pt) {
    const c = CORE.chart(), ser = CORE.series(); if (S.hidePred || !c || !ser || (!M.on && !M.live) || !P.scen || !M.scen.length) return -1;
    const ts = c.timeScale(), X = (i) => ts.logicalToCoordinate(i), Y = (p) => ser.priceToCoordinate(p), xa = X(M.anchor), xb = X(M.anchor + 1); if (xa === null || xb === null) return -1;
    let best = -1, bd = 10;
    const line = (k, pts) => { for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i]; if ([x1, y1, x2, y2].includes(null)) continue;
      const dx = x2 - x1, dy = y2 - y1, u = Math.max(0, Math.min(1, ((pt.x - x1) * dx + (pt.y - y1) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(pt.x - x1 - u * dx, pt.y - y1 - u * dy); if (d < bd) { bd = d; best = k; } } };
    M.scen.forEach((s, i) => { const off = (i - 1) * 0.28 * (xb - xa); line(i, [[xa, Y(M.base)]].concat(s.candles.map((k, t) => { const x = X(M.anchor + 1 + t); return [x === null ? null : x + off, Y(k.c)]; }))); });
    if (M.live) trails().slice(0, 3).forEach((tr, i) => { if (M.scen[i]) line(i, tr.pts.map(q => [X(q.i), Y(q.price)])); });
    return best;
  }
  function onClick(param) {
    if (!M.picking) { if (param && param.point && !CORE.T.picking && !param.paneIndex) { const i = hit(param.point); if (i >= 0) select(i); } return; }
    if (!param || !param.time) return; const cs = CORE.T.cs; let lo = 0, hi = cs.length - 1, idx = -1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (cs[mid].time === param.time) { idx = mid; break; } if (cs[mid].time < param.time) lo = mid + 1; else hi = mid - 1; }
    if (idx < 0) idx = Math.max(0, Math.min(cs.length - 1, hi)); enter(idx);
  }
  let sig = '';
  function update() { if (!ensurePrim()) return; if (M.live) { tick(true); render(); return; } if (M.on) {
      const s2 = JSON.stringify([CORE.S.active, CORE.S.params]); if (s2 !== sig) { sig = s2; const c = CORE.chart(); if (c) { try { c.priceScale('right').applyOptions({ autoScale: true }); } catch (e) { } } setRange(); }   // réglages d'indicateurs changés : recentre la caméra
      try { compute(); } catch (e) { console.error('projection', e); M.error = 'Erreur de calcul : ' + e.message; } } render(); }

  function wire() {
    const num = (id, lo, hi, d) => { const v = parseFloat($('#' + id).value); return Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : d)); };
    const toUI = () => { $('#pjAnchor').checked = P.anchor1 !== false; $('#pjH').value = P.H; $('#pjK').value = P.K; $('#pjMult').value = P.mult; $('#pjTol').value = P.tol; $('#pjThr').value = P.thr; $('#pjDelta').value = String(P.liveDelta); $('#pjScen').checked = P.scen; $('#pjProj').checked = P.proj; $('#pjLab').checked = P.letters;
      Object.entries({ pjHarm: 'harm', pjAbc: 'abc', pjImp: 'imp', pjAbcd: 'abcd', pjWxy: 'wxy', pjFib: 'fib' }).forEach(([id, k]) => $('#' + id).checked = !!P.types[k]); };
    const fromUI = () => { P.anchor1 = $('#pjAnchor').checked; P.H = Math.round(num('pjH', 5, 60, 20)); P.K = Math.round(num('pjK', 20, 300, 60)); P.mult = num('pjMult', 0.5, 20, 3); P.tol = num('pjTol', 0, 40, 10); P.thr = num('pjThr', 0.3, 5, 1); P.liveDelta = [0.25, 0.5].includes(parseFloat($('#pjDelta').value)) ? parseFloat($('#pjDelta').value) : 0.25; P.scen = $('#pjScen').checked; P.proj = $('#pjProj').checked; P.letters = $('#pjLab').checked;
      P.types = { harm: $('#pjHarm').checked, abc: $('#pjAbc').checked, imp: $('#pjImp').checked, abcd: $('#pjAbcd').checked, wxy: $('#pjWxy').checked, fib: $('#pjFib').checked }; S.proj = P; CORE.save(); if (M.on) setRange(); update(); };
    toUI(); window.PROJ.syncUI = toUI; window.PROJ.view = setRange;
    ['pjAnchor', 'pjH', 'pjK', 'pjMult', 'pjTol', 'pjThr', 'pjDelta', 'pjScen', 'pjProj', 'pjLab', 'pjHarm', 'pjAbc', 'pjImp', 'pjAbcd', 'pjWxy', 'pjFib'].forEach(id => $('#' + id).onchange = fromUI);
    $('#bProj').onclick = () => { const p = $('#projPanel'); p.hidden = !p.hidden; renderPanel(); };
    const syncPred = () => { const b = $('#bHidePred'); b.classList.toggle('on', !!S.hidePred); b.textContent = S.hidePred ? 'Afficher la prédiction' : 'Masquer la prédiction'; b.setAttribute('aria-pressed', !!S.hidePred); };
    $('#bHidePred').onclick = () => { S.hidePred = !S.hidePred; CORE.save(); syncPred(); render(); };
    syncPred();
    $('#pjX').onclick = () => $('#projPanel').hidden = true;
    $('#pjLive').onclick = () => M.live ? stopCalc() : startCalc();
    $('#pjStart').onclick = () => { stopCalc(); M.picking = true; const el = document.querySelector('#chart'); if (el) el.style.cursor = 'crosshair'; setBtns(); info('<div class="mut">Clique la bougie à partir de laquelle tu veux cacher le futur.</div>'); };
    $('#pjR1').onclick = () => reveal(1); $('#pjR5').onclick = () => reveal(5); $('#pjR20').onclick = () => reveal(P.H); $('#pjRall').onclick = () => { if (M.on) reveal(M.full.length); };
    $('#pjExit').onclick = exit;
    const c = CORE.chart(); if (c && !M.clickBound) { c.subscribeClick(onClick); M.clickBound = true; }
    $('#pjInfo').addEventListener('click', (e) => { const b = e.target.closest('[data-sc]'); if (b) select(+b.dataset.sc); });
    renderPanel();
  }
  window.PROJ = { update, start: enter, startCalc, reveal, exit, state: M, clearGhosts, select, ghosts: G, journal, snap, variants: variantsApi };
  window.addEventListener('load', () => { try { wire(); } catch (e) { console.error('projection init', e); } });
})();
