const { app, BrowserWindow, screen, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const { exec } = require('child_process');

// Three size states. Renderer picks which one to be in; main resizes the window.
const SIZES = {
  collapsed: { w: 240, h: 36 },
  overview:  { w: 560, h: 110 },
  expanded:  { w: 560, h: 320 },
};
const isDev = !app.isPackaged;

let win;

function createWindow() {
  const { workArea } = screen.getPrimaryDisplay();
  const maxW = SIZES.expanded.w;
  const maxH = SIZES.expanded.h;

  win = new BrowserWindow({
    width: maxW,
    height: maxH,
    x: Math.round(workArea.x + (workArea.width - maxW) / 2),
    y: workArea.y,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      // shortcut: lets the renderer play local audio files via file:// URLs from an http:// dev origin.
      // Trade-off: standard web-security checks off — only loads content we control, so acceptable for a local utility.
      webSecurity: false,
    },
  });

  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  // Start click-through; renderer disables that on hover.
  win.setIgnoreMouseEvents(true, { forward: true });

  if (isDev) win.loadURL('http://localhost:5173');
  else win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
}

ipcMain.handle('island:set-ignore', (_e, ignore) => {
  if (win) win.setIgnoreMouseEvents(!!ignore, { forward: true });
});

ipcMain.handle('island:airdrop', async (_e, filePaths) => {
  if (process.platform !== 'darwin') return { ok: false, error: 'macOS only' };
  if (!filePaths?.length) return { ok: false, error: 'No files' };
  const quoted = filePaths.map((p) => `POSIX file "${p.replace(/"/g, '\\"')}"`).join(', ');
  const script = `tell application "Finder" to activate\n` +
    `set theFiles to { ${quoted} }\n` +
    `tell application "Finder" to select theFiles\n` +
    `tell application "System Events" to keystroke "a" using {command down, control down}`;
  return new Promise((resolve) => {
    exec(`osascript -e '${script.replace(/'/g, "'\\''")}'`, (err) =>
      resolve(err ? { ok: false, error: err.message } : { ok: true }));
  });
});

ipcMain.handle('island:nowplaying', async () => {
  if (process.platform !== 'darwin') return null;
  return new Promise((resolve) => {
    exec('nowplaying-cli get title artist playbackRate', (err, stdout) => {
      if (err || !stdout) return resolve(null);
      const [title, artist, rate] = stdout.trim().split('\n');
      resolve({ title, artist, playing: parseFloat(rate) > 0 });
    });
  });
});

ipcMain.handle('shell:openPath', (_e, p) => shell.openPath(p));
ipcMain.handle('shell:showItemInFolder', (_e, p) => shell.showItemInFolder(p));
ipcMain.handle('dialog:pickFiles', async (_e, opts) => {
  const r = await dialog.showOpenDialog(win, {
    properties: ['openFile', 'multiSelections'],
    filters: opts?.audio ? [{ name: 'Audio', extensions: ['mp3', 'm4a', 'wav', 'ogg', 'flac'] }] : [],
  });
  return r.canceled ? [] : r.filePaths;
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
