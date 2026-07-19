// =============================================================================
// StelaTour ERP - Server IPC (start/stop local API server)
// =============================================================================

import { BrowserWindow } from 'electron';
import { ChildProcess, spawn } from 'child_process';
import * as path from 'path';
import { getConfig } from '../config';

let serverProcess: ChildProcess | null = null;
let serverRunning = false;

export async function startApiServer(): Promise<{ success: boolean; port?: number; error?: string }> {
  if (serverRunning) {
    return { success: false, error: 'Server already running' };
  }

  const port = getConfig('serverPort') || 3000;
  const apiPath = path.resolve(__dirname, '../../../api/dist/server.js');

  return new Promise((resolve) => {
    try {
      // Spawn the API server as a child process
      serverProcess = spawn('node', [apiPath], {
        env: {
          ...process.env,
          PORT: port.toString(),
          NODE_ENV: process.env.NODE_ENV || 'production',
        },
        stdio: ['pipe', 'pipe', 'pipe'],
        cwd: path.resolve(__dirname, '../../../api'),
      });

      let started = false;

      serverProcess.stdout?.on('data', (data: Buffer) => {
        const message = data.toString();
        console.log(`[API Server] ${message}`);

        // Detect server started message
        if (message.includes('listening') || message.includes('started') || message.includes('Server')) {
          if (!started) {
            started = true;
            serverRunning = true;

            // Notify renderer
            const windows = BrowserWindow.getAllWindows();
            windows.forEach((win: BrowserWindow) => win.webContents.send('server:started', { port }));

            resolve({ success: true, port });
          }
        }
      });

      serverProcess.stderr?.on('data', (data: Buffer) => {
        console.error(`[API Server Error] ${data.toString()}`);
      });

      serverProcess.on('close', (code: number | null) => {
        console.log(`API Server exited with code ${code}`);
        serverRunning = false;
        serverProcess = null;

        // Notify renderer
        const windows = BrowserWindow.getAllWindows();
        windows.forEach((win: BrowserWindow) => win.webContents.send('server:stopped', { code }));
      });

      serverProcess.on('error', (err: Error) => {
        console.error('Failed to start API server:', err);
        serverRunning = false;
        serverProcess = null;
        resolve({ success: false, error: err.message });
      });

      // Timeout after 10 seconds
      setTimeout(() => {
        if (!started) {
          started = true;
          serverRunning = !!serverProcess;
          resolve({ success: serverRunning, port: serverRunning ? port : undefined, error: serverRunning ? undefined : 'Timeout' });
        }
      }, 10000);
    } catch (err: any) {
      resolve({ success: false, error: err.message });
    }
  });
}

export function stopApiServer(): { success: boolean } {
  if (!serverProcess) {
    return { success: true };
  }

  try {
    serverProcess.kill('SIGTERM');
    serverRunning = false;
    serverProcess = null;
    return { success: true };
  } catch (err: any) {
    console.error('Failed to stop API server:', err);
    return { success: false };
  }
}

export function getServerStatus(): { running: boolean; port?: number } {
  return {
    running: serverRunning,
    port: serverRunning ? getConfig('serverPort') : undefined,
  };
}
