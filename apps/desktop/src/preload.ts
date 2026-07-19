// =============================================================================
// StelaTour ERP - Electron Preload (contextBridge)
// =============================================================================

import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods to the renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Server management
  server: {
    start: () => ipcRenderer.invoke('server:start'),
    stop: () => ipcRenderer.invoke('server:stop'),
    status: () => ipcRenderer.invoke('server:status'),
    onStart: (callback: (event: any, data: any) => void) => {
      ipcRenderer.on('server:started', callback);
      return () => ipcRenderer.removeListener('server:started', callback);
    },
    onStop: (callback: (event: any, data: any) => void) => {
      ipcRenderer.on('server:stopped', callback);
      return () => ipcRenderer.removeListener('server:stopped', callback);
    },
  },

  // System operations
  system: {
    getAppVersion: () => ipcRenderer.invoke('system:getVersion'),
    getPlatform: () => ipcRenderer.invoke('system:getPlatform'),
    showOpenDialog: (options: any) => ipcRenderer.invoke('system:showOpenDialog', options),
    showSaveDialog: (options: any) => ipcRenderer.invoke('system:showSaveDialog', options),
    openExternal: (url: string) => ipcRenderer.invoke('system:openExternal', url),
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
  },

  // Config
  config: {
    get: (key: string) => ipcRenderer.invoke('config:get', key),
    set: (key: string, value: any) => ipcRenderer.invoke('config:set', key, value),
    getAll: () => ipcRenderer.invoke('config:getAll'),
  },

  // Notifications
  notification: {
    show: (title: string, body: string) => ipcRenderer.invoke('notification:show', title, body),
  },
});
