const $ = id => document.getElementById(id);
const CH = new URLSearchParams(location.search).get('ch') || 'principal';   // canal = agent de cette fenêtre
const PROF = new URLSearchParams(location.search).get('p');
document.title = 'Roblox Capture' + (PROF ? ' [' + PROF + ']' : '') + ' — ' + CH;
const video = $('v'), canvas = $('c'), ctx = canvas.getContext('2d');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const status = t => ($('status').textContent = t);
let stream = null, recorder = null, chunks = [], selected = null, selectedName = '', timer = null;
let selectMode = false, drag = null;

// Zone gardée, en fractions (0..1) de l'image source -> marche à toute résolution
const FULL = { x: 0, y: 0, w: 1, h: 1 };
let crop = JSON.parse(localStorage.getItem('crop:' + CH) || 'null') || { ...FULL };
// Roblox Studio (1920x1080) : on retire ruban, barre d'appareil et barre de commande
const STUDIO = { x: 2 / 1920, y: 192 / 1080, w: 1916 / 1920, h: 814 / 1080 };
const even = n => Math.max(2, Math.round(n / 2) * 2);
function setCrop(c) { crop = c; localStorage.setItem('crop:' + CH, JSON.stringify(c)); }

function draw() {
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw) return;
  if (selectMode) {                       // image entière + rectangle de sélection
    if (canvas.width !== vw || canvas.height !== vh) { canvas.width = vw; canvas.height = vh; }
    ctx.drawImage(video, 0, 0);
    const r = drag ? drag.rect : { x: crop.x * vw, y: crop.y * vh, w: crop.w * vw, h: crop.h * vh };
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(0, 0, vw, r.y); ctx.fillRect(0, r.y + r.h, vw, vh - r.y - r.h);
    ctx.fillRect(0, r.y, r.x, r.h); ctx.fillRect(r.x + r.w, r.y, vw - r.x - r.w, r.h);
    ctx.strokeStyle = '#4aa3ff'; ctx.lineWidth = Math.max(2, vw / 640);
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    return;
  }
  const sx = crop.x * vw, sy = crop.y * vh, sw = crop.w * vw, sh = crop.h * vh;
  const cw = even(sw), ch = even(sh);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, cw, ch);
}

function startLoop() {
  clearInterval(timer);
  timer = setInterval(draw, 1000 / +$('fps').value);
}

function setSelectMode(on) {
  selectMode = on; drag = null;
  canvas.classList.toggle('sel', on);
  $('zone').textContent = on ? '✔ Annuler' : '✂ Choisir la zone';
  $('rec').disabled = on || !stream;
  status(on ? 'Trace un rectangle sur la zone de jeu.' : 'Capture en direct.');
}

canvas.addEventListener('mousedown', e => {
  if (!selectMode) return;
  const p = toSrc(e); drag = { x0: p.x, y0: p.y, rect: { x: p.x, y: p.y, w: 0, h: 0 } };
});
canvas.addEventListener('mousemove', e => {
  if (!drag) return;
  const p = toSrc(e);
  drag.rect = { x: Math.min(drag.x0, p.x), y: Math.min(drag.y0, p.y),
                w: Math.abs(p.x - drag.x0), h: Math.abs(p.y - drag.y0) };
});
window.addEventListener('mouseup', () => {
  if (!drag) return;
  const r = drag.rect, vw = video.videoWidth, vh = video.videoHeight;
  if (r.w > 40 && r.h > 40) { setCrop({ x: r.x / vw, y: r.y / vh, w: r.w / vw, h: r.h / vh }); setSelectMode(false); }
  else drag = null;
});
function toSrc(e) {
  const b = canvas.getBoundingClientRect();
  const cl = (v, m) => Math.min(Math.max(v, 0), m);
  return { x: cl((e.clientX - b.left) / b.width * canvas.width, canvas.width),
           y: cl((e.clientY - b.top) / b.height * canvas.height, canvas.height) };
}

