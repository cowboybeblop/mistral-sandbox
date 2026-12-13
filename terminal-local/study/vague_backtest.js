/* Grande vague de backtests du bot : N paramétrages (par défaut 1 000), choisis sur une période, vérifiés sur la suivante.
   Usage : node study/vague_backtest.js <dossier des CSV> [paramétrages = 1000] [cœurs = tous] [bougies reprévues max par marché = 120000]
           options : --frais=0.05 (% par côté) · --k=20,40,80 (voisins) · --tactiques=scalp,swing · --marches=15m,1h,4h (timeframes à garder)
           ex. pistes « frais limites, horizons longs, plus de voisins » : --frais=0.02 --k=80,150,300 --marches=15m,1h,4h
   Le dossier contient des CSV « SYMBOLE-TF.csv » (study/telecharger.js ou study/importer_archives.js). Tous sont testés.

   Périodes, automatiques d'après les dates des fichiers : les 3 000 premières bougies (au moins) servent d'historique de départ ;
   sur le reste (limité aux N dernières bougies, 4e argument), les 60 % les plus anciens servent à CHOISIR, les 40 % suivants à VÉRIFIER
   (jamais utilisés pour choisir).

   Un paramétrage = une configuration de prévision (marché, tactique scalp ou swing, nombre de voisins K) + une politique de trading :
   signal (« moyenne » = projection du mouvement, « scenario » = projection de quel mouvement sera le bon : scénario le plus probable parmi 3),
   seuil, horizon, objectif (ratio 1:1 minimum), stop, stop suiveur, point mort, sorties, et la stratégie « rembourser les frais puis laisser courir »
   (trade prolongé tant que les frais ne sont pas remboursés, puis plus d'objectif et stop à « give » % du plus haut).
   Frais + glissement : 0,05 % par côté. Chaque paramétrage est comparé à 100 traders au hasard (mêmes trades, instants redistribués). */
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path'), os = require('os');
const OPT = Object.fromEntries(process.argv.filter(x => x.startsWith('--')).map(x => x.slice(2).split('='))), ARGS = process.argv.filter(x => !x.startsWith('--'));
const COST = (+(OPT.frais || 0.05)) / 100, KS = (OPT.k || '20,40,80').split(',').map(Number), TACS = (OPT.tactiques || 'scalp,swing').split(','), KEEP = OPT.marches ? OPT.marches.split(',') : null, TFS = { '1s': 1, '1m': 60, '3m': 180, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '2h': 7200, '4h': 14400, '6h': 21600, '8h': 28800, '12h': 43200, '1d': 86400 };

