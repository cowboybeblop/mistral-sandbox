// Moteur de montage : projet JSON + ffmpeg. Aucune dépendance Electron (utilisable par la CLI, la fenêtre et les tests).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const MIN_DUR = 0.05;

// ---------------- ffmpeg ----------------
function ffmpegPath() {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  try { const p = require('ffmpeg-static'); if (p && fs.existsSync(p)) return p; } catch {}
  return 'ffmpeg';
}
function run(args, { onStderr } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath(), args, { windowsHide: true });
    let err = '';
    p.stderr.on('data', d => { const s = d.toString(); err += s; if (err.length > 200000) err = err.slice(-100000); onStderr && onStderr(s); });
    p.on('error', e => reject(new Error(e.code === 'ENOENT' ? "ffmpeg introuvable : lance 'npm install' (ffmpeg-static) ou définis FFMPEG_PATH" : e.message)));
    p.on('close', code => code === 0 ? resolve(err) : reject(new Error('ffmpeg a échoué : ' + err.trim().split('\n').slice(-6).join(' | '))));
  });
}
const hms = s => { const m = /(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(s); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null; };

// Durée, taille, audio. Les .webm de MediaRecorder n'ont PAS de durée dans l'en-tête : on la mesure en décodant.
async function probe(src) {
  if (!fs.existsSync(src)) throw new Error('fichier introuvable : ' + src);
  // `ffmpeg -i fichier` seul sort en erreur mais décrit le fichier sur stderr : on lit donc stderr directement
  let info = '';
  info = await new Promise(res => { const p = spawn(ffmpegPath(), ['-hide_banner', '-i', src]); let s = ''; p.stderr.on('data', d => s += d); p.on('close', () => res(s)); p.on('error', () => res('')); });
  let duration = (/Duration:\s*([\d:.]+)/.exec(info) || [])[1];
  duration = duration ? hms(duration) : null;
  if (!duration || !isFinite(duration)) {
    let last = 0;
    await run(['-hide_banner', '-i', src, '-f', 'null', '-'], { onStderr: s => { const t = [...s.matchAll(/time=([\d:.]+)/g)].pop(); if (t) last = hms(t[1]) || last; } });
    duration = last;
  }
  const vid = /Video:[^\n]*?(\d{2,5})x(\d{2,5})/.exec(info);
  const fps = (/(\d+(?:\.\d+)?)\s*fps/.exec(info) || [])[1];
  return {
    duration: Math.round(duration * 1000) / 1000,
    width: vid ? +vid[1] : null, height: vid ? +vid[2] : null,
    fps: fps ? +fps : null, hasVideo: !!vid, hasAudio: /Audio:/.test(info)
  };
}

// ---------------- projet ----------------
function newProject(name = 'Montage', size = [1920, 1080], fps = 30) {
  return { version: 1, name, output: { width: size[0], height: size[1], fps }, clips: [], texts: [], nextId: 1 };
}
function load(file) {
  const p = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!p || !Array.isArray(p.clips)) throw new Error('projet invalide : ' + file);
  p.texts = p.texts || []; p.nextId = p.nextId || 1;
  return p;
}
function save(file, p) {
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(p, null, 2));
  fs.renameSync(tmp, file);
}
const newId = (p, prefix) => `${prefix}${p.nextId++}`;
const clipDur = c => (c.out - c.in) / c.speed;
const round3 = n => Math.round(n * 1000) / 1000;

function timeline(p) {
  let t = 0;
  const clips = p.clips.map((c, i) => {
    const d = clipDur(c), r = { index: i + 1, id: c.id, src: c.src, in: c.in, out: c.out, speed: c.speed, volume: c.volume, start: round3(t), end: round3(t + d), duration: round3(d) };
    t += d; return r;
  });
  return { clips, total: round3(t) };
}
const findClip = (p, id) => { const c = p.clips.find(x => x.id === id); if (!c) throw new Error(`clip inconnu : ${id} (ids : ${p.clips.map(x => x.id).join(', ') || 'aucun'})`); return c; };
const num = (v, name) => { const n = Number(v); if (!Number.isFinite(n)) throw new Error(`${name} doit être un nombre`); return n; };

