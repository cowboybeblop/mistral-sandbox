const { app, BrowserWindow, ipcMain, desktopCapturer, dialog } = require('electron');
const fs = require('fs');
const path = require('path');

// Windows Graphics Capture (WGC) échoue sur certains PC/versions de Windows :
// on revient à l'ancienne méthode de capture (GDI/DXGI)
app.commandLine.appendSwitch('disable-features', 'AllowWgcScreenCapturer,AllowWgcWindowCapturer,AllowWgcDesktopDuplicator');

app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

function createWindow() {
  const win = new BrowserWindow({
    width: 1100, height: 760, backgroundColor: '#111',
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

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
