/* Momentum entre cryptos (« rotation ») : une 2e stratégie, très différente du bot, pour réduire la pire baisse en les mélangeant.

   PROTOCOLE FIGÉ AVANT LE PREMIER LANCEMENT (13/12/2026). Stratégie jamais testée dans ce dépôt.
   Univers de la semaine : top 30 de l'année (paires les plus échangées en décembre de l'année précédente : pas de biais du survivant),
   crypto retenue si elle a un prix au moment du choix et à la date de la mesure. Prix = clôtures des bougies 4h Binance spot.
   Chaque lundi 00:00 UTC, on classe les cryptos selon leur variation sur L jours, puis on garde la position une semaine.
   Frais OKX à chaque changement de poids : 0,10 % + glissement 0,01 % (top 10) / 0,03 % (n° 11-30), sur la part échangée.
     M1  achat des 5 meilleures sur 28 jours, toujours investi
     M2  M1, mais seulement si BTC est au-dessus de sa moyenne 50 jours (sinon tout en dollars)
     M3  achat des 5 meilleures + vente des 5 pires sur 28 jours (pour information : vendre demande des contrats à terme ; financement non compté)
     M2-14 / M2-56 : M2 avec une mesure sur 14 ou 56 jours (contrôle de robustesse, pas des candidats)
   Références : BTC acheté et gardé ; le bot 4h (portefeuille 10 000 $, risque 0,75 %, 5 places, levier 3).
   Mélange : 50 % bot 4h + 50 % M2, rééquilibré chaque semaine.
   Périodes : sélection 2020-2023 ; test 2024-2025 ; test final 2026 (janvier-novembre), regardé une seule fois.
   Critères (fixés avant) :
     sélection : Sharpe de M2 > 0 et > Sharpe de BTC gardé ; M2-14 et M2-56 avec un Sharpe > 0 ; Sharpe du mélange > Sharpe du bot seul.
     test 2024-2025 puis 2026 : Sharpe du mélange > Sharpe du bot seul ET pire baisse du mélange ≤ celle du bot seul.
   (Sharpe = moyenne / écart-type des rendements hebdomadaires × √52.)
   Usage : node study/momentum_cryptos.js <4h 2019-2025> <4h 2025-2026> <univers.json> [final] */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [D4, D4b, UF, FIN] = process.argv.slice(2), U = JSON.parse(fs.readFileSync(UF, 'utf8')), nn = Number.isFinite;
const OUT = path.join(__dirname, '..', 'docs', 'MOMENTUM_CRYPTOS.md'), DAY = 86400, WEEK = 7 * DAY, H4 = 14400;
const P0 = Date.UTC(2020, 0, 6) / 1000, PS = Date.UTC(2024, 0, 1) / 1000, Y26 = Date.UTC(2026, 0, 1) / 1000, END = Date.UTC(2026, 10, 30) / 1000;
/* prix : clôture de la bougie 4h qui finit à l'instant T */
const PX = {};
for (const dir of [D4, D4b]) for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-4h.csv'))) {
  const sym = f.split('-')[0], m = PX[sym] || (PX[sym] = new Map());
  for (const l of fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n')) { const r = l.split(','); if (+r[4] > 0) m.set(+r[0] + H4, +r[4]); }
}
const price = (sym, T) => { const m = PX[sym]; if (!m) return NaN; for (let k = 0; k < 6; k++) { const p = m.get(T - k * H4); if (p) return p; } return NaN; };   // tolère 1 jour de trou
const lastPrice = (sym, T) => { const m = PX[sym]; if (!m) return NaN; for (let k = 0; k < 6 * 30; k++) { const p = m.get(T - k * H4); if (p) return p; } return NaN; };
const univ = (T) => (U[String(new Date(T * 1000).getUTCFullYear())] || []).slice(0, 30);
const feeOf = (sym, T) => 0.001 + (univ(T).indexOf(sym) < 10 ? 0.0001 : 0.0003);
const sma = (sym, T, n) => { let s = 0; for (let d = 0; d < n; d++) { const p = price(sym, T - d * DAY); if (!nn(p)) return NaN; s += p; } return s / n; };

