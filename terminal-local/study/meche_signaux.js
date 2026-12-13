/* « Mèche rejetée » : peut-on prévoir quand le prix va coller à la bande (et donc éviter les stops) ?
   Signal (4h, bandes 20 × 2) : la mèche sort de la bande et la bougie clôture à l'intérieur, entre la bande et la moyenne → trade vers la moyenne.
   Entrée à la clôture ; stop 0,1 ATR au-delà de la mèche ; TP1 75 % à la moyenne, TP2 25 % à mi-chemin de la bande opposée ; 40 bougies max.
   Univers : BTC + top 30 de chaque année (sans biais du survivant). Frais OKX : taker 0,10 % (+ glissement), maker 0,08 %.
   Pour chaque signal, on mesure des indices connus AU MOMENT de la clôture (rien du futur) et on regarde, par tranche :
   la part de trades qui touchent le stop avant la moyenne (« le prix colle à la bande ») et le résultat en R.
   Règle combinée choisie uniquement sur la période avant juillet 2024, puis vérifiée après.
   Usage : node study/meche_signaux.js <dossier CSV 4h> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, UFILE] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UFILE, 'utf8')), OUT = path.join(__dirname, '..', 'docs', 'MECHE_SIGNAUX.md');
const MAKER = 0.0008, TAKER = 0.0010, SPLIT = Date.UTC(2024, 6, 1) / 1000, nn = Number.isFinite, TOPN = 30;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const slip = (r) => r <= 10 ? 0.0001 : 0.0003;
const ema = (a, p) => { const o = new Array(a.length).fill(NaN), k = 2 / (p + 1); let e = NaN; for (let i = 0; i < a.length; i++) { e = nn(e) ? e + k * (a[i] - e) : a[i]; if (i >= p - 1) o[i] = e; } return o; };
const sma = (a, p) => { const o = new Array(a.length).fill(NaN); let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= p) s -= a[i - p]; if (i >= p - 1) o[i] = s / p; } return o; };
function rsi(c, p) { const o = new Array(c.length).fill(NaN); let g = 0, l = 0; for (let i = 1; i < c.length; i++) { const d = c[i] - c[i - 1]; if (i <= p) { g += Math.max(d, 0) / p; l += Math.max(-d, 0) / p; } else { g = (g * (p - 1) + Math.max(d, 0)) / p; l = (l * (p - 1) + Math.max(-d, 0)) / p; } if (i >= p) o[i] = l ? 100 - 100 / (1 + g / l) : 100; } return o; }
function adx(h, l, c, p) { const n = c.length, o = new Array(n).fill(NaN); let tr = 0, pd = 0, md = 0, ax = NaN;
  for (let i = 1; i < n; i++) { const t = Math.max(h[i] - l[i], Math.abs(h[i] - c[i - 1]), Math.abs(l[i] - c[i - 1])), u = h[i] - h[i - 1], d = l[i - 1] - l[i], P = u > d && u > 0 ? u : 0, M = d > u && d > 0 ? d : 0;
    tr = i <= p ? tr + t : tr - tr / p + t; pd = i <= p ? pd + P : pd - pd / p + P; md = i <= p ? md + M : md - md / p + M;
    if (i >= p) { const a = 100 * pd / tr, b = 100 * md / tr, x = a + b ? 100 * Math.abs(a - b) / (a + b) : 0; ax = nn(ax) ? (ax * (p - 1) + x) / p : x; o[i] = ax; } } return o; }
const EV = [];
for (const f of fs.readdirSync(DIR).filter(f => /-4h\.csv$/.test(f))) {
  const sym = f.split('-')[0], r = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0); if (r.length < 400) continue;
  const t = r.map(x => x[0]), O = r.map(x => x[1]), H = r.map(x => x[2]), Lo = r.map(x => x[3]), C = r.map(x => x[4]), V = r.map(x => x[5]), n = C.length;
  const A = ST.atr(H, Lo, C, 14), B = ST.bands(C, 20, 2), R14 = rsi(C, 14), ADX = adx(H, Lo, C, 14), E200 = ema(C, 200), V20 = sma(V, 20), bw = C.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN);
  for (let i = 300; i < n - 41; i++) {
    const rk = rankOf(sym, t[i]); if (!rk || rk > TOPN || !(A[i] > 0)) continue;
    const sh = H[i] > B.up[i] && C[i] < B.up[i] && C[i] > B.mid[i], lg = Lo[i] < B.lo[i] && C[i] > B.lo[i] && C[i] < B.mid[i]; if (sh === lg) continue;
    const s = lg ? 1 : -1, px = C[i], band = s > 0 ? B.lo[i] : B.up[i], sl = s > 0 ? Lo[i] - 0.1 * A[i] : H[i] + 0.1 * A[i], tp1 = B.mid[i], tp2 = B.mid[i] + s * 0.5 * Math.abs((s > 0 ? B.up[i] : B.lo[i]) - B.mid[i]);
    const R1 = Math.abs(px - sl) / px, cin = TAKER + slip(rk);
    /* indices connus à la clôture de la bougie i */
    const pos = Math.abs(px - band) / Math.abs(B.mid[i] - band);            // 0 = clôture collée à la bande, 1 = à la moyenne
    let walk = 0, touch = 0; for (let q = i - 10; q < i; q++) { if (s > 0 ? C[q] <= B.lo[q] : C[q] >= B.up[q]) walk++; if (s > 0 ? Lo[q] <= B.lo[q] : H[q] >= B.up[q]) touch++; }
    const slopeAg = -s * (B.mid[i] - B.mid[i - 10]) / A[i];                 // > 0 : la moyenne monte contre un trade de vente (tendance contre nous)
    const bwChg = bw[i] / bw[i - 5];                                         // > 1 : les bandes s'écartent (cassure en cours)
    let hiP = -Infinity, rsiP = -Infinity, loP = Infinity, rsiL = Infinity; for (let q = i - 20; q < i; q++) { hiP = Math.max(hiP, H[q]); rsiP = Math.max(rsiP, R14[q]); loP = Math.min(loP, Lo[q]); rsiL = Math.min(rsiL, R14[q]); }
    const div = s < 0 ? (H[i] >= hiP && R14[i] < rsiP - 3) : (Lo[i] <= loP && R14[i] > rsiL + 3);   // divergence RSI : nouveau sommet du prix, RSI plus bas
    const rng = H[i] - Lo[i], wickR = rng > 0 ? (s < 0 ? H[i] - Math.max(O[i], C[i]) : Math.min(O[i], C[i]) - Lo[i]) / rng : 0;
    let sqz = 0; { let b = 0, m = 0; for (let q = i - 260; q < i - 10; q++) if (nn(bw[q])) { m++; if (bw[q] < bw[i - 10]) b++; } sqz = m ? b / m : NaN; }   // rang de la largeur 10 bougies avant
    const trendAg = s * (px - E200[i]) < 0, colorOk = s * (C[i] - O[i]) > 0, volR = V20[i] > 0 ? V[i] / V20[i] : NaN, rsiX = s < 0 ? R14[i] : 100 - R14[i];
    /* issue */
    let got1 = false, part = 0, ret = null, stopFirst = false;
    for (let j = i + 1; j <= i + 40; j++) {
      if (s > 0 ? Lo[j] <= sl : H[j] >= sl) { const x = s > 0 ? Math.min(sl, O[j]) : Math.max(sl, O[j]), leg = s * (x / px - 1) - cin - TAKER - slip(rk); ret = got1 ? part + 0.25 * leg : leg; stopFirst = !got1; break; }
      if (!got1 && (s > 0 ? H[j] >= tp1 : Lo[j] <= tp1)) { got1 = true; part = 0.75 * (s * (tp1 / px - 1) - cin - MAKER); }
      if (got1 && (s > 0 ? H[j] >= tp2 : Lo[j] <= tp2)) { ret = part + 0.25 * (s * (tp2 / px - 1) - cin - MAKER); break; }
    }
    if (ret === null) { const leg = s * (C[i + 40] / px - 1) - cin - TAKER - slip(rk); ret = got1 ? part + 0.25 * leg : leg; }
    const fees = cin + TAKER + slip(rk);
    EV.push({ sym, t: t[i], s, R: ret / R1, Rg: (ret + fees) / R1, stopFirst, R1, pos, walk, touch, slopeAg, bwChg, div, wickR, sqz, trendAg, colorOk, volR, rsiX, adx: ADX[i] });
  }
}
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} R <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
const pc = (Z) => Z.length ? (Z.filter(e => e.stopFirst).length / Z.length * 100).toFixed(0) + ' %' : '—';
const cal = EV.filter(e => e.t < SPLIT), hol = EV.filter(e => e.t >= SPLIT);
const L = ['# « Mèche rejetée » : prévoir quand le prix colle à la bande\n',
  `Bandes 20 × 2, 4h, BTC + top 30 de chaque année (sans biais du survivant), archives Binance 2020-2026, frais OKX. ${EV.length} signaux. « Colle à la bande » = le stop (juste au-delà de la mèche) est touché avant que le prix revienne à la moyenne. Avant juillet 2024 → après. Script : \`study/meche_signaux.js\`.\n`,
  `**Tous les signaux :** colle à la bande ${pc(cal)} → ${pc(hol)} · résultat ${fR(cal.map(e => e.R))} → ${fR(hol.map(e => e.R))} · sans frais ${fR(cal.map(e => e.Rg))} → ${fR(hol.map(e => e.Rg))}.\n`];
