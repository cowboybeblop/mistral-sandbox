const $ = id => document.getElementById(id);
const video = $('v'), canvas = $('c'), ctx = canvas.getContext('2d');
const status = t => ($('status').textContent = t);
let stream = null, recorder = null, chunks = [], selected = null, timer = null;
let selectMode = false, drag = null;

// Zone gardée, en fractions (0..1) de l'image source -> marche à toute résolution
const FULL = { x: 0, y: 0, w: 1, h: 1 };
let crop = JSON.parse(localStorage.getItem('crop') || 'null') || { ...FULL };
// Roblox Studio (1920x1080) : on retire ruban, barre d'appareil et barre de commande
const STUDIO = { x: 2 / 1920, y: 192 / 1080, w: 1916 / 1920, h: 814 / 1080 };
const even = n => Math.max(2, Math.round(n / 2) * 2);
function setCrop(c) { crop = c; localStorage.setItem('crop', JSON.stringify(c)); }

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
    d.className = 'src' + (s.id === selected ? ' sel' : '');
    d.innerHTML = `<img src="${s.thumb}"><span title="${s.name}">${s.name}</span>`;
    d.onclick = () => start(s.id);
    list.appendChild(d);
  }
  const rb = sources.find(s => /roblox/i.test(s.name));
  if (rb && !selected) start(rb.id);
}

async function start(id) {
  if (recorder) stopRec();
  setSelectMode(false);
  if (stream) stream.getTracks().forEach(t => t.stop());
  selected = id;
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
  $('rec').disabled = $('shot').disabled = $('zone').disabled = $('studio').disabled = $('full').disabled = false;
  startLoop();
  status('Capture en direct.');
  loadSources();
}

function stopRec() { if (recorder && recorder.state !== 'inactive') recorder.stop(); }

$('rec').onclick = () => {
  if (recorder && recorder.state === 'recording') return stopRec();
  chunks = [];
  const out = canvas.captureStream(+$('fps').value);
  stream.getAudioTracks().forEach(t => out.addTrack(t));
  recorder = new MediaRecorder(out, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 12_000_000 });
  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  recorder.onstop = async () => {
    $('rec').classList.remove('on'); $('rec').textContent = '● Enregistrer';
    $('zone').disabled = false;
    const buf = await new Blob(chunks, { type: 'video/webm' }).arrayBuffer();
    const p = await api.save('video', buf);
    status(p ? 'Vidéo enregistrée : ' + p : 'Enregistrement annulé.');
  };
  recorder.start(1000);
  $('zone').disabled = true;
  $('rec').classList.add('on'); $('rec').textContent = '■ Arrêter';
  status('Enregistrement en cours…');
};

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
