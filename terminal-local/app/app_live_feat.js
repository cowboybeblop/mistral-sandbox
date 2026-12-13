/* Données « hors bougies » données à la prédiction (mode projection, variantes, expert « indicateurs du graphique » du bot).
   1. Dérivés Binance avec historique (≈ 500 périodes) : funding, variation de l'open interest, ratio taker achat/vente, ratio long/short, basis.
      Disponibles tout de suite. Causal : une valeur n'est utilisée qu'une fois sa période terminée avant la clôture de la bougie.
   2. Carnet d'ordres et liquidations : Binance n'en fournit pas l'historique. Le terminal les ENREGISTRE AUTOMATIQUEMENT pendant qu'il est ouvert
      (une mesure par seconde, résumée par bougie, gardée dans le navigateur). Chaque bougie close avec mesures devient utilisable.
   Les indicateurs apparaissent dans « Indicateurs », groupe « Carnet et dérivés (direct) ». Tant qu'il y a trop peu de bougies mesurées,
   la projection les ignore d'elle-même (« Ignorés (pas assez de valeurs) ») ; ils prennent effet dès qu'il y en a assez (≈ 200 bougies). */
'use strict';
(function () {
  const CORE = window.CORE, D = window.DATA, IND = window.IND; if (!CORE || !D || !IND) return;
  const T = CORE.T, S = CORE.S, nn = Number.isFinite;
  const key = () => `${S.sym}|${S.tf}|${S.market}`;
  /* ---------- 1. enregistrement du carnet et des liquidations ---------- */
  const store = new Map();   // clé marché → Map(temps bougie → {n, i25, i100, l1, sp, liq})
  const book = (k) => { let m = store.get(k); if (!m) store.set(k, m = new Map()); return m; };
  const db = (mode, fn) => new Promise((ok, ko) => { const o = indexedDB.open('terminal_direct', 1); o.onupgradeneeded = () => o.result.createObjectStore('rec'); o.onerror = () => ko(o.error); o.onsuccess = () => { const t = o.result.transaction('rec', mode), q = fn(t.objectStore('rec')); t.oncomplete = () => ok(q && q.result); t.onerror = () => ko(t.error); }; });
  const loaded = new Set();
  async function loadKey(k) { if (loaded.has(k)) return; loaded.add(k); try { const a = await db('readonly', st => st.get(k)); if (a) { const m = book(k); a.forEach(r => { if (!m.has(r.t)) m.set(r.t, r); }); } } catch (e) { /* stockage indisponible */ } }
  let dirty = new Set();
  async function persist() { for (const k of dirty) { const m = book(k), arr = [...m.values()].filter(r => r.done).sort((a, b) => a.t - b.t).slice(-20000); try { await db('readwrite', st => st.put(arr, k)); } catch (e) { } } dirty = new Set(); }
  const sorted = () => { const b = T.book; if (!b || !b.bids || !b.bids.size) return null; return { bids: [...b.bids.entries()].sort((x, y) => y[0] - x[0]), asks: [...b.asks.entries()].sort((x, y) => x[0] - y[0]) }; };
  let lastLiq = 0;
  function sample() {
    const cs = T.cs; if (T.loading || !cs.length || (CORE.replaying && CORE.replaying()) || (window.PROJ && window.PROJ.state && window.PROJ.state.on)) return;
    const k = key(), m = book(k), cur = cs[cs.length - 1], tf = D.TF[S.tf]; loadKey(k);
    if (Date.now() / 1000 > cur.time + tf + 5) return;   // flux arrêté
    // les bougies précédentes encore ouvertes dans l'enregistrement sont terminées
    m.forEach(r => { if (!r.done && r.t < cur.time) { r.done = 1; dirty.add(k); } });
    let r = m.get(cur.time); if (!r) m.set(cur.time, r = { t: cur.time, n: 0, i25: 0, i100: 0, l1: 0, sp: 0, liq: 0 });
    const B = sorted();
    if (B && B.bids.length && B.asks.length && Date.now() - (T.bookT || 0) < 5000) {
      const a = IND.bookMetrics(B.bids, B.asks, 1, 25), b = IND.bookMetrics(B.bids, B.asks, 1, 100);
      if (a && b) { r.n++; r.i25 += a.imbBand; r.i100 += b.imbBand; r.l1 += a.imbL1; r.sp += a.spreadBps; }
    }
    (T.liqs || []).forEach(l => { if (l.t > lastLiq && l.sym === S.sym) r.liq += (l.side === 'BUY' ? 1 : -1) * (l.usd || 0); });   // BUY = vendeurs liquidés (rachat forcé)
    if (T.liqs && T.liqs.length) lastLiq = Math.max(lastLiq, ...T.liqs.map(l => l.t));
  }
  setInterval(sample, 1000); setInterval(persist, 15000); window.addEventListener('beforeunload', persist);
  /* colonne par bougie : moyenne des mesures de la bougie ; NaN si aucune mesure */
  function recCol(X, f) {
    const m = store.get(key()), need = Math.max(1, Math.min(20, Math.floor((D.TF[S.tf] || 60) / 4)));
    const out = X.t.map(t => { const r = m && m.get(t); return r && r.n >= need ? f(r) : NaN; }), L = out.length - 1;
    if (L > 0 && !nn(out[L])) { const r = m && m.get(X.t[L]); out[L] = r && r.n ? f(r) : out[L - 1]; }   // bougie en cours sans assez de mesures : dernière mesure disponible
    return out;
  }

  /* ---------- 2. dérivés avec historique, alignés sur les bougies ---------- */
  const PSEC = { '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '2h': 7200, '4h': 14400, '1d': 86400 };
  function derCol(X, name, get, mode) {
    const d = X.der && X.der[name]; if (!d || !d.length) return X.t.map(() => NaN);
    const per = name === 'funding' ? 0 : (PSEC[X.der.period] || 300), tf = D.TF[S.tf], pts = d.slice().sort((a, b) => a.time - b.time); let j = -1;
    return X.t.map(t => { const close = t + tf; while (j + 1 < pts.length && pts[j + 1].time + per <= close) j++; if (j < 0) return NaN;
      const p = pts[j]; if (name !== 'funding' && close - (p.time + per) > 3 * Math.max(per, tf)) return NaN;   // trop ancien : hors couverture
      if (mode === 'chg') { const q = pts[j - 1]; return q && get(q) ? 100 * (get(p) / get(q) - 1) : NaN; } const v = get(p); return nn(v) ? v : NaN; });
  }
  /* ---------- 3. indicateurs ajoutés au registre (utilisables par la projection : pas « needDer ») ---------- */
  const G = 'Carnet et dérivés (direct)', C = ['#4fc3f7', '#ffb300', '#ab47bc', '#26a69a', '#ef5350', '#9ccc65', '#f06292'];
  const line = (key, label, arr, color) => ({ key, label, type: 'line', arr, color, width: 1.5 });
  const add = (id, name, calc, extra) => { if (!CORE.REG.some(d => d.id === id)) CORE.REG.push(Object.assign({ id, name, group: G, sub: true, params: {}, calc, live: true }, extra || {})); };
  add('lv_imb', 'Carnet : déséquilibre ±0,25 % (enregistré)', (X) => ({ series: [line('a', 'Déséq. ±0,25 %', recCol(X, r => r.i25 / r.n), C[0]), line('b', 'Déséq. ±1 %', recCol(X, r => r.i100 / r.n), C[1])], levels: [0] }));
  add('lv_l1', 'Carnet : meilleure offre vs demande + écart (enregistré)', (X) => ({ series: [line('a', 'Déséq. 1er niveau', recCol(X, r => r.l1 / r.n), C[2]), line('b', 'Écart (pb)', recCol(X, r => r.sp / r.n), C[6])] }));
  add('lv_liq', 'Liquidations nettes par bougie (enregistrées, perp)', (X) => ({ series: [{ key: 'v', label: 'Liq. nettes', type: 'hist', arr: recCol(X, r => Math.sign(r.liq) * Math.log10(1 + Math.abs(r.liq))), color: C[3] }], levels: [0] }));
  add('dv_fund', 'Funding (historique Binance)', (X) => ({ series: [line('v', 'Funding %', derCol(X, 'funding', p => p.value), C[0])], levels: [0] }), { usesDer: true });
  add('dv_oi', 'Open interest : variation par période (historique Binance)', (X) => ({ series: [line('v', 'ΔOI %', derCol(X, 'oi', p => p.value, 'chg'), C[1])], levels: [0] }), { usesDer: true });
  add('dv_tak', 'Ratio taker achat / vente (historique Binance)', (X) => ({ series: [line('v', 'Taker − 1', derCol(X, 'taker', p => p.value - 1), C[2])], levels: [0] }), { usesDer: true });
  add('dv_lsr', 'Ratio long / short top positions (historique Binance)', (X) => ({ series: [line('v', 'L/S − 1', derCol(X, 'topPos', p => p.value - 1), C[3])], levels: [0] }), { usesDer: true });
  add('dv_basis', 'Basis perp / indice (historique Binance)', (X) => ({ series: [line('v', 'Basis %', derCol(X, 'basis', p => p.value), C[4])], levels: [0] }), { usesDer: true });
  /* les dérivés arrivent après les bougies : on redessine (et la projection se recalcule) quand ils changent */
  let lastDer = null;
  setInterval(() => { if (T.der && T.der !== lastDer) { lastDer = T.der; if (CORE.activeDefs().some(d => d.usesDer)) { try { CORE.rebuild(); } catch (e) { } } } }, 1000);
  /* rafraîchit les dérivés toutes les 5 min pour suivre le direct */
  setInterval(() => { if (!T.loading && CORE.activeDefs().some(d => d.usesDer)) CORE.loadDer(); }, 300000);

  /* ---------- état, pour l'interface ---------- */
  function status() {
    const m = store.get(key()), done = m ? [...m.values()].filter(r => r.done && r.n > 0).length : 0, curOk = !!(T.book && Date.now() - (T.bookT || 0) < 5000);
    const der = T.der, cover = der && der.oi && der.oi.length ? der.oi.length : 0;
    return { recorded: done, bookLive: curOk, lite: !!window.APP_LITE, derPoints: cover, derPeriod: der && der.period, fut: S.market === 'fut' };
  }
  const IDS = ['lv_imb', 'lv_l1', 'lv_liq', 'dv_fund', 'dv_oi', 'dv_tak', 'dv_lsr', 'dv_basis'];
  function activate() { IDS.forEach(id => { if (!S.active.includes(id)) S.active.push(id); }); CORE.save(); if (CORE.syncUI) CORE.syncUI(); CORE.rebuild(); if (!T.der) CORE.loadDer(); if (window.APP_LITE) CORE.enableFullFeeds(); }
  function panel() {
    const el = document.querySelector('#pjLiveFeat'); if (!el) return; const st = status(), on = IDS.filter(id => S.active.includes(id)).length, need = 200;
    el.innerHTML = `<b>Carnet et dérivés en direct</b> · ${on}/${IDS.length} indicateurs actifs` +
      `<br><span class="mut">Dérivés : ${st.derPoints ? st.derPoints + ' périodes de ' + st.derPeriod + ' d’historique, utilisables tout de suite' : (st.fut ? 'pas encore chargés' : 'marché spot : dérivés du perpétuel quand même chargés')}. ` +
      `Carnet : ${st.recorded} bougie(s) mesurée(s) sur ce marché${st.recorded < need ? ` — la projection l’utilisera à partir d’environ ${need}` : ' — utilisé par la projection'} · ${st.lite ? 'flux carnet coupé (mode léger)' : st.bookLive ? 'mesure en cours' : 'pas de carnet reçu'}.</span> ` +
      (on < IDS.length ? '<button id="pjLiveOn" class="btn s">Donner ces données à la prédiction</button>' : '');
    const b = el.querySelector('#pjLiveOn'); if (b) b.onclick = () => { activate(); panel(); };
  }
  setInterval(panel, 2000); window.addEventListener('load', () => setTimeout(panel, 500));
  window.LIVEFEAT = { activate, status, store, enableBook: () => CORE.enableFullFeeds && CORE.enableFullFeeds(), exportJson: () => JSON.stringify([...book(key()).values()].filter(r => r.done)) };
})();
