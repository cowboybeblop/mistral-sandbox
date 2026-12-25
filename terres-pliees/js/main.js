// Terres Pliées — point d'entrée.
const boot = document.getElementById('boot'), bar = document.getElementById('bar'), step = document.getElementById('step');
const fail = (m) => { step.textContent = m; bar.style.background = '#d8432e'; };
(async () => {
  const c = document.createElement('canvas').getContext('webgl2'); if (!c) { fail('Ce navigateur ne propose pas WebGL 2, nécessaire au jeu. Essaie une version récente de Chrome, Firefox, Edge ou Safari.'); return; }
  try {
    const { Game } = await import('./game.js'); const g = new Game(document.getElementById('cv')); globalThis.TPG = g;
    await g.boot((f, t) => { bar.style.width = f * 100 + '%'; step.textContent = t; }); boot.remove();
  } catch (e) { console.error(e); fail('Le jeu n’a pas pu démarrer : ' + e.message); }
})();
