// =============================================================================
// StelaTour ERP - System IPC (file dialogs, notifications, window controls)
// =============================================================================

import { ipcMain, dialog, shell, app, BrowserWindow, Notification } from 'electron';
import { getConfig, setConfig, getAllConfig } from '../config';
import { startApiServer, stopApiServer, getServerStatus } from './server.ipc';

export function registerSystemIpc(): void {
  // Server management
  ipcMain.handle('server:start', async () => {
    return startApiServer();
  });

  ipcMain.handle('server:stop', () => {
    return stopApiServer();
  });

  ipcMain.handle('server:status', () => {
    return getServerStatus();
  });

  // System info
  ipcMain.handle('system:getVersion', () => {
    return app.getVersion();
  });

  ipcMain.handle('system:getPlatform', () => {
    return {
      platform: process.platform,
      arch: process.arch,
      version: process.getSystemVersion?.() || 'unknown',
    };
  });

  // File dialogs
  ipcMain.handle('system:showOpenDialog', async (_event: any, options: any) => {
    const result = await dialog.showOpenDialog(options);
    return result;
  });

  ipcMain.handle('system:showSaveDialog', async (_event: any, options: any) => {
    const result = await dialog.showSaveDialog(options);
    return result;
  });

  // Open external URL
  ipcMain.handle('system:openExternal', async (_event: any, url: string) => {
    await shell.openExternal(url);
    return { success: true };
  });

  // Window controls
  ipcMain.handle('window:minimize', (event: any) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    win?.minimize();
    return { success: true };
  });

  ipcMain.handle('window:maximize', (event: any) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win?.isMaximized()) {
      win.unmaximize();
    } else {
      win?.maximize();
    }
    return { success: true };
  });

  ipcMain.handle('window:close', (event: any) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    win?.close();
    return { success: true };
  });

  // Config management
  ipcMain.handle('config:get', (_event: any, key: string) => {
    return getConfig(key as any);
  });

  ipcMain.handle('config:set', (_event: any, key: string, value: any) => {
    setConfig(key, value);
    return { success: true };
  });

  ipcMain.handle('config:getAll', () => {
    return getAllConfig();
  });

  // Notifications
  ipcMain.handle('notification:show', (_event: any, title: string, body: string) => {
    if (Notification.isSupported()) {
      const notification = new Notification({ title, body });
      notification.show();
      return { success: true };
    }
    return { success: false, error: 'Notifications not supported' };
  });
}
