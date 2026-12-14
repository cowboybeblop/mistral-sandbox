/* Purge éclair sur la bande basse en 15 min — protocole : docs/PURGE_ECLAIR_15M_PROTOCOLE.md (figé avant le premier calcul).
   Bougies 5 min → 15 min. Pour chaque première touche (top 30), prix de contact x* (bande recalculée avec le prix du moment),
   bougie 5 min du contact, chute depuis l'ouverture ; trade fixé : achat limite x* − 0,5 ATR (2 h), stop −2,5 ATR, objectif +2,5 ATR, 8 h.
   Usage : node study/purge_eclair_15m.js <dossier CSV 5m> <cas du test à l'aveugle n° 1 (json scellé, déjà révélé)> <rapport.md> */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), U = require('./univers_top100.json');
const [DIR, BLIND, OUT] = process.argv.slice(2);
const T0 = Date.UTC(2020, 0, 1) / 1000, T1 = Date.UTC(2026, 0, 1) / 1000, VAL = Date.UTC(2024, 0, 1) / 1000;
const MAKER = 0.0008, TAKER = 0.001, slip = (rk) => rk <= 10 ? 0.0001 : 0.0003;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const seen = JSON.parse(fs.readFileSync(BLIND, 'utf8')).map(e => ({ sym: e.sym, t: e.tTouch }));
const isSeen = (sym, t) => seen.some(e => e.sym === sym && Math.abs(e.t - t) < 3 * 86400);
const loBand = (prev, x) => { const a = prev.concat([x]), mu = a.reduce((s, y) => s + y, 0) / 20, sd = Math.sqrt(a.reduce((s, y) => s + (y - mu) ** 2, 0) / 20); return mu - 2 * sd; };
function load(sym) {
  const f = path.join(DIR, sym + '-5m.csv'); if (!fs.existsSync(f)) return null;
  const r = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0);
  const m5 = { t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]) }; m5.n = m5.t.length;
  const q = { t: [], o: [], h: [], l: [], c: [], j: [] };   // 15 min ; j = index de la 1re bougie 5 min
  for (let k = 0; k < m5.n; k++) { const b = m5.t[k] - m5.t[k] % 900, z = q.t.length - 1;
    if (z < 0 || q.t[z] !== b) { q.t.push(b); q.o.push(m5.o[k]); q.h.push(m5.h[k]); q.l.push(m5.l[k]); q.c.push(m5.c[k]); q.j.push(k); }
    else { q.h[z] = Math.max(q.h[z], m5.h[k]); q.l[z] = Math.min(q.l[z], m5.l[k]); q.c[z] = m5.c[k]; } }
  q.n = q.t.length; q.A = IND.atr(q.h, q.l, q.c, 14); q.B = IND.bbands(q.c, 20, 2); return { m5, q };
}
/* BTC : la dernière bougie 15 min close a-t-elle touché sa bande basse ? */
const BTC = load('BTCUSDT'), btcTouch = new Map(); BTC.q.t.forEach((t, i) => btcTouch.set(t, BTC.q.l[i] <= BTC.q.B.lo[i]));
function trade(m5, j0, x, A, rk, off) {   // off : décalage de l'entrée en ATR ; renvoie R ou null si non exécuté
  const L = x + off * A, st = x - 2.5 * A, ob = x + 2.5 * A, end = Math.min(m5.n - 1, j0 + 96); let jf = -1;
  for (let j = j0; j <= Math.min(end, j0 + 24); j++) if (m5.l[j] < L) { jf = j; break; }
  if (jf < 0) return null;
  let xo = null, fo = TAKER + slip(rk);
  for (let j = jf + 1; j <= end; j++) { if (m5.l[j] <= st) { xo = Math.min(st, m5.o[j]); break; } if (m5.h[j] >= ob) { xo = ob; fo = MAKER; break; } }
  if (xo === null) xo = m5.c[end];
  return ((xo / L - 1) - MAKER - fo) / ((L - st) / L);
}
function scen(m5, j0, x, A) { for (let j = j0 + 1; j <= Math.min(m5.n - 1, j0 + 48); j++) { const u = m5.h[j] >= x + 2.5 * A, d = m5.l[j] <= x - 2.5 * A; if (u && d) return 'ambigu'; if (u) return 'hausse'; if (d) return 'baisse'; } return 'median'; }
const EV = [];
const syms = Array.from(new Set(['BTCUSDT'].concat(...['2020', '2021', '2022', '2023', '2024', '2025'].map(y => U[y].slice(0, 30)))));
for (const s of syms) {
  const D = s === 'BTCUSDT' ? BTC : load(s); if (!D) { process.stderr.write(`(${s} absent) `); continue; }
  const { m5, q } = D; let nE = 0;
  for (let i = 300; i < q.n - 40; i++) {
    const t = q.t[i]; if (t < T0 || t >= T1) continue; const rk = rankOf(s, t); if (!rk || rk > 30) continue; const A = q.A[i - 1]; if (!(A > 0)) continue;
    let first = true; for (let z = i - 10; z < i; z++) if (q.l[z] <= q.B.lo[z]) { first = false; break; } if (!first) continue;
    const prev = q.c.slice(i - 19, i); let x = q.c[i - 1]; for (let k = 0; k < 60; k++) x = loBand(prev, x);
    let k0 = -1; for (let k = 0; k < 3; k++) { const j = q.j[i] + k; if (j < m5.n && m5.t[j] < t + 900 && m5.l[j] <= x) { k0 = k; break; } }
    if (k0 < 0) continue;
    const j0 = q.j[i] + k0, drop = (q.o[i] - x) / A, calm = s === 'BTCUSDT' ? true : btcTouch.has(t - 900) ? !btcTouch.get(t - 900) : null;
    EV.push({ s, t, rk, k0, drop, calm, seen: isSeen(s, t), R: trade(m5, j0, x, A, rk, -0.5), sc: scen(m5, j0, x, A) }); nE++;
  }
  process.stderr.write(`${s} ${nE} · `);
}
process.stderr.write(`\n${EV.length} contacts\n`);
/* ---------- comptes ---------- */
const nn = (v) => v !== null && v !== undefined && Number.isFinite(v), mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const week = (t) => Math.floor((t - 345600) / 604800);
function tW(Z) { const W = new Map(); Z.forEach(e => W.set(week(e.t), (W.get(week(e.t)) || 0) + e.R)); const z = [...W.values()]; if (z.length < 5) return NaN; const mu = mean(z), sd = Math.sqrt(z.reduce((a, y) => a + (y - mu) ** 2, 0) / (z.length - 1)); return sd ? mu / sd * Math.sqrt(z.length) : NaN; }
const f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—';
function stats(Z0) { const Z = Z0.filter(e => nn(e.R)); const pos = Z.filter(e => e.R > 0).length, g = {}; Z.forEach(e => g[e.s] = (g[e.s] || 0) + e.R);
  const tot = Z.reduce((a, e) => a + e.R, 0), best = Object.entries(g).sort((a, b) => b[1] - a[1])[0];
  return { n: Z0.length, f: Z.length, win: Z.length ? pos / Z.length : NaN, R: mean(Z.map(e => e.R)), t: tW(Z), tot, hz: Z0.length ? Z0.filter(e => e.sc === 'hausse').length / Z0.length : NaN, top: best && tot > 0 ? best[0].replace('USDT', '') + ' ' + Math.round(100 * best[1] / tot) + ' %' : '—' }; }
