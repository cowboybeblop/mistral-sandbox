/* Onglet « Prévisions » : moyenne de TOUS les recalculs en direct depuis le clic sur « Calcul en direct », comparée aux vraies bougies.
   + Prévision FIGÉE par bougie : un calcul est enregistré toutes les 1 s ; à la clôture, seuls les recalculs des 30 dernières secondes sont
     moyennés (si le delta clôture/ouverture respecte le seuil), puis la prévision finale est figée. Clic sur une bougie du graphique du haut (ou dans le tableau) : affiche la prévision figée
     de cette bougie + un curseur d'instant T (0 s -> durée de la bougie, lisible dans les deux sens) : toute la suite des bougies prévues s'affiche à cet instant T. */
'use strict';
(function () {
  const $ = (s) => document.querySelector(s), CORE = window.CORE, LW = window.LightweightCharts; if (!CORE || !window.PROJ) return;
  const NAMES = ['Verte (haut)', 'Jaune (médian)', 'Rouge (bas)', 'Moyenne pondérée', 'FIGÉE (moy. des 30 dernières s)'], COL = ['#26a69a', '#ffb300', '#ef5350', '#ffffff', '#ab47bc'];
  let A = null, B = null, over = false, fitted = '';
  let selT = null, sensFin = false, selSec = null;   // bougie cliquée + sens de lecture du curseur + instant T choisi (null = défaut : clôture si figée, seconde courante si en cours)
  const f = (v) => v === null || v === undefined ? '—' : CORE.fmt.p(v, Math.abs(v) < 10 ? 4 : 1);
  // Bougies réelles pleines et opaques ; seules les bougies de prévision restent translucides.
  const REAL_UP = '#26a69a', REAL_DOWN = '#ef5350';
  const solidCandle = (c, up, down) => {
    if (!c || !Number.isFinite(c.open) || !Number.isFinite(c.close)) return c;
    const color = c.close >= c.open ? up : down;
    return { ...c, color, borderColor: color, wickColor: color };
  };
  const pc = (v, d) => v === null ? '—' : (v >= 0 ? '+' : '') + v.toFixed(d === undefined ? 3 : d) + ' %';
  const when = (t) => new Date(t * 1000).toISOString().slice(5, 16).replace('T', ' ');
  const avg = (r, k) => k === 4 ? (r.frozen ? r.frozen.v : null) : (r.n[k] ? r.v[k].map(x => x / r.n[k]) : null);   // [o, h, l, c]
  const kSel = () => { const v = $('#pvC').value; return v === '' ? null : +v; };   // null = aucune bougie prévue
  const analysisBounds = (item, fallbackMax) => {
    const a = item && item.analysis; if (!a || !a.length) return { min: 0, max: fallbackMax };
    const secs = a.map(x => x.sec); return { min: Math.min(...secs), max: Math.max(...secs) };
  };
  const selectedSnapshot = (samples, sec) => {
    if (!samples || !samples.length) return null;
    let best = null; samples.forEach(x => { if (x.sec <= sec && (!best || x.sec > best.sec)) best = x; });
    return best; // jamais de donnée postérieure à l'instant T demandé
  };
  function selectTime(t) {
    if (selT === t) { selT = null; selSec = null; }
    else { selT = t; selSec = null; }
    render();
  }

  function mkChart(el) {
    const chart = LW.createChart(el, { autoSize: true, layout: { background: { type: 'solid', color: '#131722' }, textColor: '#b2b5be' }, grid: { vertLines: { color: '#1b2030' }, horzLines: { color: '#1b2030' } }, timeScale: { timeVisible: true } });
    // Ordre d'affichage : réel en arrière-plan, courbes, prévision de base, puis prévision FIGÉE au premier plan.
    const real = chart.addSeries(LW.CandlestickSeries, { upColor: REAL_UP, downColor: REAL_DOWN, borderVisible: true, wickUpColor: REAL_UP, wickDownColor: REAL_DOWN, lastValueVisible: false, priceLineVisible: false });
    const lines = COL.map((color, k) => chart.addSeries(LW.LineSeries, { color, lineWidth: k === 3 ? 3 : 2, lastValueVisible: false, priceLineVisible: false, pointMarkersVisible: true, pointMarkersRadius: 2 }));
    const pred = chart.addSeries(LW.CandlestickSeries, { upColor: '#ffffff28', downColor: '#ffffff28', borderVisible: true, lastValueVisible: false, priceLineVisible: false });
    const sel = chart.addSeries(LW.CandlestickSeries, { upColor: '#ffffff48', downColor: '#ffffff48', borderVisible: true, lastValueVisible: false, priceLineVisible: false, autoscaleInfoProvider: () => null });   // projection FIGÉE : n'ajoute ni étiquette d'axe ni variation d'échelle
    return { chart, pred, real, lines, sel };
  }
  function draw(rows, key) {
    if (!A) { A = mkChart($('#pvA')); B = mkChart($('#pvB'));
      let lock = false; [[A, B], [B, A]].forEach(([x, y]) => x.chart.timeScale().subscribeVisibleLogicalRangeChange(r => { if (lock || !r || over) return; lock = true; y.chart.timeScale().setVisibleLogicalRange(r); lock = false; }));
      A.chart.subscribeClick(p => { if (p && p.time !== undefined && p.time !== null) selectTime(p.time); });   // second clic sur la même bougie = désélection
    }
    const on = COL.map((_, k) => $('#pvL' + k).checked), sel = $('#pvC').value, ks = kSel();
    // mêmes dates sur les deux graphiques (bougies vides comprises) pour qu'ils restent alignés
    const ctx = key.current && rows.length ? CORE.T.cs.filter(c => c.time < rows[0].t).slice(-30) : [], times = ctx.map(c => ({ time: c.time })).concat(rows.map(r => ({ time: r.t })));
    const reals = ctx.map(c => solidCandle({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close }, REAL_UP, REAL_DOWN)).concat(rows.map(r => r.real ? solidCandle(Object.assign({ time: r.t }, r.real), REAL_UP, REAL_DOWN) : { time: r.t }));
    const preds = times.map(x => ({ time: x.time }));
    if (sel !== '') rows.forEach((r, i) => { const a = avg(r, +sel); if (!a) return; const col = COL[+sel]; preds[ctx.length + i] = { time: r.t, open: a[0], high: Math.max(...a), low: Math.min(...a), close: a[3], color: col + '30', borderColor: col, wickColor: col }; });
    const line = (k) => times.map((x, i) => { const r = rows[i - ctx.length]; if (!r || !on[k] || (k === 4 && ks === null)) return x; const a = k === 4 ? (r.frozen ? r.frozen.v[ks] : null) : avg(r, k); return a ? { time: x.time, value: a[3] } : x; });
    A.real.setData(reals); A.pred.setData(over ? preds : times); A.lines.forEach((s, k) => s.setData(over ? line(k) : times));
    B.real.setData(times); B.pred.setData(preds); B.lines.forEach((s, k) => s.setData(line(k)));
    if (fitted !== key.id + over && rows.length) { fitted = key.id + over; A.chart.timeScale().fitContent(); if (!over) B.chart.timeScale().fitContent(); }
  }

  /* pour chaque ligne : écarts à la clôture réelle, en % ; « prix inchangé » sert de témoin */
  function stats(done) {
    const inside = done.filter(r => { const c = [0, 1, 2].map(k => avg(r, k)).filter(Boolean).map(a => a[3]); return r.real.close >= Math.min(...c) && r.real.close <= Math.max(...c); }).length;
    const best = [0, 0, 0]; done.forEach(r => { const e = [0, 1, 2].map(k => { const a = avg(r, k); return a ? Math.abs(a[3] - r.real.close) : Infinity; }); best[e.indexOf(Math.min(...e))]++; });
    const rows = NAMES.concat('Témoin : prix inchangé').map((name, k) => {
      const e = [], dir = [];
      done.forEach(r => { const base = r.base / r.bn, a = k < 5 ? avg(r, k) : null, p = k < 5 ? a && a[3] : base; if (p === null || p === undefined) return; e.push(100 * (p - r.real.close) / r.real.close); if (k < 5) dir.push(Math.sign(p - base) === Math.sign(r.real.close - base) ? 1 : 0); });
      if (!e.length) return '';
      const abs = e.map(Math.abs).sort((a, b) => a - b), mean = (x) => x.reduce((s, v) => s + v, 0) / x.length;
      return `<tr><td style="color:${COL[k] || '#787b86'}">${name}</td><td class="n">${mean(abs).toFixed(3)} %</td><td class="n">${abs[abs.length >> 1].toFixed(3)} %</td><td class="n">${abs[abs.length - 1].toFixed(3)} %</td><td class="n">${pc(mean(e))}</td><td class="n">${dir.length ? Math.round(100 * mean(dir)) + ' %' : '—'}</td><td class="n">${k < 3 ? Math.round(100 * best[k] / done.length) + ' %' : '—'}</td></tr>`;
    }).join('');
    return `<table class="t"><tr><th>Ligne (${done.length} bougies closes)</th><th>Écart moyen</th><th>Écart médian</th><th>Écart max</th><th>Biais (+ = trop haut)</th><th>Bon sens</th><th>La plus proche</th></tr>${rows}</table><div class="mut">Clôture réelle entre la verte et la rouge : <b>${Math.round(100 * inside / done.length)} %</b> des bougies.</div>`;
  }

  /* Affiche l'horizon enregistré au moment de la bougie sélectionnée.
     Chaque point provient d'un instantané calculé uniquement avec les informations disponibles à T. */
  function drawSel() {
    if (!A) return;
    const S = PROJ.snap(), ks = kSel(), step = S.step;
    let data = [];
    if (selT !== null && ks !== null && $('#pvL4').checked) {
      const item = S.items.find(i => i.t === selT);
      const cur = S.current && selT === S.current.t ? S.current.sec : null;
      const bounds = analysisBounds(item, cur === null ? step - 1 : cur);
      const maxT = Math.min(bounds.max, cur === null ? step - 1 : cur);
      const minT = Math.min(maxT, bounds.min);
      const T = Math.max(minT, Math.min(maxT, selSec === null ? maxT : selSec));
      const snap = item && selectedSnapshot(item.analysis, T);
      if (snap && snap.horizon) {
        const col = COL[4]; // violet réservé aux projections FIGÉES, distinct de la prévision de base
        data = snap.horizon.map((models, i) => {
          const a = models && models[ks]; if (!a || !a.every(Number.isFinite)) return null;
          return { time: selT + (i + 1) * step, open: a[0], high: a[1], low: a[2], close: a[3], color: col + '48', borderColor: col, wickColor: col };
        }).filter(Boolean);
      }
    }
    // La sélection d'une projection ne doit jamais déplacer, zoomer ni redimensionner le graphique.
    // On mémorise la fenêtre horizontale visible, met à jour les séries, puis restaure exactement cette fenêtre.
    const rangeA = A.chart.timeScale().getVisibleLogicalRange();
    const rangeB = B.chart.timeScale().getVisibleLogicalRange();
    A.sel.setData(data);
    B.sel.setData(data);
    if (rangeA) A.chart.timeScale().setVisibleLogicalRange(rangeA);
    if (rangeB) B.chart.timeScale().setVisibleLogicalRange(rangeB);
  }

  /* ---- panneau « bougie cliquée » + curseur d'instant T (0 s -> durée de la bougie) ---- */
  function partialAt(samples, k, s) {   // moyenne des échantillons de seconde <= s pour la ligne k (close)
    let sum = 0, n = 0; samples.forEach(e => { if (e.sec <= s) { sum += e.v[k][3]; n++; } });
    return n ? sum / n : null;
  }
  function partialOhlc(samples, k, s) {   // [o,h,l,c] à l'instant s = moyenne des échantillons de seconde <= s ; si aucun : dernier échantillon
    const el = samples.filter(e => e.sec <= s);
    const use = el.length ? el : samples.slice(-1);
    if (!use.length) return null;
    const v = [0, 0, 0, 0];
    use.forEach(e => { for (let i = 0; i < 4; i++) v[i] += e.v[k][i]; });
    return v.map(x => x / use.length);
  }
  function renderClick() {
    const box = $('#pvClick'); if (!box) return;
    const S = PROJ.snap(), J = PROJ.journal(), step = S.step, ks = kSel();
    const slider = $('#pvJauge'), infoEl = $('#pvJaugeInfo');
    if (selT === null) {
      box.innerHTML = '<div class="mut">Clique une bougie réelle ou une ligne du tableau pour figer son analyse. Un second clic sur la même bougie, ou « Effacer la sélection », retire les prévisions. Le curseur choisit la seconde de la bougie utilisée pour calculer tout l’horizon.</div>';
      if (slider) { slider.min = 0; slider.max = Math.max(0, step - 1); slider.disabled = false; slider.value = Math.max(0, step - 1); }
      if (infoEl) infoEl.textContent = ''; return;
    }
    const t = selT, curSec = S.current && t === S.current.t ? S.current.sec : null;
    const item = S.items.find(i => i.t === t), row = J.rows.find(r => r.t === t);
    if (!item && !row) { box.innerHTML = `<div class="mut">Bougie ${when(selT)} UTC : aucune analyse enregistrée.</div>`; if (slider) { slider.min = 0; slider.max = Math.max(0, step - 1); slider.disabled = false; } if (infoEl) infoEl.textContent = ''; return; }
    const fr = item && item.frozen, smp = item && item.samples, real = row && row.real;
    const hasAnalysis = !!(item && item.analysis && item.analysis.length);
    const bounds = analysisBounds(item, curSec === null ? step - 1 : curSec);
    const maxT = Math.min(bounds.max, curSec === null ? step - 1 : curSec), minT = Math.min(maxT, bounds.min);
    if (selSec === null || selSec > maxT || selSec < minT) selSec = maxT;
    const T = selSec, snap = item && selectedSnapshot(item.analysis, T);
    if (slider) { slider.min = minT; slider.max = maxT; slider.disabled = !hasAnalysis || minT === maxT; slider.value = sensFin ? maxT - T + minT : T; }
    const cfg = PROJ.liveSettings ? PROJ.liveSettings() : { deltaLimit: 0.25, windowSec: 30 };
    const deltaPct = real && real.open ? 100 * Math.abs(real.close - real.open) / real.open : null;
    const blocked = !fr && curSec === null && smp && smp.length && deltaPct !== null && deltaPct > cfg.deltaLimit;
    const tailCount = smp ? smp.filter(e => e.sec >= Math.max(0, step - cfg.windowSec)).length : 0;
    const status = fr ? '<span style="color:#ab47bc"><b>PRÉVISION FINALE FIGÉE</b></span>' : (curSec !== null ? `<span class="mut">en attente de la dernière seconde (moyenne de la fenêtre finale)</span>` : (blocked ? `<span class="mut">prévision finale ignorée : delta ${deltaPct.toFixed(3)} % > seuil ${cfg.deltaLimit.toLocaleString('fr-FR')} %</span>` : (hasAnalysis ? '<span style="color:#ab47bc"><b>HORIZON DISPONIBLE</b></span>' : '<span class="mut">aucune prévision finale retenue — échantillons insuffisants ou seuil dépassé</span>')));
    let h = `<div><b>Bougie ${when(t)} UTC</b>${curSec !== null ? ' <span class="mut">(en cours : seconde ' + curSec + ' / ' + step + ')</span>' : ''} · clôture réelle : <b>${real ? f(real.close) : '<span class="mut">à venir</span>'}</b> · échantillons pendant la bougie : <b>${smp ? smp.length : 0}</b> · échantillons dans la fenêtre finale (${cfg.windowSec} s) : <b>${tailCount}</b> · ${status}</div>`;
    h += '<table class="t"><tr><th>Mouvement</th><th>Figée O</th><th>H</th><th>L</th><th>C</th><th>Écart vs réel</th><th>Moyenne globale C</th></tr>';
    for (let k = 0; k < 4; k++) { const a = fr ? fr.v[k] : null, g = row ? avg(row, k) : null;
      h += `<tr><td style="color:${COL[k]}">${NAMES[k]}</td>${a ? `<td class="n">${f(a[0])}</td><td class="n">${f(a[1])}</td><td class="n">${f(a[2])}</td><td class="n" style="color:${COL[k]}"><b>${f(a[3])}</b></td><td class="n mut">${real ? pc(100 * (a[3] - real.close) / real.close) : '—'}</td>` : '<td colspan="5" class="mut">—</td>'}<td class="n">${g ? f(g[3]) : '—'}</td></tr>`; }
    h += '</table>';
    if (!$('#pvL4').checked) h += '<div class="mut">Active la case « Figée » pour afficher l’horizon de cette bougie.</div>';
    else if (ks === null) h += '<div class="mut">Sélecteur « Bougies prévues : aucune » : aucune bougie de prévision n’est tracée.</div>';
    else if (!snap) h += '<div class="mut">Aucun instantané disponible à T = ' + T + ' s. Déplace légèrement le curseur vers la droite.</div>';
    else h += `<div class="mut">Instantané utilisé : seconde ${snap.sec} · horizon enregistré depuis cette seule bougie : ${snap.horizon.length} bougie(s) à venir.</div>`;
    box.innerHTML = h;
    let info = (sensFin ? 'Lecture depuis la FIN de la bougie (temps restant). ' : 'Lecture depuis le DÉBUT de la bougie. ') + `Instant T = <b>${T} s</b> / ${maxT} s`;
    if (bounds.min === bounds.max && item && item.analysis && item.analysis.length === 1) info += ' · instantané historique disponible à la clôture uniquement';
    if (smp && smp.length) { const v = partialAt(smp, 3, T); if (v !== null) info += ` · clôture estimée à T : <b style="color:${COL[3]}">${f(v)}</b>`; }
    if (fr && ks !== null) info += ` · <span style="color:#ab47bc">figée à la clôture : ${f(fr.v[ks][3])}</span>`;
    const suite = snap && ks !== null ? snap.horizon.length : 0;
    info += ` · <span class="mut">${suite} bougie(s) futures affichables depuis cet instantané</span>`;
    if (infoEl) infoEl.innerHTML = info;
  }

  const VCOL = ['#42a5f5', '#ab47bc', '#26c6da', '#ff7043', '#9ccc65'];
  const VNAME = ['Variante 1', 'Variante 2', 'Variante 3', 'Variante 4', 'Variante 5'];
  const MAIN_LINE = '#f5f5f5';
  let showVar = false, VC = null, vFit = '';
  const escHtml = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const validPrice = (value) => Number.isFinite(value) && value > 0;
  const variantOHLC = (v, t, mode) => {
    if (!v) return null;
    const a = mode === 'figee' ? v.frozenAt(t) : v.ohlc(t);
    if (!a || a.length < 4 || !a.every(Number.isFinite)) return null;
    return [a[0], Math.max(a[1], a[0], a[3]), Math.min(a[2], a[0], a[3]), a[3]];
  };
  function variantChart() {
    if (VC) return VC;
    const chart = LW.createChart($('#pvV'), {
      autoSize: true,
      layout: { background: { type: 'solid', color: '#131722' }, textColor: '#b2b5be', fontFamily: 'system-ui, sans-serif' },
      grid: { vertLines: { color: '#1b2030' }, horzLines: { color: '#1b2030' } },
      rightPriceScale: { borderColor: '#2a2e39', scaleMargins: { top: 0.12, bottom: 0.12 } },
      timeScale: { timeVisible: true, secondsVisible: CORE.S.tf === '1s', borderColor: '#2a2e39', rightOffset: 4 },
      crosshair: { mode: LW.CrosshairMode ? LW.CrosshairMode.Normal : 0 },
      localization: { locale: 'fr-FR' }
    });
    // Les bougies réelles restent pleines et au-dessous des bougies prédites.
    const real = chart.addSeries(LW.CandlestickSeries, {
      upColor: REAL_UP, downColor: REAL_DOWN, borderUpColor: REAL_UP, borderDownColor: REAL_DOWN,
      wickUpColor: REAL_UP, wickDownColor: REAL_DOWN, borderVisible: true,
      lastValueVisible: false, priceLineVisible: false, title: 'Réel'
    });
    const pred = chart.addSeries(LW.CandlestickSeries, {
      upColor: '#ffffff30', downColor: '#ffffff30', borderVisible: true,
      lastValueVisible: false, priceLineVisible: false, title: 'Prévision de la variante'
    });
    const lines = [MAIN_LINE].concat(VCOL).map((color, k) => chart.addSeries(LW.LineSeries, {
      color, lineWidth: k === 0 ? 3 : 2, lastValueVisible: false, priceLineVisible: false,
      crosshairMarkerVisible: true, title: k === 0 ? 'Modèle principal' : VNAME[k - 1]
    }));
    VC = { chart, real, pred, lines };
    return VC;
  }
  function ensureVariantControls() {
    const host = $('#pvVLineToggles'); if (!host || host.dataset.ready === '1') return;
    host.innerHTML = `<label class="variant-legend-item"><input type="checkbox" data-line="0" checked><i style="--line-color:${MAIN_LINE}"></i> Principal</label>` +
      VNAME.map((name, i) => `<label class="variant-legend-item"><input type="checkbox" data-line="${i + 1}" ${i === 0 ? 'checked' : ''}><i style="--line-color:${VCOL[i]}"></i>${name}</label>`).join('');
    host.dataset.ready = '1';
  }
  function metricFor(rows, predict) {
    const values = [];
    rows.forEach(r => {
      if (!r.real || !validPrice(r.real.close)) return;
      const p = predict(r); if (!Number.isFinite(p)) return;
      const error = 100 * (p - r.real.close) / r.real.close;
      const base = r.bn && validPrice(r.base / r.bn) ? r.base / r.bn : null;
      values.push({ error, directional: base === null ? null : (Math.sign(p - base) === Math.sign(r.real.close - base) ? 1 : 0) });
    });
    if (!values.length) return { n: 0, mae: null, median: null, max: null, bias: null, direction: null };
    const abs = values.map(x => Math.abs(x.error)).sort((a, b) => a - b);
    const signed = values.reduce((a, x) => a + x.error, 0);
    const directional = values.filter(x => x.directional !== null);
    return {
      n: values.length,
      mae: abs.reduce((a, x) => a + x, 0) / abs.length,
      median: abs.length % 2 ? abs[(abs.length - 1) >> 1] : (abs[abs.length / 2 - 1] + abs[abs.length / 2]) / 2,
      max: abs[abs.length - 1],
      bias: signed / values.length,
      direction: directional.length ? 100 * directional.reduce((a, x) => a + x.directional, 0) / directional.length : null
    };
  }
  function variantIndicatorLabel(id) {
    const d = CORE.REG.find(x => x.id === id); if (!d) return escHtml(id);
    let params = [];
    try { params = Object.values(CORE.paramsOf(d) || {}); } catch (e) { /* paramètres optionnels */ }
    return escHtml(d.name + (params.length ? ' (' + params.join(', ') + ')' : ''));
  }
  function renderVariantKpis(rows, variants, selected, status) {
    const closed = rows.filter(r => r.real && validPrice(r.real.close)).length;
    const selectedModel = variants[selected];
    const covered = rows.filter(r => r.real && selectedModel && Number.isFinite(selectedModel.at(r.t))).length;
    const frozen = rows.filter(r => r.real && selectedModel && selectedModel.frozenAt(r.t)).length;
    const cards = [
      ['État du calcul', status, PROJ.state.live ? 'Calcul actif' : 'Calcul arrêté'],
      ['Bougies clôturées', closed, 'Référence réelle disponible'],
      ['Couverture variante', `${covered} / ${closed}`, 'Prévisions moyennes évaluables'],
      ['Prévisions figées', frozen, 'Prévisions finales disponibles']
    ];
    $('#pvVarKpis').innerHTML = cards.map(([label, value, sub], i) => `<div class="variant-kpi"><span>${label}</span><b class="${i === 0 ? (PROJ.state.live ? 'up' : 'mut') : ''}">${escHtml(value)}</b><small>${sub}</small></div>`).join('');
  }
  function renderVariantStats(rows, variants) {
    const models = [{ name: 'Principal', color: MAIN_LINE, get: r => { const a = avg(r, 3); return a && a[3]; } }]
      .concat(variants.map((v, i) => ({ name: VNAME[i], color: VCOL[i], get: r => v.at(r.t) })));
    models.push({ name: 'Témoin : prix inchangé', color: '#787b86', get: r => r.bn && validPrice(r.base / r.bn) ? r.base / r.bn : null });
    const metrics = models.map(m => Object.assign(m, { score: metricFor(rows, m.get), best: 0, bestEligible: 0 }));
    let comparable = 0;
    rows.forEach(r => {
      if (!r.real || !validPrice(r.real.close)) return;
      const candidates = models.map(m => m.get(r)).filter(Number.isFinite);
      if (candidates.length < 2) return;
      const errors = models.map(m => { const p = m.get(r); return Number.isFinite(p) ? Math.abs(p - r.real.close) / r.real.close : Infinity; });
      const best = Math.min(...errors); if (!Number.isFinite(best)) return; comparable++;
      errors.forEach((e, i) => { if (Number.isFinite(e)) { metrics[i].bestEligible++; if (Math.abs(e - best) < 1e-12) metrics[i].best++; } });
    });
    const ranked = metrics.filter(m => m.score.n).sort((a, b) => a.score.mae - b.score.mae);
    const fmt = (v, d = 3) => Number.isFinite(v) ? v.toFixed(d) + ' %' : '—';
    if (!ranked.length) {
      $('#pvVarStats').innerHTML = '<div class="variant-empty"><b>Pas encore assez de résultats.</b><span>Les scores apparaîtront lorsque des prévisions auront été comparées à des bougies réellement clôturées.</span></div>';
      return;
    }
    $('#pvVarStats').innerHTML = `<div class="variant-table-wrap"><table class="t variant-score-table"><thead><tr><th>Rang</th><th>Modèle</th><th>Bougies notées</th><th>Erreur moyenne</th><th>Erreur médiane</th><th>Erreur max.</th><th>Biais signé</th><th>Direction correcte</th><th>Meilleure prévision</th></tr></thead><tbody>${ranked.map((m, i) => `<tr><td class="n">${i + 1}</td><td class="variant-name" style="color:${m.color}"><b>${escHtml(m.name)}</b></td><td class="n">${m.score.n}</td><td class="n"><b>${fmt(m.score.mae)}</b></td><td class="n">${fmt(m.score.median)}</td><td class="n">${fmt(m.score.max)}</td><td class="n">${pc(m.score.bias)}</td><td class="n">${m.score.direction === null ? '—' : Math.round(m.score.direction) + ' %'}</td><td class="n">${m.bestEligible ? Math.round(100 * m.best / m.bestEligible) + ' %' : '—'}</td></tr>`).join('')}</tbody></table></div><div class="mut variant-score-note">La première place est déterminée par l'erreur absolue moyenne. Un biais positif signifie que le modèle prévoit trop haut. « Meilleure prévision » indique la fréquence à laquelle le modèle est le plus proche du réel, parmi les modèles évaluables. Bougies avec au moins deux modèles comparables : ${comparable}.</div>`;
  }
  function renderVariantCards(variants, main, selected) {
    const mainCard = `<article class="variant-model-card main-model-card"><div class="variant-model-top"><b style="color:${MAIN_LINE}">Modèle principal</b><span class="pill">Référence</span></div><div class="variant-model-body"><div><small>Indicateurs principaux</small><p>${(main.used || []).length ? main.used.map(escHtml).join(' · ') : 'Indicateurs principaux actifs'}</p></div><div class="variant-model-metrics"><span><small>Voisins retenus</small><b>${Number.isFinite(main.K) ? main.K : '—'} / ${Number.isFinite(main.nCand) ? main.nCand : '—'}</b></span><span><small>Probabilité de hausse</small><b>${Number.isFinite(main.pUp) ? Math.round(main.pUp * 100) + ' %' : '—'}</b></span><span><small>Distance moyenne</small><b>${Number.isFinite(main.dist) ? main.dist.toFixed(2) : '—'}</b></span></div></div></article>`;
    const cards = variants.map((v, i) => {
      const m = v.last || {}, error = m.error, ids = (v.ids || m.used || []).map(variantIndicatorLabel);
      const scen = Array.isArray(m.scen) ? m.scen : [];
      const state = error ? 'Erreur de calcul' : (m.K ? 'Calculée' : (PROJ.state.live ? 'En attente de calcul' : 'En attente du direct'));
      const pUp = Number.isFinite(m.pUp) ? Math.round(m.pUp * 100) + ' %' : '—';
      return `<article class="variant-model-card ${i === selected ? 'is-selected' : ''}" style="--variant-color:${VCOL[i]}">
        <div class="variant-model-top"><b><i class="variant-dot"></i>${VNAME[i]}${i === selected ? ' · affichée' : ''}</b><span class="pill ${error ? 'bad' : m.K ? 'ok' : ''}">${state}</span></div>
        <div class="variant-indicators">${ids.length ? ids.join('<span class="mut"> · </span>') : '<span class="mut">Indicateurs en cours de création</span>'}</div>
        ${m.dropped && m.dropped.length ? `<div class="mut variant-dropped">Non disponibles à cet instant : ${m.dropped.map(escHtml).join(', ')}</div>` : ''}
        ${error ? `<div class="warn variant-error">${escHtml(error)}</div>` : `<div class="variant-model-metrics"><span><small>Voisins retenus</small><b>${Number.isFinite(m.K) ? m.K : '—'} / ${Number.isFinite(m.nCand) ? m.nCand : '—'}</b></span><span><small>Probabilité hausse</small><b>${pUp}</b></span><span><small>Distance moyenne</small><b>${Number.isFinite(m.dist) ? m.dist.toFixed(2) : '—'}</b></span></div><div class="variant-scenarios">${scen.length ? scen.map((s, j) => `<span class="variant-scenario" data-scenario="${j}"><small>${'Scénario ' + (j + 1)}</small><b>${Number.isFinite(s.prob) ? Math.round(s.prob * 100) + ' %' : '—'}</b><em>${Number.isFinite(s.pct) ? pc(s.pct, 2) : '—'}</em></span>`).join('') : '<span class="mut">Scénarios indisponibles pour le moment.</span>'}</div>`}
      </article>`;
    }).join('');
    $('#pvModel').innerHTML = mainCard + cards;
  }
  function renderVariants(J) {
    $('#pvVarBox').hidden = !showVar;
    $('#pvVar').textContent = showVar ? 'Masquer les variantes' : 'Afficher les variantes';
    if (!showVar) { $('#pvVarInfo').textContent = ''; return; }
    $('#pvRoll').hidden = false;
    const variants = PROJ.variants.get() || [], main = PROJ.variants.main() || {}, rows = J.rows || [];
    const selected = Math.max(0, Math.min(4, (+($('#pvVS').value || 1)) - 1));
    const mode = $('#pvVT').value || 'moy';
    const chosen = variants[selected];
    $('#pvVarState').textContent = PROJ.state.live ? 'Calcul en direct' : (rows.length ? 'Historique disponible' : 'En attente');
    $('#pvVarInfo').textContent = 'Chaque variante utilise son propre groupe de 2 à 4 indicateurs. Les cinq modèles sont recalculés à chaque cycle du moteur de projection.';
    $('#pvVChartHint').textContent = mode === 'figee'
      ? `Bougies affichées : ${VNAME[selected]} · prévision finale figée, calculée avec les échantillons de fin de bougie et le filtre de delta.`
      : `Bougies affichées : ${VNAME[selected]} · moyenne de toutes les prévisions enregistrées pour chaque bougie cible.`;
    const chart = variantChart(); ensureVariantControls();
    const previousRange = chart.chart.timeScale().getVisibleLogicalRange();
    const realData = $('#pvVShowReal').checked ? rows.filter(r => r.real && [r.real.open, r.real.high, r.real.low, r.real.close].every(Number.isFinite)).map(r => ({ time: r.t, open: r.real.open, high: r.real.high, low: r.real.low, close: r.real.close })) : [];
    const showPredCandles = $('#pvVShowCandles').checked;
    const predData = showPredCandles ? rows.map(r => {
      const a = chosen && variantOHLC(chosen, r.t, mode);
      if (!a) return null;
      return { time: r.t, open: a[0], high: a[1], low: a[2], close: a[3], color: VCOL[selected] + '30', borderColor: VCOL[selected], wickColor: VCOL[selected] };
    }).filter(Boolean) : [];
    const lineModels = [r => { const a = avg(r, 3); return a && a[3]; }].concat(variants.map(v => r => v && v.at(r.t)));
    chart.real.applyOptions({ visible: $('#pvVShowReal').checked });
    chart.pred.applyOptions({ visible: showPredCandles });
    chart.real.setData(realData);
    chart.pred.setData(predData);
    chart.lines.forEach((series, k) => {
      const data = rows.map(r => { const value = lineModels[k] ? lineModels[k](r) : null; return Number.isFinite(value) ? { time: r.t, value } : null; }).filter(Boolean);
      const control = $('#pvVLineToggles').querySelector(`input[data-line="${k}"]`);
      const visible = control ? control.checked : (k === 0 || k === selected + 1);
      series.applyOptions({ visible });
      series.setData(data);
    });
    // Ne jamais réajuster l'échelle à chaque rendu : on conserve le zoom de l'utilisateur.
    if (vFit !== J.id && rows.length) {
      vFit = J.id;
      chart.chart.timeScale().fitContent();
    } else if (previousRange) {
      try { chart.chart.timeScale().setVisibleLogicalRange(previousRange); } catch (e) { /* plage devenue trop courte après changement d'historique */ }
    }
    renderVariantKpis(rows, variants, selected, PROJ.state.live ? 'Actif' : (rows.length ? 'Inactif' : '—'));
    renderVariantStats(rows, variants);
    renderVariantCards(variants, main, selected);
  }
  function render() {
    if (!$('#tab-prev').classList.contains('on')) return;
    const J = PROJ.journal(), rows = J.rows, done = rows.filter(r => r.real && r.n.some(n => n > 0));
    $('#pvInfo').innerHTML = J.start ? `${CORE.S.sym} · <b>${CORE.S.tf}</b> · depuis ${new Date(J.start).toLocaleString('fr-FR')} · ${J.calcs} recalcul(s) moyenné(s) · ${PROJ.state.live ? 'en cours' : 'arrêté'}` : 'Ouvre « Mode projection » puis clique « Calcul en direct » : la moyenne commence à ce moment.';
    draw(rows, J);
    drawSel();
    try { renderVariants(J); } catch (e) { console.error('Variantes', e); $('#pvVarState').textContent = 'Erreur'; $('#pvVarInfo').textContent = 'Erreur d’affichage : ' + (e && e.message ? e.message : e); }
    renderClick();
    $('#pvStats').innerHTML = done.length ? stats(done) : '<div class="mut">Les statistiques apparaissent à la clôture de la première bougie prévue (jusqu\'à 2 bougies après le clic).</div>';
    const cell = (r, k) => { const a = avg(r, k); if (!a) return '<td class="n">—</td><td class="n">—</td>'; return `<td class="n" style="color:${COL[k]}">${f(a[3])}</td><td class="n mut">${r.real ? pc(100 * (a[3] - r.real.close) / r.real.close) : '—'}</td>`; };
    const ks = kSel();
    $('#pvTable').innerHTML = rows.length ? `<table class="t"><tr><th>Bougie (UTC) — clique</th><th>Clôture réelle</th>${NAMES.slice(0, 4).map(n => `<th>${n}</th><th>Écart</th>`).join('')}<th>Figée (${ks === null ? 'aucune' : ['verte', 'jaune', 'rouge', 'moyenne'][ks]})</th><th>Écart</th><th>Calculs</th></tr>` +
      rows.slice().reverse().map(r => `<tr data-t="${r.t}" class="${selT === r.t ? 'selected' : ''}" aria-selected="${selT === r.t}" style="cursor:pointer" title="Sélectionner / désélectionner cette bougie"><td>${when(r.t)}${r.frozen ? ' <span style="color:#ab47bc">◆</span>' : ''}</td><td class="n">${r.real ? f(r.real.close) : '<span class="mut">à venir</span>'}</td>${[0, 1, 2, 3].map(k => cell(r, k)).join('')}${r.frozen && ks !== null ? `<td class="n" style="color:#ab47bc"><b>${f(r.frozen.v[ks][3])}</b></td><td class="n mut">${r.real ? pc(100 * (r.frozen.v[ks][3] - r.real.close) / r.real.close) : '—'}</td>` : '<td class="n">—</td><td class="n">—</td>'}<td class="n">${r.anchorOnly ? 'historique' : r.bn}</td></tr>`).join('') + '</table>' : '';
  }
  function csv() {
    const J = PROJ.journal(), L = [['temps_utc', 'reel_o', 'reel_h', 'reel_l', 'reel_c'].concat(['verte', 'jaune', 'rouge', 'moyenne'].flatMap(n => ['o', 'h', 'l', 'c'].map(x => n + '_' + x)), 'figee_o', 'figee_h', 'figee_l', 'figee_c', 'figee_calculs', 'figee_fenetre_s', 'figee_delta_pct', 'figee_seuil_pct', 'calculs').join(',')];
    J.rows.forEach(r => L.push([new Date(r.t * 1000).toISOString()].concat(r.real ? [r.real.open, r.real.high, r.real.low, r.real.close] : ['', '', '', ''], [0, 1, 2, 3].flatMap(k => avg(r, k) || ['', '', '', '']), r.frozen ? [...r.frozen.v[3], r.frozen.n, r.frozen.windowSec, r.frozen.deltaPct, r.frozen.deltaLimit] : ['', '', '', '', 0, '', '', ''], r.bn).join(',')));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\n')], { type: 'text/csv' })); a.download = `previsions_${CORE.S.sym}_${CORE.S.tf}.csv`; a.click();
  }
  window.addEventListener('load', () => {
    $('#pvVar').onclick = () => { showVar = !showVar; if (showVar) PROJ.variants.start(); render(); };
    $('#pvRoll').onclick = () => { PROJ.variants.reroll(); render(); };
    $('#pvOver').onclick = () => { over = !over; $('#pvOver').classList.toggle('on', over); $('#pvOver').textContent = over ? 'Séparer' : 'Superposer et comparer'; $('#pvBwrap').hidden = over; render(); };
    $('#pvSens').onclick = () => { sensFin = !sensFin; $('#pvSens').textContent = sensFin ? 'Sens : fin → début (compte à rebours)' : 'Sens : début → fin'; renderClick(); };
    $('#pvClearSel').onclick = () => { selT = null; selSec = null; render(); };
    [0, 1, 2, 3, 4].forEach(k => $('#pvL' + k).onchange = render); $('#pvC').onchange = render; $('#pvCsv').onclick = csv;
    $('#pvVS').onchange = () => { const selectedLine = $('#pvVLineToggles').querySelector(`input[data-line="${Math.max(1, Math.min(5, +$('#pvVS').value))}"]`); if (selectedLine) selectedLine.checked = true; render(); };
    ['pvVT', 'pvVShowReal', 'pvVShowCandles'].forEach(id => $('#' + id).onchange = render);
    $('#pvVLineToggles').addEventListener('change', (e) => { if (e.target.matches('input[data-line]')) render(); });
    $('#pvVFit').onclick = () => { if (VC) { VC.chart.timeScale().fitContent(); vFit = PROJ.journal().id; } };
    $('#pvTable').addEventListener('click', (e) => { const tr = e.target.closest('tr[data-t]'); if (tr) selectTime(+tr.dataset.t); });
    $('#pvJauge').addEventListener('input', (e) => { const min = +e.target.min || 0, max = +e.target.max || (PROJ.snap().step - 1), v = +e.target.value; selSec = sensFin ? max - (v - min) : v; renderClick(); drawSel(); });   // curseur d'instant T
    $('#tabs button[data-t="prev"]').addEventListener('click', () => setTimeout(render, 30)); setInterval(render, 2000);
  });
})();