$('zone').onclick = () => setSelectMode(!selectMode);
$('studio').onclick = () => { setCrop({ ...STUDIO }); setSelectMode(false); status('Zone Studio appliquée.'); };
$('full').onclick = () => { setCrop({ ...FULL }); setSelectMode(false); status('Image entière.'); };

async function loadSources() {
  const list = $('list'); list.innerHTML = '';
  const sources = await api.sources();
  for (const s of sources) {
    const d = document.createElement('div');
    d.className = 'src' + (s.id === selected ? ' sel' : '') + (s.takenBy ? ' taken' : '');
    d.innerHTML = `<img src="${esc(s.thumb)}"><span title="${esc(s.name)}">${s.takenBy ? '🔒 ' + esc(s.takenBy) + ' · ' : ''}${esc(s.name)}</span>`;
    d.onclick = () => {
      if (s.takenBy && !confirm(`Cette fenêtre est déjà filmée par le canal « ${s.takenBy} ». La filmer aussi ici ?`)) return;
      start(s.id, s.name);
    };
    list.appendChild(d);
  }
  if (selected) return;
  // Auto-sélection : la fenêtre mémorisée pour ce canal ; le canal principal prend Roblox à défaut.
  // On ne reprend jamais une fenêtre déjà filmée par un autre canal.
  const saved = localStorage.getItem('src:' + CH);
  const free = sources.filter(s => !s.takenBy);
  const pick = (saved && free.find(s => s.name === saved)) || (CH === 'principal' && free.find(s => /roblox/i.test(s.name)));
  if (pick) start(pick.id, pick.name);
}

async function start(id, name) {
  if (recorder) stopRec();
  setSelectMode(false);
  if (stream) stream.getTracks().forEach(t => t.stop());
  selected = id; selectedName = name || selectedName;
  localStorage.setItem('src:' + CH, selectedName);
  const fps = +$('fps').value;
  const wantAudio = $('audio').checked && id.startsWith('screen:');
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: wantAudio ? { mandatory: { chromeMediaSource: 'desktop' } } : false,
      video: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: id,
                            maxFrameRate: fps, maxWidth: 3840, maxHeight: 2160 } }
    });
  } catch (e) { return status('Erreur de capture : ' + e.message); }
  video.srcObject = stream;
  await video.play().catch(() => {});
  $('rec').disabled = $('shot').disabled = $('zone').disabled = $('studio').disabled = $('full').disabled = $('send').disabled = $('auto').disabled = false;
  startLoop();
  status('Capture en direct.');
  pushState();
  loadSources();
}

function stopRec() { if (recorder && recorder.state !== 'inactive') recorder.stop(); }

let remoteRec = false, recDone = null, recTimeout = null, frameTimer = null;

function startRec(remote = false, seconds = 60, every = 2) {
  if (selectMode) setSelectMode(false);
  draw();
  chunks = []; remoteRec = remote;
  const out = canvas.captureStream(+$('fps').value);
  stream.getAudioTracks().forEach(t => out.addTrack(t));
  recorder = new MediaRecorder(out, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 12_000_000 });
  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  recDone = new Promise(resolve => {
    recorder.onstop = async () => {
      clearTimeout(recTimeout); clearInterval(frameTimer);
      $('rec').classList.remove('on', 'remote'); $('rec').textContent = '● Enregistrer';
      $('zone').disabled = false;
      pushState();
      const buf = await new Blob(chunks, { type: 'video/webm' }).arrayBuffer();
      if (remoteRec) {            // demandé par Claude : sauvegarde directe dans le dossier
        const v = await api.claudeVideo(buf);
        status('Vidéo (demandée par Claude) : ' + v.path);
        resolve({ ok: true, file: v.file, path: v.path });
      } else {
        const p = await api.save('video', buf);
        status(p ? 'Vidéo enregistrée : ' + p : 'Enregistrement annulé.');
        resolve({ ok: !!p, path: p });
      }
    };
  });
  recorder.start(1000);
  pushState();
  $('zone').disabled = true;
  $('rec').classList.add('on'); $('rec').textContent = '■ Arrêter';
  if (remote) {
    $('rec').classList.add('remote');
    status('Enregistrement lancé par Claude (' + seconds + ' s max)…');
    recTimeout = setTimeout(stopRec, seconds * 1000);
    // une image toutes les `every` s dans frames.json : c'est ce que Claude "regarde"
    frameTimer = setInterval(() => grabFrame('', 'video'), every * 1000);
    grabFrame('', 'video');
  } else status('Enregistrement en cours…');
}

