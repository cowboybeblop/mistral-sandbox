/* Recherche par backtest : FVG, order blocks, retracements et extensions de Fibonacci.
   Usage : node study/zones_research.js <dossier des CSV> [sortie.md]
   CSV attendus : SYMBOLE-TF.csv avec « temps(s),open,high,low,close,volume,takerBuyVolume » (archives data.binance.vision fusionnées).

   Méthode
   - Mêmes définitions que le terminal : FVG = écart de 3 bougies ≥ gap × ATR(14) ; OB = dernière bougie opposée avant un déplacement
     (corps ≥ disp × ATR qui casse le plus haut / bas des 20 bougies) ; ZigZag = seuil mult × ATR(14), pivots confirmés uniquement.
   - Tout est causal : une zone n'est tradée qu'après sa bougie de formation ; une jambe de Fibonacci qu'après la confirmation de son pivot B
     (les niveaux déjà dépassés à ce moment sont ignorés).
   - Exécution prudente : ordre limite rempli si le prix touche le niveau (au prix d'ouverture si l'ouverture est déjà au-delà) ;
     stop et objectif touchés dans la même bougie = stop ; sur la bougie de remplissage seul le stop compte.
     Frais : 0,02 % par ordre limite (entrée, objectif), 0,05 % + 0,02 % de glissement pour un stop ou une sortie au marché.
   - Calibration avant le 1er juillet 2024, hors échantillon ensuite. Pour chaque stratégie : une configuration « par défaut » fixée
     à l'avance (sans optimisation) et la meilleure configuration de la calibration, jugée hors échantillon.
   - Hasard : chaque trade a un jumeau qui entre au même instant et au même prix, avec le même stop et le même objectif en distance,
     mais dans un sens tiré à pile ou face (moyenne de 20 tirages). L'écart mesure l'apport du sens donné par la zone. */
'use strict';
const fs = require('fs'), path = require('path');
const IND = require('../app/indicators.js');
const DIR = process.argv[2], OUT = process.argv[3] || path.join(__dirname, '..', 'docs', 'RECHERCHE_FVG_OB_FIBO.md');
const SPLIT = Date.UTC(2024, 6, 1) / 1000;
const FEE_L = 0.0002, FEE_M = 0.0005 + 0.0002;

function load(name) {
  const rows = fs.readFileSync(path.join(DIR, name + '.csv'), 'utf8').trim().split('\n').map(l => l.split(',').map(Number));
  const n = rows.length, X = { name, n, t: new Float64Array(n), o: new Float64Array(n), h: new Float64Array(n), l: new Float64Array(n), c: new Float64Array(n) };
  rows.forEach((r, i) => { X.t[i] = r[0]; X.o[i] = r[1]; X.h[i] = r[2]; X.l[i] = r[3]; X.c[i] = r[4]; });
  X.atr = Float64Array.from(IND.atr(Array.from(X.h), Array.from(X.l), Array.from(X.c), 14), v => Number.isFinite(v) ? v : NaN);
  X.ema = Float64Array.from(IND.ema(Array.from(X.c), 200));
  return X;
}
let rngS = 7; const rng = () => { rngS = (rngS * 1664525 + 1013904223) >>> 0; return rngS / 4294967296; };

/* ---------- simulation d'un trade ----------
   o : { side, type: 'limit'|'market', entry, stop, target (0 = aucun), from (1re bougie active ; marché : entrée à la clôture de from), until (expiration de l'ordre), hold (bougies max après entrée), cancelIf(j) } */
