/* Cassure de Bollinger en 15 min — grille étendue de 1 470 réglages (protocole : docs/M15_GRILLE_PROTOCOLE.md, figé avant le premier lancement).
   Étapes :
     node study/m15_grille.js calcul <15m> <périodes, ex. 20,1040> <sortie.json>   (2020-2023, top 30 ; plusieurs processus en parallèle)
     node study/m15_grille.js choisir <sortie1.json,sortie2.json,...>               (règle de choix → docs/M15_GRILLE.md + choix)
     node study/m15_grille.js verifier <15m 2019-2025> <15m 2026 top 30> <15m n° 31-100>   (une fois ; + levier et risque) */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const MODE = process.argv[2], D = (y) => Date.UTC(y, 0, 1) / 1000, nn = Number.isFinite;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (rk) => rk <= 10 ? 0.0001 : rk <= 30 ? 0.0003 : 0.0005;
const PS = [20, 40, 65, 130, 260, 520, 1040], MS = [2.0, 2.5, 2.9, 3.3, 3.8], SLS = [0.5, 1, 2, 4, 6], EXITS = ['mid', 'trail', 'tp2', 'tp4', 'bandClose'], VOLS = [0, 2];
const CHOIX_F = path.join(__dirname, '..', 'docs', 'M15_GRILLE_CHOIX.json'), DOCF = path.join(__dirname, '..', 'docs', 'M15_GRILLE.md');
const key = (g) => `${g.p}|${g.m}|${g.ex}|${g.sl}|${g.vol}`;
const name = (g) => `${g.p} × ${g.m}, ${g.ex === 'mid' ? 'sortie au milieu' : g.ex === 'trail' ? 'stop suiveur 3 ATR' : g.ex === 'tp2' ? 'objectif 2R + suiveur' : g.ex === 'tp4' ? 'objectif 4R + suiveur' : 'bande opposée'}${g.ex === 'bandClose' ? '' : ', stop ' + g.sl + ' ATR'}, volume ${g.vol ? '≥ 2×' : 'libre'}`;
function configs(periods) { const G = []; for (const p of periods) for (const m of MS) for (const ex of EXITS) for (const sl of ex === 'bandClose' ? [0] : SLS) for (const vol of VOLS) G.push({ p, m, ex, sl, vol }); return G; }
function optOf(g, A, c, l, h) {
  const o = { period: g.p, mult: g.m, cost: 0, from: Math.max(300, g.p + 20), exit: g.ex === 'tp2' || g.ex === 'tp4' ? 'trail' : g.ex, stopATR: g.sl || 0.5, maxBars: g.ex === 'mid' ? Math.max(32, Math.round(0.62 * g.p)) : Math.max(64, Math.round(1.25 * g.p)),
    pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: Math.max(5, Math.round(0.385 * g.p)), minVolR: g.vol } };
  if (g.ex === 'tp2' || g.ex === 'tp4') { const K = g.ex === 'tp2' ? 2 : 4; o.exitFn = (j, s, i) => { const sl0 = (s > 0 ? l[i] : h[i]) - s * g.sl * A[i], dist = Math.abs(c[i] - sl0); return s * (c[j] - c[i]) >= K * dist; }; o.exitWhy = `objectif ${K}R`; }
  return o;
}
function readK(f, a, b) { const r = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= a - 20 * 86400 && x[0] < b + 15 * 86400); return r; }
/* trades d'un réglage sur un dossier : renvoie des objets compacts */
function prepK(rows) { const h = rows.map(x => x[2]), l = rows.map(x => x[3]), c = rows.map(x => x[4]); return { k: rows.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] })), A: ST.atr(h, l, c, 14), c, l, h }; }
function runOne(rows, sym, g, a, b, r0, r1, cache, K) {
  K = K || prepK(rows); const { k, A } = K;
  const o = optOf(g, A, K.c, K.l, K.h); o.rankCache = cache; const out = [];
  for (const t of ST.trades(k, o)) { if (t.tIn < a || t.tIn >= b) continue; const rk = rankOf(sym, t.tIn); if (!(rk >= r0 && rk <= r1)) continue; const fee = 2 * (0.001 + slip(rk));
    out.push({ sym, rank: rk, side: t.side, tIn: t.tIn, tOut: t.tOut, stopDist: t.stopDist, ret: t.ret - fee, gross: t.ret, R: (t.ret - fee) / t.stopDist, gR: t.ret / t.stopDist }); }
  return out;
}
function stats(T, a, b, risk = 0.75, lev = 3) {
  const P = ST.portfolio([{ sym: '', tf: '15m', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk, maxPos: 5, lev, ws: 0.1 }).stats, yrs = (b - a) / 31557600, ann = P.capital > 0 ? Math.pow(P.capital / 10000, 1 / yrs) - 1 : -1;
  const R = T.map(t => t.R), m = R.length ? R.reduce((x, y) => x + y, 0) / R.length : 0, W = new Map(); T.forEach(t => { const w = Math.floor((t.tIn - 4 * 86400) / 604800); W.set(w, (W.get(w) || 0) + t.R); });
  const w = [...W.values()], wm = w.reduce((x, y) => x + y, 0) / (w.length || 1), ws = Math.sqrt(w.reduce((x, y) => x + (y - wm) ** 2, 0) / Math.max(1, w.length - 1));
  const yr = {}; T.forEach(t => { const y = new Date(t.tIn * 1000).getUTCFullYear(); (yr[y] = yr[y] || []).push(t.R); });
  return { n: T.length, avgR: m, gR: T.length ? T.reduce((x, t) => x + t.gR, 0) / T.length : 0, tWeek: ws ? wm / ws * Math.sqrt(w.length) : 0, ret: P.ret, dd: P.maxDD, mar: P.maxDD > 0 ? ann / P.maxDD : 0, win: T.filter(t => t.R > 0).length / (T.length || 1),
    years: Object.fromEntries(Object.entries(yr).map(([y, v]) => [y, v.reduce((x, z) => x + z, 0) / v.length])) };
}
const pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);

