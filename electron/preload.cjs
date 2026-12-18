const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('island', {
  setIgnore: (ignore) => ipcRenderer.invoke('island:set-ignore', ignore),
  airdrop: (paths) => ipcRenderer.invoke('island:airdrop', paths),
  openPath: (p) => ipcRenderer.invoke('shell:openPath', p),
  revealInFolder: (p) => ipcRenderer.invoke('shell:showItemInFolder', p),
  pickFiles: () => ipcRenderer.invoke('dialog:pickFiles'),
  pathForFile: (file) => {
    try { return webUtils.getPathForFile(file); } catch { return null; }
  },
  platform: process.platform,
});
