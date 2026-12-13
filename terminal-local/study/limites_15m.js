/* Enquête sur les 3 stratégies 15 minutes légèrement positives avec des ordres limites (docs/STRATEGIE_15M.md) :
   Donchian 55/20, Bollinger 65 × 2,9 (sortie à la moyenne), cassure de la session asiatique à Londres.
   Pour trancher : 7 ans (2020-2026) au lieu de 4, 6 cryptos de plus jamais utilisées, résultat année par année, variantes de réglages,
   et trois façons de compter les frais :
     A « limites partout »  : 0,02 % à l'entrée et à la sortie, l'ordre est toujours exécuté (hypothèse optimiste de la 1re étude) ;
     B « réaliste »         : entrée par ordre limite au prix de clôture du signal, exécutée seulement si la bougie suivante revient à ce prix
                              (sinon pas de trade), 0,02 % ; sortie au marché (stop ou signal de sortie), 0,05 % ;
     C « au marché »        : 0,05 % à l'entrée et à la sortie.
   Usage : node study/limites_15m.js <dossier des 6 cryptos d'origine> <dossier des 6 nouvelles cryptos> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js'), Q = require('./strategie_15m.js');
const [D1, D2] = process.argv.slice(2), OUT = path.join(__dirname, '..', 'docs', 'LIMITES_15M.md');
const per = (t) => t < Date.UTC(2023, 0, 1) / 1000 ? 0 : t < Date.UTC(2025, 0, 1) / 1000 ? 1 : 2, PER = ['2020-2022', '2023-2024', '2025-2026'];
/* stratégies paramétrées ; frais nuls ici (on les applique ensuite) ; chaque trade : { i, side, tIn, gross, R1 } */
const DON = (nIn, nOut, kS) => (X) => { const out = []; for (let i = 1000; i < X.n - 1; i++) { let hh = -Infinity, ll = Infinity; for (let q = i - nIn; q < i; q++) { hh = Math.max(hh, X.h[q]); ll = Math.min(ll, X.l[q]); }
  const s = X.c[i] > hh ? 1 : X.c[i] < ll ? -1 : 0; if (!s || !(X.A[i] > 0)) continue;
  const e = Q.exitLoop(X, i, s, X.c[i] - s * kS * X.A[i], 0, 400, (q) => { let a = Infinity, b = -Infinity; for (let z = q - nOut; z < q; z++) { a = Math.min(a, X.l[z]); b = Math.max(b, X.h[z]); } return { stop: s > 0 ? a : b }; });
  out.push({ i, side: s, tIn: X.t[i], gross: e.ret, R1: e.R1 }); i = e.j; } return out; };
const BOL = (p, m) => (X) => ST.trades(X.k, { period: p, mult: m, cost: 0, from: 1000, exit: 'mid' }).map(t => ({ i: t.i, side: t.side, tIn: t.tIn, gross: t.ret, R1: t.stopDist }));
const LON = (hEnd, stopMode) => (X) => { const out = []; let day = -1, hi = -Infinity, lo = Infinity, done = false; for (let i = 1000; i < X.n - 1; i++) { const d = Math.floor(X.t[i] / 86400), sec = X.t[i] % 86400; if (d !== day) { day = d; hi = -Infinity; lo = Infinity; done = false; }
  if (sec < hEnd * 3600) { hi = Math.max(hi, X.h[i]); lo = Math.min(lo, X.l[i]); continue; } if (done || sec >= (hEnd + 8) * 3600 || !Number.isFinite(hi)) continue; const s = X.c[i] > hi ? 1 : X.c[i] < lo ? -1 : 0; if (!s) continue; done = true;
  const sl = stopMode === 'mid' ? (hi + lo) / 2 : s > 0 ? lo : hi; if (!(s * (X.c[i] - sl) > 0)) continue; const end = (d + 1) * 86400 - 900, e = Q.exitLoop(X, i, s, sl, 0, 96, (q) => X.t[q] >= end ? { exit: 1 } : null);
  out.push({ i, side: s, tIn: X.t[i], gross: e.ret, R1: e.R1 }); } return out; };
const STRATS = [
  ['Donchian 55 / 20, stop 2 ATR (version testée)', DON(55, 20, 2), true], ['Donchian 40 / 20', DON(40, 20, 2)], ['Donchian 100 / 40', DON(100, 40, 2)], ['Donchian 55 / 20, stop 3 ATR', DON(55, 20, 3)],
  ['Bollinger 65 × 2,9 (version testée)', BOL(65, 2.9), true], ['Bollinger 50 × 2,6', BOL(50, 2.6)], ['Bollinger 80 × 3,2', BOL(80, 3.2)], ['Bollinger 100 × 3', BOL(100, 3)],
  ['Londres : plage 00-08 h, stop au milieu (version testée)', LON(8, 'mid'), true], ['Londres : plage 00-07 h', LON(7, 'mid')], ['Londres : plage 00-09 h', LON(9, 'mid')], ['Londres : stop de l’autre côté de la plage', LON(8, 'opp')]];