function trade(X, o) {
  const s = o.side; let j = o.from, fill = -1, px = o.entry;
  if (o.type === 'market') { fill = j; px = X.c[j]; }
  else for (; j <= Math.min(o.until, X.n - 1); j++) {
    if (o.cancelIf && o.cancelIf(j)) return null;
    if (s > 0 ? X.l[j] <= o.entry : X.h[j] >= o.entry) { fill = j; px = s > 0 ? Math.min(o.entry, X.o[j]) : Math.max(o.entry, X.o[j]); break; }
  }
  if (fill < 0) return null;
  const risk = Math.abs(px - o.stop); if (!(risk > 0) || s * (px - o.stop) <= 0) return null;
  const fe = o.type === 'market' ? FEE_M : FEE_L, end = Math.min(X.n - 1, fill + o.hold);
  const out = (k, x, why, fx) => { const ret = s * (x / px - 1) - fe - fx; return { fill, exit: k, px, x, why, ret, R: ret * px / risk, side: s, t: X.t[fill], risk: risk / px }; };
  if (o.type !== 'market' && (s > 0 ? X.l[fill] <= o.stop : X.h[fill] >= o.stop)) return out(fill, o.stop, 'stop', FEE_M);
  for (let k = fill + 1; k <= end; k++) {
    if (s > 0 ? X.l[k] <= o.stop : X.h[k] >= o.stop) return out(k, s > 0 ? Math.min(o.stop, X.o[k]) : Math.max(o.stop, X.o[k]), 'stop', FEE_M);
    if (o.target && (s > 0 ? X.h[k] >= o.target : X.l[k] <= o.target)) return out(k, s > 0 ? Math.max(o.target, X.o[k]) : Math.min(o.target, X.o[k]), 'objectif', FEE_L);
  }
  return out(end, X.c[end], 'durée', FEE_M);
}
/* jumeau au hasard : même instant d'entrée, même prix, mêmes distances, sens au hasard (moyenne de n tirages) */
function twin(X, T, o, n = 20) {
  const dS = Math.abs(T.px - o.stop) / T.px, dT = o.target ? Math.abs(o.target - o.entry) / o.entry : 0, end = Math.min(X.n - 1, T.fill + o.hold); let sum = 0;
  for (let q = 0; q < n; q++) {
    const s = rng() < 0.5 ? 1 : -1, st = T.px * (1 - s * dS), tg = dT ? T.px * (1 + s * dT) : 0, fe = o.type === 'market' ? FEE_M : FEE_L; let r = null;
    for (let k = T.fill + 1; k <= end && !r; k++) {
      if (s > 0 ? X.l[k] <= st : X.h[k] >= st) r = s * ((s > 0 ? Math.min(st, X.o[k]) : Math.max(st, X.o[k])) / T.px - 1) - fe - FEE_M;
      else if (tg && (s > 0 ? X.h[k] >= tg : X.l[k] <= tg)) r = s * (tg / T.px - 1) - fe - FEE_L;
    }
    if (r === null) r = s * (X.c[end] / T.px - 1) - fe - FEE_M;
    sum += r / dS;
  }
  return sum / n;
}
function stats(L) {
  const n = L.length; if (!n) return { n: 0 };
  const R = L.map(x => x.R), m = R.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(R.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1));
  const w = L.filter(x => x.ret > 0).length, gp = L.filter(x => x.ret > 0).reduce((a, x) => a + x.R, 0), gl = -L.filter(x => x.ret <= 0).reduce((a, x) => a + x.R, 0);
  const tw = L.filter(x => x.tw !== undefined), twm = tw.length ? tw.reduce((a, x) => a + x.tw, 0) / tw.length : null;
  const years = {}; L.forEach(x => { const y = new Date(x.t * 1000).getUTCFullYear(); (years[y] = years[y] || []).push(x.R); });
  const yPos = Object.values(years).filter(a => a.reduce((s, v) => s + v, 0) > 0).length;
  return { n, win: w / n, avgR: m, t: sd > 0 ? m / sd * Math.sqrt(n) : 0, pf: gl > 0 ? gp / gl : Infinity, twin: twm, edge: twm === null ? null : m - twm, years: Object.keys(years).length, yPos, sumR: m * n };
}
const fmtS = (s) => !s.n ? '—' : `${s.n} · ${(s.win * 100).toFixed(0)} % · ${s.avgR >= 0 ? '+' : ''}${s.avgR.toFixed(3)} R · t ${s.t.toFixed(2)}${s.twin !== null ? ` · hasard ${s.twin >= 0 ? '+' : ''}${s.twin.toFixed(3)} R` : ''}`;

