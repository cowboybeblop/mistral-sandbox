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
  claudeControl: on => ipcRenderer.invoke('claude-control', on),
  claudeVideo: data => ipcRenderer.invoke('claude-video', data),
  onCommand: cb => ipcRenderer.on('cmd', (_e, m) => cb(m)),
  reply: (id, result) => ipcRenderer.send('cmd-reply', { id, result }),
  onHotkey: cb => ipcRenderer.on('hotkey', cb)
});
