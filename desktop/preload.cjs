const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('hwDesktop', {
  isDesktop: true,
  platform: process.platform,
  minimize: () => ipcRenderer.send('win:minimize'),
  toggleMaximize: () => ipcRenderer.send('win:toggle-maximize'),
  close: () => ipcRenderer.send('win:close'),
  isMaximized: () => ipcRenderer.invoke('win:is-maximized'),
  onWindowState: callback => {
    ipcRenderer.on('win:state', (_event, state) => callback(state))
  }
})