/* ---------- zones ---------- */
const C = (X) => Array.from({ length: X.n }, (_, i) => ({ o: X.o[i], h: X.h[i], l: X.l[i], c: X.c[i] }));
function fvgs(X, gap) { return IND.fvgZones(C(X), gap).map(z => Object.assign(z, { size: (z.top - z.bot) / X.atr[z.f], a: X.atr[z.f] })); }
function obs(X, disp) { return IND.orderBlocks(C(X), disp).map(z => Object.assign(z, { size: (z.top - z.bot) / X.atr[z.f], a: X.atr[z.f] })); }
const prox = (z) => z.dir > 0 ? z.top : z.bot, dist = (z) => z.dir > 0 ? z.bot : z.top, mid = (z) => (z.top + z.bot) / 2;
/* premier retour dans la zone et premier passage au-delà du bord éloigné (clôture) */
function firstTouch(X, z, from, maxBars) { for (let j = from; j < Math.min(X.n, from + maxBars); j++) if (z.dir > 0 ? X.l[j] <= z.top : X.h[j] >= z.bot) return j; return -1; }
function closeBeyond(X, z, from, to) { for (let j = from; j <= Math.min(to, X.n - 1); j++) if (z.dir > 0 ? X.c[j] < z.bot : X.c[j] > z.top) return j; return -1; }

/* ---------- 1. statistiques descriptives : que se passe-t-il au premier retour ? ---------- */
function zoneScenarios(X, Z, label) {
  const rows = [], bucket = (s) => s < 1 ? '0,5–1 ATR' : s < 2 ? '1–2 ATR' : s < 3 ? '2–3 ATR' : '≥ 3 ATR';
  /* placebo : même zone (taille et distance à la clôture, en ATR), recopiée à un instant tiré au hasard */
  const fake = (z) => { let f; do { f = 300 + Math.floor(rng() * (X.n - 700)); } while (!(X.atr[f] > 0)); const k = X.atr[f] / z.a, c0 = X.c[z.f];
    return Object.assign({}, z, { f, a: X.atr[f], top: X.c[f] + (z.top - c0) * k, bot: X.c[f] + (z.bot - c0) * k, placebo: true }); };
  Z.concat(Z.map(fake)).forEach(z => {
    const j = firstTouch(X, z, z.f + 1, 300); const b = bucket(z.size), trend = (X.c[z.f] > X.ema[z.f]) === (z.dir > 0) ? 'avec' : 'contre';
    if (j < 0) { rows.push({ b, trend, out: 'jamais revisitée', pl: !!z.placebo }); return; }
    const s = z.dir, size = z.top - z.bot, a = z.a; let depth = 0, out = 'indécis (range)';
    for (let k = j; k < Math.min(X.n, j + 60); k++) {
      depth = Math.max(depth, s > 0 ? (z.top - X.l[k]) / size : (X.h[k] - z.bot) / size);
      if (s > 0 ? X.c[k] < z.bot : X.c[k] > z.top) { out = 'cassée (clôture au-delà)'; break; }
      if (s > 0 ? X.h[k] >= z.top + 1.5 * a : X.l[k] <= z.bot - 1.5 * a) { out = depth > 1 ? 'balayée puis rejet' : 'rejet'; break; }
    }
    rows.push({ b, trend, out, depth: Math.min(depth, 2), pl: !!z.placebo });
  });
  const cats = ['rejet', 'balayée puis rejet', 'cassée (clôture au-delà)', 'indécis (range)', 'jamais revisitée'];
  const tab = (filter) => { const L = rows.filter(filter), n = L.length; return { n, p: cats.map(c => L.filter(r => r.out === c).length / (n || 1)), d50: L.filter(r => r.depth !== undefined && r.depth >= 0.5).length / (L.filter(r => r.depth !== undefined).length || 1) }; };
  const buckets = ['0,5–1 ATR', '1–2 ATR', '2–3 ATR', '≥ 3 ATR'];
  return { label, cats, all: tab(r => !r.pl), allP: tab(r => r.pl), byB: buckets.map(b => [b, tab(r => !r.pl && r.b === b), tab(r => r.pl && r.b === b)]), byT: ['avec', 'contre'].map(t => [t, tab(r => !r.pl && r.trend === t)]) };
}

