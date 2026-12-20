const { app, BrowserWindow, ipcMain, desktopCapturer, dialog, globalShortcut, shell } = require('electron');
const { createStore } = require('./store');
const store = createStore();
const fs = require('fs');
const path = require('path');

// Windows Graphics Capture (WGC) échoue sur certains PC/versions de Windows :
// on revient à l'ancienne méthode de capture (GDI/DXGI)
app.commandLine.appendSwitch('disable-features', 'AllowWgcScreenCapturer,AllowWgcWindowCapturer,AllowWgcDesktopDuplicator');

app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1180, height: 820, backgroundColor: '#111',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, backgroundThrottling: false }
  });
  win.setMenuBarVisibility(false);
  win.loadFile('index.html');
}

// Liste des fenêtres + écrans (Roblox est mis en premier)
ipcMain.handle('sources', async () => {
  const list = await desktopCapturer.getSources({
    types: ['window', 'screen'],
    thumbnailSize: { width: 320, height: 180 }
  });
  const out = list.map(s => ({ id: s.id, name: s.name, thumb: s.thumbnail.toDataURL() }));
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

// --- Mode Claude : images + index dans un dossier, serveur local optionnel ---
ipcMain.handle('claude-init', (_e, dir) => {
  store.setBase(dir || path.join(app.getPath('pictures'), 'RobloxCapture'));
  return store.getBase();
});
ipcMain.handle('claude-dir', async () => {
  const r = await dialog.showOpenDialog({ properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null;
  store.setBase(r.filePaths[0]);
  return store.getBase();
});
ipcMain.handle('claude-open', () => shell.openPath(store.getBase()));
ipcMain.handle('claude-new-session', () => store.newSession());
ipcMain.handle('claude-frame', (_e, { data, note, reason, max }) =>
  store.addFrame(Buffer.from(data), note, reason, max));
ipcMain.handle('claude-server', (_e, on) => on ? store.startServer(8787) : (store.stopServer(), { ok: true }));

// Relais serveur local -> fenêtre (commandes de Claude : start / stop / capture / status)
const pending = new Map(); let seq = 0;
store.setCommandHandler(cmd => new Promise(resolve => {
  if (!win) return resolve({ ok: false, error: 'fenêtre fermée' });
  const id = ++seq;
  const t = setTimeout(() => { pending.delete(id); resolve({ ok: false, error: 'délai dépassé' }); }, 20000);
  pending.set(id, r => { clearTimeout(t); resolve(r); });
  win.webContents.send('cmd', { id, ...cmd });
}));
ipcMain.on('cmd-reply', (_e, { id, result }) => { const f = pending.get(id); if (f) { pending.delete(id); f(result); } });
ipcMain.handle('claude-control', (_e, on) => store.setControl(on));
ipcMain.handle('claude-video', (_e, data) => store.saveVideo(Buffer.from(data)));

app.whenReady().then(() => {
  createWindow();
  // F9 = capture immédiate pour Claude, même quand le jeu a le focus
  globalShortcut.register('F9', () => win && win.webContents.send('hotkey'));
});
app.on('will-quit', () => { globalShortcut.unregisterAll(); store.stopServer(); });
app.on('window-all-closed', () => app.quit());
