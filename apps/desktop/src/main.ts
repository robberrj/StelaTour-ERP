// =============================================================================
// StelaTour ERP - Electron Main Process
// =============================================================================

import { app, BrowserWindow, Tray, Menu, nativeImage, dialog, shell } from 'electron';
import * as path from 'path';
import { startApiServer, stopApiServer } from './ipc/server.ipc';
import { registerSystemIpc } from './ipc/system.ipc';
import { getConfig, setConfig } from './config';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;

const isDev = process.env.NODE_ENV !== 'production';
const WEB_PORT = process.env.VITE_PORT || 5173;
const API_PORT = process.env.API_PORT || 3000;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'StelaTour ERP',
    icon: path.join(__dirname, '../../assets/icon.png'),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  // Load the React app
  if (isDev) {
    mainWindow.loadURL(`http://localhost:${WEB_PORT}`);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../web/dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray(): void {
  // Create a simple tray icon (1x1 pixel for now - will use real icon later)
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Abrir StelaTour ERP',
      click: () => {
        mainWindow?.show();
        mainWindow?.focus();
      },
    },
    {
      label: 'Servidor API',
      submenu: [
        {
          label: 'Iniciar',
          click: () => startApiServer(),
        },
        {
          label: 'Parar',
          click: () => stopApiServer(),
        },
      ],
    },
    { type: 'separator' },
    {
      label: 'Modo',
      submenu: [
        {
          label: 'Servidor (com banco de dados)',
          type: 'radio',
          checked: getConfig('mode') === 'server',
          click: () => setConfig('mode', 'server'),
        },
        {
          label: 'Cliente (conectar a servidor)',
          type: 'radio',
          checked: getConfig('mode') === 'client',
          click: () => setConfig('mode', 'client'),
        },
      ],
    },
    { type: 'separator' },
    {
      label: 'Sair',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setToolTip('StelaTour ERP');
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    mainWindow?.show();
    mainWindow?.focus();
  });
}

// App lifecycle
app.whenReady().then(async () => {
  // Register IPC handlers
  registerSystemIpc();

  // Auto-start API server in server mode
  const mode = getConfig('mode');
  if (mode === 'server') {
    try {
      await startApiServer();
      console.log('API Server started automatically');
    } catch (err) {
      console.error('Failed to start API server:', err);
    }
  }

  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else {
      mainWindow?.show();
    }
  });
});

app.on('window-all-closed', () => {
  // On macOS, apps typically stay active
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
  stopApiServer();
});

// Handle certificate errors in development
app.on('certificate-error', (event, _webContents, _url, _error, _certificate, callback) => {
  if (isDev) {
    event.preventDefault();
    callback(true);
  } else {
    callback(false);
  }
});