/* ---------- 2. stratégies ---------- */
const HOLD = 120;
function trendOk(X, i, side, f) { return f === 'aucun' || (f === 'avec' ? (X.c[i] > X.ema[i]) === (side > 0) : (X.c[i] > X.ema[i]) !== (side > 0)); }
function sizeOk(z, f) { return f === 'tous' || (f === 'petit' ? z.size < 1 : f === 'moyen' ? z.size >= 1 && z.size < 2 : z.size >= 2); }
/* chaque fonction renvoie la liste des trades d'une configuration p */
const ZONE_STRATS = {
  'Rejet au 1er retour, limite au bord': (X, Z, p) => Z.map(z => {
    if (!sizeOk(z, p.size) || !trendOk(X, z.f, z.dir, p.trend)) return null; const e = prox(z), st = dist(z) - z.dir * p.buf * z.a;
    return { side: z.dir, type: 'limit', entry: e, stop: st, target: e + z.dir * p.rr * Math.abs(e - st), from: z.f + 1, until: z.f + 100, hold: HOLD };
  }),
  'Rejet au 1er retour, limite au milieu (50 %)': (X, Z, p) => Z.map(z => {
    if (!sizeOk(z, p.size) || !trendOk(X, z.f, z.dir, p.trend)) return null; const e = mid(z), st = dist(z) - z.dir * p.buf * z.a;
    return { side: z.dir, type: 'limit', entry: e, stop: st, target: e + z.dir * p.rr * Math.abs(e - st), from: z.f + 1, until: z.f + 100, hold: HOLD };
  }),
  'Rejet confirmé (clôture qui ressort de la zone)': (X, Z, p) => Z.map(z => {
    if (!sizeOk(z, p.size) || !trendOk(X, z.f, z.dir, p.trend)) return null; const j = firstTouch(X, z, z.f + 1, 100); if (j < 0) return null;
    let k = -1, ext = z.dir > 0 ? Infinity : -Infinity;
    for (let q = j; q < Math.min(X.n, j + 10); q++) { ext = z.dir > 0 ? Math.min(ext, X.l[q]) : Math.max(ext, X.h[q]); if (z.dir > 0 ? X.c[q] < z.bot : X.c[q] > z.top) return null; if (z.dir > 0 ? X.c[q] > z.top : X.c[q] < z.bot) { k = q; break; } }
    if (k < 0) return null; const st = ext - z.dir * p.buf * z.a, e = X.c[k];
    return { side: z.dir, type: 'market', entry: e, stop: st, target: e + z.dir * p.rr * Math.abs(e - st), from: k, hold: HOLD };
  }),
  'Rejet au 2e retour (la zone a tenu une fois)': (X, Z, p) => Z.map(z => {
    if (!sizeOk(z, p.size) || !trendOk(X, z.f, z.dir, p.trend)) return null; const j = firstTouch(X, z, z.f + 1, 100); if (j < 0) return null;
    let away = -1; for (let q = j; q < Math.min(X.n, j + 60); q++) { if (z.dir > 0 ? X.c[q] < z.bot : X.c[q] > z.top) return null; if (z.dir > 0 ? X.l[q] > z.top + 0.5 * z.a : X.h[q] < z.bot - 0.5 * z.a) { away = q; break; } }
    if (away < 0) return null; const e = prox(z), st = dist(z) - z.dir * p.buf * z.a;
    return { side: z.dir, type: 'limit', entry: e, stop: st, target: e + z.dir * p.rr * Math.abs(e - st), from: away + 1, until: away + 100, hold: HOLD, cancelIf: (q) => z.dir > 0 ? X.c[q - 1] < z.bot : X.c[q - 1] > z.top };
  }),
  'Inversion (zone cassée, retest par l’autre côté)': (X, Z, p) => Z.map(z => {
    if (!sizeOk(z, p.size) || !trendOk(X, z.f, -z.dir, p.trend)) return null; const k = closeBeyond(X, z, z.f + 1, z.f + 100); if (k < 0) return null;
    const s = -z.dir, e = s < 0 ? z.bot : z.top, st = (s < 0 ? z.top : z.bot) + s * -1 * p.buf * z.a; // retest du bord cassé, stop au-delà de l'autre bord
    return { side: s, type: 'limit', entry: e, stop: st, target: e + s * p.rr * Math.abs(e - st), from: k + 1, until: k + 60, hold: HOLD };
  }),
  'Continuation immédiate (entrée à la formation)': (X, Z, p) => Z.map(z => {
    if (!sizeOk(z, p.size) || !trendOk(X, z.f, z.dir, p.trend)) return null; const e = X.c[z.f], st = dist(z) - z.dir * p.buf * z.a;
    return { side: z.dir, type: 'market', entry: e, stop: st, target: e + z.dir * p.rr * Math.abs(e - st), from: z.f, hold: HOLD };
  }),
  'Range dans une grande zone (achat au bord éloigné)': (X, Z, p) => Z.map(z => {
    if (z.size < 1.5 || !trendOk(X, z.f, z.dir, p.trend)) return null; const e = dist(z) + z.dir * 0.1 * (z.top - z.bot), st = dist(z) - z.dir * (0.25 + p.buf) * z.a;
    return { side: z.dir, type: 'limit', entry: e, stop: st, target: p.rr >= 2 ? prox(z) + z.dir * (p.rr - 2) * z.a : mid(z) + z.dir * 0.4 * (z.top - z.bot), from: z.f + 1, until: z.f + 100, hold: HOLD };
  })
};

