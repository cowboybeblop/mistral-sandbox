/* Cassure de Bollinger du bot : entrée à la clôture ou en direct pendant la bougie, avec ou sans rattrapage d'une 1re cassure ratée.
   Protocole : docs/CASSURE_LIVE.md (écrit avant le lancement). Bougies 5 min regroupées en 15 min, 1h, 4h.
   Usage : DATA=<dossier des données> [TFS=4h,1h,15m] node study/cassure_live.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad', nn = Number.isFinite, K2 = 2 / 201;
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const SETS = [['2020-2023', S + '/data/5m', D(2020), D(2024), 1, 30], ['2024-2025', S + '/data/5m', D(2024), D(2026), 1, 30], ['n° 31-100 (2024-2026)', S + '/d31/5m', D(2024), D(2027), 31, 100]];
const BOTS = [['4h', 14400, { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', 3600, { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['15m', 900, { period: 130, mult: 2.9, maxBars: 81, stopATR: 2, fresh: 0, vol: 2 }]].filter(([tf]) => (process.env.TFS || '4h,1h,15m').split(',').includes(tf));
const MODES = ['clôture (bot)', 'clôture + rattrapage 4 b.', 'direct', 'direct + rattrapage 4 b.'], W = 4;
const tw = L => { const w = {}; for (const t of L) { const k = Math.floor(t.tIn / 604800); w[k] = (w[k] || 0) + t.R; } const v = Object.values(w), n = v.length; if (n < 3) return 0;
  const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)); return sd > 0 ? m / sd * Math.sqrt(n) : 0; };
// une position à la fois par crypto (même règle pour les quatre modes)
const oneAtATime = L => { L.sort((a, b) => a.tIn - b.tIn); const o = []; let busy = -Infinity; for (const t of L) if (t.tIn >= busy) { o.push(t); busy = t.tOut; } return o; };

function liveTrades(T, O, H, L, C, V, S0, S1, o5, h5, l5, c5, v5, t5, B, sec, late) {
  const n = C.length, A = ST.atr(H, L, C, 14), BB = ST.bands(C, B.period, B.mult), B20 = ST.bands(C, 20, 2), E = new Array(n).fill(NaN), P = B.period, out = [], done = new Set();
  { let e = NaN; for (let i = 0; i < n; i++) { e = nn(e) ? e + K2 * (C[i] - e) : C[i]; if (i >= 199) E[i] = e; } }
  const outside = (q, s) => s > 0 ? C[q] > BB.up[q] : C[q] < BB.lo[q];
  for (let i = Math.max(300, P + 20); i < n - 1; i++) {
    const a = A[i - 1]; if (!(a > 0) || !nn(BB.up[i - 1]) || !nn(E[i - 1])) continue;
    for (const s of [1, -1]) {
      // sortie de bande : 1re (clôture précédente dans la bande) ou, avec rattrapage, au plus W bougies après une 1re clôture hors bande
      let i0 = i; if (outside(i - 1, s)) { if (!late) continue; let q = i - 1; while (q > i - 1 - W && outside(q - 1, s)) q--; if (outside(q - 1, s) || i - q > W) continue; i0 = q; }
      if (done.has(s * i0)) continue;
      if (B.fresh) { let f = false; for (let q = Math.max(1, i0 - B.fresh); q < i0; q++) if (outside(q, s)) { f = true; break; } if (f) continue; }
      if (s > 0 ? !(H[i] > BB.mid[i - 1]) : !(L[i] < BB.mid[i - 1])) continue;   // tri rapide
      let s1 = 0, s2 = 0; for (let q = i - P + 1; q < i; q++) { s1 += C[q]; s2 += C[q] * C[q]; }
      let t1 = 0, t2 = 0; for (let q = i - 19; q < i; q++) { t1 += C[q]; t2 += C[q] * C[q]; }
      let v24 = 0; for (let q = i - 24; q < i; q++) v24 += V[q]; v24 /= 24; let v19 = 0; for (let q = i - 19; q < i; q++) v19 += V[q];
      let hi = -Infinity, lo = Infinity, vs = 0, kE = -1, e = 0, sl = 0;
      for (let k = S0[i]; k <= S1[i]; k++) {
        hi = Math.max(hi, h5[k]); lo = Math.min(lo, l5[k]); vs += v5[k]; const p = c5[k];
        const m = (s1 + p) / P, sd = Math.sqrt(Math.max(0, (s2 + p * p) / P - m * m)), band = m + s * B.mult * sd;
        if (!(s * (p - band) > 0)) continue;
        const m20 = (t1 + p) / 20, sd20 = Math.sqrt(Math.max(0, (t2 + p * p) / 20 - m20 * m20)); if (!(s * (p - (m20 + s * 2 * sd20)) / a >= 0.3)) continue;
        const Ep = E[i - 1] + K2 * (p - E[i - 1]); if (!(s * (p - Ep) > 0)) continue;
        if (!(s * (band - (s > 0 ? BB.up[i - 5] : BB.lo[i - 5])) >= 0 && s * (p - Ep) / a < 10)) continue;
        const rg = hi - lo; if (rg > 0) { if (rg / a > 2.5) continue; const wk = s > 0 ? hi - Math.max(O[i], p) : Math.min(O[i], p) - lo; if (wk / rg > 0.3) continue; }
        if (vs > 4 * (v19 + vs) / 20) continue;
        if (B.vol && !(vs > B.vol * v24)) continue;
        kE = k; e = p; sl = (s > 0 ? lo : hi) - s * B.stopATR * a; break;
      }
      if (kE < 0 || !(s * (e - sl) > 0)) continue;
      done.add(s * i0);
      let x = null, jx = i;
      for (let k = kE + 1; k <= S1[i]; k++) if (s > 0 ? l5[k] <= sl : h5[k] >= sl) { x = s > 0 ? Math.min(sl, o5[k]) : Math.max(sl, o5[k]); break; }
      if (x === null) for (let j = i + 1; j <= Math.min(n - 1, i + B.maxBars); j++) { jx = j;
        if (s > 0 ? L[j] <= sl : H[j] >= sl) { x = s > 0 ? Math.min(sl, O[j]) : Math.max(sl, O[j]); break; }
        if (s > 0 ? C[j] < BB.mid[j] : C[j] > BB.mid[j]) { x = C[j]; break; } }
      if (x === null) { jx = Math.min(n - 1, i + B.maxBars); x = C[jx]; }
      out.push({ i, i0, tIn: t5[kE], tOut: T[jx] + sec, side: s, entry: e, exit: x, sl, ret: s * (x / e - 1), stopDist: Math.abs(e - sl) / e, faux: !outside(i, s), late: i > i0 });
    }
  }
  return out;
}

const res = {};
for (const [tf, sec, B] of BOTS) {
  res[tf] = MODES.map(() => []);
  for (const [nm, dir, a, b, r0, r1] of SETS) {
    const TR = MODES.map(() => []);
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-5m.csv'))) {
      const sym = f.split('-')[0];
      const r = fs.readFileSync(dir + '/' + f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0 && x[0] >= a - 120 * 86400 && x[0] < b + 40 * 86400);
      if (r.length < 20000 || !r.some(x => x[0] >= a && x[0] < b && rk(sym, x[0]) >= r0 && rk(sym, x[0]) <= r1)) continue;
      const t5 = r.map(x => x[0]), o5 = r.map(x => x[1]), h5 = r.map(x => x[2]), l5 = r.map(x => x[3]), c5 = r.map(x => x[4]), v5 = r.map(x => x[5]);
      const T = [], O = [], H = [], L = [], C = [], V = [], S0 = [], S1 = [];
      for (let k = 0; k < r.length; k++) { const bt = t5[k] - t5[k] % sec; const z = T.length - 1;
        if (z < 0 || T[z] !== bt) { T.push(bt); O.push(o5[k]); H.push(h5[k]); L.push(l5[k]); C.push(c5[k]); V.push(v5[k]); S0.push(k); S1.push(k); }
        else { H[z] = Math.max(H[z], h5[k]); L[z] = Math.min(L[z], l5[k]); C[z] = c5[k]; V[z] += v5[k]; S1[z] = k; } }
      if (C.length < 600) continue;
      const k = T.map((t, i) => ({ time: t, open: O[i], high: H[i], low: L[i], close: C[i], volume: V[i] }));
      const pre = { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: B.fresh, minVolR: B.vol }, cache = {};
      const lists = [
        ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre, rankCache: cache }).map(t => Object.assign(t, { tOut: t.tOut + sec })),
        ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre, late: W, rankCache: cache }).map(t => Object.assign(t, { tOut: t.tOut + sec, late: t.i > t.i0 })),
        liveTrades(T, O, H, L, C, V, S0, S1, o5, h5, l5, c5, v5, t5, B, sec, false),
        liveTrades(T, O, H, L, C, V, S0, S1, o5, h5, l5, c5, v5, t5, B, sec, true)];
      lists.forEach((Ls, mi) => { const keep = [];
        for (const t of Ls) { const t0 = T[t.i]; if (t0 < a || t0 >= b) continue; const q = rk(sym, t0); if (!(q >= r0 && q <= r1)) continue;
          const ret = t.ret - 2 * (0.001 + slip(q)); keep.push(Object.assign({}, t, { sym, rank: q, ret, R: ret / t.stopDist })); }
        TR[mi].push(...oneAtATime(keep)); });
    }
    TR.forEach((Lx, mi) => { const P = ST.portfolio([{ sym: '', tf, market: 'spot', trades: Lx }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
      const m = x => x.length ? x.reduce((s, t) => s + t.R, 0) / x.length : 0, lt = Lx.filter(t => t.late), fx = Lx.filter(t => t.faux);
      res[tf][mi].push({ nm, n: Lx.length, R: m(Lx), t: tw(Lx), ret: P.ret, dd: P.maxDD, lateN: lt.length, lateR: m(lt), fauxN: fx.length, fauxR: m(fx) }); });
    console.error(tf, nm, 'ok');
  }
  console.log(`\n== ${tf} (${B.period} × ${B.mult}) — R moyen (t hebdo) · trades · portefeuille (pire baisse)`);
  MODES.forEach((md, mi) => console.log(`| ${md} | ` + res[tf][mi].map(x => `${x.R >= 0 ? '+' : ''}${x.R.toFixed(2)} R (t ${x.t.toFixed(1)}) · ${x.n} · ${x.ret >= 0 ? '+' : ''}${(x.ret * 100).toFixed(0)} % (${(x.dd * 100).toFixed(0)} %)`
    + (x.lateN ? ` · rattrapés ${x.lateN} à ${x.lateR >= 0 ? '+' : ''}${x.lateR.toFixed(2)} R` : '') + (mi >= 2 ? ` · fausses cassures ${x.fauxN} (${(100 * x.fauxN / Math.max(1, x.n)).toFixed(0)} %) à ${x.fauxR >= 0 ? '+' : ''}${x.fauxR.toFixed(2)} R` : '')).join(' | ') + ' |'));
}
fs.writeFileSync(S + '/cassure_live.json', JSON.stringify(res));
