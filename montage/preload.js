const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  state: () => ipcRenderer.invoke('state'),
  newProject: () => ipcRenderer.invoke('new'),
  openProject: () => ipcRenderer.invoke('open'),
  add: () => ipcRenderer.invoke('add'),
  op: (name, args) => ipcRenderer.invoke('op', { name, args }),
  exportVideo: q => ipcRenderer.invoke('export', q),
  undo: () => ipcRenderer.invoke('undo'),
  redo: () => ipcRenderer.invoke('redo'),
  openFolder: () => ipcRenderer.invoke('folder'),
  onChanged: cb => ipcRenderer.on('changed', (_e, s) => cb(s)),
  onProgress: cb => ipcRenderer.on('progress', (_e, f) => cb(f))
});
