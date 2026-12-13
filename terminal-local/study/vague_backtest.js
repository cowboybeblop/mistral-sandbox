/* Grande vague de backtests du bot : N paramétrages (par défaut 1 000), choisis sur 2021, vérifiés après.
   Usage : node study/vague_backtest.js <dossier des CSV> [nombre de paramétrages = 1000] [cœurs = tous]
   Données : node study/telecharger.js BTCUSDT 1h 2019 donnees (idem ETHUSDT 1h, BTCUSDT 4h 2018, BTCUSDT 15m 2020).

   Un paramétrage = une configuration de prévision (marché, tactique scalp ou swing, nombre de voisins K)
                  + une politique de trading (signal, seuil, horizon, objectif, stop, stop suiveur, point mort, sorties).
   Deux signaux de décision :
     - « moyenne »  : la projection du mouvement (prévision combinée des experts, pondérés par leurs résultats passés) ;
     - « scénario » : la projection de quel mouvement sera le bon (trajectoire du scénario le plus probable parmi 3, k-means sur les voisins).
   Périodes (voir MARKETS) : 15m = choix sur 2021, vérification sur 2022 ; 1m = choix sur janvier 2021, vérification sur février 2021
   (2021 entière en 1m = 525 000 bougies, trop long à reprévoir). Frais + glissement : 0,05 % par côté.
   Pour chaque paramétrage : comparaison à 100 traders au hasard (mêmes trades, instants d'entrée redistribués). */
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path'), os = require('os');
const Y = (y, m = 1) => Date.UTC(y, m - 1, 1) / 1000;
const COST = 0.0005;
/* [fichier, timeframe (s), début du choix, début de la vérification, fin] */
const MARKETS = [['BTCUSDT-15m', 900, Y(2021), Y(2022), Y(2023)], ['BTCUSDT-1m', 60, Y(2021), Y(2021, 2), Y(2021, 3)],
  ['BTCUSDT-1h', 3600, Y(2021), Y(2022), Y(2027)], ['ETHUSDT-1h', 3600, Y(2021), Y(2022), Y(2027)], ['BTCUSDT-4h', 14400, Y(2021), Y(2022), Y(2027)]];

