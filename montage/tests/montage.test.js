const assert = require('assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const E = require('../engine');
const CLI = path.join(__dirname, '..', 'cli.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'montage-test-'));
const ff = args => spawnSync(E.ffmpegPath(), ['-y', '-hide_banner', '-loglevel', 'error', ...args], { encoding: 'utf8' });
const cli = (...a) => { const r = spawnSync('node', [CLI, ...a, '--project', path.join(dir, 'p.json')], { encoding: 'utf8' }); let j; try { j = JSON.parse(r.stdout); } catch { j = { ok: false, error: 'sortie non JSON: ' + r.stdout + r.stderr }; } return j; };
const near = (a, b, tol, msg) => assert(Math.abs(a - b) <= tol, `${msg}: ${a} != ${b} (±${tol})`);

(async () => {
  // --- médias de test ---
  const A = path.join(dir, 'a.mp4'), B = path.join(dir, 'b.mp4'), W = path.join(dir, 'capture.webm');
  assert.equal(ff(['-f', 'lavfi', '-i', 'testsrc=duration=3:size=640x360:rate=25', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=3', '-c:v', 'libx264', '-c:a', 'aac', '-pix_fmt', 'yuv420p', A]).status, 0);
  assert.equal(ff(['-f', 'lavfi', '-i', 'smptebars=duration=4:size=320x240:rate=30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', B]).status, 0);   // sans audio, autre taille
  // .webm "comme MediaRecorder" : écrit dans un pipe => aucune durée dans l'en-tête
  const wr = spawnSync(E.ffmpegPath(), ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc2=duration=2:size=800x600:rate=30', '-f', 'lavfi', '-i', 'sine=frequency=300:duration=2', '-c:v', 'libvpx-vp9', '-deadline', 'realtime', '-c:a', 'libopus', '-f', 'webm', 'pipe:1'], { maxBuffer: 1 << 26 });
  fs.writeFileSync(W, wr.stdout); assert(fs.statSync(W).size > 1000);

  // --- probe ---
  const pa = await E.probe(A); near(pa.duration, 3, 0.15, 'durée a'); assert(pa.hasAudio && pa.width === 640);
  const pb = await E.probe(B); assert(!pb.hasAudio);
  const pw = await E.probe(W); near(pw.duration, 2, 0.3, 'durée webm sans en-tête (mesurée par décodage)');

  // --- projet via la CLI ---
  assert(cli('new', '--size', '640x360', '--fps', '25').ok);
  let r = cli('add', A, B); assert(r.ok && r.clips === 2, JSON.stringify(r)); near(r.total_duration, 7, 0.3, 'total après add');
  r = cli('split', '--at', '1.5'); assert(r.ok, JSON.stringify(r)); assert.equal(r.clips, 3);
  assert(!cli('split', '--at', '0').ok, 'coupe au bord refusée');
  assert(!cli('split', '--at', '99').ok, 'coupe hors timeline refusée');
  let info = cli('info'); assert.deepEqual(info.clips.map(c => c.id), ['c1', 'c3', 'c2']);
  assert(cli('speed', 'c2', '2').ok); near(cli('info').total, 1.5 + 1.5 + 2, 0.3, 'total après vitesse x2 sur b');
  assert(!cli('speed', 'c2', '50').ok && !cli('trim', 'c1', '--in', '5').ok && !cli('trim', 'cX', '--in', '1').ok);
  assert(cli('trim', 'c3', '--in', '2').ok); near(cli('info').total, 1.5 + 1 + 2, 0.3, 'total après trim');
  assert(cli('move', 'c2', '--to', '1').ok); assert.equal(cli('info').clips[0].id, 'c2');
  assert(cli('volume', 'c1', '0.5').ok);
  r = cli('text', "L'été : 100% \"fou\"", '--start', '0.5', '--end', '2', '--size', '40', '--color', 'yellow'); assert(r.ok, JSON.stringify(r)); const TID = r.text.id;   // caractères piégés
  assert(!cli('text', 'x', '--x', 'w;rm -rf').ok, 'expression piégée refusée');
  assert(!cli('text', 'x', '--color', 'red:enable').ok, 'couleur piégée refusée');
  assert(cli('add', W, '--at', '1').ok);       // import webm -> mp4 dans media/
  info = cli('info'); assert.equal(info.clips[0].src.endsWith('capture.mp4'), true); assert(fs.existsSync(path.join(dir, 'media', 'capture.mp4')));
  const expected = info.total;

  // --- rendu : durée, taille, audio, image ---
  const OUT = path.join(dir, 'out', 'final.mp4');
  r = cli('render', OUT); assert(r.ok, JSON.stringify(r)); assert(fs.existsSync(OUT));
  const po = await E.probe(OUT); near(po.duration, expected, 0.35, 'durée du rendu'); assert(po.hasAudio && po.width === 640 && po.height === 360);
  // --- ce que Claude regarde ---
  r = cli('snapshot', '--at', '0.2,1.0,2.5'); assert(r.ok && r.snapshots.length === 3, JSON.stringify(r)); r.snapshots.forEach(s => assert(fs.statSync(s.file).size > 1000));
  r = cli('sheet', '--count', '6', '--cols', '3'); assert(r.ok && r.rows === 2, JSON.stringify(r)); assert(fs.statSync(r.file).size > 3000);
  // le texte est bien incrusté : l'image à t=1 (texte actif) diffère de la même image sans texte
  const withText = fs.readFileSync(cli('snapshot', '--at', '1.0', '--out', path.join(dir, 's1')).snapshots[0].file);
  assert(cli('untext', TID).ok); assert(!cli('untext', TID).ok, 'untext deux fois refusé'); const noText = fs.readFileSync(cli('snapshot', '--at', '1.0', '--out', path.join(dir, 's2')).snapshots[0].file);
  assert(!withText.equals(noText), 'le texte doit changer l\'image');
  // même chose dans la vidéo EXPORTÉE (chemin différent : enable=between + textfile) : OUT a été rendu avec le texte, OUT2 sans
  const OUT2 = path.join(dir, 'out', 'sans-texte.mp4'); assert(cli('render', OUT2).ok);
  const frame = (f, t) => { const o = path.join(dir, `f-${path.basename(f)}-${t}.png`); assert.equal(ff(['-ss', String(t), '-i', f, '-frames:v', '1', o]).status, 0); return fs.readFileSync(o); };
  assert(!frame(OUT, 1.0).equals(frame(OUT2, 1.0)), 'le texte doit être visible dans la vidéo exportée à t=1.0');
  assert(frame(OUT, 3.0).equals(frame(OUT2, 3.0)), "hors de [0.5 ; 2] s le texte ne doit PAS apparaître");
  assert(cli('output', '--size', '320x180', '--fps', '10').ok);
  const bad = spawnSync('node', [CLI, 'info', '--project', path.join(dir, 'nope.json')], { encoding: 'utf8' });
  assert.equal(bad.status, 1); assert.equal(JSON.parse(bad.stdout).ok, false, 'projet absent -> erreur JSON + code 1');
  console.log('MONTAGE TESTS OK', JSON.stringify({ total: expected, rendu: po.duration }));
  fs.rmSync(dir, { recursive: true, force: true });
})().catch(e => { console.error('FAIL', e.stack || e); console.error('dossier de test :', dir); process.exit(1); });
