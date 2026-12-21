const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const E = require('./engine');

let win = null, file = null, watcher = null, timer = null, selfUntil = 0;
const markOwn = () => { selfUntil = Date.now() + 600; };   // nos propres écritures ne sont pas signalées comme « externes »
const arg = k => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : null; };
const cfgFile = () => path.join(app.getPath('userData'), 'config.json');
const loadCfg = () => { try { return JSON.parse(fs.readFileSync(cfgFile())); } catch { return {}; } };
const saveCfg = c => { try { fs.writeFileSync(cfgFile(), JSON.stringify(c)); } catch {} };

const state = () => { const project = E.load(file); return { file, project, timeline: E.timeline(project), transitions: E.TRANSITIONS }; };

// Quand Claude (ou toi) modifie le fichier projet, la fenêtre se met à jour toute seule.
function watch() {
  if (watcher) watcher.close();
  const base = path.basename(file);
  watcher = fs.watch(path.dirname(file), (_ev, name) => {
    if (name !== base) return;
    clearTimeout(timer);
    timer = setTimeout(() => { try { win && win.webContents.send('changed', { ...state(), external: Date.now() > selfUntil }); } catch {} }, 150);
  });
}
function setFile(f) {
  file = path.resolve(f);
  if (!fs.existsSync(file)) E.save(file, E.newProject(path.basename(file, '.json')), { record: false });
  saveCfg({ ...loadCfg(), file });
  watch();
  if (win) win.setTitle(`Montage — ${file}`);
}

ipcMain.handle('state', () => state());
ipcMain.handle('new', async () => {
  const r = await dialog.showSaveDialog(win, { title: 'Nouveau projet de montage', defaultPath: path.join(app.getPath('videos'), 'Montage', 'montage.json'), filters: [{ name: 'Projet', extensions: ['json'] }] });
  if (r.canceled || !r.filePath) return null;
  if (fs.existsSync(r.filePath)) fs.unlinkSync(r.filePath);
  E.resetHistory(r.filePath);
  setFile(r.filePath); return state();
});
ipcMain.handle('open', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Ouvrir un projet', defaultPath: path.dirname(file), filters: [{ name: 'Projet', extensions: ['json'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths[0]) return null;
  setFile(r.filePaths[0]); return state();
});
ipcMain.handle('add', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Ajouter des vidéos', properties: ['openFile', 'multiSelections'],
    defaultPath: path.join(app.getPath('pictures'), 'RobloxCapture'),
    filters: [{ name: 'Vidéos', extensions: ['mp4', 'webm', 'mov', 'mkv', 'avi', 'm4v'] }]
  });
  if (r.canceled) return { ok: false, canceled: true };
  try {
    const p = E.load(file);
    for (const f of r.filePaths) await E.addClip(p, file, f);
    markOwn(); E.save(file, p);
    return { ok: true, state: state() };
  } catch (e) { return { ok: false, error: e.message }; }
});
const OPS = {
  split: (p, a) => E.split(p, a.at),
  trim: (p, a) => E.trim(p, a.id, { in: a.in, out: a.out }),
  remove: (p, a) => E.removeClip(p, a.id),
  move: (p, a) => E.moveClip(p, a.id, a.to),
  speed: (p, a) => E.setSpeed(p, a.id, a.value),
  volume: (p, a) => E.setVolume(p, a.id, a.value),
  text: (p, a) => E.addText(p, a),
  untext: (p, a) => E.removeText(p, a.id),
  output: (p, a) => E.setOutput(p, a),
  transition: (p, a) => E.setTransition(p, a.id, { type: a.type, duration: a.duration }),
  fade: (p, a) => E.setFade(p, a.id, { in: a.in, out: a.out })
};
// chaque opération relit le fichier juste avant d'écrire : les modifications de Claude ne sont jamais écrasées par une vieille copie
ipcMain.handle('op', (_e, { name, args }) => {
  try { const p = E.load(file); if (!OPS[name]) throw new Error('opération inconnue'); OPS[name](p, args || {}); markOwn(); E.save(file, p); return { ok: true, state: state() }; }
  catch (e) { return { ok: false, error: e.message }; }
});
// annuler / rétablir : même historique que la ligne de commande (fichier voisin du projet)
for (const k of ['undo', 'redo']) ipcMain.handle(k, () => { try { markOwn(); E[k](file); return { ok: true, state: state() }; } catch (e) { return { ok: false, error: e.message }; } });
ipcMain.handle('export', async (_e, quality) => {
  const p = E.load(file);
  const r = await dialog.showSaveDialog(win, { title: 'Exporter la vidéo', defaultPath: path.join(path.dirname(file), (p.name || 'montage').replace(/[^\w.-]+/g, '_') + '.mp4'), filters: [{ name: 'MP4', extensions: ['mp4'] }] });
  if (r.canceled || !r.filePath) return { ok: false, canceled: true };
  try { return { ok: true, ...(await E.render(p, r.filePath, { quality: quality || 'standard', onProgress: f => win && win.webContents.send('progress', f) })) }; }
  catch (e) { return { ok: false, error: e.message }; }
});
ipcMain.handle('folder', () => shell.showItemInFolder(file));

if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    setFile(arg('project') || loadCfg().file || path.join(app.getPath('videos'), 'Montage', 'montage.json'));
    win = new BrowserWindow({ width: 1280, height: 820, backgroundColor: '#14171c', title: `Montage — ${file}`, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true } });
    win.setMenuBarVisibility(false);
    win.loadFile('index.html');
  });
  app.on('window-all-closed', () => app.quit());
} else app.quit();
