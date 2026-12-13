/* Nouvelles pistes « portefeuille » : améliorer les trades du bot SANS en ajouter (leçon de TEST_HYPOTHESES_ENTREE_LIVE.md :
   plus de trades = places occupées et pire baisse plus forte).

   PROTOCOLE FIGÉ AVANT LE PREMIER LANCEMENT (13/12/2026).
   Trades = ceux du bot actuel (moteur du logiciel, entrée à la clôture, ★ 4h et ★ 1h, tous les filtres), BTC + top 30 de chaque année
   (univers = paires les plus échangées en décembre de l'année précédente : pas de biais du survivant), frais OKX.
   « Frais » = cassure qui arrive après ≤ 5 % de mouvement dans son sens sur 7 jours (clôture précédente vs 7 jours avant) — constat de AUTOCRITIQUE_ENTREE_LIVE.md.
   À égalité d'heure d'entrée, ordre du logiciel : rang de la crypto, puis nom (corrigé au 1er lancement : l'ordre alphabétique seul changeait le résultat).
   Portefeuille de référence : 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %.

   P5  Portefeuille commun 4h + 1h : (a) 5 positions à 0,75 % ; (b) 8 positions à 0,5 % (même risque total ≈ 4 %).
   P1  Risque selon la qualité : (S1) frais 1 %, autres 0,5 % ; (S2) frais 1,5 %, autres 0,75 %.
   P2  Places réservées : au plus 3 positions « non fraîches » en même temps (les cassures fraîches peuvent prendre les 5 places).
   P1+P2 combinés (S1 + places réservées).

   Critères (sélection 2020-2025, comparaison avec le bot de la même stratégie ; pour P5, avec la meilleure des deux stratégies seules) :
     C1 rendement / pire baisse meilleur ; C2 pire baisse au plus 5 points de plus ; C3 rendement meilleur au moins 4 années sur 6
     (rendement annuel du portefeuille) ; C4 au moins 9 semestres sur 12 positifs (portefeuille).
   Test final : 2026 (janvier-novembre), top 30 2026, une seule fois, pour les variantes retenues : rendement / pire baisse meilleur
   que le bot et pire baisse au plus 5 points de plus.
   Usage : node study/pistes_portefeuille.js <4h 2019-2025> <1h 2019-2025> <4h 2025-2026> <1h 2025-2026> <univers.json> [final] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, D4b, D1b, UF, FIN] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const OUT = path.join(__dirname, '..', 'docs', 'PISTES_PORTEFEUILLE.md');
const T0 = Date.UTC(2020, 0, 1) / 1000, Y26 = Date.UTC(2026, 0, 1) / 1000, END = Date.UTC(2026, 11, 1) / 1000, YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 || r >= 30 ? 0 : r + 1; };
const FEE = (rk) => 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003));
const STRATS = [{ nom: '4h', tf: 14400, P: 65, maxB: 40, slA: 0.5, fresh: 25, minV: 0, n7: 42 }, { nom: '1h', tf: 3600, P: 260, maxB: 160, slA: 2, fresh: 100, minV: 2, n7: 168 }];
const load = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] }));
function tradesOf(S, dir, a, b) {
  const out = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(`-${S.nom}.csv`))) {
    const sym = f.split('-')[0], k = load(path.join(dir, f)); if (k.length < 600) continue; const c = k.map(x => x.close);
    for (const t of ST.trades(k, { period: S.P, mult: 2.9, cost: 0, from: 300, exit: 'mid', maxBars: S.maxB, stopATR: S.slA, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: S.fresh, minVolR: S.minV } })) {
      const tIn = t.tIn + S.tf; if (tIn < a || tIn >= b) continue; const rk = rankOf(sym, t.tIn); if (!rk) continue;
      const net = t.ret - FEE(rk), tr = t.i > S.n7 ? t.side * (c[t.i - 1] / c[t.i - 1 - S.n7] - 1) * 100 : NaN;
      out.push({ sym, strat: S.nom, rank: rk, tIn, tOut: t.tOut + S.tf, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist, frais: tr <= 5 });
    }
  }
  return out.sort((a, b) => a.tIn - b.tIn || a.rank - b.rank || (a.sym < b.sym ? -1 : a.sym > b.sym ? 1 : 0));
}
/* portefeuille : même comptabilité que ST.portfolio (frais déjà dans ret), avec risque par trade et plafond de places « non fraîches » */
function pfx(T, o) {
  const cap0 = 10000, lev = 3, ws = 0.1; let eq = cap0, wsB = 0, peak = cap0, dd = 0; const open = [], done = [], ys = {}, sem = {};
  const book = (p) => { const pnl = p.notional * p.ret, save = pnl > 0 ? pnl * ws : 0; eq += pnl - save; wsB += save; const tot = eq + wsB; peak = Math.max(peak, tot); dd = Math.max(dd, 1 - tot / peak); done.push(p);
    const d = new Date(p.tOut * 1000), y = d.getUTCFullYear(), s = y + (d.getUTCMonth() < 6 ? 'a' : 'b'); ys[y] = (ys[y] || 0) + pnl; sem[s] = (sem[s] || 0) + pnl; };
  const closeUntil = (t) => { open.sort((a, b) => a.tOut - b.tOut); while (open.length && open[0].tOut <= t) book(open.shift()); };
  const start = {}; let lastY = null;
  for (const t of T) {
    closeUntil(t.tIn); const y = new Date(t.tIn * 1000).getUTCFullYear(); if (y !== lastY) { start[y] = eq + wsB; lastY = y; }
    if (open.length >= o.maxPos) continue;
    if (o.capOld && !t.frais && open.filter(p => !p.frais).length >= o.capOld) continue;
    const risk = (t.frais ? o.rF : o.rO) / 100, want = eq * risk / (t.stopDist), notional = Math.min(want, lev * eq - open.reduce((s, p) => s + p.notional, 0));
    if (!(notional > 0)) continue; open.push(Object.assign({}, t, { notional }));
  }
  closeUntil(Infinity);
  const tot = eq + wsB, yr = YEARS.map(y => start[y] ? (ys[y] || 0) / start[y] : 0);
  return { ret: tot / cap0 - 1, dd, mar: (tot / cap0 - 1) / dd, n: done.length, yr, semPos: Object.values(sem).filter(v => v > 0).length, semN: Object.keys(sem).length };
}
const pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
const V = [['Bot (0,75 %, 5 places)', { maxPos: 5, rF: 0.75, rO: 0.75 }], ['P1 S1 : frais 1 %, autres 0,5 %', { maxPos: 5, rF: 1, rO: 0.5 }], ['P1 S2 : frais 1,5 %, autres 0,75 %', { maxPos: 5, rF: 1.5, rO: 0.75 }],
  ['P2 : au plus 3 places non fraîches', { maxPos: 5, rF: 0.75, rO: 0.75, capOld: 3 }], ['P1 S1 + P2', { maxPos: 5, rF: 1, rO: 0.5, capOld: 3 }]];
