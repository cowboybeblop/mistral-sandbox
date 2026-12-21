const $ = id => document.getElementById(id);
const video = $('v');
let S = null;               // { file, project, timeline }
let T = 0;                  // tête de lecture (secondes de la timeline)
let sel = null;             // id du clip sélectionné
let playing = false, loop = null;
let zoom = +$('zoom').value;

const say = (t, cls = '') => { $('msg').textContent = t; $('msg').className = cls; };
const fmt = s => (Math.round(s * 100) / 100).toFixed(2);
const fileUrl = p => 'file:///' + encodeURI(p.replace(/\\/g, '/').replace(/^\//, '')).replace(/#/g, '%23').replace(/\?/g, '%3F');
const total = () => (S ? S.timeline.total : 0);
const clips = () => (S ? S.timeline.clips : []);
// pendant une transition deux clips se chevauchent : c'est celui qui ENTRE qui prend la main (l'aperçu fait une coupe, l'export un vrai fondu)
const clipAt = t => [...clips()].reverse().find(c => t >= c.start && t < c.end) || clips()[clips().length - 1];

// ---------- affichage ----------
function render() {
  if (!S) return;
  $('name').textContent = S.file; $('name').title = S.file;
  $('empty').style.display = clips().length ? 'none' : 'flex';
  const tl = $('tl'), width = Math.max(total() * zoom + 80, $('tlwrap').clientWidth);
  tl.style.width = width + 'px';
  tl.querySelectorAll('.clip,.txt,.tick,.xf').forEach(e => e.remove());
  const step = zoom >= 100 ? 1 : zoom >= 40 ? 2 : zoom >= 20 ? 5 : 10;
  for (let t = 0; t <= width / zoom; t += step) { const k = document.createElement('div'); k.className = 'tick'; k.style.left = t * zoom + 'px'; k.textContent = t + 's'; $('ruler').appendChild(k); }
  for (const c of clips()) {
    const d = document.createElement('div');
    d.className = 'clip' + (c.id === sel ? ' sel' : ''); d.style.left = c.start * zoom + 'px'; d.style.width = Math.max(6, c.duration * zoom - 2) + 'px';
    const base = c.src.split(/[\\/]/).pop();
    d.innerHTML = `<b></b><small></small>`; d.querySelector('b').textContent = `${c.id} · ${base}`;
    d.querySelector('small').textContent = `${fmt(c.duration)} s${c.speed !== 1 ? ' · ×' + c.speed : ''}${c.volume !== 1 ? ' · vol ' + c.volume : ''}`;
    d.onclick = e => { sel = c.id; T = c.start + (e.offsetX / zoom); seek(T); render(); fillClip(); };
    tl.appendChild(d);
  }
  for (const c of clips()) if (c.transition_in && c.transition_in.duration > 0) {
    const x = document.createElement('div'); x.className = 'xf'; x.style.left = c.start * zoom + 'px'; x.style.width = Math.max(8, c.transition_in.duration * zoom) + 'px'; x.textContent = '🔀 ' + c.transition_in.type; x.title = `Transition ${c.transition_in.type} (${c.transition_in.duration} s)`;
    tl.appendChild(x);
  }
  for (const t of S.project.texts) {
    const d = document.createElement('div'); d.className = 'txt'; d.style.left = t.start * zoom + 'px'; d.style.width = Math.max(10, (t.end - t.start) * zoom) + 'px'; d.textContent = '💬 ' + t.text;
    tl.appendChild(d);
  }
  $('ph').style.left = T * zoom + 'px';
  $('texts').innerHTML = '';
  for (const t of S.project.texts) {
    const r = document.createElement('div'); r.className = 'tag'; r.textContent = `${t.id} « ${t.text} » ${t.start}–${t.end}s `;
    const x = document.createElement('a'); x.textContent = '✕'; x.style.cursor = 'pointer'; x.onclick = () => op('untext', { id: t.id }); r.appendChild(x); $('texts').appendChild(r);
  }
  $('osize').value = `${S.project.output.width}x${S.project.output.height}`; if (![...$('osize').options].some(o => o.value === $('osize').value)) $('osize').add(new Option($('osize').value, $('osize').value, true, true));
  $('ofps').value = String(S.project.output.fps);
  if (S.transitions && $('ttype').options.length === 0) { $('ttype').add(new Option('Aucune (coupe franche)', '')); for (const t of S.transitions) $('ttype').add(new Option(t, t)); }
  updateTime();
}
function fillClip() {
  const c = clips().find(x => x.id === sel);
  $('clipinfo').textContent = c ? `${c.id} — ${c.src.split(/[\\/]/).pop()}` : 'aucun';
  for (const [k, v] of [['cin', c && c.in], ['cout', c && c.out], ['cspeed', c && c.speed], ['cvol', c && c.volume], ['cfin', c && c.fade_in], ['cfout', c && c.fade_out]]) $(k).value = c ? v : '';
  const tr = c && c.transition_in, first = c && c.index === 1;
  $('ttype').value = tr ? tr.type : ''; $('ttype').disabled = $('tdur').disabled = $('btrans').disabled = !c || first;
  $('tdur').value = tr ? tr.requested : 0.5;
  const ti = $('tinfo'); ti.style.display = c && (first || (tr && tr.duration < tr.requested)) ? 'inline-block' : 'none';
  ti.textContent = first ? 'Le 1er clip n\'a pas de transition d\'entrée.' : tr && tr.duration < tr.requested ? `Réduite à ${tr.duration} s (clips trop courts).` : '';
}
function updateTime() {
  $('time').textContent = `${fmt(T)} / ${fmt(total())} s`;
  $('ph').style.left = T * zoom + 'px';
  const act = S ? S.project.texts.filter(t => T >= t.start && T <= t.end) : [];
  $('ovl').textContent = act.map(t => t.text).join('\n');
}

// ---------- lecture ----------
function seek(t) {
  T = Math.min(Math.max(0, t), total());
  const c = clipAt(T); if (!c) return updateTime();
  const srcT = c.in + (T - c.start) * c.speed, url = fileUrl(c.src);
  const go = () => { video.currentTime = srcT; video.playbackRate = c.speed; video.volume = Math.min(1, c.volume); };
  if (video.dataset.src !== url) { video.dataset.src = url; video.src = url; video.onloadedmetadata = go; } else go();
  updateTime();
}
function tick() {
  const c = clipAt(T); if (!c) return stop();
  const srcT = video.currentTime;
  if (srcT >= c.out - 0.03 || video.ended) {
    const i = clips().indexOf(c);
    if (i >= clips().length - 1) { stop(); T = total(); return updateTime(); }
    T = clips()[i + 1].start; seek(T); video.play().catch(() => {}); return;
  }
  T = c.start + (srcT - c.in) / c.speed;
  const nx = clipAt(T);
  if (nx && nx !== c) { seek(T); video.play().catch(() => {}); return; }   // entrée dans le clip suivant (début de transition)
  updateTime();
  const box = $('tlwrap'); if (T * zoom > box.scrollLeft + box.clientWidth - 40) box.scrollLeft = T * zoom - 40;
}
function play() { if (!clips().length) return; if (T >= total() - 0.05) seek(0); playing = true; $('bplay').textContent = '⏸'; video.play().catch(() => {}); loop = setInterval(tick, 40); }
function stop() { playing = false; $('bplay').textContent = '▶'; video.pause(); clearInterval(loop); }
$('bplay').onclick = () => (playing ? stop() : play());
$('ruler').onclick = e => { stop(); seek((e.clientX - $('ruler').getBoundingClientRect().left) / zoom); };
$('zoom').oninput = e => { zoom = +e.target.value; render(); };
window.addEventListener('keydown', e => {
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (e.code === 'Space') { e.preventDefault(); $('bplay').click(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return hist(e.shiftKey ? 'redo' : 'undo'); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); return hist('redo'); }
  if (e.key === 's') $('bsplit').click();
  if (e.key === 'Delete') $('bdel').click();
  if (e.key === 'ArrowLeft') { stop(); seek(T - (e.shiftKey ? 1 : 0.1)); }
  if (e.key === 'ArrowRight') { stop(); seek(T + (e.shiftKey ? 1 : 0.1)); }
});

// ---------- opérations ----------
function apply(state) { S = state; if (sel && !clips().some(c => c.id === sel)) sel = null; T = Math.min(T, total()); render(); fillClip(); }
async function op(name, args) {
  const r = await api.op(name, args);
  if (!r.ok) return say(r.error, 'err');
  apply(r.state); seek(T); say('OK'); return r;
}
$('bsplit').onclick = async () => { stop(); const r = await op('split', { at: T }); if (r && r.ok) say(`Coupé à ${fmt(T)} s`); };
$('bdel').onclick = () => sel ? op('remove', { id: sel }) : say('Sélectionne un clip dans la frise.', 'err');
$('bleft').onclick = () => { const i = clips().findIndex(c => c.id === sel); if (i > 0) op('move', { id: sel, to: i }); };
$('bright').onclick = () => { const i = clips().findIndex(c => c.id === sel); if (i >= 0 && i < clips().length - 1) op('move', { id: sel, to: i + 2 }); };
$('bapply').onclick = async () => {
  if (!sel) return say('Sélectionne un clip dans la frise.', 'err');
  // on lit TOUS les champs avant la 1re opération : chaque opération recharge le panneau et écraserait les autres saisies
  const id = sel, c = clips().find(x => x.id === id), v = { in: +$('cin').value, out: +$('cout').value, speed: +$('cspeed').value, vol: +$('cvol').value, fin: +$('cfin').value, fout: +$('cfout').value };
  if (v.in !== c.in || v.out !== c.out) { if ((await op('trim', { id, in: v.in, out: v.out })) === undefined) return; }
  if (v.speed !== c.speed) { if ((await op('speed', { id, value: v.speed })) === undefined) return; }
  if (v.vol !== c.volume) { if ((await op('volume', { id, value: v.vol })) === undefined) return; }
  if (v.fin !== c.fade_in || v.fout !== c.fade_out) await op('fade', { id, in: v.fin, out: v.fout });
};
$('btrans').onclick = () => sel ? op('transition', { id: sel, type: $('ttype').value || 'none', duration: +$('tdur').value }) : say('Sélectionne un clip dans la frise.', 'err');
const hist = async k => { stop(); const r = await api[k](); if (!r.ok) return say(r.error, 'err'); apply(r.state); seek(T); say(k === 'undo' ? 'Annulé.' : 'Rétabli.'); };
$('bundo').onclick = () => hist('undo'); $('bredo').onclick = () => hist('redo');
$('btext').onclick = async () => {
  const text = $('ttext').value.trim(); if (!text) return say('Écris le texte à afficher.', 'err');
  const start = $('tstart').value === '' ? T : +$('tstart').value, end = $('tend').value === '' ? Math.min(total(), start + 3) : +$('tend').value;
  const r = await op('text', { text, start, end, size: +$('tsize').value, color: $('tcolor').value || 'white' });
  if (r && r.ok) $('ttext').value = '';
};
$('osize').onchange = e => { const [w, h] = e.target.value.split('x').map(Number); op('output', { width: w, height: h }); };
$('ofps').onchange = e => op('output', { fps: +e.target.value });
$('bfolder').onclick = () => api.openFolder();
$('bnew').onclick = async () => { const s = await api.newProject(); if (s) { stop(); sel = null; T = 0; apply(s); say('Nouveau projet.'); } };
$('bopen').onclick = async () => { const s = await api.openProject(); if (s) { stop(); sel = null; T = 0; apply(s); seek(0); say('Projet ouvert.'); } };
$('badd').onclick = async () => {
  say('Import en cours… (les .webm sont convertis en mp4 propre, ça peut prendre un moment)'); $('badd').disabled = true;
  const r = await api.add(); $('badd').disabled = false;
  if (r.canceled) return say('Prêt.');
  if (!r.ok) return say(r.error, 'err');
  apply(r.state); if (T === 0) seek(0); say(`${clips().length} clip(s) dans la timeline.`);
};
$('bexp').onclick = async () => {
  stop(); $('bexp').disabled = true; $('prog').style.display = 'inline-block'; $('prog').value = 0; say('Export en cours…');
  const r = await api.exportVideo($('bqual').value);
  $('bexp').disabled = false; $('prog').style.display = 'none';
  if (r.canceled) return say('Prêt.');
  say(r.ok ? `Exporté (${r.quality}) : ${r.file} (${fmt(r.duration)} s, ${(r.size_bytes / 1048576).toFixed(1)} Mo)` : r.error, r.ok ? '' : 'err');
};
api.onProgress(f => { $('prog').value = f; });

// Modification externe (Claude via la CLI) : la fenêtre se met à jour toute seule
api.onChanged(s => {
  const was = T; apply(s); seek(was);
  if (s.external) say('Le montage a été modifié depuis l\'extérieur (Claude) : mis à jour.', 'claude');
});

api.state().then(s => { apply(s); seek(0); say(clips().length ? 'Projet chargé.' : 'Projet vide : ajoute des vidéos.'); });
