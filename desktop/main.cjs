const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require('electron')
const { spawn } = require('node:child_process')
const http = require('node:http')
const net = require('node:net')
const fs = require('node:fs')
const path = require('node:path')

const APP_ID = 'com.hwtorrent.app'
const ROOT = path.join(__dirname, '..')
const STATE_FILE = 'window-state.json'

let mainWindow = null
let serverProc = null
let serverPort = 0
let quitting = false

app.setAppUserModelId(APP_ID)

const PREFERRED_PORT = Number(process.env.HWTORRENT_PORT) || 4170

function checkPort (port) {
  return new Promise(resolve => {
    const srv = net.createServer()
    srv.unref()
    srv.once('error', () => resolve(false))
    srv.listen(port, '127.0.0.1', () => {
      srv.close(() => resolve(true))
    })
  })
}

function freePort () {
  return new Promise((resolve, reject) => {
    const srv = net.createServer()
    srv.unref()
    srv.on('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const port = srv.address().port
      srv.close(() => resolve(port))
    })
  })
}

async function pickPort () {
  // Постоянный порт сохраняет localStorage (обои, тема) между запусками.
  if (await checkPort(PREFERRED_PORT)) return PREFERRED_PORT
  return freePort()
}

function waitForServer (url, timeoutMs = 20000) {
  const started = Date.now()
  return new Promise((resolve, reject) => {
    const tick = () => {
      const req = http.get(url, res => {
        res.resume()
        if (res.statusCode && res.statusCode < 500) return resolve()
        retry()
      })
      req.on('error', retry)
      req.setTimeout(1500, () => req.destroy())
    }
    const retry = () => {
      if (Date.now() - started > timeoutMs) return reject(new Error('Сервер HWtorrent не запустился'))
      setTimeout(tick, 120)
    }
    tick()
  })
}

function startServer (dataDir) {
  return pickPort().then(port => new Promise((resolve, reject) => {
    serverPort = port
    const env = {
      ...process.env,
      ELECTRON_RUN_AS_NODE: '1',
      PORT: String(port),
      HWTORRENT_DATA_DIR: dataDir
    }
    const logFile = path.join(app.getPath('userData'), 'hwtorrent-server.log')
    let logStream = null
    try {
      logStream = fs.createWriteStream(logFile, { flags: 'a' })
      logStream.write(`\n--- ${new Date().toISOString()} ---\n`)
    } catch {}

    serverProc = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
      cwd: ROOT,
      env,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe']
    })

    const relay = chunk => {
      const text = chunk.toString()
      if (logStream) logStream.write(text)
      if (!app.isPackaged) process.stdout.write(text)
    }
    serverProc.stdout.on('data', relay)
    serverProc.stderr.on('data', relay)

    serverProc.on('error', reject)
    serverProc.on('exit', code => {
      if (logStream) {
        logStream.write(`\n[server exited with code ${code}]\n`)
        logStream.end()
      }
      if (!quitting) {
        serverProc = null
        if (code !== 0) {
          dialog.showErrorBox('HWtorrent', `Сервер остановился (код ${code}).\nЛог: ${logFile}`)
        }
      }
    })

    resolve(`http://127.0.0.1:${port}`)
  }))
}

function loadWindowState () {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), STATE_FILE), 'utf8'))
    if (raw && Number.isFinite(raw.width) && Number.isFinite(raw.height)) return raw
  } catch {}
  return { width: 1180, height: 780 }
}

function saveWindowState () {
  if (!mainWindow || mainWindow.isDestroyed()) return
  try {
    const b = mainWindow.getNormalBounds()
    const state = {
      x: b.x,
      y: b.y,
      width: b.width,
      height: b.height,
      maximized: mainWindow.isMaximized()
    }
    fs.writeFileSync(path.join(app.getPath('userData'), STATE_FILE), JSON.stringify(state, null, 2))
  } catch {}
}

