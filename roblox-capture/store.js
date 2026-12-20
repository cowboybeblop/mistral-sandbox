// Stockage d'UN canal (un agent = un dossier). Sans dépendance Electron -> testable seul.
//   latest.jpg, frames.json, session-*/frame-XXXX.jpg, videos/*.webm
const fs = require('fs');
const path = require('path');

function atomicWrite(file, data) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

function createStore() {
  let base = null, session = null;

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
    setBase(b) { base = b; session = null; fs.mkdirSync(base, { recursive: true }); },
    writeFile(name, text) { atomicWrite(path.join(base, name), text); },
    removeFile(name) { try { fs.unlinkSync(path.join(base, name)); } catch {} },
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
        note: String(note).trim(), reason
      });
      // Au-delà de la limite : on supprime d'abord les images SANS message de l'utilisateur
      while (session.frames.length > max) {
        let i = session.frames.findIndex(f => !f.note);
        if (i < 0 || i === session.frames.length - 1) i = 0;
        const [old] = session.frames.splice(i, 1);
        try { fs.unlinkSync(path.join(base, old.file)); } catch {}
      }
      writeIndex();
      return { count: session.n, kept: session.frames.length, file: session.frames[session.frames.length - 1].file };
    },
    listVideos() {
      try { return fs.readdirSync(path.join(base, 'videos')).filter(f => f.endsWith('.webm')).map(f => 'videos/' + f); } catch { return []; }
    },
    saveVideo(buf) {
      const dir = path.join(base, 'videos'); fs.mkdirSync(dir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const file = path.join(dir, `record-${stamp}.webm`);
      fs.writeFileSync(file, buf);
      return { file: 'videos/' + path.basename(file), path: file };
    }
  };
  return store;
}

module.exports = { createStore, atomicWrite };
