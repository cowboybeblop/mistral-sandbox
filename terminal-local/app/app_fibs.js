/* Panneau « Fibos étudiés » : deux modes, à relire sur le graphique.
   1) Jambes A-B-C-D : 50 jambes par timeframe et par seuil ZigZag, avec l'écart du repli C et de la fin D aux paliers (fibs_data.js, study/make_fibs.js).
   2) Trades sur retracement : 50 trades de la règle testée (ordre limite sur un niveau, stop et objectif fixés d'avance) par timeframe,
      seuil, niveau et règle, avec le résultat réel (fibt_data.js, study/fib_trade.js). Cliquer une ligne charge la période et dessine le trade. */
'use strict';
(function () {
  const { fmt, showFib, showFibTrade } = window.CORE, F = window.FIBS, FT = window.FIBT;
  const $ = (s) => document.querySelector(s);
  if (!F && !FT) return;

  const timeframes = ['15m', '1h', '4h', '1d'];
  let list = [], current = -1;
  const mode = () => $('#fbMode').value;
  const median = (a) => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const mean = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
  const duration = (sec) => { const h = sec / 3600; return h < 48 ? (h < 10 ? h.toFixed(1) : Math.round(h)) + ' h' : (h / 24).toFixed(1) + ' j'; };
  const COST = FT ? FT.costs[1] : 0.06;
  const RULE_TXT = { nxt: 'stop au niveau de Fibonacci suivant', A: 'stop à l\'origine A de la jambe', B: 'objectif au sommet B', E127: 'objectif à l\'extension 1,272 au-delà de B', '1R': 'objectif = 1 × le risque', '2R': 'objectif = 2 × le risque' };

  function prices(t, rule) {                // même calcul que showFibTrade et study/fib_trade.js
    const [sk, tk] = rule.split('-'), S0 = sk === 'nxt' ? t.st[0] : t.st[1], leg = Math.abs(t.B - t.A), risk = Math.abs(t.L - S0);
    return { S: S0, T: tk === 'B' ? t.B : tk === 'E127' ? t.B + t.s * leg * 0.272 : t.L + t.s * (tk === '1R' ? 1 : 2) * risk };
  }
  function fillSelects() {
    const tf = $('#fbTf').value, src = mode() === 'trades' ? FT : F;
    const ms = Object.keys(src.data).filter(k => k.startsWith(tf + '|')).map(k => k.split('|')[1]).filter((m, i, a) => a.indexOf(m) === i);
    const keep = $('#fbMult').value;
    $('#fbMult').innerHTML = ms.map(m => `<option value="${m}"${m === (ms.includes(keep) ? keep : '2') ? ' selected' : ''}>seuil ×${m} ATR</option>`).join('');
  }
  function setMode() {
    const trades = mode() === 'trades';
    $('#fbLvl').hidden = !trades; $('#fbRule').hidden = !trades;
    $('#fbSort').innerHTML = trades
      ? '<option value="t">Par date</option><option value="best">Meilleurs résultats</option><option value="worst">Pires résultats</option>'
      : '<option value="t">Par date</option><option value="gC">Écart C le plus faible</option><option value="gD">Écart D le plus faible</option><option value="gCd">Écart C le plus grand</option>';
    fillSelects(); render();
  }

  function renderLegs() {
    const tf = $('#fbTf').value, mult = $('#fbMult').value, dir = $('#fbDir').value, sort = $('#fbSort').value, d = F.data[tf + '|' + mult];
    if (!d) { $('#fbList').innerHTML = ''; return; }
    list = [];
    if (dir !== 'down') d.up.forEach(f => list.push({ f, dir: 'up' }));
    if (dir !== 'up') d.down.forEach(f => list.push({ f, dir: 'down' }));
    if (sort === 't') list.sort((a, b) => a.f.tA - b.f.tA);
    else if (sort === 'gC') list.sort((a, b) => a.f.gC - b.f.gC);
    else if (sort === 'gCd') list.sort((a, b) => b.f.gC - a.f.gC);
    else list.sort((a, b) => a.f.gD - b.f.gD);
    const total = (d.up[0] ? d.up[0].n : 0) + ' jambes haussières / ' + (d.down[0] ? d.down[0].n : 0) + ' baissières';
    $('#fbInfo').innerHTML =
      `<b>Définition :</b> pivots ZigZag confirmés (retournement de ${mult} × ATR(14), sur les mèches) A → B → C → D. <b>Jambe</b> = A→B. <b>Repli C</b> = (B−C)/(B−A), comparé aux paliers ${F.ret.join(' · ')}. ` +
      `<b>Fin D</b> = extension depuis C, (D−C)/(B−A), comparée aux paliers ${F.ext.join(' · ')}. « Écart » = distance de C (ou D) au palier le plus proche, en % du prix. ` +
      `${list.length} jambes affichées, réparties sur 4 ans (il y en a ${total} en tout). Écart moyen affiché : C ${mean(list.map(x => x.f.gC)).toFixed(2)} %, D ${mean(list.map(x => x.f.gD)).toFixed(2)} % ` +
      `(médiane ${median(list.map(x => x.f.gC)).toFixed(2)} % et ${median(list.map(x => x.f.gD)).toFixed(2)} %). ` +
      `Les pivots sont confirmés après coup : on voit la jambe en connaissant la suite, comme dans l'étude.`;
    $('#fbList').innerHTML = '<table class="t"><tr><th>#</th><th>A (UTC)</th><th>Sens</th><th>Jambe</th><th>Repli C</th><th>Palier</th><th>Écart C</th><th>Ext. D</th><th>Palier</th><th>Écart D</th></tr>' +
      list.map((x, i) => {
        const f = x.f, tag = (g, lim) => g <= lim ? ' up' : '';
        return `<tr data-i="${i}"><td>${i + 1}</td><td class="num">${fmt.dt(f.tA * 1000)}</td>` +
          `<td class="${x.dir === 'up' ? 'up' : 'dn'}">${x.dir === 'up' ? '▲' : '▼'}</td>` +
          `<td class="num">${f.leg} % · ${duration(f.tB - f.tA)}</td>` +
          `<td class="num">${(f.rC * 100).toFixed(1)} %</td><td class="num">${f.lr}</td><td class="num${tag(f.gC, 0.05)}">${f.gC.toFixed(2)} %</td>` +
          `<td class="num">${f.rD.toFixed(2)}</td><td class="num">${f.le}</td><td class="num${tag(f.gD, 0.3)}">${f.gD.toFixed(2)} %</td></tr>`;
      }).join('') + '</table>';
  }

  function renderTrades() {
    const tf = $('#fbTf').value, mult = $('#fbMult').value, lvl = $('#fbLvl').value, rule = $('#fbRule').value, q = FT.rules.indexOf(rule), dir = $('#fbDir').value, sort = $('#fbSort').value, d = FT.data[`${tf}|${mult}|${lvl}`];
    if (!d) { $('#fbList').innerHTML = '<div class="mut">Pas de données pour cette combinaison.</div>'; $('#fbInfo').textContent = ''; list = []; return; }
    list = [];
    if (dir !== 'down') d.up.forEach(t => list.push({ t, dir: 'up' }));
    if (dir !== 'up') d.down.forEach(t => list.push({ t, dir: 'down' }));
    list = list.filter(x => x.t.o[q]);
    list.forEach(x => { const o = x.t.o[q]; x.ret = 100 * x.t.s * (o[1] - x.t.e) / x.t.e; x.dur = o[0] - x.t.tF; x.p = prices(x.t, rule); });
    if (sort === 't') list.sort((a, b) => a.t.tF - b.t.tF); else if (sort === 'best') list.sort((a, b) => b.ret - a.ret); else list.sort((a, b) => a.ret - b.ret);
    if (!list.length) { $('#fbList').innerHTML = '<div class="mut">Cette règle fait doublon pour ce niveau (le stop « suivant » est déjà l\'origine A). Choisis une règle « nxt ».</div>'; $('#fbInfo').textContent = ''; return; }
    const [sk, tk] = rule.split('-'), win = list.filter(x => x.t.o[q][2] > 0).length, stp = list.filter(x => x.t.o[q][2] < 0).length, to = list.length - win - stp;
    $('#fbInfo').innerHTML =
      `<b>Règle testée :</b> quand une jambe A→B est confirmée (retournement de ${mult} × ATR(14)), on pose un ordre limite sur le retracement <b>${lvl}</b>, dans le sens de la jambe (achat du repli d'une hausse, vente du rebond d'une baisse). ` +
      `${RULE_TXT[sk]}, ${RULE_TXT[tk]}. L'ordre est annulé si le prix repasse B avant d'être touché ; sortie à la clôture après 3 fois la durée de la jambe. ` +
      `Si le stop et l'objectif sont dans la même bougie, le stop compte en premier. <b>Brut</b> = sans frais, <b>net</b> = après ${COST} % aller-retour. ` +
      `${d.nUp + d.nDown} ordres exécutés sur ${d.legs} jambes. Ces ${list.length} trades (répartis sur 4 ans) : ${win} objectifs, ${stp} stops, ${to} sorties au délai ; brut moyen ${mean(list.map(x => x.ret)).toFixed(2)} %, net moyen ${(mean(list.map(x => x.ret)) - COST).toFixed(2)} %. ` +
      `Ce petit échantillon sert à relire les cas ; les chiffres complets (tous les trades) sont dans FIBTRADE_RESULTATS_BTCUSDT.md.`;
    $('#fbList').innerHTML = '<table class="t"><tr><th>#</th><th>Entrée (UTC)</th><th>Sens</th><th>Entrée</th><th>Stop</th><th>Objectif</th><th>Sortie</th><th>Durée</th><th>Brut</th><th>Net</th></tr>' +
      list.map((x, i) => {
        const o = x.t.o[q], lab = o[2] > 0 ? 'objectif' : o[2] < 0 ? 'stop' : 'délai', net = x.ret - COST;
        return `<tr data-i="${i}"><td>${i + 1}</td><td class="num">${fmt.dt(x.t.tF * 1000)}</td><td class="${x.dir === 'up' ? 'up' : 'dn'}">${x.dir === 'up' ? '▲ achat' : '▼ vente'}</td>` +
          `<td class="num">${fmt.p(x.t.e, 0)}</td><td class="num">${fmt.p(x.p.S, 0)}</td><td class="num">${fmt.p(x.p.T, 0)}</td>` +
          `<td class="${o[2] > 0 ? 'up' : o[2] < 0 ? 'dn' : ''}">${lab}</td><td class="num">${duration(x.dur)}</td>` +
          `<td class="num ${x.ret >= 0 ? 'up' : 'dn'}">${x.ret >= 0 ? '+' : ''}${x.ret.toFixed(2)} %</td><td class="num ${net >= 0 ? 'up' : 'dn'}">${net >= 0 ? '+' : ''}${net.toFixed(2)} %</td></tr>`;
      }).join('') + '</table>';
  }

  function render() {
    current = -1;
    if (mode() === 'trades') { if (!FT) { $('#fbList').innerHTML = '<div class="mut">fibt_data.js absent : lance node study/fib_trade.js.</div>'; return; } renderTrades(); }
    else { if (!F) return; renderLegs(); }
    document.querySelectorAll('#fbList tr[data-i]').forEach(tr => { tr.onclick = () => openItem(+tr.dataset.i); });
  }

  function openItem(i) {
    if (i < 0 || i >= list.length) return;
    current = i;
    document.querySelectorAll('#fbList tr[data-i]').forEach(tr => tr.classList.toggle('sel', +tr.dataset.i === i));
    const row = document.querySelector(`#fbList tr[data-i="${i}"]`); if (row) row.scrollIntoView({ block: 'nearest' });
    if (mode() === 'trades') { const rule = $('#fbRule').value; showFibTrade(list[i].t, $('#fbTf').value, +$('#fbMult').value, $('#fbLvl').value, FT.rules.indexOf(rule), rule, COST); }
    else showFib(list[i].f, $('#fbTf').value, +$('#fbMult').value);
  }

  $('#fbTf').innerHTML = timeframes.map(tf => `<option value="${tf}"${tf === '1h' ? ' selected' : ''}>${tf}</option>`).join('');
  if (FT) {
    $('#fbLvl').innerHTML = FT.levels.map(l => `<option value="${l}"${l === 0.618 ? ' selected' : ''}>retracement ${l}</option>`).join('');
    $('#fbRule').innerHTML = FT.rules.map(r => { const [s, t] = r.split('-'); return `<option value="${r}">${s === 'nxt' ? 'stop suivant' : 'stop A'} · ${t === 'B' ? 'objectif B' : t === 'E127' ? 'objectif ext. 1,272' : 'objectif ' + t}</option>`; }).join('');
  }
  $('#bFibs').onclick = () => {
    const p = $('#fbPanel'); p.hidden = !p.hidden;
    $('#indPanel').hidden = true; $('#fibPanel').hidden = true; $('#evPanel').hidden = true;
    if (!p.hidden && !list.length) setMode();
  };
  $('#bEv').addEventListener('click', () => { $('#fbPanel').hidden = true; });
  $('#fbX').onclick = () => { $('#fbPanel').hidden = true; };
  $('#fbMode').onchange = setMode;
  $('#fbTf').onchange = () => { fillSelects(); render(); };
  ['fbMult', 'fbDir', 'fbSort', 'fbLvl', 'fbRule'].forEach(id => { $('#' + id).onchange = render; });
  $('#fbPrev').onclick = () => openItem(current < 0 ? 0 : current - 1);
  $('#fbNext').onclick = () => openItem(current + 1);
  document.addEventListener('keydown', (ev) => {
    if ($('#fbPanel').hidden || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (ev.key === 'ArrowRight') openItem(current + 1);
    if (ev.key === 'ArrowLeft') openItem(current - 1);
  });
})();
