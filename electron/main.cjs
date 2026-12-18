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

// Send OS media keys / commands. Works for Spotify, Apple Music, YouTube, VLC, anything
// that listens to standard media-transport events.
// Single-line because cmd.exe breaks on newlines inside -Command "...".
const WIN_PS = `$s='[DllImport(\\"user32.dll\\")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, uint dwExtraInfo);'; $t=Add-Type -MemberDefinition $s -Name K -Namespace W -PassThru; function Tap($v){ $t::keybd_event($v,0,0,0); $t::keybd_event($v,0,2,0) };`;
const MEDIA_CMDS = {
  darwin: { toggle: 'nowplaying-cli togglePlayPause', next: 'nowplaying-cli next', prev: 'nowplaying-cli previous' },
  win32:  {
    toggle: `powershell -NoProfile -Command "${WIN_PS} Tap 0xB3"`,
    next:   `powershell -NoProfile -Command "${WIN_PS} Tap 0xB0"`,
    prev:   `powershell -NoProfile -Command "${WIN_PS} Tap 0xB1"`,
  },
  linux:  { toggle: 'playerctl play-pause', next: 'playerctl next', prev: 'playerctl previous' },
};
ipcMain.handle('media:control', (_e, action) => {
  const cmds = MEDIA_CMDS[process.platform];
  const cmd = cmds?.[action];
  if (!cmd) return { ok: false, error: 'Unsupported' };
  return new Promise((resolve) =>
    exec(cmd, (err) => resolve(err ? { ok: false, error: err.message } : { ok: true })));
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
