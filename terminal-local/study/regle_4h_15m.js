/* Règle « suivre la 4h » sur les premières touches de la bande basse en 15 min — protocole : docs/REGLE_4H_15M_PROTOCOLE.md (figé avant le premier calcul).
   Bougies 5 min → 15 min / 1h / 4h. Sens = dernière bougie 4h close au-dessus (achat) ou en dessous (vente) de son EMA 200.
   Trade : marché à x*, stop / objectif ±2,5 ATR, 24 h, suivi en 5 min, frais OKX. Témoins : pile ou face, toujours acheter, toujours vendre, règle inversée.
   Usage : node study/regle_4h_15m.js <dossier CSV 5m> <cas scellés test n° 1> <cas scellés test n° 2> <rapport.md> */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), U = require('./univers_top100.json');
const [DIR, B1, B2, OUT] = process.argv.slice(2);
const T0 = Date.UTC(2020, 0, 1) / 1000, T1 = Date.UTC(2026, 0, 1) / 1000, VAL = Date.UTC(2024, 0, 1) / 1000;
const MAKER = 0.0008, TAKER = 0.001, slip = (rk) => rk <= 10 ? 0.0001 : 0.0003;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const seen = JSON.parse(fs.readFileSync(B1, 'utf8')).concat(JSON.parse(fs.readFileSync(B2, 'utf8'))).map(e => ({ sym: e.sym, t: e.tTouch }));
const isSeen = (sym, t) => seen.some(e => e.sym === sym && Math.abs(e.t - t) < 3 * 86400);
let seed = 20261217; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const loBand = (prev, x) => { const a = prev.concat([x]), mu = a.reduce((s, y) => s + y, 0) / 20, sd = Math.sqrt(a.reduce((s, y) => s + (y - mu) ** 2, 0) / 20); return mu - 2 * sd; };
function agg(m5, sec) { const q = { t: [], o: [], h: [], l: [], c: [], j: [] };
  for (let k = 0; k < m5.n; k++) { const b = m5.t[k] - m5.t[k] % sec, z = q.t.length - 1;
    if (z < 0 || q.t[z] !== b) { q.t.push(b); q.o.push(m5.o[k]); q.h.push(m5.h[k]); q.l.push(m5.l[k]); q.c.push(m5.c[k]); q.j.push(k); }
    else { q.h[z] = Math.max(q.h[z], m5.h[k]); q.l[z] = Math.min(q.l[z], m5.l[k]); q.c[z] = m5.c[k]; } }
  q.n = q.t.length; q.idx = new Map(q.t.map((x, i) => [x, i])); return q; }
