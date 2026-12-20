const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  sources: () => ipcRenderer.invoke('sources'),
  save: (kind, data) => ipcRenderer.invoke('save', { kind, data }),
  claudeInit: dir => ipcRenderer.invoke('claude-init', dir),
  claudeDir: () => ipcRenderer.invoke('claude-dir'),
  claudeOpen: () => ipcRenderer.invoke('claude-open'),
  claudeNewSession: () => ipcRenderer.invoke('claude-new-session'),
  claudeFrame: (data, note, reason, max) => ipcRenderer.invoke('claude-frame', { data, note, reason, max }),
  claudeServer: on => ipcRenderer.invoke('claude-server', on),
  onHotkey: cb => ipcRenderer.on('hotkey', cb)
});
