/* Bot de trading FICTIF en direct (aucun ordre réel, aucune clé) — stratégie Bollinger conseillée, top 30 du moment, bougies 4h.
   Lancé toutes les 4 heures par GitHub Actions (.github/workflows/bot_fictif.yml), juste après la clôture des bougies 4h.
   À chaque passage :
     1. liste du top 30 (volume 24 h en USDT, hors stablecoins, actions/or tokenisés et paires à levier) ;
     2. récupère les 1000 dernières bougies 4h clôturées de chaque crypto suivie (et de BTC) ;
     3. recalcule les trades avec le moteur du logiciel (app/strat_engine.js : 65 × 2,9, cassure franche, anti-épuisement, vraie cassure) :
        un trade terminé est inscrit pour de bon dans le journal, un trade en cours est une position ouverte ;
     4. simule le portefeuille (risque 0,75 %, 5 positions max, levier 3, wallet saver 10 %, frais OKX) et écrit live/RAPPORT.md,
        live/journal.csv et live/etat.json.
   Pas de dépendance : Node 18+ suffit (fetch intégré).
   Données : API publique de Binance (data-api.binance.vision, données de marché seulement).
   Mode hors ligne (tests) : BOT_DONNEES=<dossier de CSV SYMBOLE-4h.csv> et BOT_MAINTENANT=<date ISO> simulent un passage à cette date. */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const DIR = __dirname, OUTD = process.env.BOT_SORTIE || DIR, F_CFG = path.join(DIR, 'config.json'), F_ETAT = path.join(OUTD, 'etat.json'), F_RAP = path.join(OUTD, 'RAPPORT.md'), F_CSV = path.join(OUTD, 'journal.csv');
const CFG = JSON.parse(fs.readFileSync(F_CFG, 'utf8')), TF = 14400, OFF = process.env.BOT_DONNEES, NOW = process.env.BOT_MAINTENANT ? Date.parse(process.env.BOT_MAINTENANT) / 1000 : Date.now() / 1000;
const HOSTS = ['https://data-api.binance.vision', 'https://api.binance.com', 'https://api1.binance.com'];
const STABLES = new Set(['USDC', 'FDUSD', 'TUSD', 'USDP', 'DAI', 'BUSD', 'USDE', 'USD1', 'RLUSD', 'PYUSD', 'EURI', 'EUR', 'AEUR', 'XUSD', 'BFUSD', 'U', 'USDS', 'PAXG', 'XAUT', 'WBTC', 'WBETH', 'BNSOL']);
const isLev = (b) => /(UP|DOWN|BULL|BEAR)$/.test(b) && b.length > 4;
async function get(p) { let err; for (const h of HOSTS) { try { const r = await fetch(h + p, { headers: { 'User-Agent': 'bot-fictif' } }); if (r.ok) return r.json(); err = new Error(`${h} : ${r.status}`); } catch (e) { err = e; } } throw err; }
/* ---------- données ---------- */
const csvCache = {};
function offCandles(sym) { if (!csvCache[sym]) { const f = path.join(OFF, `${sym}-4h.csv`); csvCache[sym] = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] })) : []; }
  return csvCache[sym].filter(c => c.time + TF <= NOW).slice(-1000); }
async function candles(sym) {
  if (OFF) return offCandles(sym);
  const k = await get(`/api/v3/klines?symbol=${sym}&interval=4h&limit=1000`);
  return k.map(x => ({ time: Math.floor(x[0] / 1000), open: +x[1], high: +x[2], low: +x[3], close: +x[4], volume: +x[5] })).filter(c => c.time + TF <= NOW);   // bougies clôturées seulement
}
async function topList() {
  let rows;
  if (OFF) rows = fs.readdirSync(OFF).filter(f => /USDT-4h\.csv$/.test(f)).map(f => { const sym = f.split('-')[0], k = offCandles(sym); const last = k.slice(-6); return { sym, qv: last.length === 6 && k.length && k[k.length - 1].time + TF > NOW - 2 * TF ? last.reduce((a, c) => a + c.close * c.volume, 0) : 0 }; });
  else rows = (await get('/api/v3/ticker/24hr')).map(x => ({ sym: x.symbol, qv: +x.quoteVolume }));
  return rows.filter(r => r.sym.endsWith('USDT')).map(r => Object.assign(r, { base: r.sym.slice(0, -4) }))
    .filter(r => !STABLES.has(r.base) && !isLev(r.base) && !(CFG.exclure || []).includes(r.base) && !(CFG.motif_actions && new RegExp(CFG.motif_actions).test(r.base) && !(CFG.garder || []).includes(r.base)) && r.qv > 0).sort((a, b) => b.qv - a.qv);
}
/* corrélation 30 jours avec BTC (écarte actions tokenisées, or, stablecoins restants) */
function corrBTC(k, btc) { const bt = new Map(btc.map((x, i) => [x.time, i])), xs = [], ys = [];
  for (let i = Math.max(1, k.length - 180); i < k.length; i++) { const b = bt.get(k[i].time); if (!b) continue; xs.push(Math.log(k[i].close / k[i - 1].close)); ys.push(Math.log(btc[b].close / btc[b - 1].close)); }
  const n = xs.length; if (n < 60) return NaN; const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n; let c = 0, vx = 0, vy = 0;
  for (let i = 0; i < n; i++) { c += (xs[i] - mx) * (ys[i] - my); vx += (xs[i] - mx) ** 2; vy += (ys[i] - my) ** 2; } return vx && vy ? c / Math.sqrt(vx * vy) : NaN; }
