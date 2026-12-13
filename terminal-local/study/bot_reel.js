/* Moteur du bot sur données réelles : justesse à 1-5 bougies, politique validée ou non, selon le timeframe et les frais.
   Usage : node study/bot_reel.js <dossier des CSV> [sortie.md] */
'use strict';
const fs = require('fs'), path = require('path'), E = require('../app/bot_engine.js');
const DIR = process.argv[2], OUT = process.argv[3] || path.join(__dirname, '..', 'docs', 'BOT_DONNEES_REELLES.md');
const load = (name, last) => fs.readFileSync(path.join(DIR, name + '.csv'), 'utf8').trim().split('\n').slice(-last).map(l => { const r = l.split(',').map(Number); return { time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5], tbv: r[6] }; });
const runs = [['BTCUSDT-4h', 14400, 12000, 5000, 'swing'], ['BTCUSDT-1h', 3600, 20000, 6000, 'swing'], ['ETHUSDT-1h', 3600, 20000, 6000, 'swing'], ['BTCUSDT-15m', 900, 20000, 6000, 'swing'], ['BTCUSDT-4h', 14400, 12000, 5000, 'scalp'], ['BTCUSDT-1h', 3600, 20000, 6000, 'scalp'], ['ETHUSDT-1h', 3600, 20000, 6000, 'scalp'], ['BTCUSDT-15m', 900, 20000, 6000, 'scalp'], ['BTCUSDT-5m', 300, 20000, 6000, 'scalp']];
const costs = [0.0002, 0.0005];
(async () => {
  const md = ['# Le moteur du bot sur données réelles (Binance spot)\n', 'Walk-forward du moteur (`bot_engine.js`, réglages par défaut : 40 voisins, politique optimisée sur la calibration puis jugée hors échantillon). Justesse du sens sur la période hors échantillon. Généré par `study/bot_reel.js`.\n',
    '| Marché | Tactique | Frais / côté | Justesse aux 5 horizons (± IC 95 %) | 20 % les plus sûres (h1) | Hors échantillon | Contre le hasard | Validé |', '|---|---|---|---|---|---|---|---|'];
  for (const [file, tf, hist, walk, tactic] of runs) for (const cost of costs) {
    const k = load(file, hist); let ready = null;
    const h = E.create(m => { if (m.type === 'ready' && !ready) ready = m.summary; if (m.type === 'error') console.error(m.message); });
    h({ type: 'init', candles: k, ext: null, cfg: { tactic, tf, K: 40, pool: 10000, walk, cost, risk: 0.01, lev: 10, mode: 'auto' } });
    while (!ready) await new Promise(r => setTimeout(r, 100));
    await new Promise(r => setTimeout(r, 6000)); h({ type: 'stop' });
    const s = ready, a = s.acc.map(x => `${(x.hit * 100).toFixed(1)}`).join(' · ') + ` (± ${(s.acc[0].ci * 100).toFixed(1)})`;
    md.push(`| ${file} | ${tactic} (${s.hs.join(', ')} b.) | ${(cost * 100).toFixed(2)} % | ${a} | ${(s.acc[0].hitTop * 100).toFixed(1)} % | ${s.hold.n} trades · ${(s.hold.total * 100).toFixed(1)} % · t ${s.hold.t.toFixed(2)} | ${s.pct === null ? '—' : (s.pct * 100).toFixed(0) + ' %'} | ${s.validated ? 'oui' : 'non'} |`);
    console.error(file, tactic, cost, a, s.hold.n, s.hold.total.toFixed(3), s.validated);
  }
  fs.writeFileSync(OUT, md.join('\n') + '\n'); process.exit(0);
})();
