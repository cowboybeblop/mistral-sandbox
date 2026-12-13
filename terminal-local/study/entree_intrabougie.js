/* Entrer pendant la bougie au lieu d'attendre sa clôture ?
   Stratégies du bot (★ 4h : 65 × 2,9 ; ★ 1h : 260 × 2,9), BTC + top 30 de chaque année, juillet 2024 → novembre 2026, frais OKX.
   Les bandes, l'ATR, l'EMA 200 et tous les filtres sont recalculés toutes les 5 minutes avec la bougie « provisoire »
   (ouverture, plus haut et plus bas jusque-là, prix du moment comme clôture, volume jusque-là) : c'est ce qu'un bot verrait en direct.
   Variantes :
     clôture   : entrée à la clôture de la bougie (bot actuel)
     5 min     : entrée à la première clôture 5 min au-delà du seuil (≈ « pile quand elle passe »)
     10 min    : au-delà sur 2 clôtures 5 min de suite
     30 min    : au-delà sur 6 clôtures 5 min de suite (1h : 30 min ; 4h : 30 min)
     1 h       : (4h seulement) au-delà sur 12 clôtures 5 min de suite
   Si le signal tient à la clôture sans avoir tenu assez longtemps avant, on entre à la clôture comme le bot actuel.
   Ensuite la gestion est la même : stop = extrême de la bougie (jusque-là) ± k ATR, vérifié dans la bougie d'entrée sur les bougies 5 min,
   puis sortie à la moyenne en clôture, durée max.
   Usage : node study/entree_intrabougie.js <CSV 4h> <CSV 1h> <CSV 5m> <univers.json> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D1, D5, UF] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const OUT = path.join(__dirname, '..', 'docs', 'ENTREE_INTRABOUGIE.md');
const T0 = Date.UTC(2024, 6, 1) / 1000, Y26 = Date.UTC(2026, 0, 1) / 1000;
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 || r >= 30 ? 0 : r + 1; };
const STRATS = [
  { nom: '4h', tf: 14400, dir: D4, P: 65, M: 2.9, maxB: 40, slA: 0.5, fresh: 25, minV: 0, vars: [['clôture', 0], ['5 min', 1], ['10 min', 2], ['30 min', 6], ['1 h', 12], ['5 min + sortie si non confirmé', 1, 1], ['10 min + sortie si non confirmé', 2, 1], ['30 min + sortie si non confirmé', 6, 1]] },
  { nom: '1h', tf: 3600, dir: D1, P: 260, M: 2.9, maxB: 160, slA: 2, fresh: 100, minV: 2, vars: [['clôture', 0], ['5 min', 1], ['10 min', 2], ['30 min', 6], ['5 min + sortie si non confirmé', 1, 1], ['10 min + sortie si non confirmé', 2, 1]] }];
const load = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0);
const M5 = {}; for (const f of fs.readdirSync(D5)) { const r = load(path.join(D5, f)); M5[f.split('-')[0]] = { t: r.map(x => x[0]), o: r.map(x => x[1]), h: r.map(x => x[2]), l: r.map(x => x[3]), c: r.map(x => x[4]), v: r.map(x => x[5]) }; }

function run(S, sym, N, check, CONF) {
  const raw = load(path.join(S.dir, `${sym}-${S.nom}.csv`)), k = raw.map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] })), m5 = M5[sym];
  const o = raw.map(r => r[1]), h = raw.map(r => r[2]), l = raw.map(r => r[3]), c = raw.map(r => r[4]), v = raw.map(r => r[5]), n = c.length, TF = S.tf, P = S.P;
  const A = ST.atr(h, l, c, 14), B = ST.bands(c, P, S.M), B20 = ST.bands(c, 20, 2), E = c.map(() => NaN), k2 = 2 / 201; { let e = NaN; for (let i = 0; i < n; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= 199) E[i] = e; } }
  const pc = [0], pq = [0]; for (let i = 0; i < n; i++) { pc.push(pc[i] + c[i]); pq.push(pq[i] + c[i] * c[i]); }
  const bwid = c.map((_, i) => nn(B.up[i]) ? (B.up[i] - B.lo[i]) / B.mid[i] : NaN);
  /* index 5 min : première bougie 5 min de chaque bougie */
  const first = new Map(); { let q = 0; for (let i = 0; i < n; i++) { while (q < m5.t.length && m5.t[q] < k[i].time) q++; if (q < m5.t.length && m5.t[q] === k[i].time) first.set(i, q); } }
  const nSub = TF / 300, out = [];
  const band = (i, cp, p, m, wantUp) => { const sw = pc[i] - pc[i - p + 1], sq = pq[i] - pq[i - p + 1], mid = (sw + cp) / p, sd = Math.sqrt(Math.max(0, (sq + cp * cp) / p - mid * mid)); return wantUp === 0 ? mid : mid + wantUp * m * sd; };
  for (let i = 300; i < n - 1; i++) {
    if (k[i].time < T0) continue; const q0 = first.get(i); if (q0 === undefined || m5.t[q0 + nSub - 1] !== k[i].time + TF - 300) continue;   // 5 min complètes
    if (!(A[i - 1] > 0) || !nn(B.up[i - 1])) continue;
    /* rang de compression (le moteur exige qu'il existe) */
    let ok = 0; for (let q = i - 251; q < i - 1; q++) if (nn(bwid[q])) { ok = 1; break; } if (!ok) continue;
    const rk = rankOf(sym, k[i].time); if (!rk) continue;
    let hi = -Infinity, lo = Infinity, vs = 0, run = 0, entry = null;
    const avg24 = i >= 24 ? v.slice(i - 24, i).reduce((a, b) => a + b, 0) / 24 : NaN, sv19 = v.slice(i - 19, i).reduce((a, b) => a + b, 0);
    const evalAt = (cp, H, L, V) => {
      const tr = Math.max(H - L, Math.abs(H - c[i - 1]), Math.abs(L - c[i - 1])), Ap = (A[i - 1] * 13 + tr) / 14, Ep = E[i - 1] + k2 * (cp - E[i - 1]);
      const up = band(i, cp, P, S.M, 1), dn = band(i, cp, P, S.M, -1);
      const s = cp > up && c[i - 1] <= B.up[i - 1] ? 1 : cp < dn && c[i - 1] >= B.lo[i - 1] ? -1 : 0; if (!s) return null;
      const b20 = band(i, cp, 20, 2, s), bnd = s > 0 ? up : dn, rg = H - L, wk = s > 0 ? H - Math.max(o[i], cp) : Math.min(o[i], cp) - L;
      for (let qq = Math.max(1, i - S.fresh); qq < i; qq++) if (s > 0 ? c[qq] > B.up[qq] : c[qq] < B.lo[qq]) return null;
      const pass = (!S.minV || V > S.minV * avg24) && !(rg > 0 && (rg / Ap > 2.5 || wk / rg > 0.3 || V > 4 * (sv19 + V) / 20))
        && s * (bnd - (s > 0 ? B.up[i - 5] : B.lo[i - 5])) >= 0 && s * (cp - Ep) / Ap < 10 && s * (cp - b20) / Ap >= 0.3 && s * (cp - Ep) > 0;
      if (!pass) return null; const sl0 = (s > 0 ? L : H) - s * S.slA * Ap; return s * (cp - sl0) > 0 ? { s, sl0, a: Ap } : null; };
    for (let m = 0; m < nSub; m++) {
      const q = q0 + m; hi = Math.max(hi, m5.h[q]); lo = Math.min(lo, m5.l[q]); vs += m5.v[q];
      const last = m === nSub - 1, cp = last ? c[i] : m5.c[q], e = last ? evalAt(c[i], h[i], l[i], v[i]) : evalAt(cp, hi, lo, vs);
      if (e && (N === 0 ? last : (++run >= N || last))) { entry = Object.assign({ m, px: cp }, e); break; }
      if (!e) run = 0;
    }
    if (!entry) continue;
    const { m, s, px, sl0 } = entry; let x = null, j = i, why = 'durée';
    for (let q = q0 + m + 1; q < q0 + nSub; q++) if (s > 0 ? m5.l[q] <= sl0 : m5.h[q] >= sl0) { x = s > 0 ? Math.min(sl0, m5.o[q]) : Math.max(sl0, m5.o[q]); why = 'stop'; break; }
    const conf = evalAt(c[i], h[i], l[i], v[i]), confOk = conf && conf.s === s;
    const dedans = s > 0 ? c[i] <= B.up[i] : c[i] >= B.lo[i];
    if (x === null && (CONF === 'dedans' ? dedans : CONF && !confOk)) { x = c[i]; why = CONF === 'dedans' ? 'revenu dans la bande à la clôture' : 'non confirmé à la clôture'; }
    if (x === null) for (j = i + 1; j <= Math.min(n - 1, i + S.maxB); j++) {
      if (s > 0 ? l[j] <= sl0 : h[j] >= sl0) { x = s > 0 ? Math.min(sl0, o[j]) : Math.max(sl0, o[j]); why = 'stop'; break; }
      if (s > 0 ? c[j] < B.mid[j] : c[j] > B.mid[j]) { x = c[j]; why = 'moyenne'; break; } }
    if (x === null) { j = Math.min(n - 1, i + S.maxB); x = c[j]; }
    const ret = s * (x / px - 1), net = ret - 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003)), stopDist = Math.abs(px - sl0) / px;
    const fermeDedans = s > 0 ? c[i] <= B.up[i] : c[i] >= B.lo[i];   // à la clôture, la bougie était revenue dans la bande
    out.push({ sym, rank: rk, i, tIn: k[i].time + (m + 1) * 300, tOut: why === 'stop' && j === i ? k[i].time + TF : k[j].time + TF, side: s, entry: px, ret: net, stopDist, R: net / stopDist, why, m, fermeDedans, confOk: !!confOk, prixClo: c[i], y: new Date(k[i].time * 1000).getUTCFullYear() });
    i = j;
  }
  if (check) {   /* contrôle : la variante « clôture » doit redonner les trades du moteur du logiciel */
    const ref = ST.trades(k, { period: P, mult: S.M, cost: 0, from: 300, exit: 'mid', maxBars: S.maxB, stopATR: S.slA, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: S.fresh, minVolR: S.minV } })
      .filter(t => t.tIn >= T0 && rankOf(sym, t.tIn) && first.has(t.i));
    return { out, ref };
  }
  return { out };
}
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, f2 = (x) => nn(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '—', pct = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %';
const pf = (T, a, b) => ST.portfolio([{ sym: '', tf: '', market: 'spot', trades: T.filter(t => t.tIn >= a && t.tIn < b).sort((x, y) => x.tIn - y.tIn) }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
const L = ['# Entrer pendant la bougie au lieu d’attendre sa clôture ?\n',
  'Question : le bot entre à la **clôture** de la bougie qui casse la bande. Peut-on entrer **dès que le prix passe** la bande, ou après **5, 10, 30 minutes** au-delà ?\n',
  'Variante « + sortie si non confirmé » : on entre tôt, mais si à la clôture la bougie ne donne pas le signal (revenue dans la bande ou un filtre refuse), on sort à la clôture.\n',
  'Méthode : stratégies du bot (★ 4h et ★ 1h, tous les filtres), BTC + top 30 de chaque année, **juillet 2024 → novembre 2026**, bougies **5 minutes** Binance (58 cryptos), frais OKX. Toutes les 5 minutes, les bandes, l’ATR, l’EMA 200 et les filtres sont recalculés avec la bougie en cours, comme un bot en direct le verrait. « 5 min » = entrée à la première clôture 5 min au-delà du seuil ; « 10 min » = 2 clôtures 5 min de suite ; etc. Si le signal n’apparaît qu’à la clôture, on entre à la clôture. Gestion identique ensuite (le stop est vérifié dès la bougie d’entrée, en 5 min). Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %. Script : `study/entree_intrabougie.js`.\n'];
const END = Date.UTC(2026, 11, 1) / 1000;
for (const S of STRATS) {
  const syms = Object.keys(M5).filter(s => fs.existsSync(path.join(S.dir, `${s}-${S.nom}.csv`)));
  /* contrôle */
  let a = 0, b = 0, same = 0; for (const sym of syms) { const { out, ref } = run(S, sym, 0, true); a += out.length; b += ref.length; const st = new Set(ref.map(t => t.i)); same += out.filter(t => st.has(t.i)).length; }
  console.log(`[${S.nom}] contrôle clôture : ${a} trades, moteur ${b}, communs ${same}`);
  L.push(`## Stratégie ${S.nom}\n`, `Contrôle : la variante « clôture » redonne ${same} des ${b} trades du moteur du logiciel (${a} au total).\n`,
    '| Entrée | Trades | Gagnants | Moyenne par trade | dont 2024-2025 | dont 2026 | Entrées « fausses » (revenues dans la bande à la clôture) | leur moyenne | Portefeuille juil. 2024 → nov. 2026 |', '|---|---|---|---|---|---|---|---|---|');
  const res = [];
  for (const [nm, N, CF] of S.vars) {
    const T = []; for (const sym of syms) T.push(...run(S, sym, N, false, !!CF).out);
    const fx = T.filter(t => t.fermeDedans), st = pf(T, T0, END);
    res.push({ nm, T });
    L.push(`| ${nm} | ${T.length} | ${(T.filter(t => t.R > 0).length / T.length * 100).toFixed(0)} % | **${f2(mean(T.map(t => t.R)))} R** | ${f2(mean(T.filter(t => t.tIn < Y26).map(t => t.R)))} | ${f2(mean(T.filter(t => t.tIn >= Y26).map(t => t.R)))} | ${fx.length} (${(fx.length / T.length * 100).toFixed(0)} %) | ${f2(mean(fx.map(t => t.R)))} | **${pct(st.ret)}** · baisse ${(st.maxDD * 100).toFixed(0)} % |`);
    console.log(S.nom, nm, T.length, mean(T.map(t => t.R)).toFixed(3), pct(st.ret), (st.maxDD * 100).toFixed(0));
  }
  /* mêmes signaux : gain de prix d'entrée quand le trade existe aussi à la clôture */
  const base = new Map(res[0].T.map(t => [t.sym + ':' + t.i, t]));
  L.push('', '**Sur les signaux communs** (le trade existe aussi en entrant à la clôture) : combien rapporte le fait d’entrer plus tôt ?\n', '| Entrée | Signaux communs | Entrée en moyenne plus tôt de | Prix d’entrée meilleur de | Stop plus serré ? | Moyenne par trade (variante) | Moyenne par trade (clôture) | Gain par trade (R) |', '|---|---|---|---|---|---|---|---|');
  for (const r of res.slice(1)) {
    const C = r.T.filter(t => base.has(t.sym + ':' + t.i)).map(t => [t, base.get(t.sym + ':' + t.i)]); if (!C.length) continue;
    const early = mean(C.map(([t, u]) => (u.tIn - t.tIn) / 60)), better = mean(C.map(([t, u]) => t.side * (u.entry - t.entry) / u.entry)), sd = mean(C.map(([t, u]) => t.stopDist / u.stopDist));
    const rv = mean(C.map(([t]) => t.R)), rb = mean(C.map(([, u]) => u.R)), gainUsd = mean(C.map(([t, u]) => t.ret / t.stopDist - u.ret / u.stopDist));
    L.push(`| ${r.nm} | ${C.length} | ${early.toFixed(0)} min | ${(better * 100).toFixed(2)} % | distance du stop × ${sd.toFixed(2)} | ${f2(rv)} | ${f2(rb)} | ${f2(rv - rb)} |`);
  }
  L.push('');
}
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('écrit', OUT);
