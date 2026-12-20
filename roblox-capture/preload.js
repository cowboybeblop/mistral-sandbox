const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  sources: () => ipcRenderer.invoke('sources'),
  save: (kind, data) => ipcRenderer.invoke('save', { kind, data })
});