function createWindow (url) {
  const saved = loadWindowState()
  const stateFile = path.join(app.getPath('userData'), STATE_FILE)
  let hasSavedPosition = false
  try {
    const raw = JSON.parse(fs.readFileSync(stateFile, 'utf8'))
    hasSavedPosition = Number.isFinite(raw.x) && Number.isFinite(raw.y)
  } catch {}

  mainWindow = new BrowserWindow({
    width: saved.width,
    height: saved.height,
    x: hasSavedPosition ? saved.x : undefined,
    y: hasSavedPosition ? saved.y : undefined,
    minWidth: 960,
    minHeight: 600,
    show: false,
    frame: false,
    backgroundColor: '#102233',
    title: 'HWtorrent',
    icon: path.join(ROOT, 'public', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  })

  Menu.setApplicationMenu(null)

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
    if (saved.maximized) mainWindow.maximize()
  })

  mainWindow.on('maximize', () => mainWindow.webContents.send('win:state', { maximized: true }))
  mainWindow.on('unmaximize', () => mainWindow.webContents.send('win:state', { maximized: false }))

  let saveTimer = null
  const scheduleSave = () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(saveWindowState, 350)
  }
  mainWindow.on('resize', scheduleSave)
  mainWindow.on('move', scheduleSave)
  mainWindow.on('close', () => {
    saveWindowState()
    if (!quitting) stopServer()
  })
  mainWindow.on('closed', () => {
    mainWindow = null
    if (!quitting && process.platform !== 'darwin') app.quit()
  })

  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (/^https?:/i.test(target)) shell.openExternal(target)
    return { action: 'deny' }
  })

  mainWindow.webContents.on('will-navigate', (event, target) => {
    if (!target.startsWith(url)) {
      event.preventDefault()
      if (/^https?:/i.test(target)) shell.openExternal(target)
    }
  })

  mainWindow.loadURL(url)

  const smokeShot = process.env.HWTORRENT_SMOKE
  if (smokeShot) {
    mainWindow.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const bridge = await mainWindow.webContents.executeJavaScript(
            `({ hasBridge: !!window.hwDesktop, keys: Object.keys(window.hwDesktop || {}), hasButton: !!document.querySelector('#winMin') })`
          )
          console.log('[smoke] bridge:', JSON.stringify(bridge))

          const rect = await mainWindow.webContents.executeJavaScript(
            `(() => { const b = document.querySelector('#winMin').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 } })()`
          )
          console.log('[smoke] #winMin center:', JSON.stringify(rect))
          mainWindow.webContents.sendInputEvent({ type: 'mouseDown', x: Math.round(rect.x), y: Math.round(rect.y), button: 'left', clickCount: 1 })
          mainWindow.webContents.sendInputEvent({ type: 'mouseUp', x: Math.round(rect.x), y: Math.round(rect.y), button: 'left', clickCount: 1 })
          await new Promise(r => setTimeout(r, 700))
          console.log('[smoke] after real #winMin click, isMinimized:', mainWindow.isMinimized())
          if (mainWindow.isMinimized()) mainWindow.restore()
          await new Promise(r => setTimeout(r, 300))

          await mainWindow.webContents.executeJavaScript(`document.querySelector('#winMax')?.click()`)
          await new Promise(r => setTimeout(r, 500))
          console.log('[smoke] after #winMax click, isMaximized:', mainWindow.isMaximized())
          if (mainWindow.isMaximized()) mainWindow.unmaximize()
          await new Promise(r => setTimeout(r, 400))

          const image = await mainWindow.webContents.capturePage()
          fs.writeFileSync(smokeShot, image.toPNG())
          console.log(`[smoke] screenshot: ${smokeShot}`)
        } catch (err) {
          console.error('[smoke]', err.message)
        } finally {
          app.quit()
        }
      }, 2200)
    })
  }
}

function stopServer () {
  quitting = true
  if (serverProc) {
    try { serverProc.kill() } catch {}
    serverProc = null
  }
}

ipcMain.on('win:minimize', () => {
  if (mainWindow) mainWindow.minimize()
})

ipcMain.on('win:toggle-maximize', () => {
  if (!mainWindow) return
  if (mainWindow.isMaximized()) mainWindow.unmaximize()
  else mainWindow.maximize()
})

ipcMain.on('win:close', () => {
  if (mainWindow) mainWindow.close()
})

ipcMain.handle('win:is-maximized', () => !!mainWindow?.isMaximized())

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.show()
    mainWindow.focus()
  })

  app.whenReady().then(async () => {
    const dataDir = app.isPackaged
      ? path.join(app.getPath('userData'), 'data')
      : path.join(ROOT, 'data')
    try {
      fs.mkdirSync(dataDir, { recursive: true })
      const url = await startServer(dataDir)
      await waitForServer(`${url}/api/state`)
      createWindow(url)
    } catch (err) {
      dialog.showErrorBox('HWtorrent', `Не удалось запустить приложение.\n${err.message}`)
      stopServer()
      app.quit()
    }
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && serverPort) {
      createWindow(`http://127.0.0.1:${serverPort}`)
    }
  })

  app.on('window-all-closed', () => {
    stopServer()
    if (process.platform !== 'darwin') app.quit()
  })

  app.on('before-quit', () => {
    saveWindowState()
    stopServer()
  })
}
