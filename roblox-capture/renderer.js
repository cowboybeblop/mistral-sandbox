const $ = id => document.getElementById(id);
const video = $('v'), status = t => ($('status').textContent = t);
let stream = null, recorder = null, chunks = [], selected = null;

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
  // Sélection automatique de Roblox si rien n'est choisi
  const rb = sources.find(s => /^roblox$/i.test(s.name.trim()) || /roblox/i.test(s.name));
  if (rb && !selected) start(rb.id);
}

async function start(id) {
  if (recorder) stopRec();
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
  $('rec').disabled = $('shot').disabled = false;
  status('Capture en direct.');
  document.querySelectorAll('.src').forEach(el => el.classList.remove('sel'));
  loadSources();
}

function stopRec() {
  if (recorder && recorder.state !== 'inactive') recorder.stop();
}

$('rec').onclick = () => {
  if (recorder && recorder.state === 'recording') return stopRec();
  chunks = [];
  recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 12_000_000 });
  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  recorder.onstop = async () => {
    $('rec').classList.remove('on'); $('rec').textContent = '● Enregistrer';
    const buf = await new Blob(chunks, { type: 'video/webm' }).arrayBuffer();
    const p = await api.save('video', buf);
    status(p ? 'Vidéo enregistrée : ' + p : 'Enregistrement annulé.');
  };
  recorder.start(1000);
  $('rec').classList.add('on'); $('rec').textContent = '■ Arrêter';
  status('Enregistrement en cours…');
};

$('shot').onclick = async () => {
  const c = document.createElement('canvas');
  c.width = video.videoWidth; c.height = video.videoHeight;
  c.getContext('2d').drawImage(video, 0, 0);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const p = await api.save('image', await blob.arrayBuffer());
  if (p) status('Capture enregistrée : ' + p);
};

$('refresh').onclick = loadSources;
$('fps').onchange = () => selected && start(selected);
$('audio').onchange = () => selected && start(selected);
loadSources();
