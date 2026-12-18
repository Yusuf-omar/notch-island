const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('island', {
  setIgnore: (ignore) => ipcRenderer.invoke('island:set-ignore', ignore),
  resize: (w, h) => ipcRenderer.invoke('island:resize', w, h),
  airdrop: (paths) => ipcRenderer.invoke('island:airdrop', paths),
  nowPlaying: () => ipcRenderer.invoke('island:nowplaying'),
  media: (action) => ipcRenderer.invoke('media:control', action),
  openPath: (p) => ipcRenderer.invoke('shell:openPath', p),
  revealInFolder: (p) => ipcRenderer.invoke('shell:showItemInFolder', p),
  pickFiles: (opts) => ipcRenderer.invoke('dialog:pickFiles', opts),
  pathForFile: (file) => { try { return webUtils.getPathForFile(file); } catch { return null; } },
  platform: process.platform,
});
