const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lumen', {
  // Compile & run file content; streams back via onOutput/onDone
  compileAndRun: (id, filename, content) =>
    ipcRenderer.invoke('compile-run', { id, filename, content }),

  // Kill the running process for this window id
  stopProcess: (id) =>
    ipcRenderer.invoke('stop-process', { id }),

  // Subscribe to streamed output lines
  onOutput: (cb) => {
    const handler = (_, data) => cb(data);
    ipcRenderer.on('process-output', handler);
    return () => ipcRenderer.removeListener('process-output', handler);
  },

  // Subscribe to process completion
  onDone: (cb) => {
    const handler = (_, data) => cb(data);
    ipcRenderer.on('process-done', handler);
    return () => ipcRenderer.removeListener('process-done', handler);
  },

  // Send a line of text to the running process's stdin
  sendInput: (id, text) =>
    ipcRenderer.invoke('send-stdin', { id, text }),

  // Open a file from disk
  openFile: () => ipcRenderer.invoke('open-file-dialog'),

  // Save file to disk (filePath can be null to trigger save-as)
  saveFile: (filePath, content) =>
    ipcRenderer.invoke('save-file', { filePath, content }),

  openFolder: () => ipcRenderer.invoke('open-folder-dialog'),
  readDirectory: (dirPath) => ipcRenderer.invoke('read-directory', { dirPath }),
  readFile: (filePath) => ipcRenderer.invoke('read-file', { filePath }),

  saveCanvas: (filePath, data) => ipcRenderer.invoke('save-canvas', { filePath, data }),
  loadCanvas: (filePath) => ipcRenderer.invoke('load-canvas', { filePath }),
  deleteCanvas: (filePath) => ipcRenderer.invoke('delete-canvas', { filePath }),
  trashFile: (filePath) => ipcRenderer.invoke('trash-file', { filePath }),
  onBeforeClose: (cb) => {
    const handler = () => cb();
    ipcRenderer.on('app-before-close', handler);
    return () => ipcRenderer.removeListener('app-before-close', handler);
  },
  confirmClose: () => ipcRenderer.invoke('confirm-close'),
});
