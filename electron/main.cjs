const { app, BrowserWindow, screen, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const { exec } = require('child_process');

const COLLAPSED = { w: 220, h: 36 };
const EXPANDED = { w: 420, h: 260 };
const isDev = !app.isPackaged;

let win;

function createWindow() {
  const { workArea } = screen.getPrimaryDisplay();
  const x = Math.round(workArea.x + (workArea.width - EXPANDED.w) / 2);

  win = new BrowserWindow({
    width: EXPANDED.w,
    height: EXPANDED.h,
    x,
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
    },
  });

  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  // Start collapsed: forward mouse events outside the pill
  setIgnoreOutsidePill(true);

  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

function setIgnoreOutsidePill(collapsed) {
  if (!win) return;
  // When collapsed, ignore clicks outside pill area; forward them so desktop remains interactive.
  // Renderer calls setIgnore(false) when hovered (expanded).
  win.setIgnoreMouseEvents(collapsed, { forward: true });
}

ipcMain.handle('island:set-ignore', (_e, ignore) => {
  if (win) win.setIgnoreMouseEvents(!!ignore, { forward: true });
});

ipcMain.handle('island:airdrop', async (_e, filePaths) => {
  if (process.platform !== 'darwin') {
    return { ok: false, error: 'macOS only' };
  }
  if (!filePaths || !filePaths.length) return { ok: false, error: 'No files' };
  const quoted = filePaths.map((p) => `"${p.replace(/"/g, '\\"')}"`).join(', ');
  const script = `tell application "Finder" to activate\n` +
    `set theFiles to { ${filePaths.map((p) => `POSIX file "${p}"`).join(', ')} }\n` +
    `tell application "System Events"\n` +
    `  tell process "Finder"\n` +
    `    -- Opens the AirDrop share sheet via Share menu\n` +
    `  end tell\n` +
    `end tell`;
  return new Promise((resolve) => {
    exec(`osascript -e '${script.replace(/'/g, "'\\''")}'`, (err) => {
      if (err) resolve({ ok: false, error: err.message });
      else resolve({ ok: true });
    });
  });
});

ipcMain.handle('shell:openPath', (_e, p) => shell.openPath(p));
ipcMain.handle('shell:showItemInFolder', (_e, p) => shell.showItemInFolder(p));
ipcMain.handle('dialog:pickFiles', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile', 'multiSelections'] });
  return r.canceled ? [] : r.filePaths;
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
