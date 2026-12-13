/* Étude 15 minutes — contre-épreuves demandées par la critique (agent critique-bot-trading) AVANT de figer les règles de la phase 2.
   Toujours 2020-2023 et top 30 seulement. Les t sont calculés sur des moyennes HEBDOMADAIRES (les cryptos bougent ensemble et les fenêtres se chevauchent).
   C1 — T1 (bougie forte dans la double tendance) : en % et en R du stop prévu (autre extrême de la bougie), par année, par sens, sans LUNA/LUNC.
   C2 — A1 (ABCD confirmé dans le sens de la tendance 4h) : écart à un placebo APPARIÉ sur la taille de CD (quintiles de |CD| / ATR), t hebdomadaire de l'écart.
   C3 — P1 (nouvel extrême de 20 bougies + reprise + tendance 4h) : avec figure de chandelier dans le sens contre sans figure, à +16 et +64 bougies.
   Usage : node study/m15_contre_epreuves.js <dossier 15m> <dossier docs> */
'use strict';
const fs = require('fs'), path = require('path'), IND = require('../app/indicators.js'), ZC = require('../app/zones_calc.js'), U = require('./univers_top100.json');
const [DIR, DOCS] = process.argv.slice(2), nn = (v) => v !== null && v !== undefined && Number.isFinite(v);
const Y0 = Date.UTC(2020, 0, 1) / 1000, Y1 = Date.UTC(2024, 0, 1) / 1000, slip = (rk) => rk <= 10 ? 0.0001 : 0.0003, TAKER = 0.001;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 ? 0 : r + 1; };
const C1 = [], C2 = { abcd: [], plac: [] }, C3 = [];
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('-15m.csv'))) {
  const sym = f.split('-')[0], rows = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[0] >= Date.UTC(2019, 5, 1) / 1000 && x[0] < Date.UTC(2024, 1, 1) / 1000 && x[4] > 0);
  if (rows.length < 5000 || !rows.some(x => x[0] >= Y0 && x[0] < Y1 && rankOf(sym, x[0]) && rankOf(sym, x[0]) <= 30)) continue;
  const t = rows.map(x => x[0]), o = rows.map(x => x[1]), h = rows.map(x => x[2]), l = rows.map(x => x[3]), c = rows.map(x => x[4]), n = c.length, A = IND.atr(h, l, c, 14), e200 = IND.ema(c, 200);
  const T4 = [], C4 = []; for (let i = 0; i < n; i++) { const b = t[i] - t[i] % 14400; if (!T4.length || T4[T4.length - 1] !== b) { T4.push(b); C4.push(c[i]); } else C4[C4.length - 1] = c[i]; }
  const E4 = IND.ema(C4, 200), ix4 = new Map(T4.map((x, i) => [x, i])), tr4 = t.map(ti => { const j = ix4.get(ti + 900 - (ti + 900) % 14400 - 14400); return j === undefined || j < 200 ? 0 : Math.sign(C4[j] - E4[j]); });
  const pat = new Map(); IND.patterns(rows.map(x => ({ open: x[1], high: x[2], low: x[3], close: x[4] }))).forEach(p => { if (p.dir) (pat.get(p.i) || pat.set(p.i, new Set()).get(p.i)).add(p.dir); });
  const ok = (i) => t[i] >= Y0 && t[i] < Y1 && (() => { const r = rankOf(sym, t[i]); return r && r <= 30; })(), wk = (i) => Math.floor((t[i] - 4 * 86400) / (7 * 86400));
  for (let i = 300; i < n - 65; i++) { if (!ok(i)) continue; const rk = rankOf(sym, t[i]), fee = 2 * (TAKER + slip(rk));
    // C1
    const a = A[i - 1], body = c[i] - o[i], s = Math.sign(body) || 1;
    if (nn(a) && Math.abs(body) >= 3 * a && Math.abs(body) <= 6 * a && (s > 0 ? h[i] - c[i] : c[i] - l[i]) < 0.1 * (h[i] - l[i]) && s * (c[i] - e200[i]) > 0 && tr4[i] === s) {
      let ext = s > 0 ? -Infinity : Infinity; for (let q = i - 20; q < i; q++) ext = s > 0 ? Math.max(ext, h[q]) : Math.min(ext, l[q]);
      if (s * (c[i] - ext) > 0) { const stopD = Math.abs(c[i] - (s > 0 ? l[i] : h[i])) / c[i], p64 = s * (c[i + 64] / c[i] - 1), p16 = s * (c[i + 16] / c[i] - 1);
        C1.push({ sym, y: new Date(t[i] * 1000).getUTCFullYear(), s, wk: wk(i), p16: p16 - fee, p64: p64 - fee, R64: (p64 - fee) / stopD, stopD, fee }); } }
    // C3
    for (const s2 of [1, -1]) { let ext = s2 > 0 ? Infinity : -Infinity; for (let q = i - 20; q < i; q++) ext = s2 > 0 ? Math.min(ext, l[q]) : Math.max(ext, h[q]);
      if (!(s2 * (ext - (s2 > 0 ? l[i] : h[i])) > 0 && s2 * (c[i] - ext) > 0 && tr4[i] === s2)) continue; const a1 = A[i - 1]; if (!nn(a1)) continue;
      C3.push({ fig: !!(pat.get(i) && pat.get(i).has(s2)), wk: wk(i), y: new Date(t[i] * 1000).getUTCFullYear(), f16: s2 * (c[i + 16] - c[i]) / a1, f64: s2 * (c[i + 64] - c[i]) / a1 }); }
  }
  // C2 : ABCD confirmé (ZigZag 3 ATR, tolérance 10 %) dans le sens de la tendance 4h, contre placebo de même structure (non-ABCD), apparié sur |CD| / ATR
  const P = IND.zigzag(h, l, A.map(x => nn(x) ? 3 * x : null)).filter(p => !p.pending).map(p => ({ i: p.i, price: p.price, conf: p.conf })), K = new Set(ZC.detectABCD(P, 0.10).map(w => w.k));
  for (let k = 0; k + 3 < P.length; k++) { const s = Math.sign(P[k + 1].price - P[k].price); if (s * (P[k + 2].price - P[k].price) <= 0) continue; const D = P[k + 3], i = D.conf; if (!nn(i) || i + 64 >= n || !ok(i) || tr4[i] !== -s) continue;
    (K.has(k) ? C2.abcd : C2.plac).push({ cd: Math.abs(D.price - P[k + 2].price) / A[i], f64: -s * (c[i + 64] - c[i]) / A[i - 1], wk: wk(i) }); }
  process.stdout.write(sym + ' ');
}
/* ---------- statistiques ---------- */
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, f2 = (x, d = 2) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(d) : '—', pc = (x, d = 2) => nn(x) ? (x >= 0 ? '+' : '') + (x * 100).toFixed(d) + ' %' : '—';
function tWeek(Z, key) { const W = new Map(); Z.forEach(z => { const a = W.get(z.wk) || W.set(z.wk, []).get(z.wk); a.push(z[key]); }); const m = [...W.values()].map(a => mean(a)); if (m.length < 3) return null; const mu = mean(m), sd = Math.sqrt(m.reduce((x, y) => x + (y - mu) ** 2, 0) / (m.length - 1)); return sd ? mu / sd * Math.sqrt(m.length) : null; }
function tNaive(Z, key) { const a = Z.map(z => z[key]); const mu = mean(a), sd = Math.sqrt(a.reduce((x, y) => x + (y - mu) ** 2, 0) / (a.length - 1)); return mu / sd * Math.sqrt(a.length); }
const out = [], P_ = (x) => out.push(x);
P_('# Étude 15 minutes — contre-épreuves demandées par la critique (2020-2023, avant de figer les règles)\n');
P_('Script : `study/m15_contre_epreuves.js`. La critique (agent `critique-bot-trading`) a relevé que les t de la phase 1 supposent des cas indépendants, alors que les cryptos bougent ensemble et que les fenêtres se chevauchent. Ici, **t hebdo** = t calculé sur les moyennes de chaque semaine (beaucoup plus prudent), à côté du t naïf. Les résultats sont nets de frais (aller-retour au marché).\n');
P_('@@ENBREF@@\n');
P_('## C1 — T1 : bougie forte dans la double tendance (15 min + 4h), cassure, clôture au plus fort\n');
P_('R64 = résultat net après 64 bougies, divisé par la distance du stop prévu (autre extrême de la bougie). Ce n\'est pas encore un trade (le stop n\'est pas appliqué), mais c\'est la bonne unité.\n');
P_('| Groupe | Cas | Net +16 (%) | Net +64 (%) | R64 moyen | t naïf (R64) | t hebdo (R64) | Distance du stop (méd.) | Frais / stop (méd.) |\n|---|---|---|---|---|---|---|---|---|');
const medv = (a) => { const z = a.filter(nn).sort((x, y) => x - y); return z.length ? z[z.length >> 1] : null; };
const row1 = (nm, Z) => { if (Z.length < 20) { P_(`| ${nm} | ${Z.length} | | | | | | | |`); return; } P_(`| ${nm} | ${Z.length} | ${pc(mean(Z.map(z => z.p16)))} | ${pc(mean(Z.map(z => z.p64)))} | **${f2(mean(Z.map(z => z.R64)))}** | ${f2(tNaive(Z, 'R64'), 1)} | **${f2(tWeek(Z, 'R64'), 1)}** | ${pc(medv(Z.map(z => z.stopD)))} | ${f2(medv(Z.map(z => z.fee / z.stopD)))} R |`); return mean(Z.map(z => z.R64)); };
const R1 = {}; R1.all = row1('Tous', C1); for (const y of [2020, 2021, 2022, 2023]) R1[y] = row1(String(y), C1.filter(z => z.y === y)); R1.long = row1('Achats', C1.filter(z => z.s > 0)); R1.short = row1('Ventes', C1.filter(z => z.s < 0));
R1.noLuna = row1('Sans LUNA / LUNC', C1.filter(z => !/^LUNA|^LUNC/.test(z.sym))); for (const y of [2020, 2021, 2023]) R1['l' + y] = row1(`${y}, achats`, C1.filter(z => z.y === y && z.s > 0));
const gate1 = [2020, 2021, 2023].every(y => R1[y] > 0) && Math.sign(R1.long) === Math.sign(R1.short);
P_(`\n**Condition fixée par la critique pour garder T1** : 2020, 2021 et 2023 positives chacune, achats et ventes du même signe → **${gate1 ? 'remplie' : 'NON remplie'}**.\n`);
P_('## C2 — A1 : ABCD confirmé dans le sens de la tendance 4h, contre un placebo apparié sur la taille de CD\n');
const qs = (() => { const z = C2.abcd.map(x => x.cd).sort((a, b) => a - b); return [0.2, 0.4, 0.6, 0.8].map(p => z[Math.floor(p * (z.length - 1))]); })(), bin = (v) => qs.filter(q => v > q).length;
let wsum = 0, dsum = 0; const rowsC2 = []; for (let b = 0; b < 5; b++) { const a = C2.abcd.filter(z => bin(z.cd) === b), p = C2.plac.filter(z => bin(z.cd) === b); const ma = mean(a.map(z => z.f64)), mp = mean(p.map(z => z.f64)); rowsC2.push([b, a.length, ma, p.length, mp]); if (nn(ma) && nn(mp)) { wsum += a.length; dsum += a.length * (ma - mp); } }
const ecart = dsum / wsum;
// t hebdo de l'écart : par semaine, moyenne ABCD − moyenne placebo apparié (pondérée par quintile)
const W = new Map(); for (const z of C2.abcd) (W.get(z.wk) || W.set(z.wk, { a: [], p: [] }).get(z.wk)).a.push(z); for (const z of C2.plac) (W.get(z.wk) || W.set(z.wk, { a: [], p: [] }).get(z.wk)).p.push(z);
const diffs = []; for (const v of W.values()) { if (!v.a.length || !v.p.length) continue; let num = 0, den = 0; for (const z of v.a) { const pb = v.p.filter(p => bin(p.cd) === bin(z.cd)); const ref = pb.length ? mean(pb.map(p => p.f64)) : mean(v.p.map(p => p.f64)); num += z.f64 - ref; den++; } diffs.push(num / den); }
const tD = (() => { const mu = mean(diffs), sd = Math.sqrt(diffs.reduce((x, y) => x + (y - mu) ** 2, 0) / (diffs.length - 1)); return mu / sd * Math.sqrt(diffs.length); })();
P_('| Quintile de |CD| / ATR | ABCD (cas) | ABCD +64 (ATR) | Placebo (cas) | Placebo +64 | Écart |\n|---|---|---|---|---|---|');
rowsC2.forEach(([b, na, ma, np, mp]) => P_(`| ${b + 1} | ${na} | ${f2(ma)} | ${np} | ${f2(mp)} | ${f2(nn(ma) && nn(mp) ? ma - mp : null)} |`));
const gate2 = ecart >= 0.15; P_(`\nÉcart apparié moyen : **${f2(ecart)} ATR** (t hebdo de l’écart : ${f2(tD, 1)}). Coût d’un aller-retour ≈ 0,37 ATR. **Condition fixée par la critique pour garder A1** (écart ≥ +0,15 ATR) → **${gate2 ? 'remplie' : 'NON remplie'}**.\n`);
P_('## C3 — P1 : nouvel extrême de 20 bougies + reprise + tendance 4h, avec ou sans figure de chandelier dans le sens\n');
P_('| Groupe | Cas | +16 (ATR) | +64 (ATR) | t hebdo (+64) |\n|---|---|---|---|---|');
const a3 = C3.filter(z => z.fig), b3 = C3.filter(z => !z.fig); for (const [nm, Z] of [['Avec figure', a3], ['Sans figure', b3]]) P_(`| ${nm} | ${Z.length} | ${f2(mean(Z.map(z => z.f16)))} | ${f2(mean(Z.map(z => z.f64)))} | ${f2(tWeek(Z, 'f64'), 1)} |`);
const e3 = mean(a3.map(z => z.f64)) - mean(b3.map(z => z.f64)), gate3 = e3 >= 0.4;
P_(`\nÉcart avec − sans figure à +64 : **${f2(e3)} ATR**. **Condition fixée par la critique pour garder P1** (écart ≥ 0,4 ATR) → **${gate3 ? 'remplie' : 'NON remplie'}**.\n`);
fs.writeFileSync(path.join(DOCS, 'M15_CONTRE_EPREUVES.json'), JSON.stringify({ gate1, gate2, gate3, R1, ecartA1: ecart, tA1: tD, ecartP1: e3 }, null, 1));
let md = out.join('\n'); const SY = path.join(__dirname, 'm15_contre_epreuves_synthese.md'); md = md.replace('@@ENBREF@@\n', fs.existsSync(SY) ? fs.readFileSync(SY, 'utf8').trim() + '\n' : '');
fs.writeFileSync(path.join(DOCS, 'M15_CONTRE_EPREUVES.md'), md); console.log('\nT1', gate1, 'A1', gate2, ecart.toFixed(3), 'P1', gate3, e3.toFixed(3));