if (isMainThread) {
  const DIR = ARGS[2], N = +(ARGS[3] || 1000), CORES = +(ARGS[4] || os.cpus().length), MAXW = +(ARGS[5] || 120000), t0 = Date.now();
  if (!DIR) { console.error('Usage : node study/vague_backtest.js <dossier des CSV> [paramétrages] [cœurs]'); process.exit(1); }
  const markets = fs.readdirSync(DIR).map(f => f.match(/^([A-Z0-9]+)-(\w+)\.csv$/i)).filter(m => m && TFS[m[2]] && (!KEEP || KEEP.includes(m[2]))).map(m => [m[0].replace(/\.csv$/i, ''), TFS[m[2]]]);
  if (!markets.length) { console.error('Aucun fichier SYMBOLE-TF.csv dans ' + DIR); process.exit(1); }
  console.log('Marchés : ' + markets.map(m => m[0]).join(', '));
  const jobs = []; for (const [file, tf] of markets) for (const tactic of TACS) for (const K of KS) jobs.push({ file, tf, tactic, K, maxw: MAXW, cost: COST });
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
  let lines = fs.readFileSync(path.join(d.dir, d.file + '.csv'), 'utf8').trim().split('\n');
  const W = Math.min(lines.length - 3000, d.maxw); if (W < 2000) { parentPort.postMessage([]); return; }
  lines = lines.slice(Math.max(0, lines.length - W - 12000));   // historique de départ (12 000 bougies au plus) + bougies reprévues
  const k = lines.map(l => { const r = l.split(',').map(Number); return { time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5], tbv: r[6] }; });
  const b = k.length, a = b - W, sp = a + Math.floor(W * 0.6);
  const st = E.prepareStudy(k, { tf: d.tf, K: d.K, pool: 10000, tactic: d.tactic, from: a });
  const rng = E.mulberry(d.seed), pick = (arr) => arr[Math.floor(rng() * arr.length)], out = [];
  const stats = (r) => ({ n: r.n, win: r.winRate, avgR: r.avgR, avgRet: r.avgRet, total: r.total, dd: r.maxDD, pf: r.pf === Infinity ? 99 : r.pf, t: r.t });
  function vsRandom(pol, x, y) {   // part des traders au hasard dont le rendement moyen par trade est inférieur à celui du bot
    const bot = E.simulate(st, x, y, pol, d.cost, { record: true, risk: 0.01, lev: 10 }); if (bot.n < 10) return { bot, pct: null };
    let below = 0; for (let q = 0; q < 100; q++) { const r2 = E.mulberry(q * 7919 + 1), sd = bot.sides.slice(); for (let i = sd.length - 1; i > 0; i--) { const j = Math.floor(r2() * (i + 1)); [sd[i], sd[j]] = [sd[j], sd[i]]; }
      const r = E.simulate(st, x, y, pol, d.cost, { rng: r2, sides: sd, entries: bot.entries, risk: 0.01, lev: 10 }); if (r.n && r.avgRet < bot.avgRet) below++; }
    return { bot, pct: below / 100 };
  }
  const acc = E.accuracy(st, a, sp), accH = E.accuracy(st, sp, b);
  for (let q = 0; q < d.nPol; q++) {
    const pol = { signal: pick(['moyenne', 'scenario']), thr: pick([0, 0.05, 0.1, 0.2, 0.35, 0.5]), h: pick([0, 1, 2, 3, 4, 5]), tp: pick([0, 0.75, 1, 1.5, 2.5, 4]), sl: pick([0.75, 1, 1.5, 2.5, 4]),
      trail: pick([0, 0, 1, 1.5, 2.5]), be: pick([0, 0, 0.5, 1]), flip: pick([0, 1]), ext: pick([0, 1]), agree: pick([0, 0, 1]), fees: pick([0, 1, 1]), give: pick([0.15, 0.25, 0.25, 0.5]) };
    const c = vsRandom(pol, a, sp), h = vsRandom(pol, sp, b);
    out.push({ file: d.file, tactic: d.tactic, K: d.K, pol, cal: stats(c.bot), calPct: c.pct, hold: stats(h.bot), holdPct: h.pct });
  }
  out.forEach(o => { o.accCal = acc.map(x => x.hit); o.accHold = accH.map(x => x.hit); o.span = [k[a].time, k[sp - 1].time, k[b - 1].time]; });
  parentPort.postMessage(out);
}