const row = (nm, Z) => { const x = stats(Z); return `| ${nm} | ${x.n} | ${x.f} | ${Math.round(100 * x.win)} % | **${f2(x.R)}** | ${f2(x.t)} | ${x.tot.toFixed(1)} | ${Math.round(100 * x.hz)} % | ${x.top} |`; };
const HEAD = '| Groupe | Contacts | Trades exécutés | Gagnants | R moyen | t hebdo | Total R | Scénario « hausse » 4 h | Plus grosse part du gain |\n|---|---|---|---|---|---|---|---|---|';
const flash = (e, thr, win) => e.k0 <= win && e.drop >= thr, sel = (e) => e.t < VAL, val = (e) => e.t >= VAL && !e.seen;
const P = [], o = (s) => P.push(s);
o('# Purge éclair sur la bande basse en 15 min — résultat\n');
o('Protocole figé avant le premier calcul : `PURGE_ECLAIR_15M_PROTOCOLE.md`. Script : `study/purge_eclair_15m.js`. Bougies 5 min Binance, top 30 de chaque année, premières touches avec prix de contact recalculé. Trade : achat limite à x* − 0,5 ATR, stop −2,5 ATR, objectif +2,5 ATR, 8 h, frais OKX.\n');
for (const [nm, f] of [['Sélection 2020-2023', sel], ['Validation 2024-2025 (sans les 100 cas vus)', val]]) {
  const Z = EV.filter(f); o(`## ${nm}\n`); o(HEAD);
  o(row('**Purge éclair, BTC calme (l\'hypothèse)**', Z.filter(e => flash(e, 1.7, 1) && e.calm === true)));
  o(row('Purge éclair, BTC touche aussi (témoin)', Z.filter(e => flash(e, 1.7, 1) && e.calm === false)));
  o(row('Autres premières touches (témoin)', Z.filter(e => !flash(e, 1.7, 1))));
  o(row('Variante : chute ≥ 1,5 ATR', Z.filter(e => flash(e, 1.5, 1) && e.calm === true)));
  o(row('Variante : chute ≥ 2,0 ATR', Z.filter(e => flash(e, 2.0, 1) && e.calm === true)));
  o(row('Variante : en 5 minutes', Z.filter(e => flash(e, 1.7, 0) && e.calm === true)));
  o(row('Variante : en 15 minutes', Z.filter(e => flash(e, 1.7, 2) && e.calm === true)));
  o('');
}
const H = EV.filter(e => flash(e, 1.7, 1) && e.calm === true && nn(e.R) && (sel(e) || val(e)));
o('## Année par année et semestres (hypothèse, 2020-2025)\n');
o('| Année | Trades | R moyen | Total R |\n|---|---|---|---|');
for (let y = 2020; y <= 2025; y++) { const Z = H.filter(e => new Date(e.t * 1000).getUTCFullYear() === y); o(`| ${y} | ${Z.length} | ${f2(mean(Z.map(e => e.R)))} | ${Z.reduce((a, e) => a + e.R, 0).toFixed(1)} |`); }
const semP = [...Array(12).keys()].filter(k => { const y = 2020 + (k >> 1), a = Date.UTC(y, (k & 1) * 6, 1) / 1000, b = Date.UTC(y, (k & 1) * 6 + 6, 1) / 1000; return H.filter(e => e.t >= a && e.t < b).reduce((s, e) => s + e.R, 0) > 0; }).length;
o(`\nSemestres positifs : **${semP} sur 12**.\n`);
const S1 = stats(EV.filter(e => sel(e) && flash(e, 1.7, 1) && e.calm === true)), S0 = stats(EV.filter(e => sel(e) && !flash(e, 1.7, 1))), V1 = stats(EV.filter(e => val(e) && flash(e, 1.7, 1) && e.calm === true));
const g = {}; H.forEach(e => g[e.s] = (g[e.s] || 0) + e.R); const totH = H.reduce((a, e) => a + e.R, 0), topShare = totH > 0 ? Math.max(...Object.values(g)) / totH : NaN;
const C = [['Sélection : R > 0 et t hebdo ≥ 2', S1.R > 0 && S1.t >= 2], ['Sélection : ≥ 0,1 R de mieux que les autres touches', S1.R - S0.R >= 0.1], ['Sélection : ≥ 200 trades exécutés', S1.f >= 200],
  ['Validation : R > 0 et t hebdo ≥ 2', V1.R > 0 && V1.t >= 2], ['Aucune crypto > 30 % du gain (2020-2025)', topShare <= 0.3], ['≥ 9 semestres positifs sur 12', semP >= 9]];
o('## Critères du protocole\n'); o('| Critère | Résultat |\n|---|---|'); C.forEach(([k, v]) => o(`| ${k} | ${v ? 'oui' : '**non**'} |`));
o(`\n**Verdict : ${C.every(c => c[1]) ? 'l\'hypothèse passe ; test final 2026 à faire, une seule fois' : 'l\'hypothèse est rejetée'}.**`);
fs.writeFileSync(OUT, P.join('\n') + '\n'); console.log(P.join('\n'));