function load(sym) {
  const f = path.join(DIR, sym + '-5m.csv'); if (!fs.existsSync(f)) return null;
  const r = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0);
  const m5 = { t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]) }; m5.n = m5.t.length;
  const q = agg(m5, 900); q.A = IND.atr(q.h, q.l, q.c, 14); q.B = IND.bbands(q.c, 20, 2);
  const h4 = agg(m5, 14400); h4.e200 = IND.ema(h4.c, 200); h4.e50 = IND.ema(h4.c, 50);
  const h1 = agg(m5, 3600); h1.e200 = IND.ema(h1.c, 200);
  return { m5, q, h4, h1 };
}
/* sens d'un repère : dernière bougie close à l'instant t (contact pendant la bougie 15 min qui ouvre en t) */
const side = (X, ema, t, sec) => { const b = t - t % sec - sec, j = X.idx.get(b); if (j === undefined || !(ema[j] > 0)) return 0; return X.c[j] > ema[j] ? 1 : -1; };
function trade(m5, j0, x, A, rk, s, k) {
  const st = x - s * k * A, ob = x + s * k * A, end = Math.min(m5.n - 1, j0 + 288); let xo = null, fo = TAKER + slip(rk), why = '24 h';
  for (let j = j0 + 1; j <= end; j++) { if (s > 0 ? m5.l[j] <= st : m5.h[j] >= st) { xo = s > 0 ? Math.min(st, m5.o[j]) : Math.max(st, m5.o[j]); why = 'stop'; break; }
    if (s > 0 ? m5.h[j] >= ob : m5.l[j] <= ob) { xo = ob; fo = MAKER; why = 'objectif'; break; } }
  if (xo === null) xo = m5.c[end];
  return { R: (s * (xo / x - 1) - TAKER - slip(rk) - fo) / (k * A / x), why };
}
const EV = [];
const syms = Array.from(new Set(['BTCUSDT'].concat(...['2020', '2021', '2022', '2023', '2024', '2025'].map(y => U[y].slice(0, 30)))));
for (const s of syms) {
  const D = load(s); if (!D) continue; const { m5, q, h4, h1 } = D; let nE = 0;
  for (let i = 300; i < q.n - 100; i++) {
    const t = q.t[i]; if (t < T0 || t >= T1) continue; const rk = rankOf(s, t); if (!rk || rk > 30) continue; const A = q.A[i - 1]; if (!(A > 0)) continue;
    let first = true; for (let z = i - 10; z < i; z++) if (q.l[z] <= q.B.lo[z]) { first = false; break; } if (!first) continue;
    const prev = q.c.slice(i - 19, i); let x = q.c[i - 1]; for (let k = 0; k < 60; k++) x = loBand(prev, x);
    let j0 = -1; for (let k = 0; k < 3; k++) { const j = q.j[i] + k; if (j < m5.n && m5.t[j] < t + 900 && m5.l[j] <= x) { j0 = j; break; } } if (j0 < 0) continue;
    const s4 = side(h4, h4.e200, t, 14400), s4b = side(h4, h4.e50, t, 14400), s1 = side(h1, h1.e200, t, 3600); if (!s4) continue;
    const coin = rnd() < 0.5 ? 1 : -1, tr = (d, k = 2.5) => trade(m5, j0, x, A, rk, d, k).R;
    const main = trade(m5, j0, x, A, rk, s4, 2.5);
    EV.push({ s, t, rk, s4, seen: isSeen(s, t), R: main.R, why: main.why, Rinv: tr(-s4), Rlong: tr(1), Rshort: tr(-1), Rcoin: tr(coin),
      R1h: s1 ? tr(s1) : null, R50: s4b ? tr(s4b) : null, R15: tr(s4, 1.5) });
    nE++;
  }
  process.stderr.write(`${s} ${nE} · `);
}
process.stderr.write(`\n${EV.length} touches\n`);
/* ---------- comptes ---------- */
const nn = (v) => v !== null && v !== undefined && Number.isFinite(v), mean = (a) => { const z = a.filter(nn); return z.length ? z.reduce((x, y) => x + y, 0) / z.length : NaN; };
const week = (t) => Math.floor((t - 345600) / 604800);
function tW(Z, f) { const W = new Map(); Z.forEach(e => { const v = f(e); if (nn(v)) W.set(week(e.t), (W.get(week(e.t)) || 0) + v); }); const z = [...W.values()]; if (z.length < 5) return NaN; const mu = mean(z), sd = Math.sqrt(z.reduce((a, y) => a + (y - mu) ** 2, 0) / (z.length - 1)); return sd ? mu / sd * Math.sqrt(z.length) : NaN; }
const f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—', pc = (x) => nn(x) ? Math.round(100 * x) + ' %' : '—';
const sel = (e) => e.t < VAL, val = (e) => e.t >= VAL && !e.seen;
const P = [], o = (x) => P.push(x);
const row = (nm, Z, f) => `| ${nm} | ${Z.filter(e => nn(f(e))).length} | ${pc(Z.filter(e => f(e) > 0).length / Z.filter(e => nn(f(e))).length)} | **${f2(mean(Z.map(f)))}** | ${f2(tW(Z, f))} |`;
const HEAD = '| Groupe | Trades | Gagnants | R moyen | t hebdo |\n|---|---|---|---|---|';
o('# Règle « suivre la 4h » sur les touches de la bande basse en 15 min — résultat\n');
o('Protocole figé avant le premier calcul : `REGLE_4H_15M_PROTOCOLE.md`. Script : `study/regle_4h_15m.js`. Bougies 5 min Binance, top 30 de chaque année, premières touches, entrée au marché au prix de contact, stop et objectif ±2,5 ATR, 24 h, frais OKX.\n');
for (const [nm, f] of [['Sélection 2020-2023', sel], ['Validation 2024-2025 (sans les 200 cas des tests à l\'aveugle)', val]]) {
  const Z = EV.filter(f); o(`## ${nm}\n`); o(HEAD);
  o(row('**Règle : suivre la 4h (EMA 200)**', Z, e => e.R));
  o(row('— dont achats (4h au-dessus)', Z.filter(e => e.s4 > 0), e => e.R));
  o(row('— dont ventes (4h en dessous)', Z.filter(e => e.s4 < 0), e => e.R));
  o(row('Témoin : pile ou face', Z, e => e.Rcoin));
  o(row('Témoin : toujours acheter', Z, e => e.Rlong));
  o(row('Témoin : toujours vendre', Z, e => e.Rshort));
  o(row('Témoin : règle inversée', Z, e => e.Rinv));
  o(row('Variante : sens de la 1h (EMA 200)', Z, e => e.R1h));
  o(row('Variante : 4h EMA 50', Z, e => e.R50));
  o(row('Variante : stop et objectif ±1,5 ATR', Z, e => e.R15));
  o(`\nBon sens annoncé (objectif touché avant le stop) : ${pc(Z.filter(e => e.why === 'objectif').length / Z.length)} ; stop d'abord : ${pc(Z.filter(e => e.why === 'stop').length / Z.length)} ; sortie à 24 h : ${pc(Z.filter(e => e.why === '24 h').length / Z.length)}.\n`);
}
const H = EV.filter(e => sel(e) || val(e));
o('## Année par année (règle, 2020-2025)\n'); o('| Année | Trades | R moyen | Achats | Ventes | Toujours acheter | Toujours vendre |\n|---|---|---|---|---|---|---|');
for (let y = 2020; y <= 2025; y++) { const Z = H.filter(e => new Date(e.t * 1000).getUTCFullYear() === y); o(`| ${y} | ${Z.length} | ${f2(mean(Z.map(e => e.R)))} | ${f2(mean(Z.filter(e => e.s4 > 0).map(e => e.R)))} | ${f2(mean(Z.filter(e => e.s4 < 0).map(e => e.R)))} | ${f2(mean(Z.map(e => e.Rlong)))} | ${f2(mean(Z.map(e => e.Rshort)))} |`); }
const semP = [...Array(12).keys()].filter(k => { const y = 2020 + (k >> 1), a = Date.UTC(y, (k & 1) * 6, 1) / 1000, b = Date.UTC(y, (k & 1) * 6 + 6, 1) / 1000; return H.filter(e => e.t >= a && e.t < b).reduce((s, e) => s + e.R, 0) > 0; }).length;
const g = {}; H.forEach(e => g[e.s] = (g[e.s] || 0) + e.R); const tot = H.reduce((a, e) => a + e.R, 0), top = tot > 0 ? Math.max(...Object.values(g)) / tot : NaN;
o(`\nSemestres positifs : **${semP} sur 12**. Total 2020-2025 : ${tot.toFixed(0)} R.\n`);
const S = EV.filter(sel), V = EV.filter(val), mS = mean(S.map(e => e.R));
const C = [['Sélection : R > 0 et t hebdo ≥ 2', mS > 0 && tW(S, e => e.R) >= 2],
  ['Sélection : ≥ 0,1 R de mieux que « toujours acheter » et « toujours vendre »', mS - Math.max(mean(S.map(e => e.Rlong)), mean(S.map(e => e.Rshort))) >= 0.1],
  ['Sélection : achats et ventes positifs séparément', mean(S.filter(e => e.s4 > 0).map(e => e.R)) > 0 && mean(S.filter(e => e.s4 < 0).map(e => e.R)) > 0],
  ['Sélection : ≥ 300 trades', S.length >= 300], ['Validation : R > 0 et t hebdo ≥ 2', mean(V.map(e => e.R)) > 0 && tW(V, e => e.R) >= 2],
  ['≥ 9 semestres positifs sur 12', semP >= 9], ['Aucune crypto > 30 % du gain', top <= 0.3]];
o('## Critères du protocole\n'); o('| Critère | Résultat |\n|---|---|'); C.forEach(([k, v]) => o(`| ${k} | ${v ? 'oui' : '**non**'} |`));
o(`\n**Verdict : ${C.every(c => c[1]) ? 'la règle passe ; test final 2026 à faire, une seule fois' : 'la règle est rejetée'}.**`);
fs.writeFileSync(OUT, P.join('\n') + '\n'); console.log(P.join('\n'));
