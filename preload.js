const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {

    openSettings: () => ipcRenderer.send('open-settings'),

    setTheme: (theme) => ipcRenderer.send('set-theme', theme),

    onThemeChanged: (callback) => ipcRenderer.on('theme-changed', (event, theme) => callback(theme)),

    openFileDialog: () => ipcRenderer.send('open-file-dialog'),

    onFileSelected: (callback) => ipcRenderer.on('file-selected', (event, data) => callback(data)),

    onFileInvalid: (callback) => ipcRenderer.on('file-invalid', () => callback()),

})