/* Panneau « Mouvements étudiés » : 50 mouvements (25 hausses + 25 baisses) par timeframe et par pourcentage,
   à relire sur le graphique pour vérifier que la définition du scan est cohérente. Les données viennent de events_data.js
   (généré par study/make_events.js). */
'use strict';
(function () {
  const { fmt, showEvent, loadAll } = window.CORE, E = window.EVENTS;
  const $ = (s) => document.querySelector(s);
  if (!E) return;

  const SECONDS = { '5m': 300, '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400 };
  const timeframes = ['5m', '15m', '1h', '4h', '1d'].filter(tf => Object.keys(E.data).some(k => k.startsWith(tf + '|')));
  let list = [], current = -1;

  function duration(bars, tf) {
    const h = bars * SECONDS[tf] / 3600;
    return h < 48 ? (h < 10 ? h.toFixed(1) : Math.round(h)) + ' h' : (h / 24).toFixed(1) + ' j';
  }
  function median(a) {
    if (!a.length) return NaN;
    const s = a.slice().sort((x, y) => x - y);
    return s[Math.floor(s.length / 2)];
  }
  function fillPercents() {
    const tf = $('#evTf').value;
    const ns = Object.keys(E.data).filter(k => k.startsWith(tf + '|')).map(k => k.split('|')[1]);
    $('#evN').innerHTML = ns.map(n => `<option value="${n}"${n === '3' ? ' selected' : ''}>${n} %</option>`).join('');
  }

  function render() {
    const tf = $('#evTf').value, N = $('#evN').value, dir = $('#evDir').value, d = E.data[tf + '|' + N];
    current = -1;
    if (!d) { $('#evList').innerHTML = ''; return; }
    list = [];
    if (dir !== 'down') d.up.forEach(e => list.push({ e, dir: 'up' }));
    if (dir !== 'up') d.down.forEach(e => list.push({ e, dir: 'down' }));
    list.sort((a, b) => a.e.t - b.e.t);

    const days = E.days[N], possible = (d.up[0] ? d.up[0].nCand : 0) + ' hausses / ' + (d.down[0] ? d.down[0].nCand : 0) + ' baisses';
    $('#evInfo').innerHTML =
      `<b>Définition :</b> hausse de ${N} % = depuis X (clôture de la bougie de départ), le prix touche +${N} % <u>avant</u> de redescendre de ${(N / 3).toFixed(2)} % sous X ` +
      `(cette tolérance remplace « sans jamais revenir à X »), en moins de ${days} jour${days > 1 ? 's' : ''}. Baisse : symétrique. ` +
      `Le départ est la <b>première</b> bougie qui remplit la condition, pas forcément le plus bas du mouvement. ` +
      `${list.length} mouvements affichés, sans chevauchement, répartis sur 4 ans (il y en a ${possible} en tout). ` +
      `Durée médiane ${duration(median(list.map(x => x.e.bars)), tf)}, repli maximal médian ${median(list.map(x => Math.abs(x.e.adv))).toFixed(2)} %.`;

    $('#evList').innerHTML = '<table class="t"><tr><th>#</th><th>Départ (UTC)</th><th>Sens</th><th>X</th><th>Cible</th><th>Durée</th><th>Repli max</th></tr>' +
      list.map((x, i) =>
        `<tr data-i="${i}"><td>${i + 1}</td><td class="num">${fmt.dt(x.e.t * 1000)}</td>` +
        `<td class="${x.dir === 'up' ? 'up' : 'dn'}">${x.dir === 'up' ? '▲ hausse' : '▼ baisse'}</td>` +
        `<td class="num">${fmt.p(x.e.X, 0)}</td><td class="num">${fmt.p(x.e.tgt, 0)}</td>` +
        `<td class="num">${duration(x.e.bars, tf)}</td><td class="num">${x.e.adv.toFixed(2)} %</td></tr>`).join('') + '</table>';
    document.querySelectorAll('#evList tr[data-i]').forEach(tr => { tr.onclick = () => openEvent(+tr.dataset.i); });
  }

  function openEvent(i) {
    if (i < 0 || i >= list.length) return;
    current = i;
    document.querySelectorAll('#evList tr[data-i]').forEach(tr => tr.classList.toggle('sel', +tr.dataset.i === i));
    const row = document.querySelector(`#evList tr[data-i="${i}"]`); if (row) row.scrollIntoView({ block: 'nearest' });
    showEvent(list[i].e, $('#evTf').value, +$('#evN').value, list[i].dir);
  }

  $('#evTf').innerHTML = timeframes.map(tf => `<option value="${tf}"${tf === '1h' ? ' selected' : ''}>${tf}</option>`).join('');
  $('#bEv').onclick = () => {
    const p = $('#evPanel'); p.hidden = !p.hidden;
    $('#indPanel').hidden = true; $('#fibPanel').hidden = true;
    if (!p.hidden && !list.length) { fillPercents(); render(); }
  };
  $('#evX').onclick = () => { $('#evPanel').hidden = true; };
  $('#evTf').onchange = () => { fillPercents(); render(); };
  $('#evN').onchange = render;
  $('#evDir').onchange = render;
  $('#evPrev').onclick = () => openEvent(current < 0 ? 0 : current - 1);
  $('#evNext').onclick = () => openEvent(current + 1);
  $('#evBack').onclick = () => loadAll(true);
  document.addEventListener('keydown', (ev) => {
    if ($('#evPanel').hidden || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (ev.key === 'ArrowRight') openEvent(current + 1);
    if (ev.key === 'ArrowLeft') openEvent(current - 1);
  });
})();
