const { app, BrowserWindow, ipcMain, desktopCapturer, dialog, globalShortcut, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { createHub } = require('./hub');
const hub = createHub();

// Windows Graphics Capture (WGC) échoue sur certains PC/versions de Windows :
// on revient à l'ancienne méthode de capture (GDI/DXGI)
app.commandLine.appendSwitch('disable-features', 'AllowWgcScreenCapturer,AllowWgcWindowCapturer,AllowWgcDesktopDuplicator');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

const cfgFile = () => path.join(app.getPath('userData'), 'config.json');
const loadCfg = () => { try { return JSON.parse(fs.readFileSync(cfgFile())); } catch { return {}; } };
const saveCfg = c => { try { fs.writeFileSync(cfgFile(), JSON.stringify(c)); } catch {} };

const webPreferences = () => ({ preload: path.join(__dirname, 'preload.js'), contextIsolation: true, backgroundThrottling: false });
const wins = new Map();      // canal -> fenêtre
const chByWc = new Map();    // id webContents -> canal
let hubWin = null, lastFocused = 'principal';
const chOf = e => chByWc.get(e.sender.id);

// ---------- fenêtres ----------
function openChannel(name) {
  const old = wins.get(name);
  if (old) { if (old.isMinimized()) old.restore(); old.focus(); return; }
  const n = wins.size;     // décalage en cascade pour que les fenêtres ne s'empilent pas pile les unes sur les autres
  const w = new BrowserWindow({ width: 1100, height: 780, x: 40 + (n % 6) * 48, y: 40 + (n % 6) * 42, backgroundColor: '#111', webPreferences: webPreferences() });
  const wcId = w.webContents.id;
  w.setMenuBarVisibility(false);
  wins.set(name, w); chByWc.set(wcId, name);
  w.on('focus', () => { lastFocused = name; });
  w.on('closed', () => { wins.delete(name); chByWc.delete(wcId); hub.clearState(name); });
  w.loadFile('index.html', { query: { ch: name } });
}
function openHub() {
  if (hubWin) { hubWin.focus(); return; }
  hubWin = new BrowserWindow({ width: 980, height: 640, backgroundColor: '#101820', webPreferences: webPreferences() });
  hubWin.setMenuBarVisibility(false);
  hubWin.on('closed', () => { hubWin = null; });
  hubWin.loadFile('hub.html');
}

// ---------- sources de capture ----------
ipcMain.handle('sources', async e => {
  const list = await desktopCapturer.getSources({ types: ['window', 'screen'], thumbnailSize: { width: 320, height: 180 } });
  // on retire les fenêtres de CETTE app (sinon elle peut se filmer elle-même : son titre contient "Roblox")
  const own = new Set(BrowserWindow.getAllWindows().map(w => w.getMediaSourceId()));
  const taken = hub.takenSources(chOf(e));
  const out = list.filter(s => !own.has(s.id)).map(s => ({ id: s.id, name: s.name, thumb: s.thumbnail.toDataURL(), takenBy: taken[s.id] || null }));
  out.sort((a, b) => /roblox/i.test(b.name) - /roblox/i.test(a.name));
  return out;
});

ipcMain.handle('save', async (_e, { kind, data }) => {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const ext = kind === 'video' ? 'webm' : 'png';
  const { canceled, filePath } = await dialog.showSaveDialog({
    defaultPath: path.join(app.getPath(kind === 'video' ? 'videos' : 'pictures'), `roblox-${stamp}.${ext}`),
    filters: [{ name: ext.toUpperCase(), extensions: [ext] }]
  });
  if (canceled || !filePath) return null;
  fs.writeFileSync(filePath, Buffer.from(data));
  return filePath;
});

// ---------- mode Claude : chaque fenêtre ne touche que SON canal ----------
async function chooseRoot() {
  const r = await dialog.showOpenDialog({ properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null;
  hub.setRoot(r.filePaths[0], [...wins.keys()]);
  saveCfg({ ...loadCfg(), root: r.filePaths[0] });
  return hub.getRoot();
}
ipcMain.handle('claude-init', e => hub.folderOf(chOf(e)));
ipcMain.handle('claude-dir', chooseRoot);
ipcMain.handle('claude-open', e => shell.openPath(hub.folderOf(chOf(e))));
ipcMain.handle('claude-new-session', e => hub.store(chOf(e)).newSession());
ipcMain.handle('claude-frame', (e, { data, note, reason, max }) => hub.store(chOf(e)).addFrame(Buffer.from(data), note, reason, max));
ipcMain.handle('claude-video', (e, data) => hub.store(chOf(e)).saveVideo(Buffer.from(data)));
ipcMain.handle('claude-full', (e, data) => hub.store(chOf(e)).writeFile('full.jpg', Buffer.from(data)));
ipcMain.handle('claude-control', (e, on) => hub.setControl(chOf(e), on));
ipcMain.handle('claude-server', (_e, on) => on ? hub.startServer(8787) : (hub.stopServer(), { ok: true }));
ipcMain.handle('ch-state', (e, st) => hub.setState(chOf(e), st));

// serveur local -> fenêtre du bon canal (start / stop / capture / status)
const pending = new Map(); let seq = 0;
hub.setCommandHandler((name, cmd) => new Promise(resolve => {
  const w = wins.get(name);
  if (!w) return resolve({ ok: false, error: `la fenêtre du canal "${name}" est fermée : l'utilisateur doit l'ouvrir dans le hub` });
  const id = ++seq;
  const t = setTimeout(() => { pending.delete(id); resolve({ ok: false, error: 'délai dépassé' }); }, 20000);
  pending.set(id, r => { clearTimeout(t); resolve(r); });
  w.webContents.send('cmd', { id, ...cmd });
}));
ipcMain.on('cmd-reply', (_e, { id, result }) => { const f = pending.get(id); if (f) { pending.delete(id); f(result); } });

// ---------- hub ----------
ipcMain.handle('hub-show', openHub);
ipcMain.handle('hub-list', () => ({ ...hub.info(), channels: hub.list().map(c => ({ ...c, windowOpen: wins.has(c.name) })) }));
ipcMain.handle('hub-add', (_e, name) => { const r = hub.addChannel(name); if (r.ok) openChannel(r.name); return r; });
ipcMain.handle('hub-remove', (_e, name) => { const w = wins.get(name); if (w) w.close(); return hub.removeChannel(name); });
ipcMain.handle('hub-open', (_e, name) => openChannel(name));
ipcMain.handle('hub-folder', (_e, name) => shell.openPath(name ? hub.folderOf(name) : hub.getRoot()));
ipcMain.handle('hub-launch', (_e, name) => shell.openPath(hub.scriptOf(name)));   // lancer-<nom>.cmd ou lancer-tous.cmd
ipcMain.handle('hub-maxrec', (_e, n) => hub.setMaxRec(n));
ipcMain.handle('hub-root', chooseRoot);
ipcMain.handle('hub-server', (_e, on) => on ? hub.startServer(8787) : (hub.stopServer(), { ok: true }));

app.whenReady().then(() => {
  hub.setRoot(loadCfg().root || path.join(app.getPath('pictures'), 'RobloxCapture'));
  openChannel('principal');
  // F9 = capture immédiate pour Claude dans la dernière fenêtre utilisée, même quand le jeu a le focus
  globalShortcut.register('F9', () => { const w = wins.get(lastFocused) || wins.get('principal'); if (w) w.webContents.send('hotkey'); });
});
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => { globalShortcut.unregisterAll(); hub.stopServer(); });
