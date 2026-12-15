/* Deux Bollinger : celles de Binance (20 × 2, réglage par défaut) et les nôtres (65 × 2,9 ou 260 × 2,9). Protocole : docs/DEUX_BOLLINGER.md (écrit avant).
   N. Nouvelle stratégie « de la bande Binance à la nôtre » : 1re clôture au-delà de la bande 20 × 2, encore dans notre bande, dans le sens de l'EMA 200 ;
      objectif = notre bande (touchée en cours de bougie), stop à la moyenne 20 (N1) ou à 1,5 ATR (N2), 20 bougies au plus.
   U. Filtres d'entrée sur notre cassure selon la 20 × 2 : U1 la cassure est la 1re sortie de la 20 × 2 depuis 10 bougies (départ net) ;
      U2 le prix « marchait » déjà le long de la 20 × 2 (au moins 3 clôtures au-delà dans les 10 bougies) ; U3 la bande 20 × 2 s'écarte (largeur en hausse sur 5 bougies).
   S. Sorties sur la 20 × 2 : S1 sortie à la clôture de l'autre côté de la moyenne 20 au lieu de notre moyenne ; S2 idem mais seulement une fois à +1 R ;
      S3 sortie à la 1re clôture qui rentre dans la bande 20 × 2 après être sortie au-delà de notre bande.
   Usage : DATA=<dossier des données> [STRATS=4h,1h,1h0] node study/deux_bollinger.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad', nn = Number.isFinite;
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000, slip = q => q <= 10 ? 0.0001 : q <= 30 ? 0.0003 : 0.0005;
const SETS = tf => [['2020-2023', S + '/data/' + tf, D(2020), D(2024), 1, 30], ['2024-2025', S + '/data/' + tf, D(2024), D(2026), 1, 30],
  ['2026', S + '/d26/' + tf, D(2026), D(2027), 1, 30], ['n° 31-100', S + '/d31/' + tf, D(2024), D(2027), 31, 100]];
const STRATS = [['4h', '4h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0 }], ['1h', '1h', { period: 260, mult: 2.9, maxBars: 160, stopATR: 2, fresh: 100, vol: 2 }],
  ['1h0', '1h', { period: 65, mult: 2.9, maxBars: 40, stopATR: 0.5, fresh: 25, vol: 0, climaxVol: 0 }]].filter(([id]) => (process.env.STRATS || '4h,1h,1h0').split(',').includes(id));
const NOMS = { '4h': '4h (65 × 2,9)', '1h': '1h (260 × 2,9)', '1h0': '1h expérimentale (65 × 2,9, sans la règle BTC)' };
const load = f => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0).map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: x[5] }));
const ema = (c, p) => { const o = new Array(c.length).fill(NaN), k2 = 2 / (p + 1); let e = NaN; for (let i = 0; i < c.length; i++) { e = nn(e) ? e + k2 * (c[i] - e) : c[i]; if (i >= p - 1) o[i] = e; } return o; };
const pf = (L, tf) => ST.portfolio([{ sym: '', tf, market: 'spot', trades: L }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).stats;
const mR = L => L.length ? L.reduce((s, t) => s + t.R, 0) / L.length : NaN;
const tw = L => { const w = {}; for (const t of L) { const k = Math.floor(t.tIn / 604800); w[k] = (w[k] || 0) + t.R; } const v = Object.values(w), n = v.length; if (n < 3) return 0;
  const m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)); return sd > 0 ? m / sd * Math.sqrt(n) : 0; };
const cell = (L, tf) => { if (!L.length) return '— (0)'; const P = pf(L, tf), m = mR(L); return `${m >= 0 ? '+' : ''}${m.toFixed(2)} R (t ${tw(L).toFixed(1)}) · ${L.length} · ${P.ret >= 0 ? '+' : ''}${(P.ret * 100).toFixed(0)} % (${(P.maxDD * 100).toFixed(0)} %)`; };
const OUT = [], say = x => { OUT.push(x); console.log(x); };

for (const [id, tf, B] of STRATS) {
  const R = {};
  for (const [nm, dir, a, b, r0, r1] of SETS(tf)) {
    const L = R[nm] = { base: [], u1: [], u2: [], u3: [], s1: [], s2: [], s3: [], n1: [], n2: [], n1hit: 0, n2hit: 0, ctrl: 0 };
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-' + tf + '.csv'))) {
      const sym = f.split('-')[0];
      const k = load(dir + '/' + f).filter(x => x.time >= a - (tf === '4h' ? 400 : 100) * 86400 && x.time < b + 60 * 86400); if (k.length < 600) continue;
      const o = k.map(x => x.open), h = k.map(x => x.high), l = k.map(x => x.low), c = k.map(x => x.close), n = c.length;
      const BB = ST.bands(c, B.period, B.mult), B20 = ST.bands(c, 20, 2), A = ST.atr(h, l, c, 14), E = ema(c, 200);
      const band = (q, s) => s > 0 ? BB.up[q] : BB.lo[q], b20 = (q, s) => s > 0 ? B20.up[q] : B20.lo[q], out20 = (q, s) => s * (c[q] - b20(q, s)) > 0, w20 = q => (B20.up[q] - B20.lo[q]) / B20.mid[q];
      const inSet = t => t.tIn >= a && t.tIn < b && rk(sym, t.tIn) >= r0 && rk(sym, t.tIn) <= r1;
      const fin = (t, ret) => { const q = rk(sym, t.tIn), r = ret - 2 * (0.001 + slip(q)); return Object.assign({}, t, { sym, rank: q, ret: r, R: r / t.stopDist }); };
      // sortie du bot recalculée, avec variantes de sortie sur la 20 × 2
      function exitSim(t, v) {
        const s = t.side, i = t.i, px = c[i], sl = t.sl, R1 = Math.abs(px - sl); let x = null, j, beyond = true, best = px;   // la bougie de cassure est déjà au-delà de notre bande
        for (j = i + 1; j <= Math.min(n - 1, i + B.maxBars); j++) {
          if (s > 0 ? l[j] <= sl : h[j] >= sl) { x = s > 0 ? Math.min(sl, o[j]) : Math.max(sl, o[j]); break; }
          const midOurs = s > 0 ? c[j] < BB.mid[j] : c[j] > BB.mid[j], mid20 = s > 0 ? c[j] < B20.mid[j] : c[j] > B20.mid[j];
          best = s > 0 ? Math.max(best, c[j]) : Math.min(best, c[j]); const g = s * (best - px) / R1;
          if (v === 's1' ? mid20 : v === 's2' ? (g >= 1 ? mid20 : midOurs) : midOurs) { x = c[j]; break; }
          if (v === 's3') { if (s * (c[j] - band(j, s)) > 0) beyond = true; else if (beyond && !out20(j, s)) { x = c[j]; break; } }
        }
        if (x === null) { j = Math.min(n - 1, i + B.maxBars); x = c[j]; }
        return { ret: s * (x / px - 1), tOut: k[j].time, exit: x, j };
      }
      const pre = { minBeyond20: 0.3, trend200: true, antiClimax: true, climaxVol: B.climaxVol, trueBreak: true, fresh: B.fresh, minVolR: B.vol };
      for (const t of ST.trades(k, { period: B.period, mult: B.mult, cost: 0, from: Math.max(300, B.period + 20), exit: 'mid', maxBars: B.maxBars, stopATR: B.stopATR, pre })) {
        if (!inSet(t)) continue; const i = t.i, s = t.side;
        const e0 = exitSim(t, 'base'); if (e0.j === t.j && Math.abs(e0.exit - t.exit) <= 1e-9 * t.exit) L.ctrl++;
        const x = fin(t, t.ret); L.base.push(x);
        let prev = 0; for (let q = i - 10; q < i; q++) if (q > 0 && out20(q, s)) prev++;
        if (prev === 0) L.u1.push(x); if (prev >= 3) L.u2.push(x); if (i >= 5 && w20(i) > w20(i - 5)) L.u3.push(x);
        for (const v of ['s1', 's2', 's3']) { const e = exitSim(t, v); L[v].push(fin(Object.assign({}, t, { tOut: e.tOut }), e.ret)); }
      }
      // N : de la bande Binance à la nôtre
      let busy = -1;
      for (let i = Math.max(300, B.period + 20); i < n - 1; i++) {
        if (!(A[i] > 0) || !nn(E[i]) || !nn(BB.up[i]) || k[i].time < a || k[i].time >= b) continue;
        for (const s of [1, -1]) {
          if (!out20(i, s) || out20(i - 1, s) || !(s * (c[i] - E[i]) > 0) || !(s * (band(i, s) - c[i]) / A[i] >= 0.5)) continue;   // 1re sortie de la 20 × 2, notre bande encore à 0,5 ATR au moins
          if (i <= busy) continue;
          for (const [key, sl0] of [['n1', B20.mid[i]], ['n2', c[i] - s * 1.5 * A[i]]]) {
            if (!(s * (c[i] - sl0) > 0)) continue; let x = null, j, hit = false;
            for (j = i + 1; j <= Math.min(n - 1, i + 20); j++) {
              if (s > 0 ? l[j] <= sl0 : h[j] >= sl0) { x = s > 0 ? Math.min(sl0, o[j]) : Math.max(sl0, o[j]); break; }
              const tp = band(j - 1, s); if (s > 0 ? h[j] >= tp : l[j] <= tp) { x = s > 0 ? Math.max(tp, o[j]) : Math.min(tp, o[j]); hit = true; break; } }
            if (x === null) { j = Math.min(n - 1, i + 20); x = c[j]; }
            const t = { i, j, tIn: k[i].time, tOut: k[j].time, side: s, entry: c[i], sl: sl0, exit: x, stopDist: Math.abs(c[i] - sl0) / c[i] };
            if (inSet(t)) { L[key].push(fin(t, s * (x / c[i] - 1))); if (hit) L[key + 'hit']++; }
            if (key === 'n1') busy = j;
          }
        }
      }
    }
  }
  const P = SETS(tf).map(x => x[0]), row = (lab, f) => say(`| ${lab} | ` + P.map(nm => cell(f(R[nm]), tf)).join(' | ') + ' |'), head = hh => say(`\n| ${hh} | ` + P.join(' | ') + ' |\n|---|' + P.map(() => '---|').join(''));
  say(`\n## ${NOMS[id]}\n\nContrôle : sorties recalculées identiques au moteur pour ` + P.map(nm => `${R[nm].ctrl}/${R[nm].base.length}`).join(', ') + ' trades. Chaque case : R moyen (t hebdo) · trades · portefeuille (pire baisse).');
  head('N. De la bande Binance à la nôtre (nouvelle stratégie, seule)');
  row('N1. Stop à la moyenne 20', x => x.n1); row('N2. Stop à 1,5 ATR', x => x.n2);
  say('| part des trades qui touchent notre bande | ' + P.map(nm => `N1 ${Math.round(100 * R[nm].n1hit / Math.max(1, R[nm].n1.length))} % · N2 ${Math.round(100 * R[nm].n2hit / Math.max(1, R[nm].n2.length))} %`).join(' | ') + ' |');
  head('U. Notre cassure, filtrée selon la 20 × 2'); row('bot', x => x.base); row('U1. Départ net (aucune clôture au-delà de la 20 × 2 dans les 10 bougies)', x => x.u1);
  row('U2. Le prix marchait déjà le long de la 20 × 2 (≥ 3 clôtures au-delà sur 10)', x => x.u2); row('U3. La bande 20 × 2 s\'écarte (largeur en hausse sur 5 bougies)', x => x.u3);
  head('S. Sorties sur la 20 × 2'); row('bot (moyenne de notre bande)', x => x.base); row('S1. Moyenne 20 au lieu de la nôtre', x => x.s1);
  row('S2. Moyenne 20 une fois à +1 R, sinon la nôtre', x => x.s2); row('S3. Retour dans la bande 20 × 2 après être sorti de la nôtre', x => x.s3);
}
fs.writeFileSync(S + '/deux_bollinger.md', OUT.join('\n') + '\n');
