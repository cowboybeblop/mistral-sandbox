// Stockage des images pour Claude (sans dépendance Electron -> testable seul)
// Dossier de base :
//   README_CLAUDE.md   mode d'emploi pour Claude
//   latest.jpg         toujours la dernière image
//   frames.json        index des images de la session en cours (+ notes de l'utilisateur)
//   session-<date>/frame-0001.jpg ...
const fs = require('fs');
const path = require('path');
const http = require('http');

const README = `# Capture Roblox -> Claude

Ce dossier est alimenté en direct par l'app "Roblox Capture".

- \`latest.jpg\` : la dernière image de la zone de jeu. Lis-la en premier.
- \`frames.json\` : index de la session en cours. Les images sont dans l'ordre chronologique
  (la plus récente est la dernière). Le champ \`note\` est un message écrit par l'utilisateur
  pour Claude à cet instant précis : c'est sa demande, à traiter en priorité.
  \`reason\` vaut "auto" (capture périodique), "manuel" (touche F9 / bouton) ou "note".
- \`session-*/frame-XXXX.jpg\` : les images elles-mêmes (chemin relatif dans frames.json).

Pour suivre l'évolution : compare les 2-3 dernières images de frames.json.
Si le serveur local est activé : http://127.0.0.1:<port>/latest.jpg et /frames.json.
Les images sont en JPEG, largeur max 1600 px.
`;

function atomicWrite(file, data) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

function createStore() {
  let base = null, session = null, server = null;

  const writeIndex = () => atomicWrite(path.join(base, 'frames.json'), JSON.stringify({
    session: path.basename(session.dir),
    started: session.started,
    total_captured: session.n,
    kept: session.frames.length,
    latest: 'latest.jpg',
    frames: session.frames
  }, null, 2));

  const store = {
    getBase: () => base,
    setBase(b) {
      base = b; session = null;
      fs.mkdirSync(base, { recursive: true });
      atomicWrite(path.join(base, 'README_CLAUDE.md'), README);
    },
    newSession() {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const dir = path.join(base, 'session-' + stamp);
      fs.mkdirSync(dir, { recursive: true });
      session = { dir, n: 0, frames: [], started: new Date().toISOString() };
      writeIndex();
      return dir;
    },
    addFrame(buf, note = '', reason = 'manuel', max = 200) {
      if (!session) store.newSession();
      session.n++;
      const name = `frame-${String(session.n).padStart(4, '0')}.jpg`;
      fs.writeFileSync(path.join(session.dir, name), buf);
      atomicWrite(path.join(base, 'latest.jpg'), buf);
      session.frames.push({
        file: `${path.basename(session.dir)}/${name}`,
        time: new Date().toISOString(),
        note: note.trim(), reason
      });
      // On garde les images annotées en priorité quand on dépasse la limite
      while (session.frames.length > max) {
        let i = session.frames.findIndex(f => !f.note);
        if (i < 0 || i === session.frames.length - 1) i = 0;
        const [old] = session.frames.splice(i, 1);
        try { fs.unlinkSync(path.join(base, old.file)); } catch {}
      }
      writeIndex();
      return { count: session.n, kept: session.frames.length, file: session.frames[session.frames.length - 1].file };
    },
    startServer(port = 8787) {
      return new Promise(resolve => {
        if (server) return resolve({ ok: true, url: `http://127.0.0.1:${port}` });
        const s = http.createServer((req, res) => {
          let u; try { u = decodeURIComponent(req.url.split('?')[0]); } catch { u = ''; }
          let file = null, type = 'application/octet-stream';
          if (u === '/latest.jpg') { file = path.join(base, 'latest.jpg'); type = 'image/jpeg'; }
          else if (u === '/frames.json') { file = path.join(base, 'frames.json'); type = 'application/json'; }
          else if (/^\/frames\/session-[\w-]+\/frame-\d+\.jpg$/.test(u)) { file = path.join(base, u.slice(8)); type = 'image/jpeg'; }
          else if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('Roblox Capture: /latest.jpg /frames.json\n'); }
          if (!file || !fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
          res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
          fs.createReadStream(file).pipe(res);
        });
        s.on('error', e => resolve({ ok: false, error: e.message }));
        s.listen(port, '127.0.0.1', () => { server = s; resolve({ ok: true, url: `http://127.0.0.1:${port}` }); });
      });
    },
    stopServer() { if (server) { server.close(); server = null; } }
  };
  return store;
}

module.exports = { createStore };
