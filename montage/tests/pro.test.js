// Transitions, fondus, annuler/rétablir, qualités d'export — avec de vraies vidéos et le vrai ffmpeg.
const assert = require('assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const E = require('../engine');
const CLI = path.join(__dirname, '..', 'cli.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'montage-pro-'));
const P = path.join(dir, 'p.json');
const ff = args => spawnSync(E.ffmpegPath(), ['-y', '-hide_banner', '-loglevel', 'error', ...args], { encoding: 'utf8' });
const cli = (...a) => { const r = spawnSync('node', [CLI, ...a, '--project', P], { encoding: 'utf8' }); try { return JSON.parse(r.stdout); } catch { return { ok: false, error: 'sortie non JSON: ' + r.stdout + r.stderr }; } };
const near = (a, b, tol, msg) => assert(Math.abs(a - b) <= tol, `${msg}: ${a} != ${b} (±${tol})`);
const grab = (video, t, png) => { assert.equal(ff(['-ss', String(t), '-i', video, '-frames:v', '1', png]).status, 0, 'extraction image'); return png; };
// similarité structurelle (1 = identique) entre deux images, ramenées à la même taille
const ssim = (a, b) => { const r = spawnSync(E.ffmpegPath(), ['-hide_banner', '-i', a, '-i', b, '-lavfi', '[0:v]scale=320:180[x];[1:v]scale=320:180[y];[x][y]ssim', '-f', 'null', '-'], { encoding: 'utf8' }); return +/All:([\d.]+)/.exec(r.stderr)[1]; };
const luma = png => { const r = spawnSync(E.ffmpegPath(), ['-v', 'error', '-i', png, '-vf', 'scale=1:1,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1024 }); return r.stdout[0]; };
const fresh = () => { fs.rmSync(P, { force: true }); E.resetHistory(P); assert(cli('new', '--size', '640x360', '--fps', '25').ok); };

(async () => {
  const A = path.join(dir, 'a.mp4'), B = path.join(dir, 'b.mp4'), C = path.join(dir, 'c.mp4');
  assert.equal(ff(['-f', 'lavfi', '-i', 'testsrc=duration=3:size=640x360:rate=25', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=3', '-c:v', 'libx264', '-c:a', 'aac', '-pix_fmt', 'yuv420p', A]).status, 0);
  assert.equal(ff(['-f', 'lavfi', '-i', 'smptebars=duration=4:size=640x360:rate=25', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', B]).status, 0);   // sans audio
  assert.equal(ff(['-f', 'lavfi', '-i', 'testsrc2=duration=3:size=640x360:rate=25', '-f', 'lavfi', '-i', 'sine=frequency=660:duration=3', '-c:v', 'libx264', '-c:a', 'aac', '-pix_fmt', 'yuv420p', C]).status, 0);

  // ===== erreurs de saisie =====
  fresh(); assert(cli('add', A, B).ok);
  assert(!cli('transition', 'c1', 'fade').ok, 'pas de transition d\'entrée sur le 1er clip');
  assert(!cli('transition', 'c2', 'nimportequoi').ok, 'type inconnu');
  assert(!cli('transition', 'c2', 'fade', '--duration', '99').ok && !cli('transition', 'c2', 'fade', '--duration', '0').ok, 'durée hors bornes');
  assert(cli('transitions').transitions.includes('wipeleft'));

  // ===== transition simple : durée, son, image réelle =====
  for (const type of ['fade', 'wipeleft', 'slideleft']) {
    fresh(); cli('add', A, B);
    let r = cli('transition', 'c2', type, '--duration', '1'); assert(r.ok, JSON.stringify(r)); assert.equal(r.total_duration, 6);
    let info = cli('info'); near(info.clips[1].start, 2, 0.01, 'le clip 2 commence 1 s avant la fin du clip 1'); near(info.total, 6, 0.01, 'total = 3 + 4 - 1');
    const OUT = path.join(dir, `t-${type}.mp4`); r = cli('render', OUT); assert(r.ok, JSON.stringify(r));
    const po = await E.probe(OUT); near(po.duration, 6, 0.2, `durée exportée (${type})`); assert(po.hasAudio, 'piste audio présente');
    // au milieu de la transition (t=2.5) l'image EXPORTÉE doit ressembler à l'image de CONTRÔLE (même mélange)
    const snap = cli('snapshot', '--at', '2.5', '--out', path.join(dir, 'sn-' + type)).snapshots[0]; assert.equal(snap.transition, type);
    const s = ssim(grab(OUT, 2.5, path.join(dir, `e-${type}.png`)), snap.file); assert(s > 0.9, `${type}: export vs contrôle ssim=${s}`);
    // et ce n'est PAS une simple coupure : différent de l'image du clip A seule
    const pure = cli('snapshot', '--at', '1.0', '--out', path.join(dir, 'pure-' + type)).snapshots[0];
    assert(ssim(grab(OUT, 2.5, path.join(dir, `e2-${type}.png`)), pure.file) < 0.97, `${type}: l'image de transition doit différer du clip A`);
    // hors transition : image nette du clip B
    const post = cli('snapshot', '--at', '4.5', '--out', path.join(dir, 'post-' + type)).snapshots[0];
    assert(ssim(grab(OUT, 4.5, path.join(dir, `e3-${type}.png`)), post.file) > 0.9, `${type}: après la transition`);
  }

  // ===== 3 transitions/coupes mélangées sur 4 clips =====
  fresh(); cli('add', A, B, C, A);                       // 3 + 4 + 3 + 3 = 13
  assert(cli('transition', 'c2', 'fade', '--duration', '1').ok);    // A->B : -1
  /* c3 : coupe franche */                               // B->C : cut
  assert(cli('transition', 'c4', 'dissolve', '--duration', '0.5').ok);   // C->A : -0.5
  let info = cli('info'); near(info.total, 13 - 1 - 0.5, 0.01, 'total avec 2 transitions + 1 coupe');
  near(info.clips[2].start, 6, 0.01, 'coupe franche : le clip 3 commence quand le 2 finit'); near(info.clips[3].start, 8.5, 0.01, 'clip 4');
  let OUT = path.join(dir, 'mix.mp4'); let r = cli('render', OUT); assert(r.ok, JSON.stringify(r));
  const pm = await E.probe(OUT); near(pm.duration, 11.5, 0.25, 'durée du montage mixte'); assert(pm.hasAudio);

  // ===== durée trop grande : réduite, jamais d'échec =====
  r = cli('transition', 'c4', 'fade', '--duration', '5'); assert(r.ok && r.warning, 'avertissement de réduction : ' + JSON.stringify(r)); assert(r.transition.duration < 3);
  r = cli('render', path.join(dir, 'clamp.mp4')); assert(r.ok, JSON.stringify(r)); near((await E.probe(r.file)).duration, cli('info').total, 0.25, 'durée après réduction');
  // trim qui rend la transition impossible -> réduction silencieuse, export OK
  assert(cli('trim', 'c4', '--in', '2.5').ok); r = cli('render', path.join(dir, 'clamp2.mp4')); assert(r.ok, JSON.stringify(r)); near((await E.probe(r.file)).duration, cli('info').total, 0.25, 'durée après trim');

  // ===== split : la 2e moitié n'hérite pas de la transition =====
  fresh(); cli('add', A, B); cli('transition', 'c2', 'fade', '--duration', '1');
  assert(cli('split', '--at', '4.0').ok);               // coupe le clip 2 (commence à 2.0)
  info = cli('info'); assert.equal(info.clips.length, 3); assert(info.clips[1].transition_in, 'la 1re moitié garde sa transition'); assert.equal(info.clips[2].transition_in, null, 'la 2e moitié n\'en a pas');
  near(info.total, 6, 0.01, 'durée inchangée par la coupe');
  assert(cli('remove', 'c1').ok); info = cli('info'); assert.equal(info.clips[0].transition_in, null, 'le premier clip n\'a jamais de transition d\'entrée');

  // ===== suppression d'une transition =====
  fresh(); cli('add', A, B); cli('transition', 'c2', 'fade', '--duration', '1'); assert(cli('transition', 'c2', 'none').ok); near(cli('info').total, 7, 0.01, 'retour à une coupe franche');

  // ===== fondus par clip =====
  fresh(); cli('add', A);
  assert(!cli('fade', 'c1', '--in', '2', '--out', '2').ok, 'fondus plus longs que le clip refusés');
  const plain = path.join(dir, 'plain.mp4'); cli('render', plain);
  assert(cli('fade', 'c1', '--in', '1', '--out', '1').ok);
  const faded = path.join(dir, 'faded.mp4'); assert(cli('render', faded).ok);
  const l0 = luma(grab(faded, 0.02, path.join(dir, 'f0.png'))), l1 = luma(grab(faded, 1.5, path.join(dir, 'f1.png'))), l2 = luma(grab(faded, 2.96, path.join(dir, 'f2.png')));
  const lp = luma(grab(plain, 0.02, path.join(dir, 'p0.png')));
  assert(l0 < 25 && lp > 50, `fondu d'entrée : noir au début (${l0}) alors que sans fondu ${lp}`); assert(l1 > 50, `milieu normal (${l1})`); assert(l2 < 40, `fondu de sortie : sombre à la fin (${l2})`);
  const sf = cli('snapshot', '--at', '0.02', '--out', path.join(dir, 'sf')).snapshots[0]; // l'image de contrôle montre le noir ?
  // (les images de contrôle ne rendent pas les fondus : elles montrent le clip tel quel — documenté)
  assert(fs.existsSync(sf.file));
  // le fondu d'entrée ne doit pas rester sur la 2e moitié après un split
  assert(cli('split', '--at', '1.5').ok); info = cli('info'); assert.equal(info.clips[1].fade_in, 0); assert.equal(info.clips[0].fade_out, 0); assert.equal(info.clips[0].fade_in, 1); assert.equal(info.clips[1].fade_out, 1);

  // ===== qualités =====
  fresh(); cli('add', A, B); const d = path.join(dir, 'q-draft.mp4'), h = path.join(dir, 'q-high.mp4');
  assert(cli('render', d, '--quality', 'draft').ok); assert(cli('render', h, '--quality', 'high').ok);
  assert(fs.statSync(d).size < fs.statSync(h).size, 'draft plus léger que high'); near((await E.probe(d)).duration, (await E.probe(h)).duration, 0.1, 'même durée');
  assert(!cli('render', path.join(dir, 'x.mp4'), '--quality', 'ultra').ok, 'qualité inconnue');

  // ===== annuler / rétablir =====
  fresh(); assert(!cli('undo').ok, 'rien à annuler sur un projet neuf');
  cli('add', A); cli('add', B); cli('speed', 'c2', '2'); near(cli('info').total, 5, 0.01, 'avant annulation');
  let u = cli('undo'); assert(u.ok && u.can_redo === 1); near(u.total_duration, 7, 0.01, 'undo speed'); assert.equal(cli('info').clips[1].speed, 1);
  u = cli('undo'); assert.equal(u.clips, 1, 'undo add'); u = cli('redo'); assert.equal(u.clips, 2, 'redo add');
  cli('volume', 'c1', '0.5'); assert(!cli('redo').ok, 'une nouvelle action vide la pile de rétablissement'); assert(cli('undo').ok);
  assert.equal(cli('info').clips[0].volume, 1, 'volume annulé');
  // plusieurs niveaux : 5 actions -> 5 undo -> projet vide
  fresh(); for (const f of [A, B, C]) cli('add', f); cli('speed', 'c1', '2'); cli('text', 'x', '--start', '0', '--end', '1');
  for (let i = 0; i < 5; i++) assert(cli('undo').ok, 'undo ' + i); assert.equal(cli('info').clips.length, 0); assert(!cli('undo').ok);
  for (let i = 0; i < 5; i++) assert(cli('redo').ok); assert.equal(cli('info').clips.length, 3); assert.equal(cli('info').texts.length, 1);

  // ===== ancien projet (sans champs transition/fondu) toujours lisible =====
  fresh(); cli('add', A); const raw = JSON.parse(fs.readFileSync(P)); delete raw.clips[0].fadeIn; delete raw.clips[0].fadeOut; delete raw.clips[0].transition; fs.writeFileSync(P, JSON.stringify(raw));
  assert(cli('info').ok); assert(cli('render', path.join(dir, 'old.mp4')).ok);

  console.log('PRO TESTS OK');
  fs.rmSync(dir, { recursive: true, force: true });
})().catch(e => { console.error('FAIL', e.stack || e); console.error('dossier :', dir); process.exit(1); });