/* frais */
function costed(X, T, mode) { const out = [];
  for (const t of T) { let ce, cx;
    if (mode === 'A') { ce = 0.0002; cx = 0.0002; } else if (mode === 'C') { ce = 0.0005; cx = 0.0005; }
    else { const nx = t.i + 1; if (nx >= X.n) continue; const filled = t.side > 0 ? X.l[nx] <= X.c[t.i] : X.h[nx] >= X.c[t.i]; if (!filled) continue; ce = 0.0002; cx = 0.0005; }
    out.push(Object.assign({}, t, { sym: X.sym, R: (t.gross - ce - cx) / t.R1, net: t.gross - ce - cx })); }
  return out; }
const S = (v) => { const n = v.length; if (!n) return { n: 0, m: NaN, t: 0 }; const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return { n, m, t: sd ? m / sd * Math.sqrt(n) : 0 }; };
const fR = (v) => { const s = S(v); return s.n ? `${(s.m >= 0 ? '+' : '') + s.m.toFixed(2)} <small>(t ${s.t.toFixed(1)}, ${s.n})</small>` : '—'; };
const ld = (dir) => fs.readdirSync(dir).filter(f => /-15m\.csv$/.test(f)).map(f => { const X = Q.load(f, dir); process.stderr.write(X.sym + ' '); return X; });
const G1 = ld(D1), G2 = ld(D2); process.stderr.write('\n');
const L = ['# Les 3 stratégies 15 minutes « légèrement positives » : enquête complète\n',
  `Cryptos d’origine : ${G1.map(X => X.sym).join(', ')} ; **nouvelles cryptos (jamais utilisées)** : ${G2.map(X => X.sym).join(', ')}. Archives Binance spot 15m, 2020-2026. Résultats en R par trade (R = risque initial), frais compris. Script : \`study/limites_15m.js\`.\n`,
  '**Trois façons de compter les frais** : A = ordres limites à l’entrée et à la sortie, toujours exécutés (0,02 % + 0,02 %, optimiste) ; **B = réaliste** : entrée par ordre limite au prix du signal, exécutée seulement si le prix y revient à la bougie suivante (sinon pas de trade), sortie au marché car c’est un stop ou un signal (0,02 % + 0,05 %) ; C = tout au marché (0,05 % + 0,05 %).\n'];
const RESB = {};
for (const [gn, G] of [['Cryptos d’origine', G1], ['Nouvelles cryptos', G2]]) {
  L.push(`\n## ${gn}\n`, '| Stratégie | A : 2020-2022 | A : 2023-2024 | A : 2025-2026 | **B réaliste : 2020-2022** | **B : 2023-2024** | **B : 2025-2026** | Ordres limites exécutés | C : 7 ans |', '|---|---|---|---|---|---|---|---|---|');
  for (const [nm, fn, base] of STRATS) {
    const raw = G.map(X => ({ X, T: fn(X) })), A = [].concat(...raw.map(r => costed(r.X, r.T, 'A'))), B = [].concat(...raw.map(r => costed(r.X, r.T, 'B'))), C = [].concat(...raw.map(r => costed(r.X, r.T, 'C')));
    const nAll = raw.reduce((a, r) => a + r.T.length, 0); if (base) RESB[gn + nm] = { raw, B, A };
    L.push(`| ${base ? '**' + nm + '**' : nm} | ${[0, 1, 2].map(p => fR(A.filter(t => per(t.tIn) === p).map(t => t.R))).join(' | ')} | ${[0, 1, 2].map(p => '**' + fR(B.filter(t => per(t.tIn) === p).map(t => t.R)) + '**').join(' | ')} | ${(B.length / Math.max(1, nAll) * 100).toFixed(0)} % | ${fR(C.map(t => t.R))} |`);
    process.stderr.write('.');
  }
}
/* année par année et crypto par crypto, versions testées, frais réalistes B */
const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
L.push('\n## Année par année (versions testées, frais réalistes B, toutes les cryptos)\n', '| Stratégie | ' + years.join(' | ') + ' |', '|---|' + years.map(() => '---').join('|') + '|');
for (const [nm, , base] of STRATS) { if (!base) continue; const B = RESB['Cryptos d’origine' + nm].B.concat(RESB['Nouvelles cryptos' + nm].B);
  L.push(`| ${nm} | ` + years.map(y => fR(B.filter(t => new Date(t.tIn * 1000).getUTCFullYear() === y).map(t => t.R))).join(' | ') + ' |'); }
L.push('\n## Crypto par crypto (versions testées, frais réalistes B, 2020-2026)\n', '| Crypto | ' + STRATS.filter(s => s[2]).map(s => s[0].split(' (')[0]).join(' | ') + ' |', '|---|' + STRATS.filter(s => s[2]).map(() => '---').join('|') + '|');
for (const X of G1.concat(G2)) L.push(`| ${X.sym} | ` + STRATS.filter(s => s[2]).map(([nm]) => { const B = (RESB['Cryptos d’origine' + nm].B.concat(RESB['Nouvelles cryptos' + nm].B)); return fR(B.filter(t => t.sym === X.sym).map(t => t.R)); }).join(' | ') + ' |');
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log(L.join('\n'));