function momentum(L, opt, a, b) {
  const out = []; let w = new Map();   // poids actuels (après dérive)
  for (let T = P0; T + WEEK <= b; T += WEEK) {
    let target = new Map();
    const risk = !opt.btc || price('BTCUSDT', T) > sma('BTCUSDT', T, 50);
    if (risk) {
      const sc = univ(T).map(s => ({ s, r: price(s, T) / price(s, T - L * DAY) - 1 })).filter(x => nn(x.r)).sort((x, y) => y.r - x.r);
      const n = opt.n || 5; if (sc.length >= 2 * n) { sc.slice(0, n).forEach(x => target.set(x.s, (opt.ls ? 0.5 : 1) / n)); if (opt.ls) sc.slice(-n).forEach(x => target.set(x.s, -0.5 / n)); }
    }
    let cost = 0; const keys = new Set([...w.keys(), ...target.keys()]); for (const s of keys) cost += Math.abs((target.get(s) || 0) - (w.get(s) || 0)) * feeOf(s, T);
    let r = -cost; const nw = new Map(); let tot = 1 - cost;
    for (const [s, x] of target) { const p0 = price(s, T); let p1 = price(s, T + WEEK); if (!nn(p1)) p1 = lastPrice(s, T + WEEK); const ri = nn(p0) && nn(p1) ? p1 / p0 - 1 : 0; r += x * ri; nw.set(s, x * (1 + ri)); }
    const eq = 1 + r; for (const [s, x] of nw) nw.set(s, x / (eq || 1)); w = nw; if (!target.size) w = new Map();
    if (T >= a) out.push({ T, r });
  }
  return out;
}
const hold = (sym, a, b) => { const o = []; for (let T = P0; T + WEEK <= b; T += WEEK) { const p0 = price(sym, T), p1 = price(sym, T + WEEK); if (T >= a) o.push({ T, r: nn(p0) && nn(p1) ? p1 / p0 - 1 : 0 }); } return o; };
/* bot 4h : portefeuille sur les trades du moteur, puis rendement hebdomadaire de sa courbe */
const rankOf = (sym, t) => { const L = U[String(new Date(t * 1000).getUTCFullYear())]; if (!L) return 0; const r = L.indexOf(sym); return r < 0 || r >= 30 ? 0 : r + 1; };
function botWeekly(dir, a, b) {
  const T = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-4h.csv'))) {
    const sym = f.split('-')[0], k = fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] })); if (k.length < 600) continue;
    for (const t of ST.trades(k, { period: 65, mult: 2.9, cost: 0, from: 300, exit: 'mid', maxBars: 40, stopATR: 0.5, pre: { minBeyond20: 0.3, trend200: true, antiClimax: true, trueBreak: true, fresh: 25 } })) {
      const tIn = t.tIn + H4; if (tIn < a || tIn >= b) continue; const rk = rankOf(sym, t.tIn); if (!rk) continue; const net = t.ret - 2 * (0.001 + (rk <= 10 ? 0.0001 : 0.0003));
      T.push({ sym, rank: rk, tIn, tOut: t.tOut + H4, ret: net, stopDist: t.stopDist, R: net / t.stopDist }); }
  }
  T.sort((x, y) => x.tIn - y.tIn || x.rank - y.rank || (x.sym < y.sym ? -1 : 1));
  const cv = ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: T }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 }).curve;
  const val = (t) => { let v = 10000; for (const p of cv) { if (p.time > t) break; v = p.value; } return v; };
  const o = []; for (let t = P0; t + WEEK <= b; t += WEEK) if (t >= a) o.push({ T: t, r: val(t + WEEK) / val(t) - 1 }); return o;
}
const stats = (S) => { const r = S.map(x => x.r), m = r.reduce((a, b) => a + b, 0) / r.length, sd = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / (r.length - 1)); let e = 1, pk = 1, dd = 0; for (const x of r) { e *= 1 + x; pk = Math.max(pk, e); dd = Math.max(dd, 1 - e / pk); } return { sharpe: sd ? m / sd * Math.sqrt(52) : 0, ret: e - 1, dd, n: r.length }; };
const mix = (A, B) => A.map((x, i) => ({ T: x.T, r: 0.5 * x.r + 0.5 * (B[i] ? B[i].r : 0) }));
const corr = (A, B) => { const a = A.map(x => x.r), b = B.map(x => x.r), n = Math.min(a.length, b.length), ma = a.slice(0, n).reduce((x, y) => x + y, 0) / n, mb = b.slice(0, n).reduce((x, y) => x + y, 0) / n; let s = 0, sa = 0, sb = 0; for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return s / Math.sqrt(sa * sb); };
const pc = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(0) + ' %', f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
const PER = [['Sélection 2020-2023', P0, PS, D4], ['Test 2024-2025', PS, Y26, D4], ['Test final 2026 (janv.-nov.)', Y26, END, D4b]];
const L = ['# Momentum entre cryptos : une 2e stratégie pour mélanger au bot\n', 'Protocole, variantes et critères figés dans l’en-tête de `study/momentum_cryptos.js` avant le premier lancement. Chaque lundi, achat des cryptos du top 30 (de l’année, sans biais du survivant) qui ont le plus monté ; frais OKX à chaque rééquilibrage.\n'];
let verdict = null;
for (const [nm, a, b, dir] of PER) {
  if (b === END && FIN !== 'final') break;
  if (b === Y26 && verdict === false) { L.push(`## ${nm}\n`, 'Non lancé : critères de sélection non remplis.\n'); break; }
  if (b === END && verdict === false) break;
  const bot = botWeekly(dir, a, b), S = { 'BTC gardé': hold('BTCUSDT', a, b), 'Bot 4h': bot, M1: momentum(28, {}, a, b), M2: momentum(28, { btc: 1 }, a, b), M3: momentum(28, { ls: 1 }, a, b), 'M2-14': momentum(14, { btc: 1 }, a, b), 'M2-56': momentum(56, { btc: 1 }, a, b) };
  S['50 % bot + 50 % M2'] = mix(bot, S.M2);
  L.push(`## ${nm}\n`, '| Série | Semaines | Rendement | Pire baisse | Sharpe | Corrélation avec le bot |', '|---|---|---|---|---|---|');
  const st = {}; for (const [k, X] of Object.entries(S)) { st[k] = stats(X); L.push(`| ${k} | ${st[k].n} | ${pc(st[k].ret)} | ${(st[k].dd * 100).toFixed(0)} % | ${f2(st[k].sharpe)} | ${k === 'Bot 4h' ? '—' : f2(corr(X, bot))} |`); console.log(nm, k.padEnd(20), pc(st[k].ret), (st[k].dd * 100).toFixed(0), f2(st[k].sharpe)); }
  const mixOk = st['50 % bot + 50 % M2'].sharpe > st['Bot 4h'].sharpe;
  if (a === P0) { verdict = st.M2.sharpe > 0 && st.M2.sharpe > st['BTC gardé'].sharpe && st['M2-14'].sharpe > 0 && st['M2-56'].sharpe > 0 && mixOk;
    L.push('', `Critères de sélection : Sharpe M2 > 0 et > BTC gardé ; M2-14 et M2-56 > 0 ; mélange > bot seul → **${verdict ? 'remplis' : 'non remplis'}**.\n`); }
  else { const ok = mixOk && st['50 % bot + 50 % M2'].dd <= st['Bot 4h'].dd; L.push('', `Critère : Sharpe du mélange > bot seul et pire baisse du mélange ≤ bot seul → **${ok ? 'réussi' : 'échec'}**.\n`); if (!ok && b === Y26) verdict = false; }
}
fs.writeFileSync(OUT, L.join('\n') + '\n'); console.log('écrit', OUT);
