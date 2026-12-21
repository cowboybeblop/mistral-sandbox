/* Bot de trading FICTIF en direct (aucun ordre réel, aucune clé) — stratégies Bollinger conseillées en 4h ET en 1h, top 30 du moment.
   Lancé toutes les 15 minutes par GitHub Actions (le workflow se relance lui-même) (.github/workflows/bot_fictif.yml), quelques minutes après la clôture des bougies.
   À chaque passage :
     1. liste du top 30 (volume 24 h en USDT, hors stablecoins, actions/or tokenisés, paires à levier, cryptos non corrélées à BTC) ;
     2. pour chaque stratégie de live/config.json (4h, 1h) : 1000 dernières bougies clôturées de chaque crypto suivie ;
     3. trades recalculés avec le moteur du logiciel (app/strat_engine.js) : un trade terminé est inscrit pour de bon dans le journal,
        un trade en cours est une position ouverte ;
     4. portefeuille fictif séparé par stratégie (10 000 $ chacun ; risque, positions, levier, wallet saver, frais OKX) ;
     5. écrit live/RAPPORT.md, live/journal_<tf>.csv, live/etat.json et les données du tableau de bord (docs/data/tableau.json à la racine du dépôt) ;
     6. VARIANTES EN TEST (config.json « variantes ») : mêmes signaux que les stratégies, mais portefeuille à part avec une taille de position différente :
        « foule » = risque × 4/3 si le financement du perpétuel (moyenne des 3 derniers taux avant l'entrée) n'est pas du côté du trade
        (achat : ≤ +0,01 % ; vente : ≥ +0,01 %), × 2/3 sinon, × 1 sans donnée (docs/FINANCEMENT_FILTRE.md, VERIF_3ANS.md) ;
        « fraicheur » = risque × 4/3 si la crypto a fait ≤ 5 % dans le sens du trade sur les 7 jours avant la cassure, × 2/3 sinon (docs/PISTES_PORTEFEUILLE.md).
        Financement : API des perpétuels Binance (fapi), sinon OKX (taux du swap USDT) ; mis en cache dans etat.json.
   Node 18+ (fetch intégré), sans dépendance. Données : API publique de Binance (data-api.binance.vision, données de marché seulement).
   Hors ligne (tests) : BOT_DONNEES=<dossier CSV 4h> BOT_DONNEES_1H=<dossier CSV 1h> BOT_MAINTENANT=<date ISO> BOT_SORTIE=<dossier> [BOT_FINANCEMENT=<dossier CSV financement>]. */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const V7 = require('./v7');
const DIR = __dirname, OUTD = process.env.BOT_SORTIE || DIR, PAGE = process.env.BOT_SORTIE ? path.join(OUTD, 'page') : path.join(DIR, '..', '..', 'docs');
const CFG = JSON.parse(fs.readFileSync(path.join(DIR, 'config.json'), 'utf8')), F_ETAT = path.join(OUTD, 'etat.json'), F_RAP = path.join(OUTD, 'RAPPORT.md');
const NOW = process.env.BOT_MAINTENANT ? Date.parse(process.env.BOT_MAINTENANT) / 1000 : Date.now() / 1000, OFF = { '4h': process.env.BOT_DONNEES, '1h': process.env.BOT_DONNEES_1H, '15m': process.env.BOT_DONNEES_15M }, TFS = { '15m': 900, '1h': 3600, '4h': 14400 };
const HOSTS = ['https://data-api.binance.vision', 'https://api.binance.com', 'https://api1.binance.com'];
const STABLES = new Set(['USDC', 'FDUSD', 'TUSD', 'USDP', 'DAI', 'BUSD', 'USDE', 'USD1', 'RLUSD', 'PYUSD', 'EURI', 'EUR', 'AEUR', 'XUSD', 'BFUSD', 'U', 'USDS', 'PAXG', 'XAUT', 'WBTC', 'WBETH', 'BNSOL']);
const isLev = (b) => /(UP|DOWN|BULL|BEAR)$/.test(b) && b.length > 4;
async function get(p) { let err; for (const h of HOSTS) { try { const r = await fetch(h + p, { headers: { 'User-Agent': 'bot-fictif' } }); if (r.ok) return r.json(); err = new Error(`${h} : ${r.status}`); } catch (e) { err = e; } } throw err; }
/* ---------- données ---------- */
const cache = {};
async function candles(sym, tf, nb = 1000) {   // nb : nombre de bougies voulues (plusieurs requêtes de 1000 si besoin, ex. 15m à grande période)
  const key = sym + tf + ':' + nb; if (cache[key]) return cache[key];
  if (OFF['4h']) { const dir = OFF[tf], f = dir && path.join(dir, `${sym}-${tf}.csv`), all = f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[4] > 0).map(r => ({ time: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: r[5] })) : [];
    return cache[key] = all.filter(c => c.time + TFS[tf] <= NOW).slice(-nb); }
  let k = await get(`/api/v3/klines?symbol=${sym}&interval=${tf}&limit=1000`);
  while (k.length < nb && k.length) { const avant = await get(`/api/v3/klines?symbol=${sym}&interval=${tf}&limit=1000&endTime=${k[0][0] - 1}`); if (!avant.length) break; k = avant.concat(k); }
  k = k.slice(-nb);
  return cache[key] = k.map(x => ({ time: Math.floor(x[0] / 1000), open: +x[1], high: +x[2], low: +x[3], close: +x[4], volume: +x[5] })).filter(c => c.time + TFS[tf] <= NOW);   // bougies clôturées seulement
}
async function topList() {
  let rows;
  if (OFF['4h']) rows = await Promise.all(fs.readdirSync(OFF['4h']).filter(f => /USDT-4h\.csv$/.test(f)).map(async f => { const sym = f.split('-')[0], k = await candles(sym, '4h'), last = k.slice(-6);
    return { sym, qv: last.length === 6 && k[k.length - 1].time + 14400 > NOW - 28800 ? last.reduce((a, c) => a + c.close * c.volume, 0) : 0 }; }));
  else rows = (await get('/api/v3/ticker/24hr')).map(x => ({ sym: x.symbol, qv: +x.quoteVolume }));
  return rows.filter(r => r.sym.endsWith('USDT')).map(r => Object.assign(r, { base: r.sym.slice(0, -4) }))
    .filter(r => !STABLES.has(r.base) && !isLev(r.base) && !(CFG.exclure || []).includes(r.base) && !(CFG.motif_actions && new RegExp(CFG.motif_actions).test(r.base) && !(CFG.garder || []).includes(r.base)) && r.qv > 0).sort((a, b) => b.qv - a.qv);
}
function corrBTC(k, btc) { const bt = new Map(btc.map((x, i) => [x.time, i])), xs = [], ys = [];
  for (let i = Math.max(1, k.length - 180); i < k.length; i++) { const b = bt.get(k[i].time); if (!b) continue; xs.push(Math.log(k[i].close / k[i - 1].close)); ys.push(Math.log(btc[b].close / btc[b - 1].close)); }
  const n = xs.length; if (n < 60) return NaN; const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n; let c = 0, vx = 0, vy = 0;
  for (let i = 0; i < n; i++) { c += (xs[i] - mx) * (ys[i] - my); vx += (xs[i] - mx) ** 2; vy += (ys[i] - my) ** 2; } return vx && vy ? c / Math.sqrt(vx * vy) : NaN; }