function report(R, t0) {
  const OUT = path.join(__dirname, '..', 'docs', OPT.nom ? `VAGUE_${OPT.nom}.md` : 'VAGUE_BACKTEST.md'), d = (s) => new Date(s * 1000).toISOString().slice(0, 10);
  fs.writeFileSync(OUT.replace(/\.md$/, '.json'), JSON.stringify(R));
  const ok = R.filter(r => r.cal.n >= 30), pc = (v) => v === null ? '—' : (v * 100).toFixed(0) + ' %', f = (s) => `${s.n} · ${(s.win * 100).toFixed(0)} % · ${s.avgR >= 0 ? '+' : ''}${s.avgR.toFixed(3)} R · ${(s.total * 100).toFixed(1)} % · t ${s.t.toFixed(2)}`;
  const corr = (x, y) => { const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let s = 0, sx = 0, sy = 0; x.forEach((v, i) => { s += (v - mx) * (y[i] - my); sx += (v - mx) ** 2; sy += (y[i] - my) ** 2; }); return s / Math.sqrt(sx * sy); };
  const withH = ok.filter(r => r.hold.n >= 10), top = ok.slice().sort((x, y) => y.cal.t - x.cal.t).slice(0, 25);
  const posCal = ok.filter(r => r.cal.total > 0 && r.cal.t >= 2).length, posHold = withH.filter(r => r.hold.total > 0 && r.hold.t >= 2).length, both = withH.filter(r => r.cal.t >= 2 && r.cal.total > 0 && r.hold.t >= 2 && r.hold.total > 0 && r.holdPct >= 0.95).length;
  const bySig = (s) => { const L = withH.filter(r => r.pol.signal === s); return `${L.length} paramétrages · espérance médiane choix ${med(L.map(r => r.cal.avgR)).toFixed(3)} R · vérification ${med(L.map(r => r.hold.avgR)).toFixed(3)} R · positifs à la vérification : ${pc(L.filter(r => r.hold.total > 0).length / (L.length || 1))}`; };
  const byFees = (x) => { const L = withH.filter(r => (r.pol.fees || 0) === x); return `${L.length} paramétrages · gagnants médians ${pc(med(L.map(r => r.hold.win)))} · espérance médiane choix ${med(L.map(r => r.cal.avgR)).toFixed(3)} R · vérification ${med(L.map(r => r.hold.avgR)).toFixed(3)} R · positifs à la vérification : ${pc(L.filter(r => r.hold.total > 0).length / (L.length || 1))}`; };
  const med = (v) => { const s = v.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
  const per = [...new Map(R.map(r => [r.file, r.span])).entries()].map(([f, sp]) => `${f} : choix ${d(sp[0])} → ${d(sp[1])}, vérification → ${d(sp[2])}`).join(' · ');
  const L = [`# Vague de backtests : ${R.length} paramétrages du bot\n`,
    `Durée : ${((Date.now() - t0) / 60000).toFixed(1)} min. Frais + glissement ${(COST * 100).toFixed(3).replace('.', ',')} % par côté. Voisins : ${KS.join(', ')}. Périodes : ${per}. La vérification n'est jamais utilisée pour choisir. Script : \`study/vague_backtest.js\`.\n`,
    '## Résumé\n',
    `- Paramétrages avec au moins 30 trades sur la période de choix : **${ok.length}**.`,
    `- Positifs sur la période de choix avec t ≥ 2 : **${posCal}** (${pc(posCal / (ok.length || 1))}). Avec autant d’essais, environ 2,5 % y arrivent par pur hasard.`,
    `- Positifs sur la vérification avec t ≥ 2 : **${posHold}** sur ${withH.length}.`,
    `- **Positifs sur les deux périodes, t ≥ 2 et mieux que 95 % du hasard sur la vérification : ${both}.**`,
    `- Le classement de la période de choix prédit-il la suite ? Corrélation entre le t du choix et celui de la vérification : **${withH.length > 2 ? corr(withH.map(r => r.cal.t), withH.map(r => r.hold.t)).toFixed(2) : '—'}** (0 = aucun lien).`,
    `- Signal « moyenne » (projection du mouvement) : ${bySig('moyenne')}.`,
    `- Signal « scénario » (quel mouvement sera le bon) : ${bySig('scenario')}.`,
    `- Avec la stratégie « rembourser les frais puis laisser courir » : ${byFees(1)}.`,
    `- Sans : ${byFees(0)}.\n`,
    '## Justesse du sens par marché et tactique (prévision combinée, horizons 1 à 5 de la tactique)\n', '| Marché | Tactique | K | Choix | Vérification |', '|---|---|---|---|---|'];
  const seen = new Set(); R.forEach(r => { const kk = r.file + r.tactic + r.K; if (seen.has(kk)) return; seen.add(kk); L.push(`| ${r.file} | ${r.tactic} | ${r.K} | ${r.accCal.map(v => (v * 100).toFixed(1)).join(' · ')} % | ${r.accHold.map(v => (v * 100).toFixed(1)).join(' · ')} % |`); });
  L.push('\n## Les 25 meilleurs paramétrages de la période de choix, et ce qu’ils ont donné ensuite\n', '| Marché | Tactique | K | Politique | Choix (trades · gagnants · espérance · total · t) | vs hasard (choix) | Vérification | vs hasard (vérification) |', '|---|---|---|---|---|---|---|---|');
  top.forEach(r => { const p = r.pol; L.push(`| ${r.file} | ${r.tactic} | ${r.K} | ${p.signal}, seuil ${p.thr}, h ${p.h || 'meilleur'}, obj. ${p.tp || '—'}, stop ${p.sl}, suiveur ${p.trail || '—'}, point mort ${p.be || '—'}${p.flip ? ', retournement' : ''}${p.ext ? ', prolongation' : ''}${p.agree ? ', concordance' : ''}${p.fees ? ', frais puis laisser courir (rend ' + p.give + ' %)' : ''} | ${f(r.cal)} | ${pc(r.calPct)} | ${f(r.hold)} | ${pc(r.holdPct)} |`); });
  fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('\n' + L.slice(3, 12).join('\n') + '\n\nRapport : ' + OUT);
}
