import { Request, Response, NextFunction } from 'express';
import { getConnectedClients } from '../middlewares/network.middleware';
import os from 'os';

export async function getClients(req: Request, res: Response, next: NextFunction) {
  try {
    const clients = getConnectedClients();
    res.json({
      success: true,
      data: clients.map((c) => ({
        ...c,
        status: Date.now() - c.lastActivity.getTime() < 60000 ? 'online' : 'idle',
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getServerStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const clients = getConnectedClients();
    res.json({
      success: true,
      data: {
        server: {
          hostname: os.hostname(),
          platform: os.platform(),
          arch: os.arch(),
          cpuCount: os.cpus().length,
          totalMemory: os.totalmem(),
          freeMemory: os.freemem(),
          uptime: os.uptime(),
          nodeVersion: process.version,
          pid: process.pid,
        },
        network: {
          connectedClients: clients.length,
          activeClients: clients.filter((c) => Date.now() - c.lastActivity.getTime() < 60000).length,
        },
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
}
