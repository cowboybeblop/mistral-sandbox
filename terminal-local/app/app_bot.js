/* Portefeuille fictif : petit réseau de neurones (entrées → 16 → 6) qui estime la chance d'atteindre le TP avant le SL, puis trade « pour de faux ». Aucun ordre réel. */
'use strict';
(function () {
  const $ = (s) => document.querySelector(s), CORE = window.CORE, D = window.DATA; if (!CORE || !D) return;
  const COMBOS = [1, -1].flatMap(side => [2, 3, 4].map(tp => ({ side, tp, sl: 1.5 }))), H = 48, COST = 0.0007, RISK = 0.02, THR = 0.1, DAY = 86400, KEY = 'bot_v2';
  let data = null, F = null, net = null, live = null, test = null, rnd = null, timer = 0, busy = false, forceReq = false, bchart = null, bseries = null, bmark = null, blines = [];
  const arch = { k: new Map(), metrics: [], funding: [], depth: [], liq: [], basis: [] };
  const say = (t) => { $('#botStatus').textContent = t; }, pause = () => new Promise(r => setTimeout(r, 0));
  /* barre de progression : f entre 0 et 1 ; null la masque ; temps écoulé et temps restant estimé */
  const prog = { t0: 0 };
  function progress(f, label) {
    const box = $('#botProg'); if (!box) return;
    if (f === null) { box.style.display = 'none'; return; }
    if (f <= 0) prog.t0 = Date.now();
    const x = Math.max(0, Math.min(1, f)), el = (Date.now() - prog.t0) / 1000, eta = x > 0.02 ? el * (1 - x) / x : null;
    const fmtT = (q) => q >= 60 ? `${Math.floor(q / 60)} min ${Math.round(q % 60)} s` : `${Math.round(q)} s`;
    box.style.display = 'block'; $('#botProgBar').style.width = (x * 100).toFixed(1) + '%';
    $('#botProgTxt').textContent = `${label} · ${(x * 100).toFixed(0)} % · écoulé ${fmtT(el)}` + (eta !== null && x < 1 ? ` · reste environ ${fmtT(eta)}` : '');
  }
  const sym = () => CORE.S.sym, tfSec = () => D.TF[$('#botTf').value];

  /* ---- archives data.binance.vision (.zip ou .csv) ---- */
  async function textOf(file) {
    const buf = await file.arrayBuffer(); if (!file.name.endsWith('.zip')) return new TextDecoder().decode(buf);
    const v = new DataView(buf), start = 30 + v.getUint16(26, true) + v.getUint16(28, true), body = new Uint8Array(buf, start, v.getUint32(18, true));
    return v.getUint16(8, true) === 0 ? new TextDecoder().decode(body) : new Response(new Blob([body]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  /* convertit une bougie JSON (tableau façon Binance ou objet {time, open, high, low, close, volume}) en bougie du timeframe demandé */
  function toCandle(r, tf) {
    const g = Array.isArray(r) ? null : r, num = (x) => +x;
    const rawT = g ? (g.time ?? g.t ?? g.openTime ?? g.open_time ?? g.timestamp) : r[0];
    let ts = typeof rawT === 'string' && isNaN(+rawT) ? Date.parse(rawT) : +rawT;
    if (!Number.isFinite(ts)) return null;
    const s = ts > 1e14 ? ts / 1e6 : ts > 1e11 ? ts / 1e3 : ts, t = Math.floor(s / tf) * tf;
    const o = g ? num(g.open ?? g.o) : num(r[1]), h = g ? num(g.high ?? g.h) : num(r[2]), l = g ? num(g.low ?? g.l) : num(r[3]), c = g ? num(g.close ?? g.c) : num(r[4]);
    const v = g ? num(g.volume ?? g.v ?? 0) : num(r[5] ?? 0), tbv = g ? num(g.tbv ?? g.takerBuyVolume ?? 0) : num(r[9] ?? 0);
    if ([o, h, l, c].some(x => !Number.isFinite(x))) return null;
    return { time: t, open: o, high: h, low: l, close: c, volume: v || 0, tbv: tbv || 0 };
  }
  async function importFiles(files) {
    const tf = tfSec(); let used = 0, skipped = 0, i = 0; arch.k.clear(); arch.metrics = []; arch.funding = []; arch.depth = [];
    for (const file of [...files].sort((a, b) => a.name.localeCompare(b.name))) {
      /* bougies exportées par le terminal (SYMBOLE_TF_spot.json) : même timeframe que celui choisi uniquement */
      const jm = file.name.match(/^([A-Z0-9]+)_(1s|1m|3m|5m|15m|30m|1h|2h|4h|1d)_(spot|fut|perp)\.json$/i);
      if (jm) {
        if (++i % 20 === 0) { say(`Lecture des archives : ${i} / ${files.length}`); await pause(); }
        if (jm[1].toUpperCase() !== sym() || jm[2] !== $('#botTf').value) { skipped++; continue; }
        try {
          const raw = JSON.parse(await file.text()), list = Array.isArray(raw) ? raw : (raw.data || raw.klines || raw.candles || []);
          list.forEach(r => { const c = toCandle(r, tf); if (c) arch.k.set(c.time, c); });
          used++;
        } catch (e) { console.error(file.name, e); skipped++; }
        continue;
      }
      const m = file.name.match(/^([A-Z0-9]+)-(1s|1m|3m|5m|15m|30m|1h|2h|4h|metrics|fundingRate|bookDepth|liq|premiumIndexKlines-15m)-\d{4}-\d\d(-\d\d)?\.(zip|csv)$/);
      if (++i % 20 === 0) { say(`Lecture des archives : ${i} / ${files.length}`); await pause(); }
      const prem = /premiumIndex/i.test(file.webkitRelativePath || '') || (m && m[2].startsWith('premium'));   // les archives de l'écart futures / indice portent le même nom que les bougies
      if (!m || m[1] !== sym() || (D.TF[m[2]] > tf)) { skipped++; continue; }
      try {
        const rows = (await textOf(file)).split('\n').map(l => l.trim().split(',')).filter(r => /^\d/.test(r[0])), sec = (x) => x.includes('-') ? Date.parse(x.replace(' ', 'T') + 'Z') / 1000 : Math.floor(+x > 1e14 ? +x / 1e6 : +x / 1e3);
        if (m[2] === 'metrics') rows.forEach(r => arch.metrics.push({ time: sec(r[0]), oi: +r[2], top: +r[5], lsr: +r[6], taker: +r[7] }));
        else if (m[2] === 'fundingRate') rows.forEach(r => arch.funding.push({ time: sec(r[0]), value: +r[2] }));
        else if (m[2] === 'bookDepth') { const g = new Map(); rows.forEach(r => { if (Math.abs(+r[1]) !== 1) return; const t = Math.floor(sec(r[0]) / tf) * tf; let x = g.get(t); if (!x) g.set(t, x = { b: 0, a: 0 }); x[+r[1] < 0 ? 'b' : 'a'] += +r[3]; }); g.forEach((x, t) => arch.depth.push({ time: t + tf - 1, value: (x.b - x.a) / (x.b + x.a || 1) })); }
        else if (m[2] === 'liq') rows.forEach(r => arch.liq.push({ time: sec(r[0]), value: +r[1] }));
        else if (prem) rows.forEach(r => arch.basis.push({ time: sec(r[6]), value: +r[4] }));
        else rows.forEach(r => { const s = sec(r[0]), t = Math.floor(s / tf) * tf, p = arch.k.get(t); if (!p) arch.k.set(t, { time: t, open: +r[1], high: +r[2], low: +r[3], close: +r[4], volume: +r[5], tbv: +r[9] }); else { p.high = Math.max(p.high, +r[2]); p.low = Math.min(p.low, +r[3]); p.close = +r[4]; p.volume += +r[5]; p.tbv += +r[9]; } });
        used++;
      } catch (e) { console.error(file.name, e); skipped++; }
    }
    ['metrics', 'funding', 'depth', 'liq', 'basis'].forEach(k => arch[k].sort((a, b) => a.time - b.time));
    try { await db('readwrite', st => st.put(Object.assign({ symbol: sym() }, arch), 'arch')); } catch (e) { console.warn('archives non mémorisées', e); }
    say(`${used} fichier(s) lus, ${skipped} ignoré(s) (autre symbole, autre type ou illisible). ${arch.k.size} bougies ${$('#botTf').value}. Clique « Entraîner ».`);
  }

  const db = (mode, fn) => new Promise((ok, ko) => { const o = indexedDB.open('bot', 1); o.onupgradeneeded = () => o.result.createObjectStore('s'); o.onerror = () => ko(o.error); o.onsuccess = () => { const t = o.result.transaction('s', mode), q = fn(t.objectStore('s')); t.oncomplete = () => ok(q.result); t.onerror = () => ko(t.error); }; });

  /* ---- corrélations (ETH, SOL), écart futures / indice (basis), volatilité implicite (DVOL) ; complétés à chaque nouvelle bougie ---- */
  const extra = { key: '', ETHUSDT: [], SOLUSDT: [], basis: [], dvol: [] };
  async function loadExtra(total) {
    const tf = D.TF[data.tf], key = data.sym + data.tf; if (extra.key !== key) Object.assign(extra, { key, ETHUSDT: [], SOLUSDT: [], basis: [], dvol: [] });
    const merge = (name, rows) => { const m = new Map(extra[name].map(r => [r.time, r])); rows.forEach(r => m.set(r.time, r)); extra[name] = [...m.values()].sort((a, b) => a.time - b.time); };
    const need = (name) => extra[name].length ? 100 : total;
    for (const s of ['ETHUSDT', 'SOLUSDT']) try { merge(s, (await D.klinesMany(s, data.tf, need(s), 'perp')).filter(c => c.time + tf <= Date.now() / 1000)); } catch (e) { console.warn(s, e); }
    try { let end = Date.now(), left = need('basis'); merge('basis', arch.basis); while (left > 0) { const p = await D.jget(`https://fapi.binance.com/fapi/v1/premiumIndexKlines?symbol=${data.sym}&interval=${data.tf}&limit=1500&endTime=${end}`); if (!p.length) break; merge('basis', p.filter(r => r[6] < Date.now()).map(r => ({ time: Math.floor(r[6] / 1000), value: +r[4] }))); end = p[0][0] - 1; left -= p.length; } } catch (e) { console.warn('basis', e); }
    try { let end = Date.now(); const start = end - (extra.dvol.length ? 3 : 730) * DAY * 1000, cur = data.sym.replace('USDT', ''); for (let i = 0; i < 30 && end > start; i++) { const r = (await D.jget(`https://www.deribit.com/api/v2/public/get_volatility_index_data?currency=${cur}&start_timestamp=${start}&end_timestamp=${end}&resolution=3600`)).result.data; if (!r.length) break; merge('dvol', r.map(x => ({ time: Math.floor(x[0] / 1000) + 3599, value: x[4] }))); if (r[0][0] >= end) break; end = r[0][0] - 1; } } catch (e) { console.warn('dvol', e); }
  }

  /* ---- données : archives + complément REST jusqu'à maintenant (2 ans au minimum) ---- */
  async function load(offline) {
    const tf = tfSec(), name = $('#botTf').value, now = Math.floor(Date.now() / 1000), have = [...arch.k.values()].sort((a, b) => a.time - b.time);
    let k, funding, metrics;
    if (offline) {
      /* mode hors ligne : aucune requête Binance, seules les archives importées sont utilisées */
      if (have.length < 3000) throw new Error(`il faut au moins 3000 bougies importées (${have.length} trouvées)`);
      say('Hors ligne : utilisation des seules archives importées…');
      k = have.filter(c => c.time + tf <= now); funding = arch.funding.slice(); metrics = arch.metrics.slice();
    } else {
      say('Téléchargement des bougies manquantes…');
      const missing = have.length > 1000 ? Math.ceil((now - have[have.length - 1].time) / tf) + 2 : Math.ceil(730 * DAY / tf);
      const map = new Map(have.map(c => [c.time, c])); (await D.klinesMany(sym(), name, missing, 'perp')).forEach(c => map.set(c.time, c));
      k = [...map.values()].sort((a, b) => a.time - b.time).filter(c => c.time + tf <= now);
      funding = arch.funding.slice(); let from = funding.length ? funding[funding.length - 1].time + 1 : k[0].time;
      try { for (;;) { const p = await D.jget(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${sym()}&startTime=${from * 1000}&limit=1000`); p.forEach(x => funding.push({ time: Math.floor(x.fundingTime / 1000), value: +x.fundingRate })); if (p.length < 1000) break; from = funding[funding.length - 1].time + 1; } } catch (e) { console.warn('funding', e); }
      metrics = arch.metrics.slice();
      try { const d = await D.derivs(sym(), name), last = metrics.length ? metrics[metrics.length - 1].time : 0, at = (a) => new Map(a.map(x => [x.time, x.value])), l = at(d.lsr), tp = at(d.topPos), tk = at(d.taker); d.oi.forEach(x => { if (x.time > last) metrics.push({ time: x.time, oi: x.coins, lsr: l.get(x.time), top: tp.get(x.time), taker: tk.get(x.time) }); }); } catch (e) { console.warn('dérivés', e); }
    }
    /* limite de bougies : au-delà, le calcul des indicateurs bloque la page */
    const cap = +($('#botMax') ? $('#botMax').value : 0);
    if (cap > 0 && k.length > cap) k = k.slice(-cap);
    data = { k, funding, metrics, depth: arch.depth, liq: arch.liq, sym: sym(), tf: name };
    if (offline) {
      Object.assign(extra, { key: data.sym + data.tf, ETHUSDT: [], SOLUSDT: [], basis: arch.basis.slice(), dvol: [] });
    } else {
      say('Corrélations, basis, volatilité implicite…'); await loadExtra(k.length);
    }
  }

  /* ---- entrées du réseau : tous les indicateurs calculables sur les bougies, FVG, OB, Fibonacci, V, U, dérivés, carnet, VIX ---- */
  function features(k, keep) {
    const n = k.length, tf = D.TF[data.tf], col = (f) => k.map(f), X = { cs: k, n, der: null, tfMin: tf / 60, ppy: 365 * DAY / tf, o: col(c => c.open), h: col(c => c.high), l: col(c => c.low), c: col(c => c.close), v: col(c => c.volume), t: col(c => c.time), tbv: col(c => c.tbv), timeAt: (i) => X.t[0] + i * tf };
    const atr = window.IND.atr(X.h, X.l, X.c, 14), series = [], names = [], cols = [];
    CORE.REG.forEach(d => { if (d.needDer || ['pat', 'zz', 'vp'].includes(d.id)) return; try { const r = d.calc(X, CORE.paramsOf(d)); (r && !r.special && r.series || []).forEach(s => { series.push({ arr: s.arr, overlay: !d.sub }); names.push(d.name + ' ' + (s.label || '')); }); } catch (e) { console.warn(d.id, e); } });
    cols.push(...window.PC.buildFeatures(series, X.c, atr));
    const add = (name, arr) => { names.push(name); cols.push(arr); };
    const Z = CORE.S.zones || {}, zf = window.PC.zoneFeatures(X.o, X.h, X.l, X.c, atr, Object.assign({}, Z.fvg, { on: true }), Object.assign({}, Z.ob, { on: true })); zf.cols.forEach((c, i) => add(zf.names[i], c));
    [2, 3, 5].forEach(m => window.PC.fibFeatures(X.h, X.l, X.c, atr, m).cols.forEach((c, i) => add(`Fibo ×${m} ${['position', 'sens', 'écart'][i]}`, c)));
    const shape = (name, ev) => { const a = new Array(n).fill(0); ev.forEach(e => { for (let i = e.j; i < Math.min(n, e.j + 30); i++) a[i] = e.dir * (1 - (i - e.j) / 30); }); add(name, a); };
    try { shape('Reprise en V', window.ZC.detectV(X, Object.assign({ down: 20, drop: 4, rec: 60, up: 20 }, Z.v))); shape('Reprise en U', window.ZC.detectU(X, Object.assign({ depth: 4, min: 20, max: 60, rec: 60 }, Z.u))); } catch (e) { console.warn('V/U', e); }
    const side = (name, rows, get, maxAge, change) => { let i = -1; const raw = X.t.map(t => { const end = t + tf; while (i + 1 < rows.length && rows[i + 1].time < end) i++; if (i < 0 || end - rows[i].time > maxAge) return 0; const v = get(rows[i]), p = change && i >= 48 ? get(rows[i - 48]) : null; return change ? (p ? (v / p - 1) * 100 : 0) : (Number.isFinite(v) ? v : 0); }); add(name, raw); };
    side('Funding', data.funding, r => r.value * 1000, DAY); side('Open interest (variation)', data.metrics, r => r.oi, 3600, true);
    side('Ratio long/short', data.metrics, r => r.lsr - 1, 3600); side('Ratio top traders', data.metrics, r => r.top - 1, 3600); side('Ratio taker', data.metrics, r => r.taker - 1, 3600);
    side('Carnet (déséquilibre 1 %)', data.depth, r => r.value, 3600);
    side('VIX (veille)', ((window.MACRO_CACHE || {}).vix || []).map(x => ({ time: x.time + DAY, value: x.value })), r => (r.value - 18) / 6, 6 * DAY);
    for (const s of ['ETHUSDT', 'SOLUSDT']) { const r = extra[s]; [16, 96].forEach(w => side(`${s.slice(0, 3)} variation ${w} bougies`, r.map((x, i) => ({ time: x.time, value: i >= w ? (x.close / r[i - w].close - 1) * 100 : 0 })), x => x.value, 3 * tf)); }
    side('Basis', extra.basis, r => r.value * 1000, 3 * tf); side('DVOL', extra.dvol, r => (r.value - 55) / 15, DAY); side('Liquidations', data.liq, r => Math.sign(r.value) * Math.log10(1 + Math.abs(r.value)), tf);
    Object.entries((window.MACRO_CACHE || {}).fred || {}).forEach(([id, r]) => side('Macro ' + id, r.map((x, i) => ({ time: x.time + 2 * DAY, value: i >= 5 && r[i - 5].value ? (x.value - r[i - 5].value) / Math.abs(r[i - 5].value) * 100 : 0 })), x => x.value, 10 * DAY));
    // figures ABC et harmoniques : signalées seulement à la confirmation de leur dernier pivot
    try { [2, 4].forEach(mult => { const P = CORE.zigzagFor(X, mult).filter(p => !p.pending).map(p => ({ i: p.i, t: X.t[p.i], price: p.price, hi: p.type === 'H', conf: p.conf })); for (const [nm, fn] of [['ABC', window.ZC.detectABC], ['Harmonique', window.ZC.detectHarmonic]]) shape(`${nm} ×${mult}`, fn(P, 0.1).map(w => { const q = P[w.start + w.n - 1]; return q && q.conf !== undefined ? { j: q.conf, dir: q.hi ? -1 : 1 } : null; }).filter(Boolean)); }); } catch (e) { console.warn('figures', e); }
    const use = keep || cols.map((_, i) => i), rows = k.map((_, j) => Float32Array.from(use, i => Number.isFinite(cols[i][j]) ? cols[i][j] : 0));
    return { k, atr, names: use.map(i => names[i]), rows };
  }

  /* garde-fou anti-triche : une entrée dont la valeur passée change quand on ajoute les bougies suivantes « voit le futur » (ex. Chikou) : elle est retirée */
  function causal(k, full) {
    const bad = new Set();
    for (const cut of [Math.floor(k.length * 0.6), Math.floor(k.length * 0.8), k.length - 100]) {
      const part = features(k.slice(0, cut));
      for (let j = cut - 80; j < cut; j++) full.rows[j].forEach((v, i) => { if (Math.abs(v - part.rows[j][i]) > 1e-3 * (1 + Math.abs(v))) bad.add(i); });
    }
    return { keep: full.names.map((_, i) => i).filter(i => !bad.has(i)), removed: [...bad].map(i => full.names[i].trim()) };
  }

  /* ---- réseau ---- */
  const sig = (x) => 1 / (1 + Math.exp(-x));
  const norm = (m, r) => r.map((v, i) => Math.max(-5, Math.min(5, (v - m.mu[i]) / m.sd[i])));
  function forward(m, x) { const h = m.W.map((w, j) => { let s = m.b[j]; for (let i = 0; i < x.length; i++) s += w[i] * x[i]; return Math.tanh(s); }); return { h, p: m.V.map((v, o) => sig(v.reduce((s, w, j) => s + w * h[j], m.c[o]))) }; }
  const predict = (m, r) => forward(m, norm(m, r)).p;
  const label = (j, C) => { const k = F.k, a = F.atr[j], e = k[j].close, tp = e + C.side * C.tp * a, sl = e - C.side * C.sl * a; for (let i = j + 1; i <= j + H; i++) { if (C.side > 0 ? k[i].low <= sl : k[i].high >= sl) return 0; if (C.side > 0 ? k[i].high >= tp : k[i].low <= tp) return 1; } return 0; };
  const loss = (m, set) => set.reduce((s, q) => s + predict(m, F.rows[q.j]).reduce((a, p, o) => a - Math.log(Math.max(1e-6, q.y[o] ? p : 1 - p)), 0), 0) / set.length;
  async function train() {
    const n = F.k.length, a = 1000, b = Math.floor(n * 0.7), c = Math.floor(n * 0.85), set = (x, y) => { const s = []; for (let j = x; j < y - H; j++) if (F.atr[j] > 0) s.push({ j, y: COMBOS.map(C => label(j, C)) }); return s; };
    const tr = set(a, b), va = set(b, c), d = F.names.length, mu = new Array(d).fill(0), sd = new Array(d).fill(0);
    tr.forEach(q => F.rows[q.j].forEach((v, i) => mu[i] += v / tr.length)); tr.forEach(q => F.rows[q.j].forEach((v, i) => sd[i] += (v - mu[i]) ** 2 / tr.length));
    const r = () => (Math.random() - 0.5) * 0.1, m = { mu, sd: sd.map(v => Math.sqrt(v) || 1), names: F.names, W: Array.from({ length: 16 }, () => Array.from({ length: d }, r)), b: Array(16).fill(0), V: COMBOS.map(() => Array.from({ length: 16 }, r)), c: COMBOS.map((_, o) => { const p = tr.reduce((s, q) => s + q.y[o], 0) / tr.length; return Math.log(p / (1 - p)); }) };
    let best = null, bl = Infinity;
    for (let ep = 0; ep < 8; ep++) {
      say(`Entraînement, passe ${ep + 1} / 8…`); progress(0.3 + 0.6 * ep / 8, `Entraînement, passe ${ep + 1} / 8`); await pause(); const lr = 0.003 / (1 + ep);
      for (let t = 0; t < tr.length; t++) {
        const q = tr[Math.floor(Math.random() * tr.length)], x = norm(m, F.rows[q.j]), { h, p } = forward(m, x), e = p.map((v, o) => v - q.y[o]);
        const gh = h.map((v, j) => (1 - v * v) * e.reduce((s, ev, o) => s + ev * m.V[o][j], 0));
        e.forEach((ev, o) => { h.forEach((v, j) => m.V[o][j] -= lr * ev * v); m.c[o] -= lr * ev; });
        gh.forEach((g, j) => { const w = m.W[j]; for (let i = 0; i < d; i++) w[i] -= lr * (g * x[i] + 0.001 * w[i]); m.b[j] -= lr * g; });
        if (t % 8000 === 7999) { progress(0.3 + 0.6 * (ep + t / tr.length) / 8, `Entraînement, passe ${ep + 1} / 8`); await pause(); }
      }
      const l = loss(m, va); if (l < bl) { bl = l; best = JSON.parse(JSON.stringify(m)); } else break;
    }
    return { m: best, va, testFrom: c };
  }

  /* ---- portefeuille : même moteur pour le test sur le passé et le direct ---- */
  const fresh = () => ({ eq: 100, peak: 100, dd: 0, pos: null, trades: [] });
  const best = (p, price, atr) => COMBOS.map((C, o) => ({ C, o, p: p[o], ev: p[o] * C.tp / C.sl - (1 - p[o]) - 2 * COST * price / (C.sl * atr) })).sort((x, y) => y.ev - x.ev)[0];
  const px = (v) => v.toFixed(v < 10 ? 4 : 1), pct = (v) => Math.round(v * 100) + ' %', when = (t) => new Date(t * 1000).toISOString().slice(0, 16).replace('T', ' ');
  function reasons(r, o) { const base = predict(net, r)[o]; return net.names.map((nm, i) => { const z = r.slice(); z[i] = net.mu[i]; return [nm, base - predict(net, z)[o]]; }).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3).map(([nm, v]) => `${nm.trim()} (${v >= 0 ? '+' : ''}${Math.round(v * 100)} pts)`).join(', '); }
  function close(S, price, why, time) {
    const P = S.pos, ret = P.side * (price / P.entry - 1) - 2 * COST, gain = P.notional * ret - P.funding; S.eq += gain; S.peak = Math.max(S.peak, S.eq); S.dd = Math.max(S.dd, 1 - S.eq / S.peak); S.pos = null;
    const R = gain / P.risk, near = S.trades.filter(t => Math.abs(t.p0 - P.p0) < 0.05);
    let lesson = R > 0 ? 'Sens correct.' : P.mfe >= 1 ? `A été à +${P.mfe.toFixed(1)}R avant de perdre : protection trop tardive.` : P.mae >= 0.8 && P.mfe < 0.3 ? 'Sens faux dès l’entrée.' : 'Le mouvement n’a pas eu lieu.';
    if (near.length >= 10) lesson += ` Sur ${near.length} trades à confiance proche : ${pct(near.filter(t => t.gain > 0).length / near.length)} gagnants, ${pct(P.p0)} de TP attendu.`;
    const ev = P.evals || [], flips = ev.filter((p, i) => i && (R > 0 ? p - ev[i - 1] >= 0.3 : ev[i - 1] - p >= 0.3)).length; if (flips) { lesson += ` ★ Brillant : ${flips} retournement(s) d’évaluation d’au moins 30 pts confirmé(s) par le résultat.`; P.log.push('★ Brillant'); }
    S.trades.push(Object.assign(P, { exit: price, why, out: time, gain, R, eq: S.eq, lesson })); if (S.trades.length > 500) S.trades.shift();
  }
  function step(S, j, rand, force) {
    const c = F.k[j], a = F.atr[j], P = S.pos, tf = D.TF[data.tf];
    if (P) {
      const hitSl = P.side > 0 ? c.low <= P.sl : c.high >= P.sl, hitTp = P.side > 0 ? c.high >= P.tp : c.low <= P.tp, unit = Math.abs(P.entry - P.sl0);
      data.funding.length && Math.floor(c.time / 28800) !== Math.floor((c.time - tf) / 28800) && (P.funding += P.side * P.notional * fundingAt(c.time));
      P.age++; P.mfe = Math.max(P.mfe, P.side * ((P.side > 0 ? c.high : c.low) - P.entry) / unit); P.mae = Math.max(P.mae, -P.side * ((P.side > 0 ? c.low : c.high) - P.entry) / unit);
      if (hitSl) return close(S, P.side > 0 ? Math.min(P.sl, c.open) : Math.max(P.sl, c.open), 'SL', c.time);   // SL d'abord si les deux sont touchés
      if (hitTp) return close(S, P.tp, 'TP', c.time);
      const p = rand ? P.p0 : predict(net, F.rows[j])[P.o], d = p - P.p; P.p = p; (P.evals || (P.evals = [P.p0])).push(p);
      const tag = d <= -0.15 ? 'Gaffe' : d <= -0.05 ? 'Imprécision' : d >= 0.15 ? 'Excellent' : d >= 0.05 ? 'Bon coup' : '';
      const note = (t) => { if (!rand) P.log.push(`${when(c.time)} · ${tag ? tag + ' · ' : ''}éval. ${pct(p)} · ${t}`); };
      const tighten = (v, why) => { if (P.side * (v - P.sl) > 0 && P.side * (c.close - v) > 0) { P.sl = v; note(`SL → ${px(v)} (${why})`); } };
      if (p < P.p0 * 0.5) { note('sortie : confiance effondrée'); return close(S, c.close, 'confiance', c.time); }
      if (P.age >= H) return close(S, c.close, 'temps écoulé', c.time);
      if (p < P.p0 - 0.15) tighten((P.sl + c.close) / 2, 'confiance en baisse');
      if (P.side * (c.close - P.entry) >= unit) tighten(P.entry * (1 + P.side * 2 * COST), 'gain ≥ 1R, protégé');
      if (p > P.peakP + 0.1) { P.peakP = p; P.tp += P.side * 0.5 * a; note(`TP → ${px(P.tp)} (confiance en hausse)`); } else if (tag) note('niveaux inchangés');
      return;
    }
    if (!(a > 0) || S.eq <= 1) return;
    let q; if (rand) { if (Math.random() >= rand) return; const o = Math.floor(Math.random() * 6); q = { C: COMBOS[o], o, p: 0.4, ev: THR }; } else { q = best(predict(net, F.rows[j]), c.close, a); if (q.ev < THR && !force) return; }
    const C = q.C, slPct = C.sl * a / c.close, lev = Math.max(1, Math.min(5, 1 + Math.floor((q.ev - THR) / 0.08))), notional = Math.min(lev * S.eq, RISK * S.eq / (slPct + 2 * COST)), sl = c.close - C.side * C.sl * a;
    S.pos = { side: C.side, o: q.o, t: c.time, entry: c.close, tp: c.close + C.side * C.tp * a, sl, sl0: sl, lev, eff: notional / S.eq, notional, risk: RISK * S.eq, p0: q.p, p: q.p, peakP: q.p, funding: 0, age: 0, mfe: 0, mae: 0, log: [] };
    if (!rand) S.pos.log.push(`${when(c.time)} · ${C.side > 0 ? 'ACHAT' : 'VENTE'} · ${pct(q.p)} de TP avant SL, espérance ${q.ev.toFixed(2)}R, levier ${lev} (exposition réelle ×${(notional / S.eq).toFixed(2)}, plafonnée par les 2 % de risque). Pèse surtout : ${reasons(F.rows[j], q.o)}`);
  }
  function fundingAt(t) { let a = 0, b = data.funding.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (data.funding[m].time <= t) a = m; else b = m - 1; } return data.funding[a].value; }

  /* ---- objectif libre : les 500 situations passées les plus proches (vues par la couche cachée du réseau), lequel des deux prix a été touché en premier ? ---- */
  function freePrice() {
    const tp = +$('#botTp').value, sl = +$('#botSl').value, N = +$('#botN').value || 192, out = $('#botFree');
    if (!F || !net) { out.textContent = 'Entraîne d’abord le réseau.'; return; }
    const e = F.k.length - 1, price = F.k[e].close, side = Math.sign(tp - price);
    if (!side || Math.sign(price - sl) !== side) { out.textContent = `L’objectif et le stop doivent encadrer le prix actuel (${px(price)}).`; return; }
    const up = tp / price - 1, dn = sl / price - 1, now = forward(net, norm(net, F.rows[e])).h, near = [];
    for (let j = 1000; j < e - N; j++) near.push([forward(net, norm(net, F.rows[j])).h.reduce((s, v, i) => s + (v - now[i]) ** 2, 0), j]);
    const count = (list) => { const n = [0, 0, 0]; list.forEach(j => { const p = F.k[j].close, T = p * (1 + up), S = p * (1 + dn); let r = 2; for (let i = j + 1; i <= j + N; i++) { const c = F.k[i]; if (side > 0 ? c.low <= S : c.high >= S) { r = 1; break; } if (side > 0 ? c.high >= T : c.low <= T) { r = 0; break; } } n[r]++; }); return n.map(x => pct(x / (list.length || 1))); };
    const a = count(near.sort((x, y) => x[0] - y[0]).slice(0, 500).map(x => x[1])), all = count(near.map(x => x[1]));
    out.innerHTML = `<b>Objectif d’abord : ${a[0]}</b> · stop d’abord : ${a[1]} · ni l’un ni l’autre en ${N} bougies : ${a[2]}<br><span class="mut">Toutes situations confondues : ${all[0]} / ${all[1]} / ${all[2]}. Estimation sur des situations proches, dont beaucoup se chevauchent : ordre de grandeur seulement.</span>`;
  }

  /* ---- lignes du bot sur le graphique : entrée, TP, SL de la position en cours ---- */
  function drawBot() {
    if (!window.CORE || !CORE.botLines) return;
    const P = live && live.on && live.pos;
    if (!P || live.sym !== CORE.S.sym) { CORE.botLines([]); return; }
    CORE.botLines([
      { price: P.entry, color: '#4fc3f7', title: 'bot entrée ' + (P.side > 0 ? 'ACHAT' : 'VENTE'), style: 0 },
      { price: P.tp, color: '#26a69a', title: 'bot TP', style: 2 },
      { price: P.sl, color: '#ef5350', title: 'bot SL', style: 2 }
    ]);
  }

  /* ---- graphique principal déplacé ici (onglet Portefeuille) : marqueurs des trades ; les lignes TP/SL sont dessinées par drawBot ---- */
  function drawBotChart() {
    if (!window.CORE || !CORE.setBotMarkers || !data || !data.k || !data.k.length) return;
    const first = data.k[Math.max(0, data.k.length - 300)].time, last = Math.max(data.k[data.k.length - 1].time, live && live.pos ? live.pos.t : 0), inside = (t) => t >= first && t <= last, mk = [];
    (live ? live.trades.slice(-60) : []).forEach(t => {
      mk.push({ time: t.t, position: t.side > 0 ? 'belowBar' : 'aboveBar', color: t.side > 0 ? '#4fc3f7' : '#ffb300', shape: t.side > 0 ? 'arrowUp' : 'arrowDown', text: (t.side > 0 ? 'A ' : 'V ') + (t.R >= 0 ? '+' : '') + t.R.toFixed(2) + 'R' });
      mk.push({ time: t.out, position: 'inBar', color: t.R > 0 ? '#26a69a' : '#ef5350', shape: 'circle', text: t.why });
    });
    if (live && live.on && live.pos) mk.push({ time: live.pos.t, position: live.pos.side > 0 ? 'belowBar' : 'aboveBar', color: '#4fc3f7', shape: live.pos.side > 0 ? 'arrowUp' : 'arrowDown', text: 'position ouverte' });
    CORE.setBotMarkers(mk.filter(m => inside(m.time)).sort((x, y) => x.time - y.time));
  }

  /* ---- barre d'évaluation du trade : vert à gauche = probabilité que le TP soit touché avant le SL ---- */
  function drawBotBar(pr) {
    const el = $('#botBar'); if (!el) return;
    if (pr == null || !Number.isFinite(pr) || !live || !live.pos) { el.innerHTML = '<span class="mut">Barre d’évaluation : aucune position ouverte.</span>'; return; }
    const w = Math.round(pr * 100);
    el.innerHTML = `<div style="position:relative;height:26px;border-radius:4px;overflow:hidden;background:#ef5350">` +
      `<div style="position:absolute;left:0;top:0;bottom:0;width:${w}%;background:#26a69a;transition:width .4s"></div>` +
      `<span style="position:absolute;left:8px;top:4px;font-size:12px;color:#fff;font-weight:600">TP avant SL : ${w} %</span>` +
      `<span style="position:absolute;right:8px;top:4px;font-size:12px;color:#fff;font-weight:600">SL : ${100 - w} %</span></div>` +
      `<div class="mut" style="font-size:11px;margin-top:2px">Probabilité du modèle, mise à jour à chaque cycle</div>`;
  }

  /* ---- trade forcé : ouverture immédiate au prix affiché, direction, levier, TP et SL calculés par le réseau ---- */
  function openForced(px) {
    const tf = D.TF[data.tf], t0 = Math.floor(Date.now() / 1000 / tf) * tf;
    const closed = data.k.filter(c => c.time < t0).slice(-3000), prev = closed[closed.length - 1];
    const o = prev ? prev.close : px, fc = { time: t0, open: o, high: Math.max(o, px), low: Math.min(o, px), close: px, volume: 0, tbv: 0 };
    const G = features(closed.concat([fc]), net.keep), j = G.k.length - 1;
    if (G.names.length !== net.names.length) throw new Error('les entrées ont changé : réentraîne');
    const p = predict(net, G.rows[j]), a = G.atr[j];
    if (!(a > 0)) throw new Error('ATR indisponible');
    const q = best(p, px, a), C = q.C, slPct = C.sl * a / px;
    const lev = Math.max(1, Math.min(5, 1 + Math.floor((q.ev - THR) / 0.08)));
    const notional = Math.min(lev * live.eq, RISK * live.eq / (slPct + 2 * COST)), sl = px - C.side * C.sl * a;
    live.pos = { side: C.side, o: q.o, t: t0, entry: px, tp: px + C.side * C.tp * a, sl, sl0: sl, lev, eff: notional / live.eq, notional, risk: RISK * live.eq, p0: q.p, p: q.p, peakP: q.p, funding: 0, age: 0, mfe: 0, mae: 0, log: [] };
    live.pos.log.push(`${when(t0)} · ${C.side > 0 ? 'ACHAT' : 'VENTE'} FORCÉ à ${px} · ${pct(q.p)} de TP avant SL, espérance ${q.ev.toFixed(2)} R, levier ${lev} · contexte : ${reasons(G.rows[j], q.o)}`);
    drawBot(); drawBotChart(); drawBotBar(p[q.o]); save();
    say(`Trade forcé ouvert à ${px} (${C.side > 0 ? 'achat' : 'vente'}, levier ${lev}).`);
  }

  /* ---- actions ---- */
  async function run(retrain, offline) {
    if (busy) return; busy = true;
    try {
      progress(0, offline ? 'Chargement hors ligne' : 'Chargement des bougies'); await load(!!offline); progress(0.05, 'Calcul des entrées'); say('Calcul des entrées (indicateurs, zones, Fibonacci, dérivés)…'); await pause(); const all = features(data.k);
      progress(0.15, 'Contrôle anti-triche'); say('Contrôle : aucune entrée ne doit voir le futur…'); await pause(); const chk = causal(data.k, all); progress(0.25, 'Préparation du réseau'); F = features(data.k, chk.keep);
      if (F.k.length < 3000) throw new Error('il faut au moins 3000 bougies');
      const old = retrain && net && net.keep ? net : null, t = await train(); let msg = '';
      t.m.keep = chk.keep; t.m.removed = chk.removed;
      if (old && old.keep.join() === chk.keep.join() && loss(old, t.va) <= loss(t.m, t.va)) { net = old; msg = 'Nouveau modèle pas meilleur : ancien conservé. '; } else net = t.m;
      progress(0.92, 'Simulation sur la période jamais vue'); say('Simulation sur la période jamais vue…'); await pause(); test = fresh(); for (let j = t.testFrom; j < F.k.length; j++) step(test, j);
      const rate = test.trades.length / Math.max(1, F.k.length - t.testFrom - test.trades.reduce((s, x) => s + x.age, 0)); rnd = [];
      for (let i = 0; i < 30; i++) { const S = fresh(); for (let j = t.testFrom; j < F.k.length; j++) step(S, j, rate); rnd.push(S.eq); }
      drawBotChart(); progress(1, 'Terminé'); say(`${msg}Prêt : ${F.k.length} bougies ${data.tf}, ${F.names.length} entrées, test depuis le ${when(F.k[t.testFrom].time)}.` + (chk.removed.length ? ` Retirées car elles voyaient le futur : ${chk.removed.join(', ')}.` : '')); save(); render();
    } catch (e) { console.error(e); progress(null); say('Échec : ' + e.message); } finally { busy = false; }
  }
  async function tick() {
    if (busy || !net || !live || !live.on) return; busy = true;
    try {
      $('#botEval').textContent = 'Direct : cycle en cours… ' + new Date().toLocaleTimeString('fr-FR');
      if (!data || data.sym !== live.sym || data.tf !== live.tf) { if (sym() !== live.sym) throw new Error('remets le symbole ' + live.sym); $('#botTf').value = live.tf; await load(); }
      const tf = D.TF[data.tf], recent = await D.klinesMany(data.sym, data.tf, 100, 'perp'), now = Date.now() / 1000, last = data.k[data.k.length - 1].time;
      const added = recent.filter(c => c.time > last && c.time + tf <= now); added.forEach(c => data.k.push(c));
      if (added.length) {
        await loadExtra(data.k.length);
        const after = (a) => a.length ? a[a.length - 1].time : 0;
        try { (await D.jget(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${data.sym}&limit=20`)).forEach(x => { const t = Math.floor(x.fundingTime / 1000); if (t > after(data.funding)) data.funding.push({ time: t, value: +x.fundingRate }); });
          const d = await D.derivs(data.sym, data.tf), at = (a) => new Map(a.map(x => [x.time, x.value])), l = at(d.lsr), tp = at(d.topPos), tk = at(d.taker); d.oi.forEach(x => { if (x.time > after(data.metrics)) data.metrics.push({ time: x.time, oi: x.coins, lsr: l.get(x.time), top: tp.get(x.time), taker: tk.get(x.time) }); }); } catch (e) { console.warn('dérivés', e); }
      }
      F = features(data.k.slice(-3000).concat(recent.filter(c => c.time + tf > now)), net.keep);
      if (F.names.length !== net.names.length) throw new Error('les entrées ont changé : réentraîne');
      if (forceReq) { forceReq = false; let jj = F.k.length - 1; while (jj > 0 && F.k[jj].time + tf > now) jj--; if (!live.pos && F.k.length) step(live, jj, undefined, true); }
      F.k.forEach((c, j) => { if (c.time > live.seen && c.time + tf <= now) { step(live, j); live.seen = c.time; } });
      const e = F.k.length - 1, p = predict(net, F.rows[e]), bar = (C) => { const q = Math.max(...p.filter((_, o) => COMBOS[o].side === C)); return `<b class="${C > 0 ? 'up' : 'dn'}">${C > 0 ? 'Achat' : 'Vente'} ${pct(q)}</b>`; };
      let depth = ''; try { const d = await D.depthSnapshot(data.sym, 'perp'), s = (a) => a.slice(0, 100).reduce((x, r) => x + +(r[1] || r.qty || 0), 0), bid = s(d.bids), ask = s(d.asks); depth = ` · carnet en direct ${pct(bid / (bid + ask))} acheteurs`; } catch (er) { /* carnet indisponible */ }
      try { drawBot(); drawBotChart(); drawBotBar(live.pos ? p[live.pos.o] : null); } catch (er) { console.warn('graphique du bot', er); }
      const bb = best(p, F.k[e].close, F.atr[e]), diag = live.pos ? 'position ouverte' : `pas de trade : meilleure espérance ${bb.ev.toFixed(2)} R, seuil ${THR.toFixed(2)} R` + (bb.ev < THR ? ' (« Forcer un trade » pour tester)' : '');
      $('#botEval').innerHTML = `Évaluation en direct (meilleur TP avant SL) : ${bar(1)} · ${bar(-1)}${depth}<br><span class="mut">${diag} · bougie ${new Date(F.k[e].time * 1000).toISOString().slice(11, 16)} UTC</span>`; say('Direct actif, mis à jour à ' + new Date().toLocaleTimeString('fr-FR')); save(); render();
    } catch (e) { console.error(e); say('Direct : ' + e.message); $('#botEval').innerHTML = `<span class="dn">Direct en erreur : ${e.message}</span>`; } finally { busy = false; }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ net, live })); } catch (e) { say('Mémoire du navigateur pleine : exporte le journal.'); } };
  function card(name, S) {
    if (!S) return ''; const w = S.trades.filter(t => t.gain > 0).length;
    return `<div class="kpi"><div class="l">${name}</div><div class="v">${S.eq.toFixed(2)} %</div><div class="s">${S.trades.length} trades · ${S.trades.length ? pct(w / S.trades.length) : '—'} gagnants · pire baisse ${pct(S.dd)}</div></div>`;
  }
  const item = (t) => `<details><summary>${when(t.t)} · ${t.side > 0 ? 'Achat' : 'Vente'} ×${t.lev} · ${t.why ? `<span class="${t.gain > 0 ? 'up' : 'dn'}">${t.gain > 0 ? '+' : ''}${t.gain.toFixed(2)} % (${t.why})</span>` : 'en cours'} · entrée ${px(t.entry)} · TP ${px(t.tp)} · SL ${px(t.sl)}</summary><div class="mut">${t.log.join('<br>')}${t.lesson ? '<br><b>Retour : ' + t.lesson + '</b>' : ''}</div></details>`;
  function render() {
    const better = rnd && test ? rnd.filter(v => v < test.eq).length / rnd.length : null;
    $('#botCards').innerHTML = card('Test sur période jamais vue', test) + card('Portefeuille en direct', live) + (better === null ? '' : `<div class="kpi"><div class="l">Contre 30 traders au hasard</div><div class="v">${pct(better)}</div><div class="s">battus par le réseau sur le test</div></div>`);
    const list = (title, S) => S ? `<h3>${title}</h3>` + (S.pos ? item(S.pos) : '') + S.trades.slice(-60).reverse().map(item).join('') : '';
    $('#botLog').innerHTML = list('Journal en direct', live) + list('Journal du test (60 derniers)', test);
  }
  window.addEventListener('load', () => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.net && s.net.keep) { net = s.net; live = s.live; if (live) live.on = false; } } catch (e) { /* rien de sauvegardé */ }
    $('#botFiles').onchange = $('#botDir').onchange = (e) => importFiles(e.target.files);
    db('readonly', st => st.get('arch')).then(a => { if (!a || a.symbol !== sym()) return; Object.keys(arch).forEach(k => { if (a[k]) arch[k] = a[k]; }); say(`Archives retrouvées : ${arch.k.size} bougies. Clique « Entraîner ».`); }).catch(() => { });
    $('#botFreeGo').onclick = freePrice;
    $('#botTrain').onclick = () => run(true);
    const host = $('#botChartHost');
    if (host && window.CORE && CORE.moveChart && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(en => CORE.moveChart(en.isIntersecting ? host : null))).observe(host);
    $('#botForce').onclick = () => {
      if (!live || !live.on || !net || !data) { say('Lance d’abord « Trader en direct (fictif) » et entraîne le réseau.'); return; }
      if (live.pos) { say('Une position est déjà ouverte : attends sa sortie.'); return; }
      const px = CORE.livePrice ? CORE.livePrice() : null;
      if (!px) { say('Prix en direct indisponible : attends que le graphique affiche le cours.'); return; }
      try { openForced(px); } catch (e) { console.error(e); say('Trade forcé impossible : ' + e.message); }
    };
    $('#botTrainOff').onclick = () => run(true, true);
    $('#botLive').onclick = () => {
      if (!net) { say('Entraîne d’abord le réseau.'); return; }
      if (!live || live.sym !== sym() || live.tf !== (data ? data.tf : live.tf)) { if (!data) { say('Entraîne d’abord le réseau.'); return; } live = Object.assign(fresh(), { sym: data.sym, tf: data.tf, seen: data.k[data.k.length - 1].time }); }
      live.on = !live.on; $('#botLive').textContent = live.on ? 'Arrêter le direct' : 'Trader en direct (fictif)'; clearInterval(timer);
      if (live.on && window.CORE) { /* FVG et Fibonacci affichés sur le graphique pendant le direct */
        const Sz = CORE.S; Sz.zones = Sz.zones || {}; Sz.zones.fvg = Object.assign({ on: true, gap: 0.5, max: 6, mode: 'fillclose', done: false }, Sz.zones.fvg, { on: true }); Sz.fib = Sz.fib || {}; Sz.fib.on = true;
        try { CORE.save(); CORE.syncUI(); CORE.rebuild(); } catch (e) { console.warn('affichage FVG/Fibonacci', e); } }
      if (!live.on && window.CORE && CORE.botLines) CORE.botLines([]);
      if (!live.on) drawBotBar(null);
      if (live.on) { timer = setInterval(tick, 20000); tick(); }
    };
    $('#botReset').onclick = () => { if (!$('#botReset').dataset.ok) { $('#botReset').dataset.ok = 1; $('#botReset').textContent = 'Confirmer l’effacement'; return; } localStorage.removeItem(KEY); db('readwrite', st => st.delete('arch')).finally(() => location.reload()); };
    $('#botCsv').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ live, test }, null, 1)], { type: 'application/json' })); a.download = 'journal_reseau.json'; a.click(); };
    $('#tabs button[data-t="bot"]').addEventListener('click', render);
  });
  window.BOT = { run, importFiles, state: () => ({ test, live, rnd, names: net && net.names }) };
})();
