/* Zones (FVG, order blocks) et vagues (ABC, ABCD, harmoniques XABCD, WXY / WXYXZ, impulsion 1-5, triangle ABCDE) dessinées sur le graphique principal.
   Calculs : zones_calc.js (testé sous Node). Réglages : panneau « Zones et vagues », mémorisés dans ce navigateur (S.zones). Le dessin est une primitive du graphique,
   comme la grille Fibonacci : rectangles sous les bougies, polylignes et lettres par-dessus. */
'use strict';
(function () {
  const $ = (s) => document.querySelector(s), CORE = window.CORE, ZC = window.ZC;
  if (!CORE || !ZC) return;
  const DEF = {
    fvg: { on: true, gap: 0.5, max: 6, mode: 'fillclose', done: false },
    ob: { on: true, disp: 1.5, max: 4, mode: 'touch', done: false },
    u: { on: true, depth: 3, min: 20, max: 60, rec: 80, count: 3 },
    v: { on: true, drop: 4, down: 12, rec: 80, up: 15, count: 3, inv: true },
    w: { on: true, mult: 3, tol: 10, count: 2, labels: true, types: { abc: true, abcd: false, harm: true, wxy: true, imp: true, tri: true } }
  };
  const S = CORE.S, Z = S.zones = {
    u: Object.assign({}, DEF.u, (S.zones || {}).u), v: Object.assign({}, DEF.v, (S.zones || {}).v), fvg: Object.assign({}, DEF.fvg, (S.zones || {}).fvg), ob: Object.assign({}, DEF.ob, (S.zones || {}).ob),
    w: Object.assign({}, DEF.w, (S.zones || {}).w, { types: Object.assign({}, DEF.w.types, ((S.zones || {}).w || {}).types) })
  };
  const COL = { U: '#80d8ff', V: '#ff4081', ABC: '#ff9800', ABCD: '#ab47bc', XABCD: '#26c6da', WXY: '#ffd54f', IMP: '#42a5f5', TRI: '#9ccc65' };
  const ZCOL = { FVG: { 1: [38, 166, 154], '-1': [239, 83, 80] }, OB: { 1: [41, 98, 255], '-1': [255, 152, 0] } };

  class ZonePrim {
    constructor() { this.zones = []; this.waves = []; this.labels = true; }
    attached(p) { this.chart = p.chart; this.series = p.series; this.req = p.requestUpdate; }
    detached() { }
    set(zones, waves, labels) { this.zones = zones; this.waves = waves; this.labels = labels; this.req && this.req(); }
    updateAllViews() { }
    paneViews() {
      return [
        { zOrder: () => 'bottom', renderer: () => ({ draw: (t) => this.drawZones(t) }) },
        { zOrder: () => 'top', renderer: () => ({ draw: (t) => this.drawWaves(t) }) }
      ];
    }
    drawZones(target) {
      if (!this.zones.length) return;
      target.useBitmapCoordinateSpace((s) => {
        const ctx = s.context, hr = s.horizontalPixelRatio, vr = s.verticalPixelRatio, W = s.bitmapSize.width, ts = this.chart.timeScale();
        const y = (p) => { const c = this.series.priceToCoordinate(p); return c === null ? null : c * vr; };
        ctx.font = `${10 * vr}px system-ui,sans-serif`; ctx.textBaseline = 'top';
        this.zones.forEach((z) => {
          const xa = ts.timeToCoordinate(z.t0), xe = z.tEnd ? ts.timeToCoordinate(z.tEnd) : null, x0 = (xa === null ? 0 : xa) * hr, x1 = z.tEnd ? (xe === null ? W : xe * hr) : W;
          const y1 = y(z.top), y2 = y(z.bot); if (y1 === null || y2 === null || x1 <= 0 || x0 >= W) return;
          const c = ZCOL[z.kind][z.dir], a = z.alive ? 1 : 0.45, top = Math.min(y1, y2), h = Math.max(1, Math.abs(y2 - y1));
          ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${0.22 * a})`; ctx.fillRect(x0, top, x1 - x0, h);
          ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${0.75 * a})`; ctx.lineWidth = Math.max(1, hr); ctx.strokeRect(x0, top, x1 - x0, h);
          ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a})`; ctx.fillText(z.kind + (z.dir > 0 ? ' ↑' : ' ↓') + (z.alive ? '' : ' (terminé)'), Math.max(x0, 0) + 4 * hr, top + 2 * vr);
        });
      });
    }
    drawWaves(target) {
      if (!this.waves.length) return;
      target.useBitmapCoordinateSpace((s) => {
        const ctx = s.context, hr = s.horizontalPixelRatio, vr = s.verticalPixelRatio, ts = this.chart.timeScale();
        const xy = (q) => { const x = ts.timeToCoordinate(q.time), y = this.series.priceToCoordinate(q.price); return x === null || y === null ? null : [x * hr, y * vr]; };
        ctx.lineJoin = 'round'; ctx.textAlign = 'center'; const seen = {};
        this.waves.forEach((w) => {
          const col = COL[w.type] || '#e0e0e0', pts = w.poly.map(xy); if (pts.some(q => q === null)) return;
          ctx.strokeStyle = col; ctx.lineWidth = 1.6 * hr; ctx.globalAlpha = 0.9; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); ctx.globalAlpha = 1;
          if (this.labels) {
            ctx.font = `bold ${12 * vr}px system-ui,sans-serif`;
            w.pts.forEach((p) => { const q = xy(p); if (!q) return; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], 2.5 * hr, 0, 6.2832); ctx.fill(); ctx.textBaseline = p.hi ? 'bottom' : 'top'; ctx.fillText(p.l, q[0], q[1] + (p.hi ? -5 : 5) * vr); });
          }
          const last = xy(w.pts[w.pts.length - 1]); if (last) { ctx.font = `${10 * vr}px system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; const key = Math.round(last[0]) + ':' + Math.round(last[1]), k = seen[key] = (seen[key] || 0) + 1; ctx.fillText(w.name, last[0] + 8 * hr, last[1] + (k - 1) * 13 * vr); ctx.textAlign = 'center'; }
        });
      });
    }
  }

  let prim = null, host = null;
  function ensurePrim() {
    const ser = CORE.series && CORE.series(); if (!ser) return false;
    if (!prim || host !== ser) { if (prim && host) { try { host.detachPrimitive(prim); } catch (e) { } } prim = new ZonePrim(); ser.attachPrimitive(prim); host = ser; }
    return true;
  }
  const fmtT = (t) => new Date(t * 1000).toISOString().slice(0, 16).replace('T', ' ');
  function update() {
    if (!ensurePrim()) return;
    const cs = CORE.T.cs, info = [];
    if (!cs || cs.length < 60) { prim.set([], [], Z.w.labels); $('#znInfo') && ($('#znInfo').innerHTML = ''); return; }
    let zones = [], waves = [];
    try {
      if (Z.fvg.on || Z.ob.on) {
        zones = ZC.imbalance(cs, { fvg: Z.fvg, ob: Z.ob }).zones.map(z => ({ kind: z.kind, dir: z.dir, bot: z.bot, top: z.top, alive: z.alive, t0: cs[Math.max(0, z.i0)].time, tEnd: z.end >= 0 ? cs[z.end].time : null }));
        const nf = zones.filter(z => z.kind === 'FVG' && z.alive).length, no = zones.filter(z => z.kind === 'OB' && z.alive).length;
        info.push(`<div>FVG vivants : <b>${nf}</b> · order blocks vivants : <b>${no}</b></div>`);
      }
      if (Z.w.on) {
        const X = CORE.makeX(), zz = CORE.zigzagFor(X, Z.w.mult).filter(p => !p.pending), P = zz.map(p => ({ i: p.i, t: X.cs[p.i].time, price: p.price, hi: p.type === 'H' }));
        const W = ZC.waves(P, { tol: Math.max(0, Z.w.tol) / 100, count: Z.w.count, types: Z.w.types });
        waves = W.map(w => ({ name: w.name, type: w.type, poly: P.slice(w.start, w.start + w.n).map(p => ({ time: p.t, price: p.price })), pts: w.pts.map(([k, l]) => ({ time: P[k].t, price: P[k].price, hi: P[k].hi, l })) }));
        W.sort((a, b) => (b.start + b.n) - (a.start + a.n)).forEach(w => { const e = P[w.start + w.n - 1]; info.push(`<div><span style="color:${COL[w.type]}">■</span> ${w.name} <span class="mut">fini ${fmtT(e.t)} · ${CORE.fmt.p(P[w.start].price, 1)} → ${CORE.fmt.p(e.price, 1)}</span></div>`); });
        if (!W.length) info.push('<div class="mut">Aucun motif de vague sur cet historique avec ces réglages.</div>');
      }
      if (Z.u.on) {
        const cs3 = CORE.T.cs, XU = ZC.adapt(cs3), U = ZC.detectU(XU, Z.u).filter(u => Z.v.inv || u.dir > 0), pickU = [1, -1].flatMap(d => U.filter(u => u.dir === d).slice(-Math.max(1, Z.u.count | 0)));
        pickU.forEach(u => { const poly = u.curve.map((p, m) => ({ time: cs3[u.s + m].time, price: p })), tk = cs3[u.kv].time, tj = cs3[u.j].time;
          waves.push({ name: u.name + ' (−' + u.depth.toFixed(1) + ' ATR sur ' + u.L + ' bougies, R² ' + u.r2.toFixed(2) + ')', type: 'U', poly, pts: [{ time: cs3[u.s].time, price: u.curve[0], hi: u.dir > 0, l: '' }, { time: tk, price: u.dir > 0 ? Math.min(...u.curve) : Math.max(...u.curve), hi: u.dir < 0, l: 'U' }, { time: tj, price: u.curve[u.curve.length - 1], hi: u.dir > 0, l: '' }] });
          info.push(`<div><span style="color:${COL.U}">■</span> ${u.name} <span class="mut">confirmé ${fmtT(tj)} · ${CORE.fmt.p(u.left, 1)} → ${CORE.fmt.p(u.bottom, 1)} → ${CORE.fmt.p(u.right, 1)}</span></div>`); });
        if (!pickU.length) info.push('<div class="mut">Aucun U sur cet historique avec ces réglages.</div>');
      }
      if (Z.v.on) {
        const cs2 = CORE.T.cs, XA = ZC.adapt(cs2), V = ZC.detectV(XA, Z.v).filter(v => Z.v.inv || v.dir > 0), pick = [1, -1].flatMap(d => V.filter(v => v.dir === d).slice(-Math.max(1, Z.v.count | 0)));
        pick.forEach(v => { const tp = cs2[v.p].time, tk = cs2[v.k].time, tj = cs2[v.j].time;
          waves.push({ name: v.name + ' (−' + v.drop.toFixed(1) + ' ATR en ' + v.nDown + ', retour en ' + v.nUp + ')', type: 'V', poly: [{ time: tp, price: v.pPrice }, { time: tk, price: v.kPrice }, { time: tj, price: v.jPrice }], pts: [{ time: tp, price: v.pPrice, hi: v.dir > 0, l: '' }, { time: tk, price: v.kPrice, hi: v.dir < 0, l: 'V' }, { time: tj, price: v.jPrice, hi: v.dir > 0, l: '' }] });
          info.push(`<div><span style="color:${COL.V}">■</span> ${v.name} <span class="mut">confirmé ${fmtT(tj)} · ${CORE.fmt.p(v.pPrice, 1)} → ${CORE.fmt.p(v.kPrice, 1)} → ${CORE.fmt.p(v.jPrice, 1)}</span></div>`); });
        if (!pick.length) info.push('<div class="mut">Aucun V sur cet historique avec ces réglages.</div>');
      }
    } catch (e) { console.error('zones', e); info.push('<div class="mut">Erreur de calcul : ' + e.message + '</div>'); }
    prim.set(S.hideZones ? [] : zones, S.hideZones ? [] : waves, Z.w.labels); const box = $('#znInfo'); if (box) box.innerHTML = info.join('');
  }

  function wire() {
    const num = (id, lo, hi, d) => { const v = parseFloat($('#' + id).value); return Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : d)); };
    const toUI = () => {
      $('#fvOn').checked = Z.fvg.on; $('#fvGap').value = Z.fvg.gap; $('#fvMax').value = Z.fvg.max; $('#fvMode').value = Z.fvg.mode; $('#fvDone').checked = Z.fvg.done;
      $('#vOn').checked = Z.v.on; $('#vDrop').value = Z.v.drop; $('#vDown').value = Z.v.down; $('#vRec').value = Z.v.rec; $('#vUp').value = Z.v.up; $('#vCount').value = Z.v.count; $('#vInv').checked = Z.v.inv;
      $('#uOn').checked = Z.u.on; $('#uDepth').value = Z.u.depth; $('#uMin').value = Z.u.min; $('#uMax').value = Z.u.max; $('#uRec').value = Z.u.rec; $('#uCount').value = Z.u.count;
      $('#obOn').checked = Z.ob.on; $('#obDisp').value = Z.ob.disp; $('#obMax').value = Z.ob.max; $('#obMode').value = Z.ob.mode; $('#obDone').checked = Z.ob.done;
      $('#wvOn').checked = Z.w.on; $('#wvMult').value = Z.w.mult; $('#wvTol').value = Z.w.tol; $('#wvCount').value = Z.w.count; $('#wvLab').checked = Z.w.labels;
      Object.entries({ wvAbc: 'abc', wvAbcd: 'abcd', wvHarm: 'harm', wvWxy: 'wxy', wvImp: 'imp', wvTri: 'tri' }).forEach(([id, k]) => $('#' + id).checked = !!Z.w.types[k]);
    };
    const fromUI = () => {
      Z.fvg = { on: $('#fvOn').checked, gap: num('fvGap', 0.1, 5, 0.5), max: Math.round(num('fvMax', 1, 40, 6)), mode: $('#fvMode').value, done: $('#fvDone').checked };
      Z.v = { on: $('#vOn').checked, drop: num('vDrop', 1, 20, 4), down: Math.round(num('vDown', 3, 60, 12)), rec: num('vRec', 30, 150, 80), up: Math.round(num('vUp', 2, 80, 15)), count: Math.round(num('vCount', 1, 10, 3)), inv: $('#vInv').checked };
      Z.u = { on: $('#uOn').checked, depth: num('uDepth', 1, 20, 3), min: Math.round(num('uMin', 8, 200, 20)), max: Math.round(num('uMax', 10, 300, 60)), rec: num('uRec', 30, 150, 80), count: Math.round(num('uCount', 1, 10, 3)) };
      Z.ob = { on: $('#obOn').checked, disp: num('obDisp', 0.5, 6, 1.5), max: Math.round(num('obMax', 1, 40, 4)), mode: $('#obMode').value, done: $('#obDone').checked };
      Z.w = { on: $('#wvOn').checked, mult: num('wvMult', 0.5, 20, 3), tol: num('wvTol', 0, 40, 10), count: Math.round(num('wvCount', 1, 10, 2)), labels: $('#wvLab').checked,
        types: { abc: $('#wvAbc').checked, abcd: $('#wvAbcd').checked, harm: $('#wvHarm').checked, wxy: $('#wvWxy').checked, imp: $('#wvImp').checked, tri: $('#wvTri').checked } };
      S.zones = Z; CORE.save(); update(); if (window.PROJ) window.PROJ.update();
    };
    toUI(); window.ZONES.syncUI = toUI;
    ['uOn', 'uDepth', 'uMin', 'uMax', 'uRec', 'uCount', 'vOn', 'vDrop', 'vDown', 'vRec', 'vUp', 'vCount', 'vInv', 'fvOn', 'fvGap', 'fvMax', 'fvMode', 'fvDone', 'obOn', 'obDisp', 'obMax', 'obMode', 'obDone', 'wvOn', 'wvMult', 'wvTol', 'wvCount', 'wvLab', 'wvAbc', 'wvAbcd', 'wvHarm', 'wvWxy', 'wvImp', 'wvTri'].forEach(id => { const el = $('#' + id); if (el) el.onchange = fromUI; });
    $('#bZones').onclick = () => { const p = $('#zonePanel'); p.hidden = !p.hidden; if (!p.hidden) update(); };
    $('#znX').onclick = () => $('#zonePanel').hidden = true;
  }
  window.ZONES = { update };
  window.addEventListener('load', () => { try { wire(); update(); } catch (e) { console.error('zones init', e); } });
})();