/* Fibonacci : jambes A → B du ZigZag (pivots confirmés) */
function legs(X, mult) {
  const zz = IND.zigzag(Array.from(X.h), Array.from(X.l), Array.from(X.atr, v => Number.isFinite(v) ? mult * v : null)).filter(p => !p.pending && p.conf !== undefined);
  const out = []; for (let k = 1; k < zz.length; k++) out.push({ A: zz[k - 1].price, B: zz[k].price, iA: zz[k - 1].i, iB: zz[k].i, conf: zz[k].conf, nextConf: k + 1 < zz.length ? zz[k + 1].conf : X.n - 1, C: k + 1 < zz.length ? zz[k + 1] : null, next2: k + 2 < zz.length ? zz[k + 2].conf : X.n - 1 });
  return out;
}
const FIB_STRATS = {
  'Retracement : limite sur le niveau': (X, Lg, p) => Lg.map(g => {
    const s = Math.sign(g.B - g.A), L = g.B - (g.B - g.A) * p.lvl, a = X.atr[g.conf]; if (!s || !(a > 0) || !trendOk(X, g.conf, s, p.trend)) return null;
    if (s > 0 ? X.c[g.conf] <= L : X.c[g.conf] >= L) return null;   // niveau déjà dépassé à la confirmation
    const stop = g.B - (g.B - g.A) * p.stopLvl - s * 0.1 * a, tgt = p.tgt === 'B' ? g.B : g.B + (g.B - g.A) * (p.tgt - 1);
    return { side: s, type: 'limit', entry: L, stop, target: tgt, from: g.conf + 1, until: g.nextConf, hold: HOLD * 2, cancelIf: (q) => s > 0 ? X.h[q - 1] > g.B : X.l[q - 1] < g.B };
  }),
  'Retracement confirmé (rejet du niveau en clôture)': (X, Lg, p) => Lg.map(g => {
    const s = Math.sign(g.B - g.A), L = g.B - (g.B - g.A) * p.lvl, a = X.atr[g.conf]; if (!s || !(a > 0) || !trendOk(X, g.conf, s, p.trend)) return null;
    if (s > 0 ? X.c[g.conf] <= L : X.c[g.conf] >= L) return null;
    let k = -1, ext = s > 0 ? Infinity : -Infinity, touched = false;
    for (let q = g.conf + 1; q <= Math.min(g.nextConf, X.n - 1); q++) {
      if (s > 0 ? X.h[q] > g.B : X.l[q] < g.B) return null;
      if (s > 0 ? X.l[q] <= L : X.h[q] >= L) touched = true;
      if (touched) { ext = s > 0 ? Math.min(ext, X.l[q]) : Math.max(ext, X.h[q]); if (s > 0 ? X.c[q] < g.A : X.c[q] > g.A) return null; if (s > 0 ? X.c[q] > L + 0.3 * a : X.c[q] < L - 0.3 * a) { k = q; break; } }
    }
    if (k < 0) return null; const e = X.c[k], stop = ext - s * 0.25 * a, tgt = p.tgt === 'B' ? g.B : g.B + (g.B - g.A) * (p.tgt - 1);
    if (s * (tgt - e) <= 0) return null;
    return { side: s, type: 'market', entry: e, stop, target: tgt, from: k, hold: HOLD * 2 };
  }),
  'Expansion : achat au pivot C confirmé, objectif extension': (X, Lg, p) => Lg.map(g => {
    if (!g.C) return null; const s = Math.sign(g.B - g.A), Cp = g.C.price, a = X.atr[g.nextConf]; if (!s || !(a > 0) || !trendOk(X, g.nextConf, s, p.trend)) return null;
    const ret = (g.B - Cp) / (g.B - g.A); if (ret < p.rmin || ret > p.rmax) return null;   // profondeur du repli C
    const e = X.c[g.nextConf], stop = Cp - s * 0.25 * a, tgt = Cp + (g.B - g.A) * p.ext; if (s * (tgt - e) <= 0 || s * (e - stop) <= 0) return null;
    return { side: s, type: 'market', entry: e, stop, target: tgt, from: g.nextConf, hold: HOLD * 3 };
  }),
  'Expansion : achat à la cassure de B, objectif extension': (X, Lg, p) => Lg.map(g => {
    if (!g.C) return null; const s = Math.sign(g.B - g.A), Cp = g.C.price, a = X.atr[g.nextConf]; if (!s || !(a > 0) || !trendOk(X, g.nextConf, s, p.trend)) return null;
    const ret = (g.B - Cp) / (g.B - g.A); if (ret < p.rmin || ret > p.rmax) return null;
    let k = -1; for (let q = g.nextConf + 1; q <= Math.min(g.next2, X.n - 1); q++) { if (s > 0 ? X.l[q] < Cp : X.h[q] > Cp) return null; if (s > 0 ? X.c[q] > g.B : X.c[q] < g.B) { k = q; break; } }
    if (k < 0) return null; const e = X.c[k], stop = Cp - s * 0.25 * a, tgt = Cp + (g.B - g.A) * p.ext; if (s * (tgt - e) <= 0) return null;
    return { side: s, type: 'market', entry: e, stop, target: tgt, from: k, hold: HOLD * 3 };
  })
};