const L = ['# Nouvelles pistes « portefeuille » : améliorer les trades du bot sans en ajouter\n', 'Protocole, variantes et critères figés dans l’en-tête de `study/pistes_portefeuille.js` avant le premier lancement. Trades = ceux du bot actuel (entrée à la clôture), BTC + top 30 de chaque année, frais OKX. « Frais » = la crypto a fait ≤ 5 % dans le sens du trade sur les 7 jours précédents.\n'];
const TS = {}, TZ = {}; for (const S of STRATS) { TS[S.nom] = tradesOf(S, S.nom === '4h' ? D4 : D1, T0, Y26); if (FIN === 'final') TZ[S.nom] = tradesOf(S, S.nom === '4h' ? D4b : D1b, Y26, END); }
TS.both = [...TS['4h'], ...TS['1h']].sort((a, b) => a.tIn - b.tIn || a.rank - b.rank || (a.sym < b.sym ? -1 : a.sym > b.sym ? 1 : 0)); if (FIN === 'final') TZ.both = [...TZ['4h'], ...TZ['1h']].sort((a, b) => a.tIn - b.tIn || a.rank - b.rank || (a.sym < b.sym ? -1 : a.sym > b.sym ? 1 : 0));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
/* contrôle : la comptabilité de pfx doit redonner celle du logiciel (ST.portfolio) sur les mêmes trades */
for (const k of ['4h', '1h']) { const a = pfx(TS[k], { maxPos: 5, rF: 0.75, rO: 0.75 }), b = ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: TS[k] }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
  console.log(`contrôle ${k} : pfx ${pc(a.ret)} baisse ${(a.dd * 100).toFixed(0)} % ${a.n} trades · logiciel ${pc(b.ret)} baisse ${(b.maxDD * 100).toFixed(0)} % ${b.n} trades`); }