if (isMainThread) {
  const DIR = process.argv[2], N = +(process.argv[3] || 1000), CORES = +(process.argv[4] || os.cpus().length), t0 = Date.now();
  if (!DIR) { console.error('Usage : node study/vague_backtest.js <dossier des CSV> [paramétrages] [cœurs]'); process.exit(1); }
  const markets = MARKETS.filter(([f]) => fs.existsSync(path.join(DIR, f + '.csv')));
  const jobs = []; for (const [file, tf, c0, c1, end] of markets) for (const tactic of ['scalp', 'swing']) for (const K of [20, 40, 80]) jobs.push({ file, tf, c0, c1, end, tactic, K });
  const per = Math.ceil(N / jobs.length); jobs.forEach((j, k) => { j.nPol = per; j.seed = 1000 + k; });
  console.log(`${jobs.length} configurations de prévision × ${per} politiques = ${jobs.length * per} paramétrages, sur ${CORES} cœur(s)…`);
  const results = []; let next = 0, running = 0, done = 0;
  const launch = () => {
    while (running < CORES && next < jobs.length) {
      const job = jobs[next++]; running++;
      const w = new Worker(__filename, { workerData: Object.assign({ dir: DIR }, job) });
      w.on('message', (m) => { results.push(...m); });
      w.on('error', (e) => console.error('erreur', job.file, job.tactic, job.K, e.message));
      w.on('exit', () => { running--; done++; console.log(`  ${done}/${jobs.length} : ${job.file} ${job.tactic} K=${job.K} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); if (done === jobs.length) report(results, t0); else launch(); });
    }
  };
  launch();
} else {
  const E = require('../app/bot_engine.js'), d = workerData;
  const rows = fs.readFileSync(path.join(d.dir, d.file + '.csv'), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[0] >= d.c0 - 2 * 365 * 86400 && r[0] < d.end);
  const k = rows.map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5], tbv: r[6] }));
  const idx = (t) => { let i = k.findIndex(c => c.time >= t); return i < 0 ? k.length : i; }, a = Math.max(idx(d.c0), 3000), sp = idx(d.c1), b = k.length;
  const st = E.prepareStudy(k, { tf: d.tf, K: d.K, pool: 10000, tactic: d.tactic, from: a });
  const rng = E.mulberry(d.seed), pick = (arr) => arr[Math.floor(rng() * arr.length)], out = [];
  const stats = (r) => ({ n: r.n, win: r.winRate, avgR: r.avgR, avgRet: r.avgRet, total: r.total, dd: r.maxDD, pf: r.pf === Infinity ? 99 : r.pf, t: r.t });
  function vsRandom(pol, x, y) {   // part des traders au hasard dont le rendement moyen par trade est inférieur à celui du bot
    const bot = E.simulate(st, x, y, pol, COST, { record: true, risk: 0.01, lev: 10 }); if (bot.n < 10) return { bot, pct: null };
    let below = 0; for (let q = 0; q < 100; q++) { const r2 = E.mulberry(q * 7919 + 1), sd = bot.sides.slice(); for (let i = sd.length - 1; i > 0; i--) { const j = Math.floor(r2() * (i + 1)); [sd[i], sd[j]] = [sd[j], sd[i]]; }
      const r = E.simulate(st, x, y, pol, COST, { rng: r2, sides: sd, entries: bot.entries, risk: 0.01, lev: 10 }); if (r.n && r.avgRet < bot.avgRet) below++; }
    return { bot, pct: below / 100 };
  }
  const acc = E.accuracy(st, a, sp), accH = E.accuracy(st, sp, b);
  for (let q = 0; q < d.nPol; q++) {
    const pol = { signal: pick(['moyenne', 'scenario']), thr: pick([0, 0.05, 0.1, 0.2, 0.35, 0.5]), h: pick([0, 1, 2, 3, 4, 5]), tp: pick([0, 0.75, 1, 1.5, 2.5, 4]), sl: pick([0.75, 1, 1.5, 2.5, 4]),
      trail: pick([0, 0, 1, 1.5, 2.5]), be: pick([0, 0, 0.5, 1]), flip: pick([0, 1]), ext: pick([0, 1]), agree: pick([0, 0, 1]) };
    const c = vsRandom(pol, a, sp), h = vsRandom(pol, sp, b);
    out.push({ file: d.file, tactic: d.tactic, K: d.K, pol, cal: stats(c.bot), calPct: c.pct, hold: stats(h.bot), holdPct: h.pct });
  }
  out.forEach(o => { o.accCal = acc.map(x => x.hit); o.accHold = accH.map(x => x.hit); o.span = [k[a].time, k[sp - 1].time, k[b - 1].time]; });
  parentPort.postMessage(out);
}

function report(R, t0) {
  const OUT = path.join(__dirname, '..', 'docs', 'VAGUE_BACKTEST.md'), d = (s) => new Date(s * 1000).toISOString().slice(0, 10);
  fs.writeFileSync(OUT.replace(/\.md$/, '.json'), JSON.stringify(R));
  const ok = R.filter(r => r.cal.n >= 30), pc = (v) => v === null ? '—' : (v * 100).toFixed(0) + ' %', f = (s) => `${s.n} · ${(s.win * 100).toFixed(0)} % · ${s.avgR >= 0 ? '+' : ''}${s.avgR.toFixed(3)} R · ${(s.total * 100).toFixed(1)} % · t ${s.t.toFixed(2)}`;
  const corr = (x, y) => { const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let s = 0, sx = 0, sy = 0; x.forEach((v, i) => { s += (v - mx) * (y[i] - my); sx += (v - mx) ** 2; sy += (y[i] - my) ** 2; }); return s / Math.sqrt(sx * sy); };
  const withH = ok.filter(r => r.hold.n >= 10), top = ok.slice().sort((x, y) => y.cal.t - x.cal.t).slice(0, 25);
  const posCal = ok.filter(r => r.cal.total > 0 && r.cal.t >= 2).length, posHold = withH.filter(r => r.hold.total > 0 && r.hold.t >= 2).length, both = withH.filter(r => r.cal.t >= 2 && r.cal.total > 0 && r.hold.t >= 2 && r.hold.total > 0 && r.holdPct >= 0.95).length;
  const bySig = (s) => { const L = withH.filter(r => r.pol.signal === s); return `${L.length} paramétrages · espérance médiane choix ${med(L.map(r => r.cal.avgR)).toFixed(3)} R · vérification ${med(L.map(r => r.hold.avgR)).toFixed(3)} R · positifs à la vérification : ${pc(L.filter(r => r.hold.total > 0).length / (L.length || 1))}`; };
  const med = (v) => { const s = v.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
  const per = [...new Map(R.map(r => [r.file, r.span])).entries()].map(([f, sp]) => `${f} : choix ${d(sp[0])} → ${d(sp[1])}, vérification → ${d(sp[2])}`).join(' · ');
  const L = [`# Vague de backtests : ${R.length} paramétrages du bot\n`,
    `Durée : ${((Date.now() - t0) / 60000).toFixed(1)} min. Frais + glissement 0,05 % par côté. Périodes : ${per}. La vérification n'est jamais utilisée pour choisir. Script : \`study/vague_backtest.js\`.\n`,
    '## Résumé\n',
    `- Paramétrages avec au moins 30 trades sur la période de choix : **${ok.length}**.`,
    `- Positifs sur la période de choix avec t ≥ 2 : **${posCal}** (${pc(posCal / (ok.length || 1))}). Avec autant d’essais, environ 2,5 % y arrivent par pur hasard.`,
    `- Positifs sur la vérification avec t ≥ 2 : **${posHold}** sur ${withH.length}.`,
    `- **Positifs sur les deux périodes, t ≥ 2 et mieux que 95 % du hasard sur la vérification : ${both}.**`,
    `- Le classement de la période de choix prédit-il la suite ? Corrélation entre le t du choix et celui de la vérification : **${withH.length > 2 ? corr(withH.map(r => r.cal.t), withH.map(r => r.hold.t)).toFixed(2) : '—'}** (0 = aucun lien).`,
    `- Signal « moyenne » (projection du mouvement) : ${bySig('moyenne')}.`,
    `- Signal « scénario » (quel mouvement sera le bon) : ${bySig('scenario')}.\n`,
    '## Justesse du sens par marché et tactique (prévision combinée, horizons 1 à 5 de la tactique)\n', '| Marché | Tactique | K | Choix | Vérification |', '|---|---|---|---|---|'];
  const seen = new Set(); R.forEach(r => { const kk = r.file + r.tactic + r.K; if (seen.has(kk)) return; seen.add(kk); L.push(`| ${r.file} | ${r.tactic} | ${r.K} | ${r.accCal.map(v => (v * 100).toFixed(1)).join(' · ')} % | ${r.accHold.map(v => (v * 100).toFixed(1)).join(' · ')} % |`); });
  L.push('\n## Les 25 meilleurs paramétrages de la période de choix, et ce qu’ils ont donné ensuite\n', '| Marché | Tactique | K | Politique | Choix (trades · gagnants · espérance · total · t) | vs hasard (choix) | Vérification | vs hasard (vérification) |', '|---|---|---|---|---|---|---|---|');
  top.forEach(r => { const p = r.pol; L.push(`| ${r.file} | ${r.tactic} | ${r.K} | ${p.signal}, seuil ${p.thr}, h ${p.h || 'meilleur'}, obj. ${p.tp || '—'}, stop ${p.sl}, suiveur ${p.trail || '—'}, point mort ${p.be || '—'}${p.flip ? ', retournement' : ''}${p.ext ? ', prolongation' : ''}${p.agree ? ', concordance' : ''} | ${f(r.cal)} | ${pc(r.calPct)} | ${f(r.hold)} | ${pc(r.holdPct)} |`); });
  fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('\n' + L.slice(3, 12).join('\n') + '\n\nRapport : ' + OUT);
}
