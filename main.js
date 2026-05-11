const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const saveFilePath = path.join(app.getPath('userData'), 'lastFile.json')

let mainWindow
let settingsWindow

const saveLastFile = (filePath) => {
    fs.writeFileSync(saveFilePath, JSON.stringify({ lastFile: filePath }))
}

const loadLastFile = () => {
    try {
        const raw = fs.readFileSync(saveFilePath, 'utf-8')
        return JSON.parse(raw).lastFile
    } catch (e) {
        return null
    }
}

const createMainWindow = () => {
    mainWindow = new BrowserWindow({
        width: 1100,
        height: 680,
        title: 'Multimedijski Predvajalnik',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
        },
    })

    mainWindow.loadFile('index.html')

    mainWindow.webContents.on('did-finish-load', () => {
        const lastFile = loadLastFile()
        if (lastFile) {
            try {
                const raw = fs.readFileSync(lastFile, 'utf-8')
                const data = JSON.parse(raw)
                mainWindow.webContents.send('file-selected', data)
            } catch (e) {
            }
        }
    })
}

const createSettingsWindow = () => {
    if (settingsWindow) {
        settingsWindow.focus()
        return
    }

    settingsWindow = new BrowserWindow({
        width: 400,
        height: 250,
        title: 'Nastavitve',
        parent: mainWindow,
        modal: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
        },
    })

    settingsWindow.setMenu(null)
    settingsWindow.loadFile('settings.html')
    mainWindow.setEnabled(false)

    settingsWindow.on('closed', () => {
        mainWindow.setEnabled(true)
        settingsWindow = null
    })
}

ipcMain.on('open-settings', (event) => {
    createSettingsWindow()
})

ipcMain.on('set-theme', (event, theme) => {
    if (mainWindow) mainWindow.webContents.send('theme-changed', theme)
    if (settingsWindow) settingsWindow.webContents.send('theme-changed', theme)
})

ipcMain.on('open-file-dialog', async (event) => {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: 'Izberi datoteko JSON',
        filters: [{ name: 'JSON datoteke', extensions: ['json'] }],
        properties: ['openFile']
    })

    if (!result.canceled && result.filePaths.length > 0) {
        const filePath = result.filePaths[0]

        try {
            const raw = fs.readFileSync(filePath, 'utf-8')
            const data = JSON.parse(raw)

            const isValid = Array.isArray(data) && data.every(item =>
                item.title && item.artist && item.type
            )

            if (isValid) {
                saveLastFile(filePath)
                mainWindow.webContents.send('file-selected', data)
            } else {
                mainWindow.webContents.send('file-invalid')
            }

        } catch (e) {
            mainWindow.webContents.send('file-invalid')
        }
    }
})

app.commandLine.appendSwitch('enable-speech-dispatcher')
app.commandLine.appendSwitch('auto-select-desktop-capture-source', 'Screen 1')

app.whenReady().then(() => {
    createMainWindow()
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
})