const FEATS = [
  ['Où clôture la bougie (0 = collée à la bande, 1 = à la moyenne)', e => e.pos, [[0, 0.15, '0 à 15 % (tout près de la bande)'], [0.15, 0.3, '15 à 30 %'], [0.3, 0.5, '30 à 50 %'], [0.5, 0.75, '50 à 75 %'], [0.75, 1.01, '75 à 100 % (près de la moyenne)']]],
  ['Clôtures au-delà de la bande sur les 10 bougies d’avant (le prix « marche » le long de la bande)', e => e.walk, [[0, 0.5, 'aucune'], [0.5, 2.5, '1 à 2'], [2.5, 99, '3 ou plus']]],
  ['Mèches qui ont touché la bande sur les 10 bougies d’avant', e => e.touch, [[0, 1.5, '0 ou 1'], [1.5, 4.5, '2 à 4'], [4.5, 99, '5 ou plus']]],
  ['Pente de la moyenne sur 10 bougies contre le trade (en ATR)', e => e.slopeAg, [[-99, 0, 'dans le sens du trade ou plate'], [0, 1.5, 'contre, faible (0 à 1,5)'], [1.5, 3, 'contre, moyenne (1,5 à 3)'], [3, 99, 'contre, forte (> 3)']]],
  ['Écartement des bandes sur 5 bougies (largeur ÷ largeur 5 bougies avant)', e => e.bwChg, [[0, 0.95, 'se resserrent'], [0.95, 1.1, 'stables'], [1.1, 1.3, 's’écartent un peu'], [1.3, 99, 's’écartent fort']]],
  ['Compression 10 bougies avant (rang de la largeur)', e => e.sqz, [[0, 0.2, 'bandes serrées (< 20 %)'], [0.2, 0.6, 'moyennes'], [0.6, 1.01, 'larges (> 60 %)']]],
  ['Divergence RSI (nouveau sommet / creux du prix, RSI moins haut / bas)', e => e.div ? 1 : 0, [[0.5, 2, 'oui'], [-1, 0.5, 'non']]],
  ['RSI 14 dans le sens de l’excès (vente : RSI ; achat : 100 − RSI)', e => e.rsiX, [[0, 60, '< 60'], [60, 70, '60 à 70'], [70, 101, '> 70 (suracheté / survendu)']]],
  ['Taille de la mèche (part de la bougie)', e => e.wickR, [[0, 0.3, '< 30 %'], [0.3, 0.5, '30 à 50 %'], [0.5, 1.01, '> 50 % (longue mèche)']]],
  ['Couleur de la bougie dans le sens du trade (vente : bougie rouge)', e => e.colorOk ? 1 : 0, [[0.5, 2, 'oui'], [-1, 0.5, 'non']]],
  ['Trade contre la tendance de fond (EMA 200)', e => e.trendAg ? 1 : 0, [[0.5, 2, 'oui, contre la tendance'], [-1, 0.5, 'non, avec la tendance']]],
  ['ADX 14 (force de la tendance)', e => e.adx, [[0, 20, '< 20'], [20, 30, '20 à 30'], [30, 999, '> 30']]],
  ['Volume de la bougie ÷ moyenne 20', e => e.volR, [[0, 1, '< 1'], [1, 2, '1 à 2'], [2, 999, '> 2']]]
];
for (const [nm, f, bk] of FEATS) {
  L.push(`\n### ${nm}\n`, '| Tranche | Colle à la bande : avant → après | Résultat : avant | après |', '|---|---|---|---|');
  for (const [a, b, lab] of bk) { const c = cal.filter(e => f(e) >= a && f(e) < b), h = hol.filter(e => f(e) >= a && f(e) < b); L.push(`| ${lab} | ${pc(c)} → ${pc(h)} | ${fR(c.map(e => e.R))} | ${fR(h.map(e => e.R))} |`); }
}
/* règle combinée : recherche gloutonne de 1 à 3 conditions, sur la calibration seulement (au moins 300 trades) */
const CONDS = [];
for (const [nm, f, bk] of FEATS) for (const [a, b, lab] of bk) CONDS.push({ nm: `${nm.split(' (')[0]} : ${lab}`, f: (e) => f(e) >= a && f(e) < b });
for (const [lab, th] of [['clôture à moins de 15 % de la bande', 0.15], ['clôture à moins de 30 % de la bande', 0.3], ['clôture à moins de 50 % de la bande', 0.5]]) CONDS.push({ nm: lab, f: (e) => e.pos < th });
CONDS.push({ nm: 'pente contre le trade < 1,5 ATR', f: (e) => e.slopeAg < 1.5 }, { nm: 'aucune clôture au-delà de la bande sur 10 bougies', f: (e) => e.walk === 0 }, { nm: 'bandes pas en train de s’écarter (< 1,1)', f: (e) => e.bwChg < 1.1 });
let rule = [], pool = cal;
for (let step = 0; step < 3; step++) { let best = null;
  for (const c of CONDS) { if (rule.includes(c)) continue; const Z = pool.filter(c.f); if (Z.length < 300) continue; const m = S(Z.map(e => e.R)).m; if (!best || m > best.m) best = { c, m }; }
  if (!best || (rule.length && best.m <= S(pool.map(e => e.R)).m + 0.02)) break; rule.push(best.c); pool = pool.filter(best.c.f); }
