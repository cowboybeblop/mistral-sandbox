// animer.js — images puis MP4/GIF des mouvements d'une armure (ffmpeg requis pour la vidéo).
//   node animer.js <armure.js> <sortie sans extension> [durée s=6] [images=72] [zoom=1] [az départ=30] [az fin=-20]
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { mannequin, OS } = require('./kit.js');
const { scene } = require('./apercu.js');
const [, , fichier, sortie, dureeS = '6', nS = '72', zoomS = '1', az0 = '30', az1 = '-20'] = process.argv;
const { A } = require(path.resolve(fichier)).construire();
const dos = sortie + '_images';
fs.rmSync(dos, { recursive: true, force: true }); fs.mkdirSync(dos, { recursive: true });
let ymax = 0;
for (const p of A.pieces) ymax = Math.max(ymax, p.p[1] + OS[p.os].pos[1] + 3);
const N = +nS, Z = +zoomS, cible = [0, Math.max(2.75, ymax * 0.45), 0];
for (let k = 0; k < N; k++) {
  const s = scene(A, k / N * +dureeS);
  const az = +az0 + (+az1 - +az0) * k / N;
  const sc = path.join(dos, 'scene.json');
  fs.writeFileSync(sc, JSON.stringify({ parts: [...s.parts, ...mannequin()], lumieres: s.lumieres, fov: 30, colonnes: 1, bloom: 0.5, seuil: 1.25, ombre: 8 * Z, solR: 14 * Z, vues: [{ az, el: 12, dist: 15 * Z, cible }] }));
  execFileSync('node', [path.join(__dirname, 'render.js'), sc, path.join(dos, `f${String(k).padStart(3, '0')}.png`), '1280', '720'], { stdio: 'ignore' });
}
fs.rmSync(path.join(dos, 'scene.json'));
try {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '12', '-i', path.join(dos, 'f%03d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', sortie + '.mp4']);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '12', '-i', path.join(dos, 'f%03d.png'), '-vf', 'scale=720:-1:flags=lanczos,split[x][y];[x]palettegen=max_colors=160[p];[y][p]paletteuse=dither=bayer', '-loop', '0', sortie + '.gif']);
  console.log('ok', sortie + '.mp4', sortie + '.gif');
} catch (e) { console.log('images dans', dos, '(ffmpeg absent : pas de vidéo)'); }
