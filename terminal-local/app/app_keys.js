/* Contrôles de base : annuler / rétablir les réglages, raccourcis clavier, aide.
   Annuler / rétablir : on surveille les réglages (indicateurs et leurs paramètres, Fibonacci y compris la jambe manuelle, zones et vagues, mode projection) ; chaque changement
   stable pendant 0,5 s devient une étape de l'historique (100 étapes). Ne sont PAS dans l'historique : le symbole, le timeframe, le marché, le point choisi du mode projection.
   Les raccourcis sont ignorés quand le curseur est dans un champ de saisie (Ctrl+Z y garde son sens natif). */
'use strict';
(function () {
  const $ = (s) => document.querySelector(s), CORE = window.CORE; if (!CORE) return;
  const S = CORE.S, slice = () => JSON.stringify({ active: S.active, params: S.params, fib: S.fib, zones: S.zones, proj: S.proj });
  const NAMES = { active: 'indicateurs', params: 'paramètres des indicateurs', fib: 'Fibonacci', zones: 'zones et vagues', proj: 'mode projection' };
  let cur = null, undo = [], redo = [], pend = null, pendT = 0;

  function toast(msg) {
    let el = $('#kbToast'); if (!el) { el = document.createElement('div'); el.id = 'kbToast'; el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#1e2230;color:#e6e9f2;border:1px solid #3a4160;border-radius:6px;padding:7px 14px;font:13px system-ui,sans-serif;z-index:99999;pointer-events:none;transition:opacity .25s;opacity:0'; document.body.appendChild(el); }
    el.textContent = msg; el.style.opacity = '1'; clearTimeout(el._t); el._t = setTimeout(() => el.style.opacity = '0', 1600);
  }
  const diff = (a, b) => { const A = JSON.parse(a), B = JSON.parse(b); return Object.keys(NAMES).filter(k => JSON.stringify(A[k]) !== JSON.stringify(B[k])).map(k => NAMES[k]).join(', ') || 'réglages'; };
  function buttons() { const u = $('#bUndo'), r = $('#bRedo'); if (u) u.disabled = !undo.length && pend === null; if (r) r.disabled = !redo.length; }
  function commit() { if (pend === null) return; undo.push(cur); if (undo.length > 100) undo.shift(); cur = pend; pend = null; redo = []; buttons(); }
  function poll() {
    if (CORE.replaying && CORE.replaying()) return; const s = slice();
    if (cur === null) { cur = s; return; }
    if (s === cur) { pend = null; buttons(); return; }
    if (pend !== s) { pend = s; pendT = Date.now(); buttons(); return; }
    if (Date.now() - pendT >= 500) commit();
  }
  function apply(snap) {
    const o = JSON.parse(snap);
    S.active = o.active; S.params = o.params;
    if (o.fib) { Object.keys(S.fib).forEach(k => { if (!(k in o.fib)) delete S.fib[k]; }); Object.assign(S.fib, o.fib); }
    if (o.zones && S.zones) Object.assign(S.zones, o.zones);
    if (o.proj && S.proj) Object.assign(S.proj, o.proj);
    CORE.save(); CORE.syncUI(); if (window.ZONES && ZONES.syncUI) ZONES.syncUI(); if (window.PROJ && PROJ.syncUI) PROJ.syncUI(); CORE.rebuild(); buttons();
  }
  function doUndo() { commit(); if (!undo.length) { toast('Rien à annuler'); return; } const prev = undo.pop(), from = cur; redo.push(cur); cur = prev; pend = null; apply(prev); toast('Annulé : ' + diff(from, prev)); }
  function doRedo() { commit(); if (!redo.length) { toast('Rien à rétablir'); return; } const nxt = redo.pop(), from = cur; undo.push(cur); cur = nxt; pend = null; apply(nxt); toast('Rétabli : ' + diff(from, nxt)); }

  /* ---- navigation du graphique ---- */
  const ts = () => { const c = CORE.chart(); return c ? c.timeScale() : null; };
  function shift(k) { if (window.NAV) return NAV.pan(k); const t = ts(), r = t && t.getVisibleLogicalRange(); if (r) t.setVisibleLogicalRange({ from: r.from + k, to: r.to + k }); }
  function zoom(f) { if (window.NAV) return NAV.zoom(f); const t = ts(), r = t && t.getVisibleLogicalRange(); if (!r) return; const mid = (r.from + r.to) / 2, h = Math.max(4, (r.to - r.from) / 2 * f); t.setVisibleLogicalRange({ from: mid - h, to: mid + h }); }
  function toStart() { if (window.NAV) return NAV.start(); const t = ts(), r = t && t.getVisibleLogicalRange(); if (r) { const w = r.to - r.from; t.setVisibleLogicalRange({ from: -2, to: -2 + w }); } }
  function toEnd() { if (window.NAV) return NAV.end(); const t = ts(), r = t && t.getVisibleLogicalRange(); if (r) { const w = r.to - r.from, n = CORE.T.cs.length; t.setVisibleLogicalRange({ from: n + 10 - w, to: n + 10 }); } }
  function reset() { if (window.NAV) return NAV.reset(); const t = ts(), n = CORE.T.cs.length; if (!t) return; if (window.PROJ && PROJ.state.on && PROJ.view) PROJ.view(); else t.setVisibleLogicalRange({ from: Math.max(0, n - 160), to: n + 10 }); }
  function tfStep(d) { const bs = [...document.querySelectorAll('#tfs button')], i = bs.findIndex(b => b.classList.contains('on')), b = bs[i + d]; if (b) b.click(); }
  function togglePanel(btn) { const b = $(btn); if (b) b.click(); }

  /* ---- Échap : annule un placement, sinon ferme la fenêtre la plus récente ---- */
  let lastPanel = null; document.addEventListener('mousedown', (e) => { const p = e.target.closest && e.target.closest('.panel'); if (p) lastPanel = p; }, true);
  function escape() {
    if (CORE.cancelPick()) { toast('Placement annulé'); return; }
    if (window.PROJ && PROJ.clearGhosts && PROJ.clearGhosts()) { toast('Fantômes effacés'); return; }
    if (window.PROJ && PROJ.state.picking) { PROJ.state.picking = false; const c = $('#chart'); if (c) c.style.cursor = ''; PROJ.update(); toast('Choix du point annulé'); return; }
    const open = [...document.querySelectorAll('.panel:not([hidden])')]; if (!open.length) return;
    const p = open.includes(lastPanel) ? lastPanel : open[open.length - 1]; p.hidden = true; lastPanel = null;
  }
  function help() {
    let el = $('#kbHelp'); if (el) { el.remove(); return; }
    const rows = [['Ctrl+Z', 'annuler le dernier changement de réglages'], ['Ctrl+Y / Ctrl+Maj+Z', 'rétablir'], ['Échap', 'annuler un placement (Fibonacci, point de projection) ou fermer la fenêtre ouverte'],
      ['Suppr', 'supprimer le Fibonacci manuel'], ['← →', 'faire défiler le graphique (Maj : 5 fois plus vite)'], ['Mode projection : ← →', 'cacher / dévoiler une bougie (Maj : 5), Alt+← → pour défiler'],
      ['+ / −', 'zoom avant / arrière'], ['Molette', 'zoom sous le curseur (Maj : défiler, Alt : parcourir les panneaux)'], ['Double-clic', 'recentrer'], ['Début / Fin', 'aller au début de l\'historique / à la dernière bougie'], ['0', 'recentrer le graphique (dernières bougies, ou le point choisi en projection)'],
      ['[  ]', 'timeframe précédent / suivant'], ['I  F  Z  P', 'fenêtres Indicateurs, Fibonacci, Zones et vagues, Mode projection'], ['? ou F1', 'cette aide']];
    el = document.createElement('div'); el.id = 'kbHelp'; el.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99998;display:flex;align-items:center;justify-content:center';
    el.innerHTML = '<div style="background:#161a26;border:1px solid #3a4160;border-radius:8px;padding:18px 22px;max-width:620px;color:#e6e9f2;font:13px system-ui,sans-serif"><b style="font-size:15px">Raccourcis clavier</b><table style="margin-top:10px;border-collapse:collapse">' +
      rows.map(r => `<tr><td style="padding:3px 16px 3px 0;white-space:nowrap"><b>${r[0]}</b></td><td style="color:#aab">${r[1]}</td></tr>`).join('') + '</table><div style="margin-top:10px;color:#889">Les raccourcis sont inactifs quand le curseur est dans un champ. Cliquer ou Échap ferme cette aide.</div></div>';
    el.onclick = () => el.remove(); document.body.appendChild(el);
  }

  document.addEventListener('keydown', (e) => {
    const tg = e.target, typing = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
    if (typing) { if (e.key === 'Escape') tg.blur(); return; }
    const k = e.key, ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && !e.altKey && (k === 'z' || k === 'Z')) { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
    if (ctrl && !e.altKey && (k === 'y' || k === 'Y')) { e.preventDefault(); doRedo(); return; }
    if (ctrl) return;
    if (k === 'Escape') { if ($('#kbHelp')) { $('#kbHelp').remove(); return; } escape(); return; }
    if (k === '?' || k === 'F1') { e.preventDefault(); help(); return; }
    const evOpen = ($('#evPanel') && !$('#evPanel').hidden) || ($('#fbPanel') && !$('#fbPanel').hidden), proj = window.PROJ && PROJ.state.on;
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      const d = k === 'ArrowRight' ? 1 : -1, n = e.shiftKey ? 5 : 1;
      if (e.altKey) { shift(d * 5 * n); e.preventDefault(); return; }
      if (evOpen) return;                                  // les listes d'événements gardent leurs flèches
      if (proj) { PROJ.reveal(d * n); e.preventDefault(); return; }
      shift(d * (e.shiftKey ? 25 : 5)); e.preventDefault(); return;
    }
    if (k === 'Delete' || k === 'Backspace') { if (CORE.clearManualFib()) { CORE.syncUI(); toast('Fibonacci manuel supprimé'); e.preventDefault(); } return; }
    if (k === '+' || k === '=') { zoom(0.8); e.preventDefault(); return; }
    if (k === '-' || k === '_') { zoom(1.25); e.preventDefault(); return; }
    if (k === 'Home') { toStart(); e.preventDefault(); return; }
    if (k === 'End') { toEnd(); e.preventDefault(); return; }
    if (k === '0') { reset(); return; }
    if (k === '[') { tfStep(-1); return; } if (k === ']') { tfStep(1); return; }
    const L = k.toLowerCase(); if (!e.altKey && !e.shiftKey) { if (L === 'i') togglePanel('#bInd'); else if (L === 'f') togglePanel('#bFib'); else if (L === 'z') togglePanel('#bZones'); else if (L === 'p') togglePanel('#bProj'); }
  });
  window.addEventListener('load', () => { $('#bUndo').onclick = doUndo; $('#bRedo').onclick = doRedo; $('#bKeys').onclick = help; setInterval(poll, 250); setTimeout(() => { cur = slice(); }, 1500); });
  window.KEYS = { undo: doUndo, redo: doRedo, state: () => ({ undo: undo.length, redo: redo.length }) };
})();
