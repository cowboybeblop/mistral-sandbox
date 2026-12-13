/* Navigation du graphique : zoom fluide sous le curseur, déplacements animés, barre d'outils flottante. */
'use strict';
(function () {
  const $ = (s) => document.querySelector(s), CORE = window.CORE; if (!CORE) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let chart, ts, target = null, raf = 0, first = 0, bar, col, bLast, bAuto, bLog;
  const range = () => target || ts.getVisibleLogicalRange();

  function stop() { cancelAnimationFrame(raf); raf = 0; target = null; }
  function go(from, to) {
    const n = CORE.T.cs.length; if (!n) return;
    const w = Math.min(Math.max(to - from, 15), n + 100), mid = (from + to) / 2;
    if (to - from !== w) { from = mid - w / 2; to = mid + w / 2; }
    if (to < 5) { from += 5 - to; to = 5; } if (from > n - 5) { to -= from - (n - 5); from = n - 5; }   // jamais d'écran vide
    target = { from, to }; first = CORE.T.cs[0].time;
    if (calm) { ts.setVisibleLogicalRange(target); target = null; return; }
    if (!raf) raf = requestAnimationFrame(step);
  }
  function step() {
    raf = 0; if (!target) return;
    const cs = CORE.T.cs, r = ts.getVisibleLogicalRange(); if (!r || !cs.length) { target = null; return; }
    if (cs[0].time !== first) {   // de l'historique a été ajouté à gauche : on décale la cible d'autant
      const k = cs.findIndex(c => c.time === first); first = cs[0].time; if (k > 0) target = { from: target.from + k, to: target.to + k };
    }
    const a = r.from + (target.from - r.from) * 0.3, b = r.to + (target.to - r.to) * 0.3;
    if (Math.abs(target.from - a) + Math.abs(target.to - b) < (target.to - target.from) * 0.002) { ts.setVisibleLogicalRange(target); target = null; return; }
    ts.setVisibleLogicalRange({ from: a, to: b }); raf = requestAnimationFrame(step);
  }

  function zoom(f, at) { const r = range(); if (!r) return; if (at === undefined || at === null) at = (r.from + r.to) / 2; go(at - (at - r.from) * f, at + (r.to - at) * f); }
  function pan(k) { const r = range(); if (r) go(r.from + k, r.to + k); }
  const panScreen = (p) => { const r = range(); if (r) pan((r.to - r.from) * p); };
  function start() { const r = range(); if (r) go(-2, -2 + r.to - r.from); }
  function end() { const r = range(), n = CORE.T.cs.length; if (r) go(n + 10 - (r.to - r.from), n + 10); }
  function auto() { chart.priceScale('right').applyOptions({ autoScale: true }); sync(); }
  function reset() {
    stop(); auto();
    if (window.PROJ && PROJ.state.on && PROJ.view) PROJ.view(); else { const n = CORE.T.cs.length; go(n - 160, n + 10); }
  }
  function log() { const p = chart.priceScale('right'); p.applyOptions({ mode: p.options().mode === 1 ? 0 : 1 }); sync(); }
  function full() { const el = $('#tab-chart'); if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); }

  function sync() {
    const r = ts.getVisibleLogicalRange(), o = chart.priceScale('right').options();
    bAuto.classList.toggle('on', !!o.autoScale); bLog.classList.toggle('on', o.mode === 1);
    bLast.hidden = !r || r.to >= CORE.T.cs.length - 1;
  }
  function place() { bar.style.left = (col.offsetLeft + col.clientWidth / 2) + 'px'; }

  function onWheel(e) {
    e.preventDefault(); e.stopPropagation();
    const unit = e.deltaMode === 1 ? 16 : 1, dx = e.deltaX * unit, dy = e.deltaY * unit;
    if (e.altKey) { col.scrollTop += dy || dx; return; }   // Alt + molette : faire défiler les panneaux d'indicateurs
    const r = range(), w = ts.width(); if (!r || !w) return;
    if (e.shiftKey || Math.abs(dx) > Math.abs(dy)) { pan((dx || dy) * (r.to - r.from) / w); return; }
    const x = e.clientX - $('#chart').getBoundingClientRect().left, l = x <= w ? ts.coordinateToLogical(x) : null;
    const speed = e.ctrlKey ? 0.01 : 0.0018;   // ctrl = pincement sur pavé tactile
    zoom(Math.exp(Math.max(-150, Math.min(150, dy)) * speed), l);
  }

  function button(parent, text, title, fn) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.title = title; b.setAttribute('aria-label', title);
    b.onclick = () => { fn(); b.blur(); }; parent.appendChild(b); return b;
  }
  function build() {
    const css = document.createElement('style');
    css.textContent = `#navBar{position:absolute;bottom:40px;transform:translateX(-50%);z-index:20;display:flex;gap:2px;padding:4px;background:#1c2030e6;border:1px solid var(--line);border-radius:8px;opacity:.35;transition:opacity .2s}
#navBar:hover,#navBar:focus-within,.chartCol:hover~#navBar{opacity:1}
#navBar button{min-width:30px;height:28px;padding:0 8px;background:none;border:0;border-radius:5px;font-size:14px}
#navBar button:hover{background:var(--bg3)}#navBar button.on{background:var(--acc);color:#fff}
#navBar i{width:1px;margin:5px 3px;background:var(--line)}
#chart:active{cursor:grabbing}
@media (hover:none){#navBar{opacity:1}#navBar button{min-width:40px;height:40px}}`;
    document.head.appendChild(css);
    bar = document.createElement('div'); bar.id = 'navBar';
    const sep = () => bar.appendChild(document.createElement('i'));
    button(bar, '⏮', 'Début de l’historique (Début)', start);
    button(bar, '‹', 'Reculer (←)', () => panScreen(-0.25));
    button(bar, '−', 'Dézoomer (−)', () => zoom(1.3));
    button(bar, '+', 'Zoomer (+)', () => zoom(0.77));
    button(bar, '›', 'Avancer (→)', () => panScreen(0.25));
    bLast = button(bar, '⏭', 'Revenir à la dernière bougie (Fin)', end); sep();
    button(bar, '⟲', 'Recentrer (0 ou double-clic)', reset);
    bAuto = button(bar, 'Auto', 'Ajuster les prix automatiquement', auto);
    bLog = button(bar, 'Log', 'Échelle logarithmique', log);
    button(bar, '⛶', 'Plein écran', full);
    $('#tab-chart').appendChild(bar);
  }

  window.addEventListener('load', () => {
    chart = CORE.chart(); if (!chart) return; ts = chart.timeScale(); col = $('.chartCol');
    chart.applyOptions({ kineticScroll: { mouse: true, touch: true }, timeScale: { minBarSpacing: 0.8 } });
    build();
    const el = $('#chart');
    el.addEventListener('wheel', onWheel, { capture: true, passive: false });
    el.addEventListener('pointerdown', stop, true);
    el.addEventListener('pointerup', () => setTimeout(sync, 0));
    chart.subscribeDblClick((p) => { if (p && p.point && el.style.cursor !== 'crosshair') reset(); });
    ts.subscribeVisibleLogicalRangeChange(sync);
    new ResizeObserver(place).observe(col); place(); sync();
    window.NAV = { zoom, pan, start, end, reset };
  });
})();
