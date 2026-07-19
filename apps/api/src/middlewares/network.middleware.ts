import { Request, Response, NextFunction } from 'express';

// In-memory store of connected clients (for server mode)
interface ConnectedClient {
  ip: string;
  hostname?: string;
  userAgent?: string;
  username?: string;
  connectedAt: Date;
  lastActivity: Date;
  requestCount: number;
}

const connectedClients = new Map<string, ConnectedClient>();

export function networkMiddleware(req: Request, res: Response, next: NextFunction): void {
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
  const userAgent = req.headers['user-agent'] || '';

  const existing = connectedClients.get(ip) || {
    ip,
    hostname: req.hostname,
    userAgent,
    connectedAt: new Date(),
    lastActivity: new Date(),
    requestCount: 0,
  };

  existing.lastActivity = new Date();
  existing.requestCount++;
  existing.userAgent = userAgent;

  // If authenticated, store username
  const authHeader = req.headers.authorization;
  if (authHeader) {
    // Username will be set later by auth middleware if needed
  }

  connectedClients.set(ip, existing);

  // Clean up stale clients (> 5 minutes inactive)
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  for (const [key, client] of connectedClients) {
    if (client.lastActivity < fiveMinutesAgo) {
      connectedClients.delete(key);
    }
  }

  next();
}

export function getConnectedClients(): ConnectedClient[] {
  return Array.from(connectedClients.values());
}

export function updateClientUsername(ip: string, username: string): void {
  const client = connectedClients.get(ip);
  if (client) {
    client.username = username;
    connectedClients.set(ip, client);
  }
}
