const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

// Map of windowId -> running child process
const runningProcs = new Map();

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    vibrancy: 'under-window',
    backgroundColor: '#0d0d0d',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile('index.html');

  // Intercept close so the renderer can save before quitting.
  // Safety timeout: if the renderer doesn't respond within 4 seconds, force close.
  let closeTimer = null;
  win.on('close', (e) => {
    e.preventDefault();
    win.webContents.send('app-before-close');
    closeTimer = setTimeout(() => {
      closeTimer = null;
      win.destroy();
    }, 4000);
  });

  // Clear the timeout if confirm-close arrives in time (handler below calls win.destroy())
  win.on('closed', () => {
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
  });

  return win;
}

app.whenReady().then(() => {
  // Strip default Electron menu (removes Cmd+R reload, Cmd+Shift+R, DevTools, etc.)
  // Keep only the minimal macOS menu so system text-editing shortcuts still work.
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
  ]));

  createWindow();

  // ── Compile & run ──────────────────────────────────────────────────
  ipcMain.handle('compile-run', async (event, { id, filename, content }) => {
    // Kill any existing process for this window
    const existing = runningProcs.get(id);
    if (existing) {
      try { existing.kill('SIGTERM'); } catch (_) {}
      runningProcs.delete(id);
    }

    const tmpDir = os.tmpdir();
    const safe = id.replace(/[^a-zA-Z0-9_]/g, '_');
    const srcPath = path.join(tmpDir, `lumen_${safe}.cpp`);
    const outPath = path.join(tmpDir, `lumen_${safe}`);

    const send = (text, type = 'output') =>
      event.sender.send('process-output', { id, text, type });

    try {
      fs.writeFileSync(srcPath, content, 'utf8');
    } catch (e) {
      send(`✗ Could not write source file: ${e.message}`, 'error');
      event.sender.send('process-done', { id, exitCode: 1 });
      return;
    }

    // Find a C++ compiler
    let compiler = null;
    for (const c of ['clang++', 'g++', 'c++']) {
      try { execSync(`which ${c}`, { stdio: 'pipe' }); compiler = c; break; } catch (_) {}
    }
    if (!compiler) {
      send('✗ No C++ compiler found. Install Xcode Command Line Tools:\n  xcode-select --install', 'error');
      event.sender.send('process-done', { id, exitCode: 1 });
      return;
    }

    send(`$ ${compiler} -std=c++20 -Wall -o "${outPath}" "${srcPath}"`, 'cmd');

    const build = spawn(compiler, ['-std=c++20', '-Wall', '-o', outPath, srcPath], {
      env: { ...process.env, TERM: 'dumb' },
    });

    build.stdout.on('data', (d) => send(d.toString(), 'build'));
    build.stderr.on('data', (d) => send(d.toString(), 'build'));

    build.on('close', (code) => {
      if (code !== 0) {
        send(`\n✗ Build failed (exit ${code})`, 'error');
        event.sender.send('process-done', { id, exitCode: code });
        return;
      }
      send('✓ Build succeeded', 'success');
      send(`\n$ "${outPath}"\n`, 'cmd');

      const run = spawn(outPath, [], { cwd: tmpDir });
      runningProcs.set(id, run);

      run.stdout.on('data', (d) => send(d.toString(), 'output'));
      run.stderr.on('data', (d) => send(d.toString(), 'error'));
      run.on('close', (exitCode) => {
        runningProcs.delete(id);
        const color = exitCode === 0 ? 'success' : 'error';
        send(`\n─ exited ${exitCode} ─`, color);
        event.sender.send('process-done', { id, exitCode });
      });
    });
  });

  // ── Send stdin to running process ──────────────────────────────────
  ipcMain.handle('send-stdin', (_, { id, text }) => {
    const proc = runningProcs.get(id);
    if (proc && proc.stdin && !proc.stdin.destroyed) {
      proc.stdin.write(text + '\n');
    }
  });

  // ── Stop process ───────────────────────────────────────────────────
  ipcMain.handle('stop-process', (_, { id }) => {
    const proc = runningProcs.get(id);
    if (proc) {
      try { proc.kill('SIGTERM'); } catch (_) {}
      runningProcs.delete(id);
    }
  });

  // ── Open file from disk ────────────────────────────────────────────
  ipcMain.handle('open-file-dialog', async (event) => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [
        { name: 'C/C++ Files', extensions: ['cpp', 'cc', 'cxx', 'c', 'h', 'hpp', 'hxx'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (result.canceled || !result.filePaths.length) return null;
    const filePath = result.filePaths[0];
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      return { filePath, name: path.basename(filePath), content };
    } catch (e) {
      return { error: e.message };
    }
  });

  // ── Save file ──────────────────────────────────────────────────────
  ipcMain.handle('save-file', async (event, { filePath, content }) => {
    if (filePath) {
      try { fs.writeFileSync(filePath, content, 'utf8'); return { ok: true }; }
      catch (e) { return { error: e.message }; }
    }
    const result = await dialog.showSaveDialog({
      filters: [
        { name: 'C++ Files', extensions: ['cpp', 'h', 'hpp'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (result.canceled) return { canceled: true };
    try {
      fs.writeFileSync(result.filePath, content, 'utf8');
      return { ok: true, filePath: result.filePath };
    } catch (e) {
      return { error: e.message };
    }
  });

  // ── Open folder dialog ─────────────────────────────────────────────
  ipcMain.handle('open-folder-dialog', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openDirectory'] });
    if (result.canceled || !result.filePaths.length) return null;
    return result.filePaths[0];
  });

  // ── Read directory tree ────────────────────────────────────────────
  ipcMain.handle('read-directory', async (_, { dirPath }) => {
    // Exact-name skip list
    const SKIP_NAMES = new Set([
      '.git','.svn','.hg','node_modules','__pycache__','.DS_Store',
      'build','dist','.build','out','.cache','target',
      'cmake-build-debug','cmake-build-release','.idea','.vscode',
    ]);
    // Suffix skip list for directories (e.g. macOS debug bundles)
    const SKIP_DIR_SUFFIXES = ['.dSYM', '.app', '.framework', '.xcodeproj', '.xcworkspace'];
    // Only show files whose extension is in this set (filters out compiled binaries etc.)
    const ALLOWED_EXTS = new Set([
      'cpp','cc','cxx','c',        // C/C++ source
      'h','hpp','hxx',             // C/C++ headers
      'py','pyw',                  // Python
      'js','ts','jsx','tsx',       // JS/TS
      'java','kt','swift',         // JVM / Swift
      'rs','go',                   // Rust / Go
      'md','txt','rst',            // docs
      'json','yaml','yml','toml',  // config
      'cmake','make','mk',         // build files
      'sh','bash','zsh',           // shell
      'html','css','scss',         // web
      'sql',                       // SQL
      'lcanvas',                   // Lumen canvas files
    ]);

    const MAX_FILES   = 500; // per directory (filtered to allowed exts)
    const MAX_FOLDERS = 100; // subdirectories per directory
    const MAX_DEPTH   = 6;

    const readDir = (dir, depth) => {
      if (depth > MAX_DEPTH) return [];
      let entries;
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; }
      const folders = [], files = [];
      for (const entry of entries) {
        // Skip hidden files/dirs and known noisy names
        if (entry.name.startsWith('.') || SKIP_NAMES.has(entry.name)) continue;
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          // Skip known non-source directory suffixes
          if (SKIP_DIR_SUFFIXES.some(s => entry.name.endsWith(s))) continue;
          let mtime = 0;
          try { mtime = fs.statSync(fullPath).mtimeMs; } catch {}
          folders.push({ name: entry.name, path: fullPath, type: 'folder', mtime, children: readDir(fullPath, depth + 1) });
        } else {
          // Only include files with recognised source extensions
          const ext = entry.name.includes('.') ? entry.name.split('.').pop().toLowerCase() : '';
          if (!ALLOWED_EXTS.has(ext)) continue;
          let mtime = 0;
          try { mtime = fs.statSync(fullPath).mtimeMs; } catch {}
          files.push({ name: entry.name, path: fullPath, type: 'file', mtime });
        }
      }
      return [...folders.slice(0, MAX_FOLDERS), ...files.slice(0, MAX_FILES)];
    };
    return readDir(dirPath, 0);
  });

  // ── Read single file by path ───────────────────────────────────────
  ipcMain.handle('read-file', async (_, { filePath }) => {
    try { return { content: fs.readFileSync(filePath, 'utf8') }; }
    catch (e) { return { error: e.message }; }
  });

  // ── Trash a file (recoverable, goes to macOS Trash) ───────────────
  ipcMain.handle('trash-file', async (_, { filePath }) => {
    try {
      // Read content before trashing so the renderer can undo
      let content = null;
      try { content = fs.readFileSync(filePath, 'utf8'); } catch (_) {}
      await shell.trashItem(filePath);
      return { ok: true, content };
    } catch (e) { return { error: e.message }; }
  });

  // ── Canvas file operations ─────────────────────────────────────────
  ipcMain.handle('save-canvas', async (_, { filePath, data }) => {
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      return { ok: true };
    } catch (e) { return { error: e.message }; }
  });

  ipcMain.handle('load-canvas', async (_, { filePath }) => {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      return { data: JSON.parse(content) };
    } catch (e) { return { error: e.message }; }
  });

  ipcMain.handle('delete-canvas', async (_, { filePath }) => {
    try {
      fs.unlinkSync(filePath);
      return { ok: true };
    } catch (e) { return { error: e.message }; }
  });

  // ── Confirm close after renderer has saved ─────────────────────────
  ipcMain.handle('confirm-close', () => {
    BrowserWindow.getAllWindows().forEach(w => w.destroy());
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