if (MODE === 'calcul') {
  const [, , , DIR, PER, OUT] = process.argv, periods = PER.split(',').map(Number), G = configs(periods), T = new Map(G.map(g => [key(g), []])), a = D(2020), b = D(2024);
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('-15m.csv'))) {
    const sym = f.split('-')[0], rows = readK(path.join(DIR, f), a, b); if (rows.length < 3000 || !rows.some(x => x[0] >= a && x[0] < b && rankOf(sym, x[0]) && rankOf(sym, x[0]) <= 30)) continue;
    const caches = new Map(), K = prepK(rows); for (const g of G) { const ck = g.p + '|' + g.m; if (!caches.has(ck)) caches.set(ck, {}); for (const t of runOne(rows, sym, g, a, b, 1, 30, caches.get(ck), K)) T.get(key(g)).push(t); }
    process.stdout.write(sym + ' ');
  }
  fs.writeFileSync(OUT, JSON.stringify(G.map(g => Object.assign({ g }, stats(T.get(key(g)), a, b))))); console.log('\nécrit', OUT);
}
else if (MODE === 'choisir') {
  const S = process.argv[3].split(',').flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))), by = new Map(S.map(s => [key(s.g), s]));
  const nb = (s) => { const L = []; const mi = MS.indexOf(s.g.m); for (const d of [-1, 1]) if (MS[mi + d] !== undefined) L.push(by.get(key(Object.assign({}, s.g, { m: MS[mi + d] }))));
    if (s.g.ex !== 'bandClose') { const si = SLS.indexOf(s.g.sl); for (const d of [-1, 1]) if (SLS[si + d] !== undefined) L.push(by.get(key(Object.assign({}, s.g, { sl: SLS[si + d] })))); } return L.filter(Boolean); };
  S.forEach(s => { s.plateau = nb(s).every(x => x.avgR > 0); s.ok = s.n >= 300 && s.avgR > 0 && s.tWeek >= 2 && s.ret > 0 && s.dd <= 0.30 && s.plateau; });
  const ok = S.filter(s => s.ok).sort((x, y) => y.mar - x.mar), best = ok[0] || S.filter(s => s.n >= 300).sort((x, y) => y.mar - x.mar)[0];
  fs.writeFileSync(CHOIX_F, JSON.stringify({ g: best.g, admissible: !!ok.length, nAdmissibles: ok.length, sel: best }, null, 1));
  const out = []; const P = (x) => out.push(x);
  P('# Cassure de Bollinger en 15 minutes — grille étendue (1 470 réglages)\n'); P('Protocole figé avant le premier lancement : `M15_GRILLE_PROTOCOLE.md`. Script : `study/m15_grille.js`. Choix sur 2020-2023, top 30 ; frais OKX ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3. **Brut** = R avant frais. **t hebdo** = t des sommes de R par semaine.\n'); P('@@ENBREF@@\n');
  P(`## Choix sur 2020-2023\n\n**${ok.length} réglage(s) admissible(s)** sur ${S.length} (≥ 300 trades, R > 0 avec t hebdo ≥ 2, portefeuille positif avec pire baisse ≤ 30 %, voisins positifs). ${ok.length ? 'Choisi : **' + name(best.g) + '**.' : 'Aucun : le meilleur MAR sans condition (**' + name(best.g) + '**) est vérifié pour information seulement.'}\n`);
  const tab = (L) => { P('| Réglage | Trades | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | Voisins positifs |\n|---|---|---|---|---|---|---|---|---|---|'); L.forEach(s => P(`| ${name(s.g)}${s === best ? ' **(choisi)**' : ''} | ${s.n} | ${(s.win * 100).toFixed(0)} % | ${f2(s.avgR)} | ${f2(s.gR)} | ${s.tWeek.toFixed(1)} | ${pc(s.ret)} | ${(s.dd * 100).toFixed(0)} % | ${s.mar.toFixed(2)} | ${s.plateau ? 'oui' : 'non'} |`)); P(''); };
  P('### Les 25 meilleurs MAR (au moins 300 trades)\n'); tab(S.filter(s => s.n >= 300).sort((x, y) => y.mar - x.mar).slice(0, 25));
  P('### Les 15 meilleurs R moyens nets (au moins 300 trades)\n'); tab(S.filter(s => s.n >= 300).sort((x, y) => y.avgR - x.avgR).slice(0, 15));
  P('### Vue d’ensemble : meilleur R net par période et par sortie (au moins 300 trades)\n'); P('| Période | ' + EXITS.join(' | ') + ' |\n|---|' + EXITS.map(() => '---|').join(''));
  for (const p of PS) P(`| ${p} | ${EXITS.map(ex => { const L = S.filter(s => s.g.p === p && s.g.ex === ex && s.n >= 300).sort((x, y) => y.avgR - x.avgR); return L.length ? `${f2(L[0].avgR)} (brut ${f2(L[0].gR)})` : '—'; }).join(' | ')} |`);
  P('\nPart des réglages (≥ 300 trades) au R net positif : ' + (S.filter(s => s.n >= 300 && s.avgR > 0).length) + ' sur ' + S.filter(s => s.n >= 300).length + ' ; au R brut positif : ' + S.filter(s => s.n >= 300 && s.gR > 0).length + '.\n');
  P('@@VERIF@@\n'); fs.writeFileSync(DOCF, out.join('\n')); fs.writeFileSync(DOCF.replace('.md', '.json'), JSON.stringify(S.map(s => ({ g: s.g, n: s.n, avgR: s.avgR, gR: s.gR, tWeek: s.tWeek, ret: s.ret, dd: s.dd, mar: s.mar, plateau: s.plateau, ok: s.ok })))); console.log('choisi', name(best.g), 'admissibles', ok.length);
}
else if (MODE === 'verifier') {
  const [, , , D15, D26, D31] = process.argv, C = JSON.parse(fs.readFileSync(CHOIX_F, 'utf8')), g = C.g;
  const run = (dir, a, b, r0, r1) => { const T = []; for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-15m.csv'))) { const sym = f.split('-')[0], rows = readK(path.join(dir, f), a, b); if (rows.length < 3000 || !rows.some(x => x[0] >= a && x[0] < b && rankOf(sym, x[0]) >= r0 && rankOf(sym, x[0]) <= r1)) continue; for (const t of runOne(rows, sym, g, a, b, r0, r1, {})) T.push(t); } return T; };
  const SETS = [['Choix : 2020-2023, top 30', D15, D(2020), D(2024), 1, 30], ['2024-2025, top 30', D15, D(2024), D(2026), 1, 30], ['2026, top 30', D26, D(2026), D(2027), 1, 30], ['N° 31-100, 2024-2026', D31, D(2024), D(2027), 31, 100]];
  const R = SETS.map(([nm, dir, a, b, r0, r1]) => { const T = run(dir, a, b, r0, r1); return { nm, a, b, T, S: stats(T, a, b) }; });
  const pass = R.slice(1).every(r => r.S.avgR > 0 && r.S.ret > 0);
  const out = []; const P = (x) => out.push(x);
  P(`## Vérification du réglage ${C.admissible ? 'choisi' : 'au meilleur MAR (information seulement, aucun réglage admissible)'} : ${name(g)}\n`);
  P('| Ensemble | Trades | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | R net par année |\n|---|---|---|---|---|---|---|---|---|---|');
  R.forEach(r => P(`| ${r.nm} | ${r.S.n} | ${(r.S.win * 100).toFixed(0)} % | **${f2(r.S.avgR)}** | ${f2(r.S.gR)} | ${r.S.tWeek.toFixed(1)} | ${pc(r.S.ret)} | ${(r.S.dd * 100).toFixed(0)} % | ${r.S.mar.toFixed(2)} | ${Object.entries(r.S.years).map(([y, v]) => y + ' ' + f2(v)).join(' · ')} |`));
  P(`\n**Verdict : ${C.admissible ? (pass ? 'le réglage passe la vérification' : 'le réglage échoue à la vérification') : 'aucun réglage admissible ; vérification pour information'}.**\n`);
  P('### Levier et risque (portefeuille ; le R par trade ne change pas)\n'); P('| Risque par trade | Levier | ' + R.map(r => r.nm).join(' | ') + ' |\n|---|---|' + R.map(() => '---|').join(''));
  for (const risk of [0.25, 0.5, 0.75, 1, 1.5, 2]) for (const lev of [3, 5, 10]) P(`| ${risk} % | ${lev} | ${R.map(r => { const s = stats(r.T, r.a, r.b, risk, lev); return `${pc(s.ret)} / baisse ${(s.dd * 100).toFixed(0)} %`; }).join(' | ')} |`);
  const md = fs.readFileSync(DOCF, 'utf8').replace('@@VERIF@@', out.join('\n')); fs.writeFileSync(DOCF, md); fs.writeFileSync(CHOIX_F, JSON.stringify(Object.assign(C, { verif: R.map(r => ({ nm: r.nm, S: r.S })), pass }), null, 1)); console.log('vérifié', pass);
}
