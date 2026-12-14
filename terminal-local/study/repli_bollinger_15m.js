/* Repli sur la moyenne de Bollinger après un rejet de la bande haute, version « tout en Bollinger » (15 min).
   Protocole : docs/REPLI_BOLLINGER_15M_PROTOCOLE.md (figé avant le premier calcul). Copie de study/repli_moyenne_15m.js ; seule la tendance change (Bollinger longue 1040 × 2,9 au lieu des EMA).
   Achat limite à la moyenne (SMA 20) de la bougie 15 min précédente, exécution vérifiée en 5 min ; stop 1,5 ATR, objectif au plus haut du rejet, 8 h max.
   Usage : node study/repli_bollinger_15m.js <dossier CSV 5m> <rapport.md> */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), U = require('./univers_top100.json');
const [DIR, OUT] = process.argv.slice(2);
const T0 = Date.UTC(2020, 0, 1) / 1000, T1 = Date.UTC(2026, 0, 1) / 1000, VAL = Date.UTC(2024, 0, 1) / 1000;
const MAKER = 0.0008, TAKER = 0.001, slip = (rk) => rk <= 10 ? 0.0001 : 0.0003, LOOK = 20, HOLD = 96, COOL = 32;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
function agg(m5, sec) { const q = { t: [], o: [], h: [], l: [], c: [], j: [] };
  for (let k = 0; k < m5.n; k++) { const b = m5.t[k] - m5.t[k] % sec, z = q.t.length - 1;
    if (z < 0 || q.t[z] !== b) { q.t.push(b); q.o.push(m5.o[k]); q.h.push(m5.h[k]); q.l.push(m5.l[k]); q.c.push(m5.c[k]); q.j.push(k); }
    else { q.h[z] = Math.max(q.h[z], m5.h[k]); q.l[z] = Math.min(q.l[z], m5.l[k]); q.c[z] = m5.c[k]; } }
  q.n = q.t.length; q.idx = new Map(q.t.map((x, i) => [x, i])); return q; }
/* Bollinger longue en somme glissante (IND.bbands est en O(n × période), trop lent pour 1040) ; même définition (écart-type population) */
function fastBB(c, p, k) { const n = c.length, mid = new Array(n).fill(null), up = new Array(n).fill(null); let s = 0, s2 = 0;
  for (let i = 0; i < n; i++) { s += c[i]; s2 += c[i] * c[i]; if (i >= p) { s -= c[i - p]; s2 -= c[i - p] * c[i - p]; }
    if (i >= p - 1) { const m = s / p, v = Math.max(0, s2 / p - m * m); mid[i] = m; up[i] = m + k * Math.sqrt(v); } } return { mid, up }; }