L.push('## Les trades du bot : frais contre non frais (2020-2025)\n', '| Stratégie | Trades | Frais | Moy. R frais | Moy. R non frais |', '|---|---|---|---|---|');
for (const k of ['4h', '1h']) { const X = TS[k]; L.push(`| ${k} | ${X.length} | ${X.filter(t => t.frais).length} (${(X.filter(t => t.frais).length / X.length * 100).toFixed(0)} %) | ${f2(mean(X.filter(t => t.frais).map(t => t.R)))} | ${f2(mean(X.filter(t => !t.frais).map(t => t.R)))} |`); }
L.push('');
const kept = [];
const table = (title, rows, refIdx) => {
  L.push(`## ${title} — sélection 2020-2025\n`, '| Variante | Trades | Portefeuille | Pire baisse | Rendement / baisse | ' + YEARS.join(' | ') + ' | Semestres > 0 | C1 | C2 | C3 | C4 | Retenue ? |', '|---|---|---|---|---|' + YEARS.map(() => '---').join('|') + '|---|---|---|---|---|---|');
  const ref = rows[refIdx].r;
  rows.forEach(({ nm, r, id }, q) => { const isR = q === refIdx, c1 = r.mar > ref.mar, c2 = r.dd <= ref.dd + 0.05, yb = r.yr.filter((v, z) => v > ref.yr[z]).length, c3 = yb >= 4, c4 = r.semPos >= 9, ok = !isR && c1 && c2 && c3 && c4 && id; if (ok) kept.push(id); const m = (x) => isR || !id ? '' : x ? '✓' : '✗';
    L.push(`| ${nm} | ${r.n} | ${pc(r.ret)} | ${(r.dd * 100).toFixed(0)} % | ${r.mar.toFixed(1)} | ${r.yr.map(pc).join(' | ')} | ${r.semPos}/${r.semN} | ${m(c1)} | ${m(c2)} | ${isR || !id ? '' : yb + '/6 ' + m(c3)} | ${m(c4)} | ${isR || !id ? '—' : ok ? '**oui**' : 'non'} |`);
    console.log(title, nm.padEnd(36), r.n, pc(r.ret), (r.dd * 100).toFixed(0), r.mar.toFixed(1), r.yr.map(pc).join(' '), r.semPos, ok ? 'RETENUE' : ''); });
  L.push('');
};
for (const k of ['4h', '1h']) table(`Stratégie ${k}`, V.map(([nm, o], q) => ({ nm, r: pfx(TS[k], o), id: q ? `${k}|${q}` : null })), 0);
const b4 = pfx(TS['4h'], V[0][1]), b1 = pfx(TS['1h'], V[0][1]);
const both = [['4h seule (bot)', { maxPos: 5, rF: 0.75, rO: 0.75 }, '4h'], ['1h seule (bot)', { maxPos: 5, rF: 0.75, rO: 0.75 }, '1h'], ['P5a 4h + 1h, 5 places à 0,75 %', { maxPos: 5, rF: 0.75, rO: 0.75 }, 'both'], ['P5b 4h + 1h, 8 places à 0,5 %', { maxPos: 8, rF: 0.5, rO: 0.5 }, 'both'],
  ['P5b + P1 S1 (frais 0,67 %, autres 0,33 %)', { maxPos: 8, rF: 2 / 3, rO: 1 / 3 }, 'both']];
table('Portefeuille commun 4h + 1h', both.map(([nm, o, k], q) => ({ nm, r: pfx(TS[k], o), id: q >= 2 ? `both|${q}` : null })), b4.mar >= b1.mar ? 0 : 1);
fs.writeFileSync(OUT, L.join('\n') + '\n');
/* test final 2026 : une seule fois (argument « final ») */
if (FIN !== 'final') { console.log('sélection seulement'); process.exit(0); }
L.push('## Test final 2026 (janvier-novembre, top 30 2026, regardé une seule fois)\n');
if (!kept.length) L.push('Aucune variante retenue : rien à tester.\n');
else {
  L.push('| Variante | Référence | Trades | Portefeuille 2026 | Pire baisse | Rendement / baisse | Réf. : portefeuille · baisse · rendement/baisse | Réussi ? |', '|---|---|---|---|---|---|---|---|');
  for (const id of kept) { const [k, q] = id.split('|'), qi = +q, def = k === 'both' ? both[qi] : V[qi], o = def[1], key = k === 'both' ? 'both' : k;
    const refDef = k === 'both' ? (b4.mar >= b1.mar ? both[0] : both[1]) : V[0], refT = k === 'both' ? TZ[refDef[2]] : TZ[k];
    const r = pfx(TZ[key], o), ref = pfx(refT, refDef[1]), ok = r.mar > ref.mar && r.dd <= ref.dd + 0.05;
    L.push(`| ${k === 'both' ? '' : k + ' · '}${def[0]} | ${refDef[0]} | ${r.n} | ${pc(r.ret)} | ${(r.dd * 100).toFixed(0)} % | ${r.mar.toFixed(1)} | ${pc(ref.ret)} · ${(ref.dd * 100).toFixed(0)} % · ${ref.mar.toFixed(1)} | ${ok ? '**oui**' : 'non'} |`);
    console.log('FINAL 2026', k, def[0], pc(r.ret), (r.dd * 100).toFixed(0), r.mar.toFixed(1), '| réf', pc(ref.ret), (ref.dd * 100).toFixed(0), ref.mar.toFixed(1), ok ? 'RÉUSSI' : 'échec'); }
  L.push('');
}
L.push('**Constat descriptif 2026** (après le test, ne sert à aucune décision) : moyenne par trade du bot, cassures fraîches / autres.\n', '| Stratégie | Trades 2026 | Fraîches | Moy. R fraîches | Moy. R autres |', '|---|---|---|---|---|');
for (const k of ['4h', '1h']) { const X = TZ[k], F = X.filter(t => t.frais); L.push(`| ${k} | ${X.length} | ${F.length} | ${F.length ? f2(mean(F.map(t => t.R))) : '—'} | ${f2(mean(X.filter(t => !t.frais).map(t => t.R)))} |`); console.log('2026', k, X.length, F.length, F.length ? f2(mean(F.map(t => t.R))) : '-', f2(mean(X.filter(t => !t.frais).map(t => t.R)))); }
L.push('');
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('écrit', OUT);
