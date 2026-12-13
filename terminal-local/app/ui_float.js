/* Fenêtres flottantes : déplacer (glisser l'en-tête), redimensionner (coin bas-droit), réduire (bouton ▁ ou double-clic sur l'en-tête).
   La position, la taille et l'état réduit sont mémorisés dans ce navigateur. S'applique aux panneaux Indicateurs, Fibonacci,
   Mouvements étudiés, à l'encadré Fibonacci du graphique, et la largeur du panneau de droite se règle avec la poignée sur son bord gauche. */
'use strict';
(function () {
  const KEY = 'btcterm_windows';
  let st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { st = {}; }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  function floatify(el, handle, withButton) {
    const id = el.id, s = st[id] = st[id] || {};
    const isFixed = () => getComputedStyle(el).position === 'fixed';
    const base = () => isFixed() || !el.offsetParent ? { left: 0, top: 0 } : el.offsetParent.getBoundingClientRect();

    // état mémorisé
    if (typeof s.left === 'number') {
      el.style.left = clamp(s.left, 0, Math.max(0, window.innerWidth - 80)) + 'px';
      el.style.top = clamp(s.top, 0, Math.max(0, window.innerHeight - 40)) + 'px';
      el.style.right = 'auto'; el.style.bottom = 'auto';
    }
    if (s.w) el.style.width = s.w + 'px';
    if (s.h && !s.min) el.style.height = s.h + 'px';
    if (s.min) el.classList.add('min');

    // déplacement
    let drag = null;
    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button,input,select,textarea,a')) return;
      const r = el.getBoundingClientRect();
      if (el === handle && e.clientX > r.right - 20 && e.clientY > r.bottom - 20) return;   // coin de redimensionnement
      const b = base();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, b };
      handle.setPointerCapture(e.pointerId); e.preventDefault();
    });
    handle.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const left = clamp(e.clientX - drag.dx - drag.b.left, -el.offsetWidth + 80, window.innerWidth - 80);
      const top = clamp(e.clientY - drag.dy - drag.b.top, 0, window.innerHeight - 30);
      el.style.left = left + 'px'; el.style.top = top + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto';
    });
    const endDrag = () => {
      if (!drag) return; drag = null;
      s.left = parseFloat(el.style.left) || 0; s.top = parseFloat(el.style.top) || 0; persist();
    };
    handle.addEventListener('pointerup', endDrag); handle.addEventListener('pointercancel', endDrag);

    // redimensionnement : on mémorise la taille quand l'utilisateur relâche
    let before = null;
    el.addEventListener('pointerdown', () => { before = { w: el.offsetWidth, h: el.offsetHeight }; });
    document.addEventListener('pointerup', () => {
      if (!before) return;
      if (el.offsetWidth !== before.w || el.offsetHeight !== before.h) {
        s.w = el.offsetWidth; if (!el.classList.contains('min')) s.h = el.offsetHeight; persist();
      }
      before = null;
    });

    // réduction
    const toggleMin = () => {
      const min = el.classList.toggle('min'); s.min = min;
      if (!min && s.h) el.style.height = s.h + 'px';
      persist();
    };
    if (withButton) {
      const btn = document.createElement('button');
      btn.className = 'btn s'; btn.textContent = '▁'; btn.title = 'Réduire / agrandir';
      btn.onclick = toggleMin;
      handle.insertBefore(btn, handle.lastElementChild);
    }
    handle.addEventListener('dblclick', (e) => { if (!e.target.closest('button,input,select,textarea')) toggleMin(); });
  }

  ['#indPanel', '#fibPanel', '#evPanel', '#fbPanel', '#zonePanel', '#projPanel'].forEach(sel => {
    const el = document.querySelector(sel); if (el) floatify(el, el.querySelector('.phead'), true);
  });
  const fb = document.querySelector('#fibbox'); if (fb) floatify(fb, fb, false);

  // largeur du panneau de droite
  const dock = document.querySelector('#dock'), grip = document.querySelector('#dockGrip');
  if (dock && grip) {
    if (st.dock && st.dock.w) dock.style.width = clamp(st.dock.w, 200, 800) + 'px';
    let on = false;
    grip.addEventListener('pointerdown', (e) => { on = true; grip.classList.add('drag'); grip.setPointerCapture(e.pointerId); e.preventDefault(); });
    grip.addEventListener('pointermove', (e) => { if (on) dock.style.width = clamp(window.innerWidth - e.clientX, 200, 800) + 'px'; });
    const end = () => { if (!on) return; on = false; grip.classList.remove('drag'); st.dock = { w: dock.offsetWidth }; persist(); };
    grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
  }
})();