function load(sym) {
  const f = path.join(DIR, sym + '-5m.csv'); if (!fs.existsSync(f)) return null;
  const r = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0);
  const m5 = { t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]) }; m5.n = m5.t.length;
  const q = agg(m5, 900); q.A = IND.atr(q.h, q.l, q.c, 14); q.B = IND.bbands(q.c, 20, 2); q.BL = fastBB(q.c, 1040, 2.9);
  const h4 = agg(m5, 14400); h4.e200 = IND.ema(h4.c, 200); return { m5, q, h4 };
}
/* sortie : entrée E exécutée dans la bougie 5 min jf ; stop S, objectif T ; renvoie R net et brut */
function exit(m5, jf, E, S, T, rk) {
  const end = Math.min(m5.n - 1, jf + HOLD); let x = null, fo = TAKER + slip(rk), why = '8 h';
  if (m5.l[jf] <= S) { x = Math.min(S, E); why = 'stop'; }
  else for (let j = jf + 1; j <= end; j++) { if (m5.l[j] <= S) { x = Math.min(S, m5.o[j]); why = 'stop'; break; } if (m5.h[j] >= T) { x = T; fo = MAKER; why = 'objectif'; break; } }
  if (x === null) x = m5.c[end];
  const risk = (E - S) / E; return { R: ((x / E - 1) - MAKER - fo) / risk, Rb: (x / E - 1) / risk, why };
}
const SETUPS = ['main', 'noRej', 'noTrend', 'slope20', 'breakout'];
const EV = [];
const syms = Array.from(new Set(['BTCUSDT'].concat(...['2020', '2021', '2022', '2023', '2024', '2025'].map(y => U[y].slice(0, 30)))));
for (const s of syms) {
  const D = load(s); if (!D) continue; const { m5, q, h4 } = D; let cnt = 0;
  let touch = -1, lowSince = false; const used = {}; SETUPS.forEach(k => used[k] = -1e9);
  for (let k = 300; k < q.n - 40; k++) {
    const p = k - 1;   // bougie close au moment de placer l'ordre
    if (q.h[p] >= q.B.up[p]) { touch = p; lowSince = false; }
    if (q.l[p] <= q.B.lo[p]) lowSince = true;
    const t = q.t[k]; if (t < T0 || t >= T1) continue; const rk = rankOf(s, t); if (!rk || rk > 30) continue; const A = q.A[p]; if (!(A > 0)) continue;
    const trend = q.BL.mid[p] > 0 && q.c[p] > q.BL.mid[p] && q.BL.mid[p] > q.BL.mid[p - 96];
    const slope = q.B.mid[p] > q.B.mid[p - 10];
    let brk = false; for (let z = p - 95; z <= p; z++) if (q.BL.up[z] > 0 && q.c[z] > q.BL.up[z]) { brk = true; break; }
    const above = q.c[p] < q.B.up[p] && q.c[p] > q.B.mid[p];
    const rej = touch >= 0 && p - touch < LOOK && !lowSince && above;
    const tb = touch, rng = tb >= 0 ? q.h[tb] - q.l[tb] : 0, wick = rng > 0 ? (q.h[tb] - Math.max(q.o[tb], q.c[tb])) / rng : 0;
    const rejC = rej && q.c[tb] < q.B.up[tb] && wick >= 0.4;
    const j4 = h4.idx.get(t - t % 14400 - 14400), t4 = j4 !== undefined && h4.e200[j4] > 0 && h4.c[j4] > h4.e200[j4];
    let Hrej = -Infinity; if (touch >= 0) for (let z = touch; z <= p; z++) Hrej = Math.max(Hrej, q.h[z]);
    let H20 = -Infinity; for (let z = p - LOOK + 1; z <= p; z++) H20 = Math.max(H20, q.h[z]);
    const act = { main: trend && rej && used.main < touch, noRej: trend && above && k - used.noRej > COOL, noTrend: rej && used.noTrend < touch,
      slope20: slope && rej && used.slope20 < touch, breakout: brk && rej && used.breakout < touch };
    if (!SETUPS.some(x => act[x])) continue;
    const L = q.B.mid[p]; let jf = -1, E = NaN;
    for (let z = 0; z < 3; z++) { const j = q.j[k] + z; if (j >= m5.n || m5.t[j] >= t + 900) break; if (m5.l[j] < L) { jf = j; E = Math.min(L, m5.o[j]); break; } }
    if (jf < 0) continue;
    for (const x of SETUPS) { if (!act[x]) continue;
      used[x] = x === 'noRej' ? k : touch;
      const Ht = x === 'noRej' ? H20 : Hrej; if (!(Ht > E)) continue;
      const e = { s, t, rk, set: x };
      e.main = exit(m5, jf, E, E - 1.5 * A, Ht, rk);
      if (x === 'main') { e.s2 = exit(m5, jf, E, E - 2 * A, Ht, rk); }
      EV.push(e); cnt++; }
  }
  process.stderr.write(`${s} ${cnt} · `);
}
process.stderr.write(`\n${EV.length} trades (tous groupes)\n`);
/* ---------- comptes ---------- */
const nn = (v) => v !== null && v !== undefined && Number.isFinite(v), mean = (a) => { const z = a.filter(nn); return z.length ? z.reduce((x, y) => x + y, 0) / z.length : NaN; };
const week = (t) => Math.floor((t - 345600) / 604800);
function tW(Z, f) { const W = new Map(); Z.forEach(e => { const v = f(e); if (nn(v)) W.set(week(e.t), (W.get(week(e.t)) || 0) + v); }); const z = [...W.values()]; if (z.length < 5) return NaN; const mu = mean(z), sd = Math.sqrt(z.reduce((a, y) => a + (y - mu) ** 2, 0) / (z.length - 1)); return sd ? mu / sd * Math.sqrt(z.length) : NaN; }
const f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—', pc = (x) => nn(x) ? Math.round(100 * x) + ' %' : '—';
const sel = (e) => e.t < VAL, val = (e) => e.t >= VAL;
const row = (nm, Z, g) => { const z = Z.filter(e => e[g]); return `| ${nm} | ${z.length} | ${pc(z.filter(e => e[g].why === 'objectif').length / z.length)} | ${pc(z.filter(e => e[g].R > 0).length / z.length)} | ${f2(mean(z.map(e => e[g].Rb)))} | **${f2(mean(z.map(e => e[g].R)))}** | ${f2(tW(z, e => e[g].R))} |`; };
const HEAD = '| Groupe | Trades | Objectif atteint | Gagnants | R avant frais | **R après frais** | t hebdo |\n|---|---|---|---|---|---|---|';
const P = [], o = (x) => P.push(x);
o('# Repli sur la moyenne après un rejet de la bande haute, version « tout en Bollinger » (15 min) — résultat\n');
o('Protocole figé avant le premier calcul : `REPLI_BOLLINGER_15M_PROTOCOLE.md`. Script : `study/repli_bollinger_15m.js`. Tendance : clôture au-dessus de la moyenne de la Bollinger longue 1040 × 2,9 (~11 jours), qui monte sur 24 h. Bougies 5 min Binance, top 30 de chaque année. Achat limite à la moyenne de Bollinger 20 × 2 ; règle principale : stop 1,5 ATR, objectif au plus haut du rejet, 8 h max, frais OKX (entrée et objectif en limite 0,08 %, stop au marché).\n');
for (const [nm, f] of [['Sélection 2020-2023', sel], ['Validation 2024-2025', val]]) {
  const Z = EV.filter(f), by = (x) => Z.filter(e => e.set === x); o(`## ${nm}\n`); o(HEAD);
  o(row('**Règle : tendance Bollinger longue + rejet de la bande haute + repli à la moyenne**', by('main'), 'main'));
  o(row('Témoin : repli à la moyenne en tendance Bollinger, sans rejet', by('noRej'), 'main'));
  o(row('Témoin : même règle sans tendance', by('noTrend'), 'main'));
  o(row('Variante : tendance = moyenne 20 qui monte', by('slope20'), 'main'));
  o(row('Variante : après une cassure de la bande haute longue (signal du bot) dans les 24 h', by('breakout'), 'main'));
  o(row('Variante sortie : stop 2 ATR', by('main'), 's2'));
  o('');
}
const M = EV.filter(e => e.set === 'main');
o('## Année par année (règle principale)\n'); o('| Année | Trades | R avant frais | R après frais | Témoin sans rejet |\n|---|---|---|---|---|');
for (let y = 2020; y <= 2025; y++) { const yy = (e) => new Date(e.t * 1000).getUTCFullYear() === y, Z = M.filter(yy), C = EV.filter(e => e.set === 'noRej' && yy(e)); o(`| ${y} | ${Z.length} | ${f2(mean(Z.map(e => e.main.Rb)))} | ${f2(mean(Z.map(e => e.main.R)))} | ${f2(mean(C.map(e => e.main.R)))} |`); }
const semP = [...Array(12).keys()].filter(k => { const y = 2020 + (k >> 1), a = Date.UTC(y, (k & 1) * 6, 1) / 1000, b = Date.UTC(y, (k & 1) * 6 + 6, 1) / 1000; return M.filter(e => e.t >= a && e.t < b).reduce((s, e) => s + e.main.R, 0) > 0; }).length;
const g = {}; M.forEach(e => g[e.s] = (g[e.s] || 0) + e.main.R); const tot = M.reduce((a, e) => a + e.main.R, 0), top = tot > 0 ? Math.max(...Object.values(g)) / tot : NaN;
o(`\nSemestres positifs : **${semP} sur 12**. Total 2020-2025 : ${tot.toFixed(0)} R sur ${M.length} trades.\n`);
const S = M.filter(sel), V = M.filter(val), C0 = EV.filter(e => e.set === 'noRej' && sel(e)), mS = mean(S.map(e => e.main.R));
const Cr = [['Sélection : R > 0 et t hebdo ≥ 2', mS > 0 && tW(S, e => e.main.R) >= 2], ['Sélection : ≥ 0,1 R de mieux que le témoin sans rejet', mS - mean(C0.map(e => e.main.R)) >= 0.1],
  ['Sélection : ≥ 300 trades', S.length >= 300], ['Validation : R > 0 et t hebdo ≥ 2', mean(V.map(e => e.main.R)) > 0 && tW(V, e => e.main.R) >= 2], ['≥ 9 semestres positifs sur 12', semP >= 9], ['Aucune crypto > 30 % du gain', top <= 0.3]];
o('## Critères du protocole\n'); o('| Critère | Résultat |\n|---|---|'); Cr.forEach(([k, v]) => o(`| ${k} | ${v ? 'oui' : '**non**'} |`));
o(`\n**Verdict : ${Cr.every(c => c[1]) ? 'la règle passe ; test final 2026 à faire, une seule fois' : 'la règle est rejetée'}.**`);
fs.writeFileSync(OUT, P.join('\n') + '\n'); console.log(P.join('\n'));
