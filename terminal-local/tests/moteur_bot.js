// Usage : node tests/moteur_bot.js app/bot_engine.js
// Test du moteur : marche aléatoire (aucun avantage attendu) puis série avec mémoire à court terme (avantage attendu).
const E = require(process.argv[2]);
function gen(n, phi, seed) {
  const rng = E.mulberry(seed); const g = () => { let u = 0; for (let k = 0; k < 6; k++) u += rng(); return (u - 3) / Math.sqrt(0.5); };
  let p = 30000, prev = 0; const out = []; let t = 1700000000;
  for (let i = 0; i < n; i++) {
    const r = phi * prev + 0.001 * g(); prev = r;
    const o = p; let hi = o, lo = o, x = o;
    for (let k = 0; k < 10; k++) { x *= 1 + r / 10 + 0.0004 * g(); hi = Math.max(hi, x); lo = Math.min(lo, x); }
    p = x; const v = 100 + 50 * rng();
    out.push({ time: t, open: o, high: hi, low: lo, close: x, volume: v, tbv: v * (0.5 + 0.1 * (rng() - 0.5)) }); t += 60;
  }
  return out;
}
async function run(name, candles) {
  const msgs = []; let ready = null; const t0 = Date.now();
  const h = E.create(m => { msgs.push(m); if (m.type === 'ready' && !ready) ready = m; if (m.type === 'error') console.log('ERR', m.message); });
  h({ type: 'init', candles: candles.slice(0, -40), ext: null, cfg: { tf: 60, K: 40, pool: 10000, walk: 3000, cost: 0.0002, risk: 0.01, lev: 10, mode: 'auto', manual: null } });
  while (!ready) await new Promise(r => setTimeout(r, 50));
  const s = ready.summary;
  console.log(`\n== ${name} : prêt en ${((Date.now() - t0) / 1000).toFixed(1)} s, ${s.counters.preds} prévisions d'experts, ${s.counters.sims} simulations`);
  console.log('politique', JSON.stringify(s.policy));
  console.log('calibration', JSON.stringify(s.cal)); console.log('hors échantillon', JSON.stringify(s.hold));
  const hs = s.randHist; console.log('médiane hasard', hs[Math.floor(hs.length/2)], 'contre le hasard : percentile', s.pct, 'p', s.pval, 'n', s.nRand, 'validé', s.validated);
  s.acc.forEach(a => console.log(`h=${a.h} n=${a.n} justesse ${(a.hit * 100).toFixed(1)} % ±${(a.ci * 100).toFixed(1)} corr ${a.corr.toFixed(3)} MAE/naïf ${(a.mae / a.mae0).toFixed(3)} top20 ${(a.hitTop * 100).toFixed(1)} %`));
  // direct : append + query
  let closed = null, live = null; msgs.length = 0;
  h({ type: 'append', candles: candles.slice(-40, -39), extRows: null });
  closed = msgs.find(m => m.type === 'closed'); console.log('append ->', closed && closed.list.length, closed && closed.list[0].mu.map(x => x.toFixed(3)).join(' '), 'sig', JSON.stringify(closed && closed.list[0].sig));
  const f = candles[candles.length - 39]; h({ type: 'query', id: 1, forming: f, extRow: null });
  live = msgs.find(m => m.type === 'live'); console.log('query ->', live.error || live.mu.map(x => x.toFixed(3)).join(' '));
  // vérifie : tail features == full features pour la dernière ligne
  h({ type: 'stop' });
  await new Promise(r => setTimeout(r, 1200));
  return s;
}
(async () => {
  await run('Marche aléatoire', gen(9000, 0, 11));
  await run('Mémoire à court terme (phi = 0,3)', gen(9000, 0.3, 12));
  // cohérence tail vs complet
  const c = gen(2000, 0, 3), B = k => ({ o: k.map(x => x.open), h: k.map(x => x.high), l: k.map(x => x.low), c: k.map(x => x.close), v: k.map(x => x.volume), tbv: k.map(x => x.tbv), t: k.map(x => x.time) });
  const full = E.coreFeatures(B(c), 60), tail = E.coreFeatures(B(c.slice(-600)), 60); let md = 0;
  full.cols.forEach((col, k) => { md = Math.max(md, Math.abs(col[1999] - tail.cols[k][599])); });
  console.log('\nécart max complet / queue :', md);
  process.exit(0);
})();