/* ---------- grilles ---------- */
const zoneGrid = () => { const g = []; for (const size of ['tous', 'petit', 'moyen', 'grand']) for (const rr of [1, 2, 3]) for (const trend of ['aucun', 'avec']) for (const buf of [0, 0.25]) g.push({ size, rr, trend, buf }); return g; };
const ZONE_DEF = { size: 'tous', rr: 2, trend: 'aucun', buf: 0 };
const fibGrid = (name) => {
  const g = [];
  if (name.startsWith('Retracement')) { for (const lvl of [0.382, 0.5, 0.618, 0.705, 0.786]) for (const stopLvl of [0.886, 1]) for (const tgt of ['B', 1.272, 1.618]) for (const trend of ['aucun', 'avec']) if (stopLvl > lvl) g.push({ lvl, stopLvl, tgt, trend }); }
  else for (const ext of [1, 1.272, 1.618, 2]) for (const [rmin, rmax] of [[0.236, 0.5], [0.5, 0.786], [0.236, 0.786]]) for (const trend of ['aucun', 'avec']) g.push({ ext, rmin, rmax, trend });
  return g;
};
const FIB_DEF = { 'Retracement : limite sur le niveau': { lvl: 0.618, stopLvl: 1, tgt: 'B', trend: 'aucun' }, 'Retracement confirmé (rejet du niveau en clôture)': { lvl: 0.618, stopLvl: 1, tgt: 'B', trend: 'aucun' },
  'Expansion : achat au pivot C confirmé, objectif extension': { ext: 1.272, rmin: 0.236, rmax: 0.786, trend: 'aucun' }, 'Expansion : achat à la cassure de B, objectif extension': { ext: 1.618, rmin: 0.236, rmax: 0.786, trend: 'aucun' } };