// ---------------- import ----------------
// webm (sans durée, non « seekable ») -> mp4 propre dans <projet>/media pour un montage fiable
async function addClip(p, projectFile, src, opts = {}) {
  src = path.resolve(src);
  let info = await probe(src);
  if (!info.hasVideo) throw new Error("ce fichier n'a pas de vidéo : " + src);
  let use = src, origin;
  if (/\.webm$/i.test(src)) {
    const dir = path.join(path.dirname(path.resolve(projectFile)), 'media'); fs.mkdirSync(dir, { recursive: true });
    use = path.join(dir, path.basename(src, path.extname(src)) + '.mp4');
    if (!fs.existsSync(use)) {
      await run(['-y', '-hide_banner', '-i', src, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-r', String(p.output.fps), '-pix_fmt', 'yuv420p',
        ...(info.hasAudio ? ['-c:a', 'aac', '-b:a', '192k'] : ['-an']), '-movflags', '+faststart', use]);
    }
    origin = src; info = await probe(use);
  }
  const cin = opts.in != null ? num(opts.in, 'in') : 0;
  const cout = opts.out != null ? num(opts.out, 'out') : info.duration;
  if (cin < 0 || cout > info.duration + 0.01 || cout - cin < MIN_DUR) throw new Error(`in/out invalides (durée du fichier : ${info.duration} s)`);
  const clip = { id: newId(p, 'c'), src: use, ...(origin ? { origin } : {}), srcDuration: info.duration, hasAudio: info.hasAudio, in: cin, out: Math.min(cout, info.duration), speed: 1, volume: 1 };
  const at = opts.at != null ? Math.min(Math.max(1, Math.round(num(opts.at, 'at'))), p.clips.length + 1) - 1 : p.clips.length;
  p.clips.splice(at, 0, clip);
  return clip;
}