/* financement du perpétuel : moyenne des 3 derniers taux versés avant l'instant t (s) ; null si indisponible */
async function financement(sym, t) {
  if (OFF['4h']) { const d = process.env.BOT_FINANCEMENT; if (!d) return null; for (const nm of [sym, '1000' + sym]) { const f = path.join(d, `${nm}-funding.csv`); if (!fs.existsSync(f)) continue;
      const F = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(r => r[0] < t && r[0] > t - 30 * 3600); if (F.length >= 3) return { f: F.slice(-3).reduce((a, r) => a + r[1], 0) / 3, src: 'archives Binance' }; } return null; }
  for (const nm of [sym, '1000' + sym]) { try { const r = await fetch(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${nm}&startTime=${(t - 30 * 3600) * 1000}&endTime=${t * 1000}&limit=10`, { headers: { 'User-Agent': 'bot-fictif' } });
      if (r.ok) { const a = (await r.json()).filter(x => x.fundingTime < t * 1000); if (a.length >= 3) return { f: a.slice(-3).reduce((s, x) => s + +x.fundingRate, 0) / 3, src: 'Binance' }; } } catch (e) { } }
  try { const base = sym.replace(/USDT$/, ''), r = await fetch(`https://www.okx.com/api/v5/public/funding-rate-history?instId=${base}-USDT-SWAP&after=${t * 1000}&limit=3`, { headers: { 'User-Agent': 'bot-fictif' } });
    if (r.ok) { const a = ((await r.json()).data || []).filter(x => +x.fundingTime < t * 1000); if (a.length >= 3) return { f: a.slice(0, 3).reduce((s, x) => s + +(x.realizedRate || x.fundingRate), 0) / 3, src: 'OKX' }; } } catch (e) { }
  return null;
}
/* prix d'une crypto à l'instant T (s) : ouverture de la bougie 1 min qui commence à T ou juste après ; null hors ligne ou si indisponible */
async function prixA(sym, T) { if (OFF['4h']) return null; try { const k = await get(`/api/v3/klines?symbol=${sym}&interval=1m&startTime=${T * 1000}&limit=1`); return k.length ? +k[0][1] : null; } catch (e) { return null; } }
const fmtD = (t) => new Date(t * 1000).toISOString().slice(0, 16).replace('T', ' '), usd = (v) => (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' $';
const fmtP = (v) => v >= 1000 ? v.toFixed(1) : v >= 1 ? v.toFixed(4) : v.toPrecision(4);
/* radar : à quelle distance (en ATR) chaque crypto suivie est-elle de déclencher un signal, sur la dernière bougie clôturée */
function radar(k, S, sym, rang, regleBtc, regleHaus) {
  const c = k.map(x => x.close), n = c.length, i = n - 1, A = ST.atr(k.map(x => x.high), k.map(x => x.low), c, 14), B = ST.bands(c, S.periode, S.multiplicateur), B20 = ST.bands(c, 20, 2);
  let e = c[0]; const k2 = 2 / 201; for (let q = 1; q < n; q++) e += k2 * (c[q] - e);
  const s = c[i] >= e ? 1 : -1, band = s > 0 ? B.up[i] : B.lo[i], seuil = s > 0 ? Math.max(band, B20.up[i] + 0.3 * A[i]) : Math.min(band, B20.lo[i] - 0.3 * A[i]);
  const N = S.premiere_cassure || 0; let last = -1; for (let q = Math.max(0, i - N); q <= i; q++) if (s > 0 ? c[q] > B.up[q] : c[q] < B.lo[q]) last = q;
  const vol = k.map(x => x.volume || 0), avg = vol.slice(i - 24, i).reduce((a, b) => a + b, 0) / 24, band5 = s > 0 ? B.up[i - 5] : B.lo[i - 5];
  /* dehors = nombre de clôtures de suite déjà hors de la bande (dernière comprise) : seule la 1re peut donner un signal,
     donc plus rien tant que le prix ne revient pas dans la bande (docs/CASSURE_RETARDEE.md) */
  let dehors = 0; while (dehors < i && (s > 0 ? c[i - dehors] > B.up[i - dehors] : c[i - dehors] < B.lo[i - dehors])) dehors++;
  return { sym, rang, s, prix: c[i], seuil, dist: s * (seuil - c[i]) / A[i], pct: s * (seuil - c[i]) / c[i],
    bloque: N && last >= 0 ? (last === i ? -1 : last + N - i) : 0, ouvre: s * (band - band5) >= 0, volR: avg > 0 ? vol[i] / avg : null, volMin: S.volume_min || 0, dehors,
    refus: dehors > 0 ? refusCassure(k, S, i - dehors + 1, s, { A, B, B20, c, vol, regleBtc, regleHaus }) : null };
}
/* pourquoi la 1re clôture hors bande (bougie j) n'a pas donné de signal : mêmes filtres que le moteur (app/strat_engine.js), dans le même ordre d'idée.
   Liste vide = signal valide (trade pris, ou ignoré parce que 5 positions étaient déjà ouvertes). */
function refusCassure(k, S, j, s, { A, B, B20, c, vol, regleBtc, regleHaus }) {
  const R = [], a = A[j], f = (x, d = 1) => x.toFixed(d).replace('.', ','), N = S.premiere_cassure || 0;
  let e = c[0]; const k2 = 2 / 201; for (let q = 1; q <= j; q++) e += k2 * (c[q] - e);
  if (N) for (let q = Math.max(1, j - N); q < j; q++) if (s > 0 ? c[q] > B.up[q] : c[q] < B.lo[q]) { R.push(`déjà cassée il y a ${j - q} bougies (règle de première cassure)`); break; }
  if (S.volume_min && j >= 24) { const m = vol.slice(j - 24, j).reduce((x, y) => x + y, 0) / 24; if (!(vol[j] > S.volume_min * m)) R.push(`volume trop faible (×${f(m > 0 ? vol[j] / m : 0)}, il faut ×${S.volume_min})`); }
  if (S.anti_epuisement) { const h = k[j].high, l = k[j].low, o = k[j].open, rg = h - l;
    if (rg > 0) { if (rg / a > 2.5) R.push(`bougie trop grande (${f(rg / a)} ATR, maximum 2,5)`); const wk = s > 0 ? h - Math.max(o, c[j]) : Math.min(o, c[j]) - l; if (wk / rg > 0.3) R.push(`mèche contre le trade (${f(100 * wk / rg, 0)} % de la bougie, maximum 30 %)`); }
    if (j >= 20 && S.volume_max_epuisement !== 0) { const m = vol.slice(j - 19, j + 1).reduce((x, y) => x + y, 0) / 20; if (vol[j] > 4 * m) R.push(`volume extrême (×${f(vol[j] / m)} la moyenne des 20 dernières bougies, maximum ×4)`); } }
  if (S.vraie_cassure) { if (!(j >= 5 && s * ((s > 0 ? B.up[j] : B.lo[j]) - (s > 0 ? B.up[j - 5] : B.lo[j - 5])) >= 0)) R.push('bande qui se resserre');
    if (!(s * (c[j] - e) / a < 10)) R.push(`trop loin de l'EMA 200 (${f(s * (c[j] - e) / a)} ATR, maximum 10)`); }
  if (!(s * (c[j] - (s > 0 ? B20.up[j] : B20.lo[j])) / a >= 0.3)) R.push(`cassure pas franche (${f(s * (c[j] - (s > 0 ? B20.up[j] : B20.lo[j])) / a, 2)} ATR au-delà de la bande 20 × 2, il faut 0,3)`);
  if (!(s * (c[j] - e) > 0)) R.push('contre la tendance (EMA 200)');
  if (regleBtc && !regleBtc(k[j].time, s)) R.push(`BTC de l'autre côté de sa moyenne (règle BTC)`);
  if (regleHaus && !regleHaus(k[j].time, s)) R.push('BTC haussier : pas de vente (règle haussière)');
  return R;
}
/* trade manuel (config.json → trades_manuels) : entrée à la clôture de la 1re bougie qui se termine APRÈS la demande (pas d'entrée
   rétroactive), puis mêmes stop et sortie que la stratégie (stop de l'autre côté de la bougie d'entrée + stop_atr ATR, sortie à la
   clôture de l'autre côté de la moyenne des bandes, duree_max bougies au plus). Renvoie un trade au format du moteur, ou null. */
function tradeManuel(k, S, M, TF) {
  const tD = Math.floor(Date.parse(M.demande) / 1000), s = M.sens === 'achat' ? 1 : -1, n = k.length, i = k.findIndex(x => x.time + TF > tD);
  if (i < 20) return null;
  const c = k.map(x => x.close), A = ST.atr(k.map(x => x.high), k.map(x => x.low), c, 14), B = ST.bands(c, S.periode, S.multiplicateur), maxB = S.duree_max || 40;
  const px = c[i], sl = (s > 0 ? k[i].low : k[i].high) - s * (S.stop_atr ?? 0.5) * A[i]; let x = null, j, why = `durée (${maxB} bougies)`;
  for (j = i + 1; j <= Math.min(n - 1, i + maxB); j++) {
    if (s > 0 ? k[j].low <= sl : k[j].high >= sl) { x = s > 0 ? Math.min(sl, k[j].open) : Math.max(sl, k[j].open); why = 'stop'; break; }
    if (s > 0 ? c[j] < B.mid[j] : c[j] > B.mid[j]) { x = c[j]; why = 'retour à la moyenne des bandes'; break; } }
  if (x === null) { j = Math.min(n - 1, i + maxB); x = c[j]; }
  return { i, j, tIn: k[i].time, tOut: k[j].time, side: s, entry: px, exit: x, sl, why, ret: s * (x / px - 1), stopDist: Math.abs(px - sl) / px, manuel: true };
}
(async () => {
  const etat = fs.existsSync(F_ETAT) ? JSON.parse(fs.readFileSync(F_ETAT, 'utf8')) : { debut: Math.floor(NOW / 3600) * 3600, passages: 0, strategies: {} };
  const fees = CFG.frais, slip = (rk) => rk <= 10 ? fees.glissement_top10 : fees.glissement;
  const btc4 = await candles('BTCUSDT', '4h'); if (btc4.length < 300) throw new Error('bougies BTC indisponibles');
  /* BTC en tendance haussière (docs/REGLES_HAUSSIER.md) : clôture 4h au-dessus de l'EMA 200 et plus de +5 % sur 30 jours (180 bougies), connu à la clôture */
  const b4c = btc4.map(x => x.close), b4e = []; { let e = b4c[0]; const k2 = 2 / 201; for (const c of b4c) { e += k2 * (c - e); b4e.push(e); } }
  const btcHaussier = tClose => { let lo = 0, hi = btc4.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (btc4[m].time + 14400 <= tClose) { r = m; lo = m + 1; } else hi = m - 1; }
    return r >= 200 && b4c[r] > b4e[r] && b4c[r] / b4c[r - 180] - 1 > 0.05; };
  /* 1. top 30 du moment (commun aux deux stratégies) */
  const top = [], refus = [];
  for (const r of await topList()) { if (top.length >= CFG.top) break; if (r.sym === 'BTCUSDT') { top.push(r); continue; }
    const k = await candles(r.sym, '4h'); if (k.length < 400) { refus.push(`${r.base} (historique court)`); continue; } const c = corrBTC(k, btc4);
    if (!(c >= CFG.correlation_min)) { refus.push(`${r.base} (corrélation BTC ${Number.isFinite(c) ? c.toFixed(2) : '?'})`); continue; } top.push(r); }
  const rangNow = new Map(top.map((r, i) => [r.sym, i + 1])), PAGE_DATA = { maj: Math.floor(NOW), debut: etat.debut, top: top.map(r => r.base), refus, strategies: [], variantes: [] }, RAP = [], SIGNAUX = {};
  const {manager,fields,open,mark}=require('./gestion');
  const orders=JSON.parse(fs.readFileSync(process.env.BOT_COMMANDES || path.join(DIR,'commandes.json'),'utf8'));
  const fee=rk=>2*(fees.taker+slip(rk));
  const quote=async sym=>OFF['4h']?(await candles(sym,'15m')).at(-1)?.close:
    +(await get('/api/v3/ticker/price?symbol='+sym)).price;
  const manage=manager({state:etat,commands:orders.positions||[],now:Math.floor(NOW),candles,quote,fee,config:CFG});
  /* mode « sans garde-fou quand BTC casse » (config.json « sans_garde_fou ») : trades collectés stratégie par stratégie, portefeuille à part plus bas */
  const SG = CFG.sans_garde_fou, SG_T = SG ? Math.floor(Date.parse(SG.actif_depuis) / 1000) : Infinity, SGF_TR = [];
  const SG_VUS = new Set(((etat.sans_garde_fou || {}).vus || []).concat(((etat.sans_garde_fou || {}).journal || []).map(t => t.key)));   // trades sans garde-fou déjà vus
  for (const S of CFG.strategies) {
    if (S.ancien_nom && !etat.strategies[S.nom] && etat.strategies[S.ancien_nom]) { etat.strategies[S.nom] = etat.strategies[S.ancien_nom]; delete etat.strategies[S.ancien_nom]; }   // renommage : on garde l'état, le journal et les trades
    const tf = S.tf, TF = TFS[tf], E = etat.strategies[S.nom] = etat.strategies[S.nom] || { debut: Math.floor(NOW / TF) * TF, suivis: {}, journal: [] };
    for (const [i, r] of top.entries()) { const s = E.suivis[r.sym]; if (!s) E.suivis[r.sym] = { depuis: Math.floor(NOW / TF) * TF, jusqua: null, rang: i + 1 }; else { s.jusqua = null; s.rang = i + 1; } }
    for (const [sym, s] of Object.entries(E.suivis)) if (!rangNow.has(sym) && s.jusqua === null) s.jusqua = Math.floor(NOW / TF) * TF;
    /* Pas de triche après un changement de règles : une cassure dont la bougie de signal a clôturé AVANT que les règles actuelles
       s'appliquent n'est prise que si le bot l'avait déjà vue (dans le journal, ou ouverte au passage précédent). Sinon, changer une règle
       en regardant des graphiques ferait apparaître après coup des trades sur des cassures déjà connues. La signature des règles est
       suivie dans etat.json ; regles_depuis (config.json) donne la date d'effet d'un changement fait avant ce garde-fou. */
    const sigA = ['periode', 'multiplicateur', 'duree_max', 'stop_atr', 'sortie', 'anti_epuisement', 'volume_max_epuisement', 'vraie_cassure', 'premiere_cassure', 'volume_min', 'protection_btc', 'bougies'].map(x => S[x] ?? null);
    if (S.filtre_btc) sigA.push('filtre_btc:' + S.filtre_btc);
    if (S.haussier) sigA.push('haussier:' + JSON.stringify(S.haussier));   // ajouté seulement s'il existe : la signature des autres stratégies ne change pas
    const sig = JSON.stringify(sigA), tReg = S.regles_depuis ? Math.floor(Date.parse(S.regles_depuis) / 1000) : null;
    if (!E.regles) E.regles = { sig, depuis: tReg ?? E.debut };
    else if (E.regles.sig !== sig) E.regles = { sig, depuis: tReg && tReg > E.regles.depuis && tReg <= NOW ? tReg : Math.floor(NOW) };   // date d'effet = regles_depuis (heure du changement) si indiquée
    // Date indépendante pour ne pas déplacer la date historique du filtre BTC 65.
    const v7Start = S.v7_depuis ? Date.parse(S.v7_depuis)/1000 : Infinity;
    if(S.v7_depuis){
      E.v7 ??= {tailles:{},historique:{}};
      for(const id of Object.keys(E.v7.tailles))if(!E.ouverts_vus?.includes(id))delete E.v7.tailles[id];
    }
    const vusOuverts = new Set(E.ouverts_vus || []);
    const btc = await candles('BTCUSDT', tf);
    /* filtre_btc = 'moyenne' : une cassure n'est prise que si BTC, à la même clôture, est du même côté de sa moyenne des bandes (mêmes réglages
       que la stratégie). docs/CORRELATION_REGIMES.md, règle E2. Seulement pour les signaux qui clôturent après la mise en place de la règle :
       les trades plus anciens restent tels quels. */
    const btcC = btc.map(x => x.close), btcMid = S.filtre_btc ? ST.bands(btcC, S.periode, S.multiplicateur).mid : null, btcIdx = new Map(btc.map((x, q) => [x.time, q]));
    const regleHaus = (t, s) => !(S.haussier && S.haussier.pas_de_vente && s < 0 && t + TF > E.regles.depuis && btcHaussier(t + TF));
    const regleBtc = (t, s) => { if (!S.filtre_btc || t + TF <= E.regles.depuis) return true; const q = btcIdx.get(t); return q !== undefined && Number.isFinite(btcMid[q]) && s * (btcC[q] - btcMid[q]) > 0; };
    const radarL = [], known = new Set(E.journal.map(t => t.sym + ':' + t.tIn)), ouverts = [], prix = {}, maxB = S.duree_max || 40;
    /* BTC a cassé sa bande (mêmes réglages que la stratégie, dans les btc_casse_heures dernières heures) ou en est à moins de btc_proche_atr ATR, dans un sens donné */
    const SGsrc = SG && NOW >= SG_T && (SG.sources || []).includes(S.nom); let sgCasse = () => false, sgProche = () => false;
    if (SGsrc) { const BBb = ST.bands(btcC, S.periode, S.multiplicateur), BAb = ST.atr(btc.map(x => x.high), btc.map(x => x.low), btcC, 14), brk = btcC.map((c, q) => c > BBb.up[q] ? 1 : c < BBb.lo[q] ? -1 : 0), W = Math.max(1, Math.round((SG.btc_casse_heures ?? 24) * 3600 / TF));
      sgCasse = (sd, t) => { const j = btcIdx.get(t); if (j === undefined) return false; for (let q = Math.max(0, j - W + 1); q <= j; q++) if (brk[q] === sd) return true; return false; };
      sgProche = (sd, t) => { const j = btcIdx.get(t); return j !== undefined && BAb[j] > 0 && sd * (btcC[j] - (sd > 0 ? BBb.up[j] : BBb.lo[j])) / BAb[j] >= -(SG.btc_proche_atr ?? 1); }; }
    for (const [sym, s] of Object.entries(E.suivis)) {
      let k; try { k = await candles(sym, tf, S.bougies || 1000); } catch (e) { continue; } if (k.length < Math.max(400, (S.periode || 0) + 300)) continue;
      prix[sym] = k[k.length - 1].close; const n = k.length, rk = s.rang || 30; if (s.jusqua === null && rangNow.has(sym)) try { radarL.push(radar(k, S, sym, rangNow.get(sym), regleBtc, regleHaus)); } catch (e) { }
      const opt = { period: S.periode, mult: S.multiplicateur, cost: 0, from: Math.max(300, (S.periode || 0) + 20), exit: S.sortie || 'mid', live: true, maxBars: maxB, stopATR: S.stop_atr ?? 0.5,
        pre: { minBeyond20: 0.3, trend200: true, antiClimax: !!S.anti_epuisement, climaxVol: S.volume_max_epuisement, trueBreak: !!S.vraie_cassure, fresh: S.premiere_cassure || 0, minVolR: S.volume_min || 0 } };
      if (S.filtre_btc || S.haussier) opt.accept = (q, sd) => regleBtc(k[q].time, sd) && regleHaus(k[q].time, sd);
      if (S.protection_btc && sym !== 'BTCUSDT') { opt.exitFn = ST.btcGuard(k, btc); opt.exitWhy = 'protection BTC'; }
      let midK = null; const n7 = 7 * 86400 / TF, manuels = (CFG.trades_manuels || []).filter(M => M.strategie === S.nom && M.crypto === sym).map(M => tradeManuel(k, S, M, TF)).filter(Boolean);
      const tradesS = ST.trades(k, opt);
      // Suivre également les signaux refusés faute de place. La santé utilise
      // la sortie initiale à 40 h, indépendamment de la coupe à quatre heures.
      if(S.v7_depuis){
        const history=new Map((E.v7.historique[sym]||[]).map(v=>[v[0],v]));
        for(const t of tradesS){
          if(t.tIn<s.depuis||t.tIn<(NOW-365*86400)||t.j===n-1&&/^durée/.test(t.why)&&t.j-t.i<maxB)continue;
          if(!history.has(t.tIn))history.set(t.tIn,[t.tIn,t.tOut,(t.ret-fee(rk))/t.stopDist]);
        }
        E.v7.historique[sym]=[...history.values()].filter(v=>v[0]>=NOW-365*86400);
      }
      for (const t of tradesS.concat(manuels)) {
        if (t.tIn < Math.max(E.debut, s.depuis) || (s.jusqua && t.tIn >= s.jusqua)) continue;
        if (!t.manuel && t.tIn + TF <= E.regles.depuis && !known.has(sym + ':' + t.tIn) && !vusOuverts.has(sym + ':' + t.tIn)) continue;   // signal antérieur aux règles actuelles, jamais vu : ignoré
        const enCours = t.j === n - 1 && /^durée/.test(t.why) && t.j - t.i < maxB, net = t.ret - 2 * (fees.taker + slip(rk));
        const frais = t.i > n7 ? t.side * (k[t.i - 1].close / k[t.i - 1 - n7].close - 1) * 100 <= 5 : null;
        const rec = { sym, rang: rk, tIn: t.tIn, side: t.side, entry: t.entry, sl: t.sl, stopDist: t.stopDist, tOut: t.tOut, exit: t.exit, why: t.manuel ? t.why + ' (trade manuel)' : t.why, ret: net, R: net / t.stopDist, frais };
        if (t.manuel) rec.manuel = true;
        if(!t.manuel&&t.tIn+TF>v7Start){
          const id=sym+':'+t.tIn;
          if(known.has(id))continue;
          const sizing=E.v7.tailles[id]??=V7.size({k,t,btc,cost:fee(rk),bull:btcHaussier(t.tIn+TF),sym,history:E.v7.historique[sym]});
          Object.assign(rec,sizing);
          rec.ret=t.ret-rec.v7.cost;
          rec.R=rec.ret/rec.stopDist;
          if(await V7.cut(rec,k,t.i,enCours,prixA)){
            E.journal.push(rec);
            known.add(id);
            continue;
          }
        }
        if (S.haussier && S.haussier.risque_achats_x && t.side > 0 && t.tIn + TF > E.regles.depuis && btcHaussier(t.tIn + TF)) { rec.mult = S.haussier.risque_achats_x; rec.haussier = true; }
        if (enCours) ouverts.push(Object.assign(rec, { bougies: t.j - t.i, why: 'en cours', limite: k[t.i].time + (maxB + 1) * TF,   // sortie au plus tard : clôture de la bougie i + duree_max
          objectif: (S.sortie || 'mid') === 'mid' ? (midK || (midK = ST.bands(k.map(x => x.close), S.periode, S.multiplicateur).mid))[n - 1] : null }));   // moyenne des bandes à la dernière clôture
        else if (!known.has(sym + ':' + t.tIn)) { E.journal.push(rec); known.add(sym + ':' + t.tIn); }
      }
      if (SGsrc) {   // les signaux du bot + toute cassure sans filtre quand BTC casse ou s'approche de sa bande dans le même sens
        const seenI = new Set(tradesS.map(t => t.i)), raw = ST.trades(k, { period: S.periode, mult: S.multiplicateur, cost: 0, from: opt.from, exit: S.sortie || 'mid', live: true, maxBars: maxB, stopATR: S.stop_atr ?? 0.5 });
        for (const [t, typ] of tradesS.map(t => [t, 'signal du bot']).concat(raw.filter(t => !seenI.has(t.i)).map(t => [t, null]))) {
          if (t.tIn + TF <= SG_T || t.tIn < Math.max(E.debut, s.depuis) || (s.jusqua && t.tIn >= s.jusqua)) continue;   // rien avant l'activation : pas de trade rétroactif
          // en direct seulement : un trade nouveau n'est pris que si sa bougie de signal vient de clôturer (moins de 20 min) ; un signal manqué
          // (passage en retard, chaîne cassée) est perdu, jamais rattrapé après coup à un prix passé. Les trades déjà vus continuent.
          if (!SG_VUS.has(S.nom + ':' + sym + ':' + t.tIn) && t.tIn + TF < NOW - (SG.fraicheur_min ?? 20) * 60) continue;
          let motif = typ; if (!motif) { const c1 = sgCasse(t.side, t.tIn), c2 = sgProche(t.side, t.tIn); if (!c1 && !c2) continue; motif = c1 ? 'BTC a cassé sa bande' : 'BTC proche de sa bande'; }
          const net = t.ret - 2 * (fees.taker + slip(rk));
          SGF_TR.push({ key: S.nom + ':' + sym + ':' + t.tIn, src: S.nom, tf, TF, periode: S.periode, mult0: S.multiplicateur, sym, rang: rk, tIn: t.tIn, side: t.side, entry: t.entry, sl: t.sl, stopDist: t.stopDist, tOut: t.tOut, exit: t.exit, why: t.why, ret: net, R: net / t.stopDist,
            enCours: t.j === n - 1 && /^durée/.test(t.why) && t.j - t.i < maxB, bougies: t.j - t.i, motif, mult: (S.risque_pct ?? CFG.risque_pct) / CFG.risque_pct, prixNow: prix[sym] });
        }
      }
    }
    E.journal.sort((a, b) => a.tIn - b.tIn); E.ouverts_vus = ouverts.map(t => t.sym + ':' + t.tIn);
    SIGNAUX[S.nom] = { tf, TF, periode: S.periode, mult: S.multiplicateur, trades: E.journal.concat(ouverts), prix };
    const positions=await manage(S.nom, SIGNAUX[S.nom].trades,{tf,TF,periode:S.periode});
    const P = ST.portfolio([{ sym:'',tf,market:'spot',trades:positions.map(t=>({...t,rank:t.rang})) }],
      { capital: CFG.capital, risk: S.risque_pct ?? CFG.risque_pct, maxPos: S.positions_max ?? CFG.positions_max, lev: CFG.levier_max, cost: 0, ws: CFG.wallet_saver_pct / 100 });   // risque et places propres à la stratégie si indiqués (15m expérimental)
    const st = P.stats, fermes = P.trades.filter(t => t.why !== 'en cours'), opens = P.trades.filter(t => t.why === 'en cours'), pris = new Set(P.trades.map(t => t.sym + ':' + t.tIn));
    E.capital = st.capital; E.wallet_saver = st.ws;
    fs.writeFileSync(path.join(OUTD, `journal_${S.nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase()}.csv`), ['entree_utc,crypto,sens,prix_entree,stop,sortie_utc,prix_sortie,raison,R,resultat_usd,pris_en_portefeuille'].concat(positions.filter(t=>!open(t)).map(t => { const p = P.trades.find(x => x.sym === t.sym && x.tIn === t.tIn);
      return [fmtD(t.tIn), t.sym, t.side > 0 ? 'achat' : 'vente', t.entry, t.sl.toFixed(6), fmtD(t.tOut), t.exit, `"${t.why}"`, t.R.toFixed(3), p ? p.pnl.toFixed(2) : '', pris.has(t.sym + ':' + t.tIn) ? 'oui' : 'non (positions max)'].join(','); })).join('\n') + '\n');
    const desc = `Bollinger ${S.periode} × ${S.multiplicateur} en ${tf}, ${S.sortie === 'bandClose' ? 'stop sur la bande opposée et sortie à la clôture au-delà de la bande opposée' : 'sortie à la moyenne'} (${maxB} bougies max)${S.sortie === 'bandClose' ? '' : `, stop ${S.stop_atr ?? 0.5} ATR`}, filtres cassure franche${S.anti_epuisement ? (S.volume_max_epuisement === 0 ? ', anti-épuisement sans limite de volume' : ', anti-épuisement') : ''}${S.vraie_cassure ? ', vraie cassure' : ''}${S.premiere_cassure ? `, première cassure (${S.premiere_cassure} b.)` : ''}${S.volume_min ? `, volume ≥ ${S.volume_min} ×` : ''}${S.protection_btc ? ', protection BTC' : ''}${S.filtre_btc ? ', BTC du même côté de sa moyenne' : ''}${S.haussier ? `, quand BTC est haussier : ${[S.haussier.pas_de_vente ? 'pas de vente' : '', S.haussier.risque_achats_x ? `achats à risque × ${String(S.haussier.risque_achats_x).replace('.', ',')}` : ''].filter(Boolean).join(' et ')}` : ''}`;
    const descX = S.v7_depuis ? S.note : desc + (S.risque_pct != null && S.risque_pct !== CFG.risque_pct ? `, risque ${S.risque_pct} % par trade` : '') + (S.note ? `. ${S.note}` : '');
    RAP.push(`## Stratégie ${S.nom}\n`, `${descX}.\n`, '| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |', '|---|---|---|---|---|---|---|',
      `| **${usd(st.capital)}** | **${usd(st.ws)}** | ${usd(st.trading)} | ${(st.ret >= 0 ? '+' : '') + (st.ret * 100).toFixed(1)} % | ${(st.maxDD * 100).toFixed(1)} % | ${fermes.length} | ${fermes.length ? (fermes.filter(t => t.pnl > 0).length / fermes.length * 100).toFixed(0) + ' %' : '—'} |\n`,
      `**Positions ouvertes (${opens.length})**\n`, '| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |', '|---|---|---|---|---|---|---|---|',
      ...opens.map(t => `| ${t.sym.replace('USDT', '')} | ${t.side > 0 ? 'ACHAT' : 'VENTE'} | ${fmtD(t.tIn)} | ${fmtP(t.entry)} | ${fmtP(t.sl)} | ${fmtP(prix[t.sym])} | ${t.bougies} b. | ${(t.R >= 0 ? '+' : '') + t.R.toFixed(2)} R · ${usd(t.pnl)} |`),
      '\n**10 derniers trades terminés**\n', '| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |', '|---|---|---|---|---|---|---|',
      ...fermes.slice(-10).reverse().map(t => `| ${t.sym.replace('USDT', '')} | ${t.side > 0 ? 'achat' : 'vente'} | ${fmtD(t.tIn)} | ${fmtD(t.tOut)} | ${t.why} | ${(t.R >= 0 ? '+' : '') + t.R.toFixed(2)} | ${usd(t.pnl)} |`), '');
    /* données du tableau de bord */
    const curve = [{ t: E.debut, v: CFG.capital, ws: 0 }].concat(P.curve.filter(p => p.time).map(p => ({ t: p.time, v: +p.value.toFixed(2), ws: +(p.ws || 0).toFixed(2) })));
    PAGE_DATA.strategies.push({ nom: S.nom, version:S.v7_depuis?V7.version:undefined, versionDepuis:S.v7_depuis?v7Start:undefined, tf, desc: descX, periode: S.periode, mult: S.multiplicateur, debut: E.debut, stats: { total: st.capital, ws: st.ws, trading: st.trading, ret: st.ret, maxDD: st.maxDD, n: fermes.length, win: fermes.length ? fermes.filter(t => t.pnl > 0).length / fermes.length : null, avgR: fermes.length ? fermes.reduce((a, t) => a + t.R, 0) / fermes.length : null },
      curve, ouvertes: opens.map(t => ({ ...V7.fields(t,S.risque_pct), ...fields(t), sym: t.sym, side: t.side, tIn: t.tIn, entry: t.entry, sl: t.sl, prix: t.prixNow??prix[t.sym], R: t.R, pnl: t.pnl, bougies: t.bougies, manuel: t.manuel || undefined, objectif: t.objectif, limite: t.limite })),
      trades: fermes.slice(-60).reverse().map(t => ({ ...V7.fields(t,S.risque_pct), sym: t.sym, side: t.side, tIn: t.tIn, tOut: t.tOut, entry: t.entry, sl: t.sl, exit: t.exit, why: t.why, R: t.R, pnl: t.pnl, manuel: t.manuel || undefined })), ignores: ouverts.length - opens.length,
      radar: radarL.map(r => Object.assign(r, { pos: opens.some(o => o.sym === r.sym) })).sort((a, b) => (a.bloque !== 0 || a.dehors > 0) - (b.bloque !== 0 || b.dehors > 0) || a.dist - b.dist) });
    console.log(`[${S.nom}] passage ${fmtD(NOW)} : total ${usd(st.capital)} (WS ${usd(st.ws)}), ${opens.length} position(s) ouverte(s), ${fermes.length} trade(s) terminé(s)`);
  }
  /* ---------- variantes en test : mêmes signaux, autre taille de position, portefeuille à part ---------- */
  const FIN = etat.financement = etat.financement || {}; let finKo = 0;
  const RAPV = [];
  for (const V of CFG.variantes || []) {
    const sig = []; for (const nm of V.sources) { const G = SIGNAUX[nm]; if (!G) continue; for (const t of G.trades) sig.push(Object.assign({}, t, { tf: G.tf, TF: G.TF, periode: G.periode, mult0: G.mult, prixNow: G.prix[t.sym] })); }
    for (const t of sig) {
      const tE = t.tIn + t.TF, key = t.sym + ':' + tE;   // entrée à la clôture de la bougie de signal
      if (V.taille === 'foule' && !FIN[key]) { const r = await financement(t.sym, tE); if (r) FIN[key] = r; else finKo++; }
      const fz = FIN[key], contre = fz ? t.side * (fz.f - 0.0001) <= 0 : null;
      t.mult = V.taille === 'foule' ? (contre === null ? 1 : contre ? 4 / 3 : 2 / 3) : V.taille === 'fraicheur' ? (t.frais === null ? 1 : t.frais ? 4 / 3 : 2 / 3) : 1;
      t.info = V.taille === 'foule' ? (contre === null ? 'financement inconnu' : `financement ${(fz.f * 100).toFixed(4)} % (${fz.src}) : foule ${contre ? 'pas du côté du trade' : 'du même côté'}`) : t.frais === null ? '' : t.frais ? 'cassure fraîche' : 'cassure non fraîche';
      t.tInC = t.tIn; t.tIn = tE; if (t.why !== 'en cours') t.tOut += t.TF; else t.tOut = NOW;   // heures réelles d'entrée et de sortie (4h et 1h mélangées)
    }
    sig.sort((a, b) => a.tIn - b.tIn);
    const P = ST.portfolio([{ sym: '', tf: V.sources.join('+'), market: 'spot', trades: (await manage(V.nom,sig)).map(t => Object.assign({ rank: t.rang }, t)) }],
      { capital: CFG.capital, risk: V.risque_pct, maxPos: V.positions_max, lev: CFG.levier_max, cost: 0, ws: CFG.wallet_saver_pct / 100 });
    const st = P.stats, fermes = P.trades.filter(t => t.why !== 'en cours'), opens = P.trades.filter(t => t.why === 'en cours');
    const back = (t) => ({ ...fields(t), sym: t.sym, tf: t.tf, periode: t.periode, mult: t.mult0, side: t.side, tIn: t.tInC, tOut: t.why === 'en cours' ? NOW : t.why==='sortie manuelle'?t.tOut:t.tOut - t.TF, entry: t.entry, sl: t.sl, exit: t.exit, why: t.why, R: t.R, pnl: t.pnl, risque: +(V.risque_pct * t.mult).toFixed(2), info: t.info, prix: t.prixNow, bougies: t.bougies });
    const slug = V.nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase();
    fs.writeFileSync(path.join(OUTD, `journal_variante_${slug}.csv`), ['entree_utc,crypto,tf,sens,prix_entree,stop,sortie_utc,prix_sortie,raison,R,risque_pct,detail,resultat_usd'].concat(fermes.map(t => { const b = back(t);
      return [fmtD(b.tIn), b.sym, b.tf, b.side > 0 ? 'achat' : 'vente', b.entry, b.sl.toFixed(6), fmtD(b.tOut), b.exit, `"${b.why}"`, b.R.toFixed(3), b.risque, `"${b.info}"`, t.pnl.toFixed(2)].join(','); })).join('\n') + '\n');
    const curve = [{ t: etat.debut, v: CFG.capital, ws: 0 }].concat(P.curve.filter(p => p.time).map(p => ({ t: p.time, v: +p.value.toFixed(2), ws: +(p.ws || 0).toFixed(2) })));
    PAGE_DATA.variantes.push({ nom: V.nom, tf: V.sources.join(' + '), desc: V.description, periode: SIGNAUX[V.sources[0]].periode, mult: SIGNAUX[V.sources[0]].mult, reference: V.reference, debut: etat.debut,
      stats: { total: st.capital, ws: st.ws, trading: st.trading, ret: st.ret, maxDD: st.maxDD, n: fermes.length, win: fermes.length ? fermes.filter(t => t.pnl > 0).length / fermes.length : null, avgR: fermes.length ? fermes.reduce((a, t) => a + t.R, 0) / fermes.length : null },
      curve, ouvertes: opens.map(back), trades: fermes.slice(-60).reverse().map(back) });
    RAPV.push(`| ${V.nom} | **${usd(st.capital)}** | ${(st.ret >= 0 ? '+' : '') + (st.ret * 100).toFixed(1)} % | ${(st.maxDD * 100).toFixed(1)} % | ${fermes.length} | ${opens.length} | ${V.reference} |`);
    console.log(`[variante ${V.nom}] total ${usd(st.capital)}, ${opens.length} position(s) ouverte(s), ${fermes.length} trade(s) terminé(s)`);
  }
  if (finKo) console.log(`financement indisponible pour ${finKo} trade(s) : taille normale (× 1) en attendant`);
  PAGE_DATA.financementKo = finKo;
  if (RAPV.length) RAP.push('## Variantes en test (même signaux, autre taille de position)\n', '| Variante | Total | Résultat | Pire baisse | Trades terminés | Ouvertes | À comparer avec |', '|---|---|---|---|---|---|---|', ...RAPV, finKo ? `\nFinancement indisponible pour ${finKo} trade(s) : taille normale en attendant.\n` : '');
  /* ---------- sans garde-fou quand BTC casse : portefeuille à part, positions illimitées, commande « tout fermer » (live/commandes.json) ---------- */
  if (SG) {
    const G = etat.sans_garde_fou = etat.sans_garde_fou || { journal: [], faits: [] }, knownG = new Set(G.journal.map(t => t.key));
    const cmds=orders.fermer_sans_garde_fou||[];
    const cmdT = [...new Set(cmds.map(x => Math.floor(Date.parse(x) / 1000)).filter(t => Number.isFinite(t) && t >= SG_T && t <= NOW))].sort((a, b) => a - b);
    for (const T of cmdT) { if (G.faits.includes(T)) continue;   // « tout fermer » : chaque position ouverte à l'instant T sort au prix de la minute T
      for (const t of SGF_TR) { if (knownG.has(t.key)) continue; const tE = t.tIn + t.TF, tX = t.enCours ? Infinity : t.tOut + t.TF; if (!(tE <= T && tX > T)) continue;
        const px = (await prixA(t.sym, T)) || t.prixNow, net = t.side * (px / t.entry - 1) - 2 * (fees.taker + slip(t.rang));
        G.journal.push(Object.assign({}, t, { tE, tX: T, exit: px, why: 'sortie manuelle (tout fermer)', ret: net, R: net / t.stopDist, enCours: false })); knownG.add(t.key); }
      // Une prolongation peut survivre à la sortie du signal automatique.
      for(const t of Object.values(etat.gestion?.[SG.nom]||{})){
        if(!open(t)||t.start>T||G.journal.some(r=>r.key===t.key&&r.why.includes('tout fermer')))continue;
        const px=await prixA(t.sym,T)||t.prixNow;
        if(px>0)mark(t,px,T,'sortie manuelle (tout fermer)');
      }
      G.faits.push(T); }
    const ouvG = [];
    for (const t of SGF_TR) { if (knownG.has(t.key)) continue; if (t.enCours) ouvG.push(Object.assign({}, t, { tE: t.tIn + t.TF, tX: NOW, why: 'en cours' })); else { G.journal.push(Object.assign({}, t, { tE: t.tIn + t.TF, tX: t.tOut + t.TF })); knownG.add(t.key); } }
    G.journal.sort((a, b) => a.tE - b.tE); G.vus = ouvG.map(t => t.key);   // positions ouvertes vues à ce passage (les terminées sont dans le journal)
    const P = ST.portfolio([{ sym: '', tf: 'mix', market: 'spot', trades: await manage(SG.nom,G.journal.concat(ouvG).map(t => Object.assign({}, t, { tInC: t.tIn, tIn: t.tE, tOut: t.tX, rank: t.rang }))) }],
      { capital: CFG.capital, risk: CFG.risque_pct, maxPos: SG.positions_max ?? 1e6, lev: SG.levier_max ?? CFG.levier_max, cost: 0, ws: CFG.wallet_saver_pct / 100 });
    const st = P.stats, fermes = P.trades.filter(t => t.why !== 'en cours'), opens = P.trades.filter(t => t.why === 'en cours');
    const back = t => ({ ...fields(t), sym: t.sym, tf: t.tf, periode: t.periode, mult: t.mult0, side: t.side, tIn: t.tInC, tOut: t.why === 'en cours' ? NOW : /^sortie manuelle/.test(t.why) ? t.tOut : t.tOut - t.TF, entry: t.entry, sl: t.sl, exit: t.exit, why: t.why,
      R: t.R, pnl: t.pnl, prix: t.prixNow, bougies: t.bougies, motif: t.motif, src: t.src, risque: +(CFG.risque_pct * t.mult).toFixed(2) });
    fs.writeFileSync(path.join(OUTD, 'journal_sans_garde_fou.csv'), ['entree_utc,crypto,strategie,sens,motif,prix_entree,stop,sortie_utc,prix_sortie,raison,R,risque_pct,resultat_usd'].concat(fermes.map(t => { const b = back(t);
      return [fmtD(t.tIn), b.sym, `"${b.src}"`, b.side > 0 ? 'achat' : 'vente', `"${b.motif}"`, b.entry, b.sl.toFixed(6), fmtD(t.tOut), b.exit, `"${b.why}"`, b.R.toFixed(3), b.risque, t.pnl.toFixed(2)].join(','); })).join('\n') + '\n');
    const curve = [{ t: Math.max(SG_T, etat.debut), v: CFG.capital, ws: 0 }].concat(P.curve.filter(p => p.time).map(p => ({ t: p.time, v: +p.value.toFixed(2), ws: +(p.ws || 0).toFixed(2) })));
    const desc = `Quand BTC a clôturé au-delà de sa bande dans les ${SG.btc_casse_heures ?? 24} dernières heures, ou s'en approche à moins de ${SG.btc_proche_atr ?? 1} ATR (mêmes réglages de bandes que la stratégie), toute cassure d'une crypto du top dans le même sens est prise sans aucun filtre. S'y ajoutent tous les signaux des stratégies ${(SG.sources || []).join(', ')}. En direct seulement : un trade n'est pris qu'au passage du bot qui suit la clôture de sa bougie de signal (moins de ${SG.fraicheur_min ?? 20} min) ; un signal manqué n'est jamais rattrapé. Positions illimitées, levier ×${SG.levier_max ?? CFG.levier_max} au plus, risque de la stratégie d'origine, mêmes stops et sorties. Aucune protection automatique : bouton « Sortir tous les trades sans garde-fou ».` + (SG.note ? ' ' + SG.note : '');
    PAGE_DATA.sans_garde_fou = { nom: SG.nom, desc, actif: NOW >= SG_T, actif_depuis: SG_T, sources: SG.sources, stats: { total: st.capital, ws: st.ws, trading: st.trading, ret: st.ret, maxDD: st.maxDD, n: fermes.length, win: fermes.length ? fermes.filter(t => t.pnl > 0).length / fermes.length : null, avgR: fermes.length ? fermes.reduce((a, t) => a + t.R, 0) / fermes.length : null },
      curve, ouvertes: opens.map(back), trades: fermes.slice(-80).reverse().map(back), commandes: cmds.map(x => { const T = Math.floor(Date.parse(x) / 1000); return { t: T, faite: G.faits.includes(T) }; }).filter(c => Number.isFinite(c.t)).slice(-10) };
    RAP.push(`## ${SG.nom}\n`, NOW >= SG_T ? `${desc}\n` : `Inactif jusqu'au ${fmtD(SG_T)} UTC.\n`, '| Total | Résultat | Pire baisse | Trades terminés | Ouvertes |', '|---|---|---|---|---|', `| **${usd(st.capital)}** | ${(st.ret >= 0 ? '+' : '') + (st.ret * 100).toFixed(1)} % | ${(st.maxDD * 100).toFixed(1)} % | ${fermes.length} | ${opens.length} |\n`);
    console.log(`[${SG.nom}] ${NOW >= SG_T ? 'actif' : 'inactif jusqu\'au ' + fmtD(SG_T) + ' UTC'} : total ${usd(st.capital)}, ${opens.length} position(s) ouverte(s), ${fermes.length} trade(s) terminé(s)`);
  }
  PAGE_DATA.recherche=await require('./recherche').run({etat,now:Math.floor(NOW),candles,fee,config:CFG,manage,rangNow,signals:SGF_TR,prixA});
  PAGE_DATA.reponses=etat.reponses;
  etat.passages++; etat.dernier = Math.floor(NOW);
  fs.writeFileSync(F_ETAT, JSON.stringify(etat, null, 1));
  fs.writeFileSync(F_RAP, [`# Bot de trading fictif — rapport\n`, `**Dernier passage : ${fmtD(NOW)} UTC** · démarré le ${fmtD(etat.debut)} UTC · ${etat.passages} passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de ${usd(CFG.capital)} (risque ${CFG.risque_pct} %, ${CFG.positions_max} positions max, levier max ${CFG.levier_max}, wallet saver ${CFG.wallet_saver_pct} %, frais OKX).\n`,
    ...RAP, `## Cryptos suivies (top ${CFG.top} du moment)\n`, top.map((r, i) => `${i + 1}. ${r.base}`).join(' · '), refus.length ? `\n\nÉcartées : ${refus.join(', ')}.` : ''].join('\n') + '\n');
  fs.mkdirSync(path.join(PAGE, 'data'), { recursive: true }); fs.writeFileSync(path.join(PAGE, 'data', 'tableau.json'), JSON.stringify(PAGE_DATA));
})().catch(e => { console.error('Échec du passage :', e.message); process.exit(1); });