const pTxt = (p) => Object.entries(p).map(([k, v]) => `${({ size: 'taille', rr: 'R:R', trend: 'tendance', buf: 'marge stop', lvl: 'niveau', stopLvl: 'stop', tgt: 'objectif', ext: 'extension', rmin: 'repli min', rmax: 'repli max' })[k] || k} ${v}`).join(', ');

function runSet(X, base, fn, grid, def) {
  const run = (p) => { const T = []; fn(X, base, p).forEach(o => { if (!o) return; const r = trade(X, o); if (!r) return; T.push(r); r.o = o; }); return T; };
  const split = (T) => [T.filter(x => x.t < SPLIT), T.filter(x => x.t >= SPLIT)];
  const withTwin = (T) => { T.forEach(r => { r.tw = twin(X, r, r.o); }); return T; };
  const dT = withTwin(run(def)), [dc, dh] = split(dT);
  let best = null, bs = -Infinity, nTried = 0;
  grid.forEach(p => { nTried++; const [c] = split(run(p)); const s = stats(c); if (s.n >= 30 && s.t > bs) { bs = s.t; best = p; } });
  let bc = null, bh = null; if (best) { const T = withTwin(run(best)); const [c, h] = split(T); bc = stats(c); bh = stats(h); }
  return { def: { cal: stats(dc), hold: stats(dh), all: stats(dT) }, best, bc, bh, nTried };
}