// ---------------- opérations (sans ffmpeg) ----------------
function split(p, at) {
  at = num(at, 'at');
  const tl = timeline(p);
  const c = tl.clips.find(x => at > x.start + MIN_DUR && at < x.end - MIN_DUR);
  if (!c) throw new Error(`rien à couper à ${at} s (durée totale ${tl.total} s ; une coupe ne peut pas tomber au bord d'un clip)`);
  const clip = findClip(p, c.id);
  const srcT = round3(clip.in + (at - c.start) * clip.speed);
  const second = { ...clip, id: newId(p, 'c'), in: srcT };
  clip.out = srcT;
  p.clips.splice(p.clips.indexOf(clip) + 1, 0, second);
  return { first: clip.id, second: second.id, at_source: srcT };
}
function trim(p, id, { in: i, out: o }) {
  const c = findClip(p, id);
  const ni = i != null ? num(i, 'in') : c.in, no = o != null ? num(o, 'out') : c.out;
  if (ni < 0 || no > (c.srcDuration || Infinity) + 0.01 || no - ni < MIN_DUR) throw new Error(`in/out invalides (le fichier dure ${c.srcDuration} s ; garde in < out)`);
  c.in = ni; c.out = no; return c;
}
function removeClip(p, id) { const c = findClip(p, id); p.clips.splice(p.clips.indexOf(c), 1); return c; }
function moveClip(p, id, to) {
  const c = findClip(p, id); const i = Math.min(Math.max(1, Math.round(num(to, 'to'))), p.clips.length) - 1;
  p.clips.splice(p.clips.indexOf(c), 1); p.clips.splice(i, 0, c); return c;
}
function setSpeed(p, id, v) { v = num(v, 'speed'); if (v < 0.25 || v > 8) throw new Error('vitesse entre 0.25 et 8'); const c = findClip(p, id); c.speed = v; return c; }
function setVolume(p, id, v) { v = num(v, 'volume'); if (v < 0 || v > 4) throw new Error('volume entre 0 (muet) et 4'); const c = findClip(p, id); c.volume = v; return c; }
function setOutput(p, { width, height, fps }) {
  if (width != null) p.output.width = Math.max(16, Math.round(num(width, 'width') / 2) * 2);
  if (height != null) p.output.height = Math.max(16, Math.round(num(height, 'height') / 2) * 2);
  if (fps != null) { const f = num(fps, 'fps'); if (f < 1 || f > 120) throw new Error('fps entre 1 et 120'); p.output.fps = f; }
  return p.output;
}
function addText(p, t) {
  const text = String(t.text || '').trim();
  if (!text) throw new Error('texte vide');
  const start = num(t.start ?? 0, 'start'), total = timeline(p).total;
  const end = num(t.end ?? total, 'end');
  if (end - start < MIN_DUR) throw new Error('end doit être > start');
  const item = { id: newId(p, 't'), text, start, end, x: String(t.x ?? '(w-text_w)/2'), y: String(t.y ?? 'h-text_h-80'), size: Math.round(num(t.size ?? 64, 'size')), color: String(t.color ?? 'white') };
  if (!/^[\w#]+$/.test(item.color)) throw new Error('couleur invalide (ex: white, yellow, #ff8800)');
  // x / y sont des expressions ffmpeg : on n'accepte que chiffres, w h text_w text_h et opérateurs simples
  for (const k of ['x', 'y']) if (!/^[\w\s+\-*/().]*$/.test(item[k])) throw new Error(`${k} invalide (nombre ou expression simple comme (w-text_w)/2)`);
  p.texts.push(item); return item;
}
function removeText(p, id) { const i = p.texts.findIndex(t => t.id === id); if (i < 0) throw new Error('texte inconnu : ' + id); return p.texts.splice(i, 1)[0]; }

// ---------------- rendu ----------------
// Capacités du ffmpeg réellement utilisé (version + filtres) : un ffmpeg « static » peut ne pas avoir drawtext.
let _info = null;
function runOut(args) {
  return new Promise(res => { const p = spawn(ffmpegPath(), args, { windowsHide: true }); let s = ''; p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d); p.on('close', () => res(s)); p.on('error', () => res('')); });
}
async function ffInfo() {
  const path_ = ffmpegPath();
  if (_info && _info.path === path_) return _info;
  const ver = await runOut(['-hide_banner', '-version']), flt = await runOut(['-hide_banner', '-filters']);
  const m = /version\s+n?(\d+)/.exec(ver);
  _info = { path: path_, major: m ? +m[1] : 99, filters: new Set([...flt.matchAll(/^\s*[T.][S.][C.]\s+(\S+)\s/gm)].map(x => x[1])) };
  return _info;
}

function findFont(p) {
  const c = [p.font, 'C:/Windows/Fonts/arialbd.ttf', 'C:/Windows/Fonts/arial.ttf', 'C:/Windows/Fonts/segoeui.ttf',
    '/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/TTF/DejaVuSans.ttf'];
  return c.find(f => f && fs.existsSync(f)) || null;
}
// Nom complet de la police (table 'name' du TTF/OTF) : libass choisit la police par son nom
function fontName(file) {
  try {
    const b = fs.readFileSync(file); let o = b.toString('latin1', 0, 4) === 'ttcf' ? b.readUInt32BE(12) : 0;
    const n = b.readUInt16BE(o + 4); let tab = null;
    for (let i = 0; i < n; i++) { const e = o + 12 + i * 16; if (b.toString('latin1', e, e + 4) === 'name') { tab = b.readUInt32BE(e + 8); break; } }
    if (tab == null) return null;
    const cnt = b.readUInt16BE(tab + 2), so = tab + b.readUInt16BE(tab + 4), got = {};
    for (let i = 0; i < cnt; i++) {
      const r = tab + 6 + i * 12, plat = b.readUInt16BE(r), id = b.readUInt16BE(r + 6), len = b.readUInt16BE(r + 8), off = so + b.readUInt16BE(r + 10);
      if (id !== 4 && id !== 1) continue;
      const str = plat === 3 || plat === 0 ? Buffer.from(b.subarray(off, off + len)).swap16().toString('utf16le') : b.toString('latin1', off, off + len);
      if (!got[id] || plat === 3) got[id] = str;
    }
    return got[4] || got[1] || null;
  } catch { return null; }
}
const fq = f => String(f).replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");   // chemin dans un filtre ffmpeg
const fitFilter = (w, h) => `scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:black,setsar=1`;
const atempoChain = s => { const f = []; while (s > 2) { f.push('atempo=2'); s /= 2; } while (s < 0.5) { f.push('atempo=0.5'); s *= 2; } f.push(`atempo=${round3(s)}`); return f.join(','); };

// --- texte via sous-titres ASS (libass), quand ce ffmpeg n'a pas drawtext ---
const ASS_COLORS = { white: 'FFFFFF', black: '000000', yellow: 'FFFF00', red: 'FF0000', green: '00FF00', blue: '0000FF', cyan: '00FFFF', magenta: 'FF00FF', orange: 'FFA500', gray: '808080', grey: '808080', pink: 'FFC0CB', purple: '800080' };
function assColor(c) {
  let hex = ASS_COLORS[String(c).toLowerCase()];
  if (!hex && /^#[0-9a-f]{6}$/i.test(c)) hex = c.slice(1);
  if (!hex) throw new Error(`couleur "${c}" non supportée avec ce ffmpeg (sans drawtext) : white, yellow, red, green, blue, cyan, magenta, orange, gray, pink, purple ou #rrggbb`);
  return `&H${hex.slice(4, 6)}${hex.slice(2, 4)}${hex.slice(0, 2)}&`;
}
function evalNum(expr, W, H) {
  const e = String(expr).replace(/text_w|text_h/g, '0').replace(/\bw\b/g, W).replace(/\bh\b/g, H);
  if (!/^[\d\s+\-*/().]+$/.test(e)) throw new Error(`expression "${expr}" non supportée avec ce ffmpeg (sans drawtext) : utilise un nombre, (w-text_w)/2, w-text_w-N, h-text_h-N ou (h-text_h)/2`);
  const v = Function(`"use strict";return (${e})`)();
  if (!Number.isFinite(v)) throw new Error(`expression "${expr}" invalide`);
  return Math.round(v);
}
function assPos(x, y, W, H) {
  x = String(x).replace(/\s/g, ''); y = String(y).replace(/\s/g, '');
  let hx = 'L', px, vy = 'T', py, m;
  if (x === '(w-text_w)/2') { hx = 'C'; px = Math.round(W / 2); }
  else if ((m = /^w-text_w-(\d+(?:\.\d+)?)$/.exec(x))) { hx = 'R'; px = Math.round(W - +m[1]); } else px = evalNum(x, W, H);
  if (y === '(h-text_h)/2') { vy = 'M'; py = Math.round(H / 2); }
  else if ((m = /^h-text_h-(\d+(?:\.\d+)?)$/.exec(y))) { vy = 'B'; py = Math.round(H - +m[1]); } else py = evalNum(y, W, H);
  return { an: { TL: 7, TC: 8, TR: 9, ML: 4, MC: 5, MR: 6, BL: 1, BC: 2, BR: 3 }[vy + hx], px, py };
}
const assTime = t => { const cs = Math.round(t * 100), h = Math.floor(cs / 360000), m = Math.floor(cs / 6000) % 60, s = Math.floor(cs / 100) % 60; return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`; };
function buildAss(texts, p, font, always) {
  const { width: W, height: H } = p.output, name = fontName(font) || path.basename(font, path.extname(font));
  const lines = texts.map(t => {
    const { an, px, py } = assPos(t.x, t.y, W, H);
    const txt = String(t.text).replace(/[{}]/g, c => (c === '{' ? '(' : ')')).replace(/\r?\n/g, '\\N');
    return `Dialogue: 0,${assTime(always ? 0 : t.start)},${assTime(always ? 36000 : t.end)},Default,,0,0,0,,{\\an${an}\\pos(${px},${py})\\fs${t.size}\\c${assColor(t.color)}\\bord3\\3c&H000000&}${txt}`;
  });
  return `[Script Info]\nScriptType: v4.00+\nPlayResX: ${W}\nPlayResY: ${H}\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Default,${name},48,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,3,0,2,10,10,10,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n${lines.join('\n')}\n`;
}

// Filtres de texte : drawtext si ce ffmpeg l'a, sinon ASS. at : instant (snapshot) -> seulement les textes actifs.
async function textFilters(p, tmpFiles, { at = null } = {}) {
  const texts = at == null ? p.texts : p.texts.filter(t => at >= t.start && at <= t.end);
  if (!texts.length) return [];
  const font = findFont(p);
  if (!font) throw new Error('aucune police trouvée pour le texte : ajoute "font": "chemin/vers/police.ttf" dans le projet');
  const info = await ffInfo(), forced = process.env.MONTAGE_TEXT_ENGINE;
  const engine = forced || (info.filters.has('drawtext') ? 'drawtext' : info.filters.has('ass') ? 'ass' : null);
  if (!engine || (engine === 'drawtext' && !info.filters.has('drawtext')) || (engine === 'ass' && !info.filters.has('ass')))
    throw new Error("ce ffmpeg ne sait pas incruster du texte (ni drawtext, ni ass) : installe un ffmpeg complet et indique-le dans FFMPEG_PATH");
  const stamp = `${process.pid}-${Date.now()}`;
  if (engine === 'ass') {
    const f = path.join(os.tmpdir(), `montage-${stamp}.ass`); fs.writeFileSync(f, buildAss(texts, p, font, at != null)); tmpFiles.push(f);
    return [`ass=filename='${fq(f)}':fontsdir='${fq(path.dirname(font))}'`];
  }
  return texts.map(t => {
    const f = path.join(os.tmpdir(), `montage-${stamp}-${t.id}.txt`); fs.writeFileSync(f, t.text); tmpFiles.push(f);   // texte lu depuis un fichier : aucun souci d'échappement
    return `drawtext=fontfile='${fq(font)}':textfile='${fq(f)}':expansion=none:fontsize=${t.size}:fontcolor=${t.color}:borderw=3:bordercolor=black:x=${t.x}:y=${t.y}` +
      (at == null ? `:enable='between(t,${t.start},${t.end})'` : '');
  });
}

async function buildGraph(p, tmpFiles) {
  const { width: W, height: H, fps } = p.output, parts = [], labels = [];
  p.clips.forEach((c, i) => {
    const d = clipDur(c);
    parts.push(`[${i}:v]trim=start=${c.in}:end=${c.out},setpts=(PTS-STARTPTS)/${c.speed},fps=${fps},${fitFilter(W, H)},format=yuv420p[v${i}]`);
    if (c.hasAudio) parts.push(`[${i}:a]atrim=start=${c.in}:end=${c.out},asetpts=PTS-STARTPTS,${atempoChain(c.speed)},volume=${c.volume},aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[a${i}]`);
    else parts.push(`anullsrc=channel_layout=stereo:sample_rate=48000,atrim=duration=${round3(d)},asetpts=PTS-STARTPTS[a${i}]`);
    labels.push(`[v${i}][a${i}]`);
  });
  const tf = await textFilters(p, tmpFiles);
  parts.push(`${labels.join('')}concat=n=${p.clips.length}:v=1:a=1[vc][aout]`);
  parts.push(tf.length ? `[vc]${tf.join(',')}[vout]` : `[vc]null[vout]`);
  return parts.join(';\n');
}

async function render(p, out, { onProgress } = {}) {
  if (!p.clips.length) throw new Error('timeline vide : ajoute au moins un clip');
  for (const c of p.clips) if (!fs.existsSync(c.src)) throw new Error('fichier source introuvable : ' + c.src);
  const total = timeline(p).total, tmp = [];
  try {
    const gf = path.join(os.tmpdir(), `montage-${process.pid}-${Date.now()}.filter`); tmp.push(gf);
    fs.writeFileSync(gf, await buildGraph(p, tmp));
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    const info = await ffInfo();    // ffmpeg >= 7 : -filter_complex_script est abandonné au profit de -/filter_complex
    const args = ['-y', '-hide_banner', ...p.clips.flatMap(c => ['-i', c.src]), info.major >= 7 ? '-/filter_complex' : '-filter_complex_script', gf, '-map', '[vout]', '-map', '[aout]',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out];
    await run(args, { onStderr: s => { const m = [...s.matchAll(/time=([\d:.]+)/g)].pop(); if (m && onProgress && total) onProgress(Math.min(1, hms(m[1]) / total)); } });
    onProgress && onProgress(1);
    return { file: path.resolve(out), duration: total, size_bytes: fs.statSync(out).size };
  } finally { tmp.forEach(f => { try { fs.unlinkSync(f); } catch {} }); }
}

// Image de la timeline à l'instant t (sans rendre toute la vidéo) : c'est ce que Claude « regarde ».
// Le texte est posé à la taille réelle de la sortie PUIS réduit : l'aperçu est fidèle à la vidéo finale.
async function snapshot(p, t, out, { width = 960 } = {}) {
  const tl = timeline(p);
  if (!tl.clips.length) throw new Error('timeline vide');
  t = Math.min(Math.max(0, num(t, 'at')), Math.max(0, tl.total - 0.04));
  const c = tl.clips.find(x => t >= x.start && t < x.end) || tl.clips[tl.clips.length - 1];
  const clip = findClip(p, c.id), srcT = clip.in + (t - c.start) * clip.speed, tmp = [];
  try {
    const vf = [fitFilter(p.output.width, p.output.height), ...(await textFilters(p, tmp, { at: t })), `scale=${width}:-2`].join(',');
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    await run(['-y', '-hide_banner', '-ss', String(srcT), '-i', clip.src, '-frames:v', '1', '-vf', vf, '-q:v', '3', out]);
    return { file: path.resolve(out), at: round3(t), clip: c.id };
  } finally { tmp.forEach(f => { try { fs.unlinkSync(f); } catch {} }); }
}

// Planche-contact : N images réparties sur toute la timeline, avec l'instant écrit dessus
async function sheet(p, out, { count = 12, cols = 4, width = 480 } = {}) {
  const tl = timeline(p);
  if (!tl.clips.length) throw new Error('timeline vide');
  count = Math.min(48, Math.max(1, Math.round(count))); cols = Math.min(count, Math.max(1, Math.round(cols)));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'montage-sheet-')); const times = [];
  try {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : (tl.total * i) / count + tl.total / count / 2;
      const f = path.join(dir, `s${String(i + 1).padStart(3, '0')}.jpg`);
      await snapshot(p, t, f, { width }); times.push(round3(t));
    }
    const rows = Math.ceil(count / cols);
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    await run(['-y', '-hide_banner', '-framerate', '1', '-i', path.join(dir, 's%03d.jpg'), '-vf', `tile=${cols}x${rows}:padding=4:color=black`, '-frames:v', '1', '-q:v', '3', out]);
    return { file: path.resolve(out), times, cols, rows };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

module.exports = { ffInfo, probe, newProject, load, save, timeline, addClip, split, trim, removeClip, moveClip, setSpeed, setVolume, setOutput, addText, removeText, render, snapshot, sheet, ffmpegPath, findFont, clipDur };
