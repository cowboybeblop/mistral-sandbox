/* Taux de financement des perpétuels (Binance USDⓈ-M) comme filtre des cassures du bot. Donnée jamais utilisée dans ce dépôt.

   PROTOCOLE FIGÉ AVANT LE PREMIER LANCEMENT (13/12/2026).
   Trades = ceux du bot actuel (moteur du logiciel, entrée à la clôture, ★ 4h et ★ 1h, tous les filtres), BTC + top 30 de chaque année, frais OKX.
   Financement à l'entrée = moyenne des 3 derniers taux versés avant l'entrée (≈ 24 h), contrat SYMBOLE ou 1000SYMBOLE.
   Taux « neutre » de Binance : +0,01 % par 8 h. Un trade sans donnée de financement est gardé (aucune information).
     F1 « foule du même côté » : on n'entre pas si la foule est déjà fortement placée dans le sens du trade :
        achat refusé si financement ≥ +0,03 % ; vente refusée si financement ≤ −0,01 %.
     F2 « foule contre le trade » : on entre seulement si le financement ne va pas dans le sens du trade :
        achat seulement si financement ≤ +0,01 % ; vente seulement si financement ≥ +0,01 %.
   Avant les règles : moyenne par trade selon le financement, par tiers et par année (descriptif).
   Critères (2020-2025, portefeuille 10 000 $, 0,75 %, 5 places, levier 3, comparaison avec le bot de la même stratégie) :
     C1 rendement / pire baisse meilleur ; C2 pire baisse au plus 5 points de plus ; C3 rendement meilleur au moins 4 années sur 6 ;
     C4 au moins 9 semestres sur 12 positifs.
   Test final 2026 (janvier-novembre, top 30 2026), une seule fois, règles retenues : rendement / baisse meilleur, baisse au plus +5 points.
   AJOUT APRÈS LE 1er LANCEMENT (13/12/2026), avant toute lecture de 2026 : F1 et F2 retirent trop de trades. Le descriptif montre que les
   cassures « contre la foule » (financement dans le sens du trade ≤ neutre) font mieux chaque année, en 4h comme en 1h. D'où :
     F3 risque selon la foule : 1 % si financement dans le sens du trade ≤ neutre (achat : ≤ +0,01 % ; vente : ≥ +0,01 %), 0,5 % sinon
        (0,75 % sans donnée). Née du descriptif 2020-2025 : seul le test 2026 compte (mêmes critères que le test final).
   Usage : node study/financement_filtre.js <4h 2019-2025> <1h 2019-2025> <4h 2025-2026> <1h 2025-2026> <dossier financement> <univers.json> [final] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, D4b, D1b, DF, UF, FIN] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const OUT = path.join(__dirname, '..', 'docs', 'FINANCEMENT_FILTRE.md');
const T0 = Date.UTC(2020, 0, 1) / 1000, Y26 = Date.UTC(2026, 0, 1) / 1000, END = Date.UTC(2026, 11, 1) / 1000, YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 || r >= 30 ? 0 : r + 1; };
const FEE = (rk) => 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003));
const STRATS = [{ nom: '4h', tf: 14400, P: 65, maxB: 40, slA: 0.5, fresh: 25, minV: 0 }, { nom: '1h', tf: 3600, P: 260, maxB: 160, slA: 2, fresh: 100, minV: 2 }];
const FUND = {}; const fundOf = (sym) => { if (sym in FUND) return FUND[sym]; let f = path.join(DF, `${sym}-funding.csv`); if (!fs.existsSync(f)) f = path.join(DF, `1000${sym}-funding.csv`);
  FUND[sym] = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => nn(r[1])).sort((a, b) => a[0] - b[0]) : null; return FUND[sym]; };
const fundAt = (sym, t) => { const F = fundOf(sym); if (!F) return NaN; let lo = 0, hi = F.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (F[m][0] < t) { k = m; lo = m + 1; } else hi = m - 1; } if (k < 2 || t - F[k][0] > 9 * 3600) return NaN; return (F[k][1] + F[k - 1][1] + F[k - 2][1]) / 3; };
const load = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] }));
function tradesOf(S, dir, a, b) {
  const out = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(`-${S.nom}.csv`))) {
    const sym = f.split('-')[0], k = load(path.join(dir, f)); if (k.length < 600) continue;
    for (const t of ST.trades(k, { period: S.P, mult: 2.9, cost: 0, from: 300, exit: 'mid', maxBars: S.maxB, stopATR: S.slA, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: S.fresh, minVolR: S.minV } })) {
      const tIn = t.tIn + S.tf; if (tIn < a || tIn >= b) continue; const rk = rankOf(sym, t.tIn); if (!rk) continue; const net = t.ret - FEE(rk);
      out.push({ sym, rank: rk, tIn, tOut: t.tOut + S.tf, side: t.side, ret: net, stopDist: t.stopDist, R: net / t.stopDist, f: fundAt(sym, tIn), y: new Date(tIn * 1000).getUTCFullYear() });
    }
  }
  return out.sort((a, b) => a.tIn - b.tIn || a.rank - b.rank || (a.sym < b.sym ? -1 : a.sym > b.sym ? 1 : 0));
}
const RULES = [['Bot actuel', () => true],
  ['F1 foule du même côté refusée', t => !nn(t.f) || !(t.side > 0 ? t.f >= 0.0003 : t.f <= -0.0001)],
  ['F2 seulement si la foule n’est pas du côté du trade', t => !nn(t.f) || (t.side > 0 ? t.f <= 0.0001 : t.f >= 0.0001)]];
function pfx(T) {
  const cap0 = 10000; let eq = cap0, wsB = 0, peak = cap0, dd = 0; const open = [], ys = {}, sem = {}, start = {}; let lastY = null, n = 0;
  const book = (p) => { const pnl = p.notional * p.ret, save = pnl > 0 ? pnl * 0.1 : 0; eq += pnl - save; wsB += save; peak = Math.max(peak, eq + wsB); dd = Math.max(dd, 1 - (eq + wsB) / peak); n++;
    const d = new Date(p.tOut * 1000), y = d.getUTCFullYear(); ys[y] = (ys[y] || 0) + pnl; const s = y + (d.getUTCMonth() < 6 ? 'a' : 'b'); sem[s] = (sem[s] || 0) + pnl; };
  const closeUntil = (t) => { open.sort((a, b) => a.tOut - b.tOut); while (open.length && open[0].tOut <= t) book(open.shift()); };
  for (const t of T) { closeUntil(t.tIn); const y = new Date(t.tIn * 1000).getUTCFullYear(); if (y !== lastY) { start[y] = eq + wsB; lastY = y; }
    if (open.length >= 5) continue; const notional = Math.min(eq * 0.0075 * (t.mult || 1) / t.stopDist, 3 * eq - open.reduce((s, p) => s + p.notional, 0)); if (notional > 0) open.push(Object.assign({ notional }, t)); }
  closeUntil(Infinity); const ret = (eq + wsB) / cap0 - 1;
  return { ret, dd, mar: ret / dd, n, yr: YEARS.map(y => start[y] ? (ys[y] || 0) / start[y] : 0), semPos: Object.values(sem).filter(v => v > 0).length, semN: Object.keys(sem).length };
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—';
const L = ['# Taux de financement des perpétuels comme filtre des cassures\n', 'Protocole, règles et critères figés dans l’en-tête de `study/financement_filtre.js` avant le premier lancement. Financement = moyenne des 3 derniers taux (≈ 24 h) du perpétuel Binance USDⓈ-M, en % par 8 h ; neutre = +0,01 %. Trades du bot actuel, BTC + top 30 de chaque année, frais OKX.\n'];
const kept = [];
for (const S of STRATS) {
  const T = tradesOf(S, S.nom === '4h' ? D4 : D1, T0, Y26), W = T.filter(t => nn(t.f));
  /* descriptif : « dans le sens du trade » = side × (financement − 0,01 %) */
  const x = (t) => t.side * (t.f - 0.0001), xs = W.map(x).sort((a, b) => a - b), c1 = xs[Math.floor(xs.length / 3)], c2 = xs[Math.floor(2 * xs.length / 3)];
  const tier = (z) => W.filter(t => z === 0 ? x(t) <= c1 : z === 1 ? x(t) > c1 && x(t) <= c2 : x(t) > c2);
  L.push(`## Stratégie ${S.nom}\n`, `${T.length} trades 2020-2025, dont ${W.length} (${(W.length / T.length * 100).toFixed(0)} %) avec une donnée de financement.\n`,
    '**Descriptif** : moyenne par trade selon le financement « dans le sens du trade » (achat : financement − 0,01 % ; vente : l’inverse), par tiers.\n',
    '| Tiers | Seuils | Trades | Moy. R | ' + YEARS.join(' | ') + ' |', '|---|---|---|---|' + YEARS.map(() => '---').join('|') + '|');
  ['foule contre le trade', 'milieu', 'foule du même côté'].forEach((nm, z) => { const X = tier(z); L.push(`| ${nm} | ${z === 0 ? '≤ ' + (c1 * 100).toFixed(4) + ' %' : z === 1 ? (c1 * 100).toFixed(4) + ' à ' + (c2 * 100).toFixed(4) + ' %' : '> ' + (c2 * 100).toFixed(4) + ' %'} | ${X.length} | ${f2(mean(X.map(t => t.R)))} | ${YEARS.map(y => f2(mean(X.filter(t => t.y === y).map(t => t.R)))).join(' | ')} |`); });
  L.push('', '| Règle | Trades | Moy. R | Portefeuille | Pire baisse | Rendement / baisse | ' + YEARS.join(' | ') + ' | Semestres > 0 | C1 | C2 | C3 | C4 | Retenue ? |', '|---|---|---|---|---|---|' + YEARS.map(() => '---').join('|') + '|---|---|---|---|---|---|');
  const ref = pfx(T);
  RULES.forEach(([nm, f], q) => { const X = T.filter(f), r = q ? pfx(X) : ref, c1 = r.mar > ref.mar, c2 = r.dd <= ref.dd + 0.05, yb = r.yr.filter((v, z) => v > ref.yr[z]).length, c3 = yb >= 4, c4 = r.semPos >= 9, ok = q && c1 && c2 && c3 && c4; if (ok) kept.push([S, q]); const m = (b) => q ? (b ? '✓' : '✗') : '';
    L.push(`| ${nm} | ${X.length} | ${f2(mean(X.map(t => t.R)))} | ${pc(r.ret)} | ${(r.dd * 100).toFixed(0)} % | ${r.mar.toFixed(1)} | ${r.yr.map(pc).join(' | ')} | ${r.semPos}/${r.semN} | ${m(c1)} | ${m(c2)} | ${q ? yb + '/6 ' + m(c3) : ''} | ${m(c4)} | ${q ? (ok ? '**oui**' : 'non') : '—'} |`);
    console.log(S.nom, nm.padEnd(50), X.length, f2(mean(X.map(t => t.R))), pc(r.ret), (r.dd * 100).toFixed(0), r.mar.toFixed(1), r.yr.map(pc).join(' '), r.semPos, ok ? 'RETENUE' : ''); });
  L.push('');
}
const F3 = (t) => Object.assign({}, t, { mult: !nn(t.f) ? 1 : (t.side > 0 ? t.f <= 0.0001 : t.f >= 0.0001) ? 4 / 3 : 2 / 3 });
L.push('## F3 : risque selon la foule (ajoutée après le 1er lancement)\n', '1 % de risque si la foule n’est pas du côté du trade, 0,5 % sinon. Idée née du descriptif ci-dessus : les chiffres 2020-2025 sont donnés pour information, **seul 2026 compte**.\n', '| Stratégie | Portefeuille 2020-2025 | Baisse | Rendement / baisse | Bot : portefeuille · baisse · rendement/baisse |', '|---|---|---|---|---|');
for (const S of STRATS) { const T = tradesOf(S, S.nom === '4h' ? D4 : D1, T0, Y26), r = pfx(T.map(F3)), b = pfx(T); L.push(`| ${S.nom} | ${pc(r.ret)} | ${(r.dd * 100).toFixed(0)} % | ${r.mar.toFixed(1)} | ${pc(b.ret)} · ${(b.dd * 100).toFixed(0)} % · ${b.mar.toFixed(1)} |`); console.log('F3 2020-2025', S.nom, pc(r.ret), (r.dd * 100).toFixed(0), r.mar.toFixed(1), '| bot', pc(b.ret), (b.dd * 100).toFixed(0), b.mar.toFixed(1)); kept.push([S, 'F3']); }
L.push('');
L.push('## Test final 2026 (janvier-novembre, top 30 2026, regardé une seule fois)\n');
if (FIN !== 'final') { fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('sélection seulement'); process.exit(0); }
if (!kept.length) L.push('Aucune règle retenue : rien à tester.\n');
else { L.push('| Stratégie | Règle | Trades | Portefeuille | Baisse | Rendement / baisse | Bot : portefeuille · baisse · rendement/baisse | Réussi ? |', '|---|---|---|---|---|---|---|---|');
  for (const [S, q] of kept) { const T = tradesOf(S, S.nom === '4h' ? D4b : D1b, Y26, END), r = pfx(q === 'F3' ? T.map(F3) : T.filter(RULES[q][1])), b = pfx(T), ok = r.mar > b.mar && r.dd <= b.dd + 0.05, nm = q === 'F3' ? 'F3 risque selon la foule' : RULES[q][0];
    L.push(`| ${S.nom} | ${nm} | ${r.n} | ${pc(r.ret)} | ${(r.dd * 100).toFixed(0)} % | ${r.mar.toFixed(1)} | ${pc(b.ret)} · ${(b.dd * 100).toFixed(0)} % · ${b.mar.toFixed(1)} | ${ok ? '**oui**' : 'non'} |`); console.log('FINAL', S.nom, nm, pc(r.ret), (r.dd * 100).toFixed(0), r.mar.toFixed(1), '| bot', pc(b.ret), (b.dd * 100).toFixed(0), b.mar.toFixed(1), ok ? 'RÉUSSI' : 'échec'); } L.push(''); }
L.push('**Constat descriptif 2026** (après le test, ne sert à aucune décision) : moyenne par trade du bot selon la foule.\n', '| Stratégie | Trades 2026 | Avec donnée | Contre la foule : trades · moy. R | Foule du même côté : trades · moy. R |', '|---|---|---|---|---|');
for (const S of STRATS) { const T = tradesOf(S, S.nom === '4h' ? D4b : D1b, Y26, END), W = T.filter(t => nn(t.f)), A = W.filter(t => t.side * (t.f - 0.0001) <= 0), B = W.filter(t => t.side * (t.f - 0.0001) > 0);
  L.push(`| ${S.nom} | ${T.length} | ${W.length} | ${A.length} · ${f2(mean(A.map(t => t.R)))} | ${B.length} · ${f2(mean(B.map(t => t.R)))} |`); console.log('2026', S.nom, T.length, W.length, A.length, f2(mean(A.map(t => t.R))), B.length, f2(mean(B.map(t => t.R)))); }
L.push('');
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('écrit', OUT);
