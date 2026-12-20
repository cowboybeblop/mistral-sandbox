// Stockage des images pour Claude (sans dépendance Electron -> testable seul)
// Dossier de base :
//   README_CLAUDE.md   mode d'emploi pour Claude
//   latest.jpg         toujours la dernière image
//   frames.json        index des images de la session en cours (+ notes de l'utilisateur)
//   session-<date>/frame-0001.jpg ...
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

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

## Contrôle de l'app (seulement si "Autoriser Claude à enregistrer" est coché dans l'app)
Lis \`control.json\` (url + token), puis, depuis un terminal (curl) :

- État :            \`curl -s URL/status\`
- Démarrer :        \`curl -s -X POST "URL/record/start?seconds=30&every=2&token=TOKEN"\`
- Arrêter :         \`curl -s -X POST "URL/record/stop?token=TOKEN"\`  (renvoie le chemin de la vidéo)
- Image + message : \`curl -s -X POST "URL/capture?note=ton+message&token=TOKEN"\`

Pendant un enregistrement, une image est ajoutée à frames.json toutes les \`every\` secondes (reason "video") :
c'est ainsi que tu "regardes" la vidéo. Le fichier vidéo (.webm) est dans \`videos/\`.
Durée max 600 s (60 s par défaut). N'enregistre que si l'utilisateur te l'a demandé ou si c'est nécessaire à sa demande.
`;

function atomicWrite(file, data) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

function createStore() {
  let base = null, session = null, server = null, port = 8787, token = null, control = false, handler = null;

  const writeIndex = () => atomicWrite(path.join(base, 'frames.json'), JSON.stringify({
    session: path.basename(session.dir),
    started: session.started,
    total_captured: session.n,
    kept: session.frames.length,
    latest: 'latest.jpg',
    frames: session.frames
  }, null, 2));

  const writeControl = () => {
    if (!server || !base) return;
    atomicWrite(path.join(base, 'control.json'), JSON.stringify({
      url: `http://127.0.0.1:${port}`, token, control_enabled: control,
      note: "Voir README_CLAUDE.md, section 'Contrôle de l'app'"
    }, null, 2));
  };
  const send = (res, code, obj) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(obj));
  };

  const store = {
    getBase: () => base,
    setControl(on) { control = !!on; writeControl(); },
    setCommandHandler(fn) { handler = fn; },
    listVideos() {
      try { return fs.readdirSync(path.join(base, 'videos')).filter(f => f.endsWith('.webm')).map(f => 'videos/' + f); } catch { return []; }
    },
    saveVideo(buf) {
      const dir = path.join(base, 'videos'); fs.mkdirSync(dir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const file = path.join(dir, `record-${stamp}.webm`);
      fs.writeFileSync(file, buf);
      return { file: 'videos/' + path.basename(file), path: file };
    },
    setBase(b) {
      base = b; session = null;
      fs.mkdirSync(base, { recursive: true });
      atomicWrite(path.join(base, 'README_CLAUDE.md'), README);
      writeControl();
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
    startServer(p = 8787) {
      return new Promise(resolve => {
        port = p;
        if (server) return resolve({ ok: true, url: `http://127.0.0.1:${port}` });
        token = crypto.randomBytes(16).toString('hex');
        const s = http.createServer(async (req, res) => {
          // anti DNS-rebinding : seul 127.0.0.1 / localhost est accepté comme hôte
          const host = req.headers.host || '';
          if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) { res.writeHead(403); return res.end('bad host'); }
          let url, u;
          try { url = new URL(req.url, 'http://x'); u = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end('bad url'); }

          if (req.method === 'POST') {
            if (!control) return send(res, 403, { ok: false, error: "contrôle désactivé : l'utilisateur doit cocher 'Autoriser Claude à enregistrer' dans l'app" });
            const tk = req.headers['x-token'] || url.searchParams.get('token');
            if (tk !== token) return send(res, 401, { ok: false, error: 'token invalide (voir control.json)' });
            if (!handler) return send(res, 503, { ok: false, error: 'app non prête' });
            const q = url.searchParams;
            const cmds = {
              '/record/start': { action: 'start', seconds: Math.min(600, Math.max(1, +q.get('seconds') || 60)), every: Math.min(60, Math.max(1, +q.get('every') || 2)) },
              '/record/stop': { action: 'stop' },
              '/capture': { action: 'capture', note: (q.get('note') || '').slice(0, 500) }
            };
            if (!cmds[u]) return send(res, 404, { ok: false, error: 'commande inconnue' });
            return send(res, 200, await handler(cmds[u]));
          }
          if (u === '/status') {
            const st = handler ? await handler({ action: 'status' }) : {};
            return send(res, 200, { ...st, control_enabled: control, videos: store.listVideos() });
          }
          let file = null, type = 'application/octet-stream';
          if (u === '/latest.jpg') { file = path.join(base, 'latest.jpg'); type = 'image/jpeg'; }
          else if (u === '/frames.json') { file = path.join(base, 'frames.json'); type = 'application/json'; }
          else if (/^\/frames\/session-[\w-]+\/frame-\d+\.jpg$/.test(u)) { file = path.join(base, u.slice(8)); type = 'image/jpeg'; }
          else if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('Roblox Capture: /latest.jpg /frames.json /status\n'); }
          if (!file || !fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
          res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
          fs.createReadStream(file).pipe(res);
        });
        s.on('error', e => resolve({ ok: false, error: e.message }));
        s.listen(port, '127.0.0.1', () => { server = s; writeControl(); resolve({ ok: true, url: `http://127.0.0.1:${port}` }); });
      });
    },
    stopServer() {
      if (server) { server.close(); server = null; }
      try { fs.unlinkSync(path.join(base, 'control.json')); } catch {}
    }
  };
  return store;
}

module.exports = { createStore };
