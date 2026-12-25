// Terres Pliées — travail d'arrière-plan : génère, éclaire et maille les tronçons.
/* global TP, importScripts */
if (typeof TP === 'undefined') importScripts('data.js', 'build.js', 'core.js', 'sous-sol.js', 'maille.js');
(function () {
  'use strict';
  const { ckey, H } = TP;
  let gen = null, dim = 'over', folds = new TP.Folds(), epoch = 0, R = 7, bushy = true, center = [0, 0];
  let edits = {};                       // clé 'cx,cz' -> Map index->id
  const chunks = new Map();             // clé W -> tronçon
  let spiral = [], cursor = 0, relight = new Set(), busy = false, urgent = [];
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  function buildSpiral() { spiral = []; const r = R + 1; for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, z); if (d <= r + .3) spiral.push([x, z, d]); } spiral.sort((a, b) => a[2] - b[2]); }
  const at = (dx, dz) => chunks.get(ckey(folds.toW('x', dx), folds.toW('z', dz)));
  function link(c) {
    const dx = folds.toD('x', c.cx), dz = folds.toD('z', c.cz); c.hid = dx === null || dz === null; c.dx = dx; c.dz = dz;
    for (let d = 0; d < 4; d++) { if (c.hid) { c.nb[d] = null; continue; } const n = at(dx + D[d][0], dz + D[d][1]) || null; c.nb[d] = n; if (n) n.nb[(d + 2) % 4] = c; }
  }
  function make(cx, cz) {
    const c = { cx, cz, key: ckey(cx, cz), data: gen.generate(cx, cz), light: new Uint8Array(TP.VOL), hm: new Int16Array(256), tint: gen.columns(cx, cz).t, nb: [null, null, null, null], dirty: true, lit: false, meshed: false, hid: false };
    const e = edits[cx + ',' + cz]; if (e) for (const [i, id] of e) c.data[i] = id;
    chunks.set(c.key, c); link(c); TP.initLight(c); return c;
  }
  function ready(c) { for (let d = 0; d < 4; d++) { const n = c.nb[d]; if (!n || !n.lit || !n.nb[(d + 1) % 4]) return false; } return true; }
  function send(c) {
    const m = TP.mesh(c, bushy); c.dirty = false; c.meshed = true;
    const msg = { t: 'chunk', epoch, dim, cx: c.cx, cz: c.cz, light: c.light.slice(), m }; const tr = [msg.light.buffer];
    if (!c.sent) { msg.data = c.data.slice(); msg.bio = gen.columns(c.cx, c.cz).b.slice(); msg.top = gen.columns(c.cx, c.cz).h.slice(); tr.push(msg.data.buffer, msg.bio.buffer, msg.top.buffer); c.sent = true; }
    for (const k of ['solid', 'cut', 'wat']) if (m[k]) tr.push(m[k].pos.buffer, m[k].dat.buffer, m[k].lit.buffer, m[k].col.buffer, ...(m[k].lum ? [m[k].lum.buffer] : [])); if (m.lum) tr.push(m.lum.buffer);
    postMessage(msg, tr);
  }
  function flushDirty() { for (const c of chunks.values()) if (c.dirty && c.meshed && !c.hid && ready(c)) send(c); }

  function work() { // une petite étape ; renvoie vrai s'il reste du travail
    if (!gen) return false;
    if (relight.size) { const k = relight.values().next().value; relight.delete(k); const c = chunks.get(k); if (c && !c.hid) { TP.initLight(c); c.dirty = true; } if (!relight.size) { for (const c2 of urgent) if (!c2.hid) c2.dirty = true; } return true; }
    if (urgent.length) { const c = urgent.shift(); if (chunks.get(c.key) === c && !c.hid && ready(c)) send(c); return true; }
    while (cursor < spiral.length) {
      const [sx, sz, sd] = spiral[cursor], dx = center[0] + sx, dz = center[1] + sz, c = at(dx, dz);
      if (!c) { make(folds.toW('x', dx), folds.toW('z', dz)); return true; }
      if (sd <= R && (!c.meshed || c.dirty)) {
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!at(dx + a, dz + b)) { make(folds.toW('x', dx + a), folds.toW('z', dz + b)); return true; }
        send(c); cursor++; return true;
      }
      cursor++;
    }
    flushDirty();
    if (!idleSent) { idleSent = true; postMessage({ t: 'idle', epoch }); }
    return false;
  }
  let idleSent = false;
  const ch = new MessageChannel(); let queued = false;
  ch.port1.onmessage = () => { queued = false; const t = performance.now(); let more = true; while (more && performance.now() - t < 10) more = work(); if (more) kick(); };
  const kick = () => { if (!queued) { queued = true; ch.port2.postMessage(0); } };
  function restart() { cursor = 0; idleSent = false; kick(); }
  function purge() {
    const drop = []; for (const c of chunks.values()) { const far = c.hid ? !c.keep : Math.max(Math.abs(c.dx - center[0]), Math.abs(c.dz - center[1])) > R + 3; if (far) { drop.push(c.key); chunks.delete(c.key); for (let d = 0; d < 4; d++) { const n = c.nb[d]; if (n) n.nb[(d + 2) % 4] = null; } } }
    if (drop.length) postMessage({ t: 'drop', keys: drop, dim, epoch });
  }

  onmessage = (ev) => {
    const m = ev.data;
    switch (m.t) {
      case 'init': {
        dim = m.dim; gen = new TP.Gen(m.seed, dim, m.old); folds = new TP.Folds(m.folds); epoch = m.epoch; R = m.radius; bushy = m.bushy; center = m.center; chunks.clear(); relight.clear(); urgent = [];
        edits = {}; for (const k in m.edits) { const a = m.edits[k], mp = new Map(); for (let i = 0; i < a.length; i += 2) mp.set(a[i], a[i + 1]); edits[k] = mp; }
        buildSpiral(); restart(); break;
      }
      case 'view': if (m.center[0] === center[0] && m.center[1] === center[1] && m.radius === R && m.bushy === bushy) break; { const nr = m.radius !== R, nb = m.bushy !== bushy; center = m.center; R = m.radius; bushy = m.bushy; if (nr) buildSpiral(); if (nb) for (const c of chunks.values()) c.dirty = true; } purge(); restart(); break;
      case 'set': { // liste [cx,cz,i,id,...] en coordonnées de la Feuille
        const a = m.list; for (let k = 0; k < a.length; k += 4) { const key = a[k] + ',' + a[k + 1]; (edits[key] || (edits[key] = new Map())).set(a[k + 2], a[k + 3]); const c = chunks.get(ckey(a[k], a[k + 1])); if (c) { c.emi = null; if (c.lit && !c.hid) TP.setLight(c, a[k + 2], a[k + 3]); else c.data[a[k + 2]] = a[k + 3]; } }
        flushDirty(); restart(); break;
      }
      case 'fold': { // nouvelle topologie : relie, rééclaire et remaille les coutures
        const old = folds; folds = new TP.Folds(m.folds); epoch = m.epoch; center = m.center; const touched = new Set();
        for (const c of chunks.values()) { c.was = c.nb.slice(); c.nb = [null, null, null, null]; c.keep = false; }
        for (const c of chunks.values()) link(c);
        for (const c of chunks.values()) { if (c.hid) { c.keep = true; continue; } for (let d = 0; d < 4; d++) if (c.nb[d] !== c.was[d]) { touched.add(c); if (c.nb[d]) touched.add(c.nb[d]); } }
        for (const c of touched) { c.lit = false; c.light.fill(0); relight.add(c.key); }
        urgent = [...touched].filter(c => c.meshed); for (const c of touched) if (c.meshed) c.dirty = true; void old;
        restart(); break;
      }
      case 'purge': purge(); break;
      case 'ping': postMessage({ t: 'pong' }); break;
      
    }
  };
  postMessage({ t: 'ready' });
})();