const ok = (e) => rule.every(c => c.f(e)), RC = cal.filter(ok), RH = hol.filter(ok);
L.push('\n## Règle combinée (choisie avant juillet 2024, vérifiée après)\n', `Conditions retenues, dans l’ordre : ${rule.map(c => `**${c.nm}**`).join(' + ') || 'aucune'}.\n`,
  `| | Signaux | Colle à la bande | Résultat (frais OKX) | Sans frais |`, '|---|---|---|---|---|',
  `| Avant juillet 2024 (choix) | ${RC.length} | ${pc(RC)} | ${fR(RC.map(e => e.R))} | ${fR(RC.map(e => e.Rg))} |`, `| **Après (vérification)** | ${RH.length} | ${pc(RH)} | **${fR(RH.map(e => e.R))}** | ${fR(RH.map(e => e.Rg))} |`);
/* levier plus fort près de la bande : risque × 2 si clôture < 15 % de la bande, × 1 sinon */
const wR = (Z) => { const w = Z.map(e => e.pos < 0.15 ? 2 : 1), sw = w.reduce((a, b) => a + b, 0); return sw ? Z.reduce((a, e, k) => a + w[k] * e.R, 0) / sw : NaN; };
L.push(`\n**Risque doublé quand la clôture est tout près de la bande (< 15 %)** : résultat moyen pondéré ${wR(cal).toFixed(2)} R → ${wR(hol).toFixed(2)} R (contre ${S(cal.map(e => e.R)).m.toFixed(2)} → ${S(hol.map(e => e.R)).m.toFixed(2)} R sans pondération).`);
/* combinaisons des meilleurs signaux « anti-collage » vus plus haut (attention : choisies en regardant les deux périodes, donc optimistes) */
L.push('\n## Combinaisons des signaux qui réduisent le collage\n', '*Choisies en regardant les tableaux ci-dessus (les deux périodes) : c’est un cas favorable, pas une vraie vérification.*\n', '| Combinaison | Signaux avant → après | Colle à la bande | Résultat : avant | après | Sans frais : après |', '|---|---|---|---|---|---|');
for (const [nm, f] of [['Divergence RSI + bougie de la bonne couleur', e => e.div && e.colorOk], ['Divergence + bonne couleur + volume > 1', e => e.div && e.colorOk && e.volR > 1], ['Bonne couleur + longue mèche (> 50 %) + RSI < 60', e => e.colorOk && e.wickR > 0.5 && e.rsiX < 60], ['Bonne couleur + volume > 2', e => e.colorOk && e.volR > 2], ['Divergence + bonne couleur + clôture à plus de 50 % de la bande', e => e.div && e.colorOk && e.pos > 0.5]]) {
  const c = cal.filter(f), h = hol.filter(f); L.push(`| ${nm} | ${c.length} → ${h.length} | ${pc(c)} → ${pc(h)} | ${fR(c.map(e => e.R))} | ${fR(h.map(e => e.R))} | ${fR(h.map(e => e.Rg))} |`); }
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