const fmtD = (t) => new Date(t * 1000).toISOString().slice(0, 16).replace('T', ' '), usd = (v) => (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' $';
const fmtP = (v) => v >= 1000 ? v.toFixed(1) : v >= 1 ? v.toFixed(4) : v.toPrecision(4);
(async () => {
  const etat = fs.existsSync(F_ETAT) ? JSON.parse(fs.readFileSync(F_ETAT, 'utf8')) : { debut: Math.floor(NOW / TF) * TF, suivis: {}, journal: [], passages: 0 };
  const S = CFG.strategie, fees = CFG.frais, slip = (rk) => rk <= 10 ? fees.glissement_top10 : fees.glissement;
  const btc = await candles('BTCUSDT'); if (btc.length < 300) throw new Error('bougies BTC indisponibles');
  /* 1. top 30 du moment */
  const top = [], refus = [];
  for (const r of await topList()) { if (top.length >= CFG.top) break; if (r.sym === 'BTCUSDT') { top.push(r); continue; }
    const k = await candles(r.sym); if (k.length < 400) { refus.push(`${r.base} (historique court)`); continue; } const c = corrBTC(k, btc);
    if (!(c >= CFG.correlation_min)) { refus.push(`${r.base} (corrélation BTC ${Number.isFinite(c) ? c.toFixed(2) : '?'})`); continue; } r.k = k; top.push(r); }
  const rangNow = new Map(top.map((r, i) => [r.sym, i + 1]));
  for (const [i, r] of top.entries()) { const s = etat.suivis[r.sym]; if (!s) etat.suivis[r.sym] = { depuis: Math.floor(NOW / TF) * TF, jusqua: null, rang: i + 1 }; else { s.jusqua = null; s.rang = i + 1; } }
  for (const [sym, s] of Object.entries(etat.suivis)) if (!rangNow.has(sym) && s.jusqua === null) s.jusqua = Math.floor(NOW / TF) * TF;
  /* 2-3. trades de chaque crypto suivie */
  const known = new Set(etat.journal.map(t => t.sym + ':' + t.tIn)), ouverts = [], prix = {};
  for (const [sym, s] of Object.entries(etat.suivis)) {
    const k = sym === 'BTCUSDT' ? btc : (top.find(r => r.sym === sym) || {}).k || await candles(sym); if (k.length < 400) continue;
    prix[sym] = k[k.length - 1].close; const n = k.length, rk = s.rang || 30;
    const opt = { period: S.periode, mult: S.multiplicateur, cost: 0, from: 300, exit: 'mid', live: true, pre: { minBeyond20: 0.3, trend200: true, antiClimax: S.anti_epuisement, trueBreak: S.vraie_cassure, fresh: S.premiere_cassure || 0 } };
    if (CFG.protection_btc && sym !== 'BTCUSDT') { opt.exitFn = ST.btcGuard(k, btc); opt.exitWhy = 'protection BTC'; }
    for (const t of ST.trades(k, opt)) {
      if (t.tIn < Math.max(etat.debut, s.depuis) || (s.jusqua && t.tIn >= s.jusqua)) continue;
      const enCours = t.j === n - 1 && /^durée/.test(t.why) && t.j - t.i < 40, net = t.ret - 2 * (fees.taker + slip(rk));
      const rec = { sym, rang: rk, tIn: t.tIn, side: t.side, entry: t.entry, sl: t.sl, stopDist: t.stopDist, tOut: t.tOut, exit: t.exit, why: t.why, ret: net, R: net / t.stopDist };
      if (enCours) ouverts.push(Object.assign(rec, { bougies: t.j - t.i, why: 'en cours' }));
      else if (!known.has(sym + ':' + t.tIn)) { etat.journal.push(rec); known.add(sym + ':' + t.tIn); }
    }
  }
  etat.journal.sort((a, b) => a.tIn - b.tIn);
  /* 4. portefeuille : trades terminés + positions ouvertes évaluées au dernier prix */
  const P = ST.portfolio([{ sym: '', tf: '4h', market: 'spot', trades: etat.journal.concat(ouverts.map(o => Object.assign({}, o, { tOut: NOW }))).map(t => Object.assign({ rank: t.rang }, t)) }],
    { capital: CFG.capital, risk: CFG.risque_pct, maxPos: CFG.positions_max, lev: CFG.levier_max, cost: 0, ws: CFG.wallet_saver_pct / 100 });
  const pris = new Set(P.trades.map(t => t.sym + ':' + t.tIn)), st = P.stats, fermes = P.trades.filter(t => t.why !== 'en cours'), opens = P.trades.filter(t => t.why === 'en cours');
  etat.passages++; etat.dernier = Math.floor(NOW); etat.capital = st.capital; etat.wallet_saver = st.ws;
  fs.writeFileSync(F_ETAT, JSON.stringify(etat, null, 1));
  fs.writeFileSync(F_CSV, ['entree_utc,crypto,sens,prix_entree,stop,sortie_utc,prix_sortie,raison,R,resultat_usd,pris_en_portefeuille'].concat(etat.journal.map(t => { const p = P.trades.find(x => x.sym === t.sym && x.tIn === t.tIn);
    return [fmtD(t.tIn), t.sym, t.side > 0 ? 'achat' : 'vente', t.entry, t.sl.toFixed(6), fmtD(t.tOut), t.exit, `"${t.why}"`, t.R.toFixed(3), p ? p.pnl.toFixed(2) : '', pris.has(t.sym + ':' + t.tIn) ? 'oui' : 'non (positions max)'].join(','); })).join('\n') + '\n');
  const L = [`# Bot de trading fictif — rapport\n`, `**Dernier passage : ${fmtD(NOW)} UTC** · démarré le ${fmtD(etat.debut)} UTC · ${etat.passages} passage(s). Aucun ordre réel : simulation avec les prix réels de Binance.\n`,
    `Stratégie : Bollinger ${S.periode} × ${S.multiplicateur} en 4h, sortie à la moyenne (40 bougies max), filtres cassure franche, anti-épuisement${S.vraie_cassure ? ', vraie cassure' : ''}${S.premiere_cassure ? ', première cassure' : ''}${CFG.protection_btc ? ', protection BTC' : ''}. Risque ${CFG.risque_pct} % par trade, ${CFG.positions_max} positions max, levier max ${CFG.levier_max}, wallet saver ${CFG.wallet_saver_pct} %, frais OKX.\n`,
    '## Capital\n', '| Total | dont wallet saver (à l’abri) | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |', '|---|---|---|---|---|---|---|',
    `| **${usd(st.capital)}** | **${usd(st.ws)}** | ${usd(st.trading)} | ${(st.ret >= 0 ? '+' : '') + (st.ret * 100).toFixed(1)} % | ${(st.maxDD * 100).toFixed(1)} % | ${fermes.length} | ${fermes.length ? (fermes.filter(t => t.pnl > 0).length / fermes.length * 100).toFixed(0) + ' %' : '—'} |\n`,
    `## Positions ouvertes (${opens.length})\n`, '| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | En cours depuis | Résultat latent |', '|---|---|---|---|---|---|---|---|',
    ...opens.map(t => `| ${t.sym.replace('USDT', '')} | ${t.side > 0 ? 'ACHAT' : 'VENTE'} | ${fmtD(t.tIn)} | ${fmtP(t.entry)} | ${fmtP(t.sl)} | ${fmtP(prix[t.sym])} | ${t.bougies} bougies | ${(t.R >= 0 ? '+' : '') + t.R.toFixed(2)} R · ${usd(t.pnl)} |`),
    ouverts.length > opens.length ? `\n*${ouverts.length - opens.length} signal(aux) en cours non pris : déjà ${CFG.positions_max} positions ouvertes.*` : '',
    '\n## 20 derniers trades terminés\n', '| Crypto | Sens | Entrée (UTC) | Sortie (UTC) | Raison | R | Résultat |', '|---|---|---|---|---|---|---|',
    ...fermes.slice(-20).reverse().map(t => `| ${t.sym.replace('USDT', '')} | ${t.side > 0 ? 'achat' : 'vente'} | ${fmtD(t.tIn)} | ${fmtD(t.tOut)} | ${t.why} | ${(t.R >= 0 ? '+' : '') + t.R.toFixed(2)} | ${usd(t.pnl)} |`),
    `\n## Cryptos suivies (top ${CFG.top} du moment)\n`, top.map((r, i) => `${i + 1}. ${r.base}`).join(' · '), refus.length ? `\n\nÉcartées : ${refus.join(', ')}.` : ''];
  fs.writeFileSync(F_RAP, L.join('\n') + '\n');
  console.log(`passage ${fmtD(NOW)} : total ${usd(st.capital)} (WS ${usd(st.ws)}), ${opens.length} position(s) ouverte(s), ${fermes.length} trade(s) terminé(s)`);
})().catch(e => { console.error('Échec du passage :', e.message); process.exit(1); });
