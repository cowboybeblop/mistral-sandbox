// Terres Pliées — point d'entrée.
const boot = document.getElementById('boot'), bar = document.getElementById('bar'), step = document.getElementById('step');
const fail = (m) => { step.textContent = m; bar.style.background = '#d8432e'; };
(async () => {
  const c = document.createElement('canvas').getContext('webgl2'); if (!c) { fail('Ce navigateur ne propose pas WebGL 2, nécessaire au jeu. Essaie une version récente de Chrome, Firefox, Edge ou Safari.'); return; }
  try {
    const { Game } = await import('./game.js'), { Cloud } = await import('./cloud.js'); const g = new Game(document.getElementById('cv')); globalThis.TPG = g;
    await g.boot((f, t) => { bar.style.width = f * 100 + '%'; step.textContent = t; }); boot.remove(); Cloud.init(() => { if (g.state === 'title' && !g.ui.open && g.ui.menu) g.ui.menu(); });
    // nouvelle version publiée pendant une partie : on reprend le même monde
    const hot = globalThis.claude && globalThis.claude.hot; if (hot) { try { hot.snapshot(() => { if (g.state === 'play') g.save_(); return { id: g.meta ? g.meta.id : null }; }); const go = (d) => { if (d && d.id && g.state === 'title') g.ui.resume(d.id); }; if (hot.ready) hot.ready(go); else go(hot.data); } catch (e) { /* hors de Claude */ } }
  } catch (e) { console.error(e); fail('Le jeu n’a pas pu démarrer : ' + e.message); }
})();