$('rec').onclick = () => {
  if (recorder && recorder.state === 'recording') return stopRec();
  startRec(false);
};

// Commandes envoyées par Claude (serveur local -> app)
$('ctl').onchange = e => api.claudeControl(e.target.checked).then(() => {
  if (e.target.checked && !$('srv').checked) { $('srv').checked = true; $('srv').onchange({ target: $('srv') }); }
  status(e.target.checked ? 'Claude peut lancer des enregistrements (token dans control.json).' : 'Contrôle par Claude désactivé.');
});
api.onCommand(async ({ id, action, seconds, every, note, preset, x, y, w, h }) => {
  let result;
  try {
    const rec = !!recorder && recorder.state === 'recording';
    if (action === 'status') result = { ok: true, source: !!stream, recording: rec, remote: rec && remoteRec, auto_capture: !!autoTimer, crop, source_size: stream ? [video.videoWidth, video.videoHeight] : null };
    else if (!stream) result = { ok: false, error: "aucune source choisie dans l'app" };
    else if (action === 'start') {
      if (rec) result = { ok: false, error: 'enregistrement déjà en cours' };
      else { startRec(true, seconds, every); result = { ok: true, max_seconds: seconds, frame_every: every }; }
    }
    else if (action === 'stop') {
      if (!rec) result = { ok: false, error: "pas d'enregistrement en cours" };
      else if (!remoteRec) result = { ok: false, error: "enregistrement lancé à la main : seul l'utilisateur peut l'arrêter" };
      else { stopRec(); result = await recDone; }
    }
    else if (action === 'fullframe') {          // image entière (sans recadrage) -> full.jpg, pour que Claude choisisse la zone
      const k = Math.min(1, 1600 / video.videoWidth), c2 = document.createElement('canvas');
      c2.width = Math.round(video.videoWidth * k); c2.height = Math.round(video.videoHeight * k);
      c2.getContext('2d').drawImage(video, 0, 0, c2.width, c2.height);
      const b = await new Promise(r => c2.toBlob(r, 'image/jpeg', 0.85));
      await api.claudeFull(await b.arrayBuffer());
      result = { ok: true, file: 'full.jpg', source_size: [video.videoWidth, video.videoHeight] };
    }
    else if (action === 'crop') {
      if (rec) result = { ok: false, error: "impossible de changer la zone pendant un enregistrement" };
      else {
        setCrop(preset === 'studio' ? { ...STUDIO } : preset === 'full' ? { ...FULL } : { x, y, w, h });
        setSelectMode(false); draw();
        result = { ok: true, crop, output_size: [canvas.width, canvas.height] };
        status('Zone modifiée par Claude.');
      }
    }
    else if (action === 'capture') { const r = await grabFrame(note, note ? 'note' : 'manuel'); result = { ok: true, file: r && r.file }; }
    else result = { ok: false, error: 'action inconnue' };
  } catch (e) { result = { ok: false, error: e.message }; }
  api.reply(id, result);
});

$('shot').onclick = async () => {
  if (selectMode) setSelectMode(false);
  draw();
  const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
  const p = await api.save('image', await blob.arrayBuffer());
  if (p) status('Capture enregistrée : ' + p);
};

$('refresh').onclick = loadSources;
$('fps').onchange = () => selected && start(selected);
$('audio').onchange = () => selected && start(selected);
loadSources();