/* ---------- programme ---------- */
const SETS = [['BTCUSDT-4h', '4h'], ['BTCUSDT-1h', '1h'], ['ETHUSDT-1h', '1h ETH'], ['BTCUSDT-15m', '15m'], ['BTCUSDT-5m', '5m']];
const md = []; const log = (s) => { md.push(s); };
const res = [];
for (const [file, tfl] of SETS) {
  if (!fs.existsSync(path.join(DIR, file + '.csv'))) continue;
  const X = load(file), t0 = Date.now();
  const F = fvgs(X, 0.5), O = obs(X, 1.5);
  const scen = [zoneScenarios(X, F, 'FVG'), zoneScenarios(X, O, 'Order blocks')];
  const out = { file, tfl, n: X.n, from: X.t[0], to: X.t[X.n - 1], nF: F.length, nO: O.length, scen, strats: [] };
  for (const [nm, fn] of Object.entries(ZONE_STRATS)) {
    out.strats.push(Object.assign({ fam: 'FVG', name: nm }, runSet(X, F, fn, zoneGrid(), ZONE_DEF)));
    out.strats.push(Object.assign({ fam: 'OB', name: nm }, runSet(X, O, fn, zoneGrid(), ZONE_DEF)));
  }
  for (const mult of [2, 3, 5]) { const Lg = legs(X, mult); for (const [nm, fn] of Object.entries(FIB_STRATS)) out.strats.push(Object.assign({ fam: `Fibo ×${mult}`, name: nm }, runSet(X, Lg, fn, fibGrid(nm), FIB_DEF[nm]))); }
  res.push(out); console.error(`${file} : ${X.n} bougies, ${F.length} FVG, ${O.length} OB, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
fs.writeFileSync(OUT.replace(/\.md$/, '.json'), JSON.stringify(res, (k, v) => (k === 'o' ? undefined : v)));

/* ---------- rapport ---------- */
const d = (s) => new Date(s * 1000).toISOString().slice(0, 10), pct = (v) => (v * 100).toFixed(0) + ' %';
log('# Recherche par backtest : FVG, order blocks, Fibonacci (retracements et extensions)\n');
log(`Données : archives Binance spot (data.binance.vision). Calibration avant le ${d(SPLIT)}, hors échantillon après. Frais : 0,02 % par ordre limite, 0,07 % par stop / sortie au marché (frais + glissement). Généré par \`study/zones_research.js\`.\n`);
log('Lecture des colonnes de résultats : *trades · gagnants · espérance par trade en R (risque initial) · t de Student · espérance du jumeau au hasard (même instant, mêmes distances, sens tiré au sort)*. Une stratégie n’a un avantage crédible que si l’espérance hors échantillon est positive, nettement au-dessus du hasard, avec t ≥ 2, et stable d’une année sur l’autre.\n');
res.forEach(r => {
  log(`\n## ${r.file} (${d(r.from)} → ${d(r.to)}, ${r.n.toLocaleString('fr-FR')} bougies, ${r.nF.toLocaleString('fr-FR')} FVG ≥ 0,5 ATR, ${r.nO.toLocaleString('fr-FR')} OB)\n`);
  r.scen.forEach(s => {
    log(`\n### ${s.label} : que se passe-t-il au premier retour ?\n`);
    log('Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).\n');
    log('Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).\n');
    log(`| Groupe | Zones | ${s.cats.join(' | ')} | Retour atteint 50 % de la zone |`); log('|' + '---|'.repeat(s.cats.length + 3));
    const line = (nm, x) => log(`| ${nm} | ${x.n} | ${x.p.map(pct).join(' | ')} | ${pct(x.d50)} |`);
    line('Toutes', s.all); line('<i>Placebo, toutes</i>', s.allP); s.byB.forEach(([b, x, y]) => { line('Taille ' + b, x); line(`<i>Placebo ${b}</i>`, y); }); s.byT.forEach(([b, x]) => line((b === 'avec' ? 'Dans le sens' : 'Contre le sens') + ' de l’EMA 200', x));
  });
  log(`\n### Stratégies\n`);
  log('| Famille | Stratégie | Par défaut — calibration | Par défaut — hors échantillon | Meilleure config (calibration) | Meilleure — hors échantillon |'); log('|---|---|---|---|---|---|');
  r.strats.forEach(s => log(`| ${s.fam} | ${s.name} | ${fmtS(s.def.cal)} | ${fmtS(s.def.hold)} | ${s.best ? pTxt(s.best) + '<br>' + fmtS(s.bc) : '—'} | ${s.bh ? fmtS(s.bh) : '—'} |`));
});
/* synthèse : candidats qui tiennent hors échantillon */
const cand = []; res.forEach(r => r.strats.forEach(s => { [['par défaut', s.def.hold, s.def.cal, null], ['optimisée', s.bh, s.bc, s.best]].forEach(([k, h, c, p]) => { if (h && h.n >= 30 && h.avgR > 0 && h.t >= 2 && c && c.avgR > 0 && (h.edge === null || h.edge > 0.1)) cand.push({ tf: r.tfl, fam: s.fam, name: s.name, k, h, c, p }); }); }));
cand.sort((a, b) => b.h.t - a.h.t);
const total = res.reduce((a, r) => a + r.strats.reduce((b, s) => b + s.nTried + 1, 0), 0);
md.splice(3, 0, `\n## Synthèse\n\n${total.toLocaleString('fr-FR')} configurations testées en tout. Candidats qui restent positifs hors échantillon (≥ 30 trades, t ≥ 2, calibration positive, au moins 0,1 R au-dessus du hasard) : **${cand.length}**.\n` +
  (cand.length ? '\n| TF | Famille | Stratégie | Config | Calibration | Hors échantillon |\n|---|---|---|---|---|---|\n' + cand.slice(0, 25).map(c => `| ${c.tf} | ${c.fam} | ${c.name} | ${c.k === 'par défaut' ? 'par défaut' : pTxt(c.p)} | ${fmtS(c.c)} | ${fmtS(c.h)} |`).join('\n') + '\n' : '') +
  `\nAvec autant d’essais, quelques candidats apparaissent par hasard (environ 2,5 % des configurations franchissent t ≥ 2 sans aucun avantage) : un candidat n’est crédible que s’il se retrouve sur plusieurs timeframes ou actifs et sous plusieurs réglages voisins.\n`);
fs.writeFileSync(OUT, md.join('\n'));
console.error('rapport : ' + OUT + ' · candidats ' + cand.length);