// ================= Mode Claude =================
let autoTimer = null, prevSmall = null, lastSaved = '';
const small = document.createElement('canvas'); small.width = 64; small.height = 36;
const sctx = small.getContext('2d', { willReadFrequently: true });
const tmp = document.createElement('canvas');

function changed() {
  sctx.drawImage(canvas, 0, 0, 64, 36);
  const d = sctx.getImageData(0, 0, 64, 36).data;
  let diff = 0;
  if (prevSmall) { for (let i = 0; i < d.length; i += 4) diff += Math.abs(d[i] - prevSmall[i]) + Math.abs(d[i+1] - prevSmall[i+1]) + Math.abs(d[i+2] - prevSmall[i+2]); diff /= (d.length / 4) * 3; }
  const first = !prevSmall;
  prevSmall = d;
  return first || diff > 2.5;   // écart moyen (0-255) à partir duquel on considère que ça a bougé
}

async function grabFrame(note, reason) {
  if (!stream) return status("Choisis d'abord une source.");
  if (selectMode) setSelectMode(false);
  draw();
  const k = Math.min(1, 1600 / canvas.width);
  tmp.width = Math.round(canvas.width * k); tmp.height = Math.round(canvas.height * k);
  tmp.getContext('2d').drawImage(canvas, 0, 0, tmp.width, tmp.height);
  const blob = await new Promise(r => tmp.toBlob(r, 'image/jpeg', 0.85));
  const res = await api.claudeFrame(await blob.arrayBuffer(), note, reason, +$('max').value);
  $('cnt').textContent = `${res.count} images (${res.kept} gardées)`;
  lastSaved = res.file;
  return res;
}

function tick() {
  if (selectMode || !stream) return;
  draw();
  if ($('chg').checked && !changed()) return;
  grabFrame('', 'auto');
}
function setAuto(on) {
  clearInterval(autoTimer); autoTimer = null; prevSmall = null;
  $('auto').classList.toggle('on', on);
  $('auto').textContent = on ? '■ Stop auto' : '▶ Capture auto';
  pushState();
  if (on) { autoTimer = setInterval(tick, +$('int').value * 1000); tick(); status('Capture auto pour Claude : ' + $('int').value + ' s'); }
}
$('auto').onclick = () => setAuto(!autoTimer);
$('int').onchange = () => autoTimer && setAuto(true);

async function sendNow() {
  const note = $('note').value.trim();
  const res = await grabFrame(note, note ? 'note' : 'manuel');
  if (res) { $('note').value = ''; status('Envoyé à Claude : ' + res.file + (note ? ' (avec ton message)' : '')); }
}
$('send').onclick = sendNow;
$('note').addEventListener('keydown', e => e.key === 'Enter' && sendNow());
api.onHotkey(sendNow);

$('srv').onchange = async e => {
  const r = await api.claudeServer(e.target.checked);
  if (!r.ok) { e.target.checked = false; return status('Serveur impossible : ' + r.error); }
  status(e.target.checked ? 'Serveur local : ' + r.url + '/latest.jpg' : 'Serveur arrêté.');
};
$('open').onclick = () => api.claudeOpen();
$('chdir').onclick = async () => {
  const d = await api.claudeDir();
  if (d) { status('Dossier racine : ' + d + ' (relance les agents dans leur nouveau dossier)'); api.claudeInit().then(f => ($('open').title = f)); }
};
$('newsess').onclick = async () => { await api.claudeNewSession(); $('cnt').textContent = ''; status('Nouvelle session démarrée.'); };
api.claudeInit().then(d => ($('open').title = 'Dossier de ce canal (' + CH + ') : ' + d));

// ================= Multi-agents : état poussé vers le hub =================
function pushState() {
  api.chState({
    recording: !!recorder && recorder.state === 'recording', remote: remoteRec,
    sourceId: selected, sourceName: selectedName, auto: !!autoTimer
  });
}
$('hubbtn').onclick = () => api.hubShow();
