// =============================================================================
// StelaTour ERP - API Server Entry Point
// =============================================================================

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';

import { authMiddleware } from './middlewares/auth.middleware';
import { errorMiddleware } from './middlewares/error.middleware';
import { networkMiddleware } from './middlewares/network.middleware';

import authRoutes from './routes/auth.routes';
import usersRoutes from './routes/users.routes';
import dashboardRoutes from './routes/dashboard.routes';
import settingsRoutes from './routes/settings.routes';
import auditLogsRoutes from './routes/auditLogs.routes';
import networkRoutes from './routes/network.routes';
import healthRoutes from './routes/health.routes';

const app = express();

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

const PORT = parseInt(process.env.API_PORT || '3000', 10);
const HOST = process.env.API_HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';

// -----------------------------------------------------------------------------
// Global middlewares
// -----------------------------------------------------------------------------

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow LAN connections and localhost
      if (!origin) return cb(null, true);
      const allowed = [
        /^http:\/\/localhost(:\d+)?$/,
        /^http:\/\/127\.0\.0\.1(:\d+)?$/,
        /^http:\/\/192\.168\.\d+\.\d+(:\d+)?$/,
        /^http:\/\/10\.\d+\.\d+\.\d+(:\d+)?$/,
        /^http:\/\/172\.(1[6-9]|2\d|3[01])\.\d+\.\d+(:\d+)?$/,
      ];
      if (allowed.some((re) => re.test(origin))) return cb(null, true);
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Static files (uploads, backups, etc.)
const uploadsDir = path.resolve(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// -----------------------------------------------------------------------------
// Network middleware (tracks connected clients)
// -----------------------------------------------------------------------------
app.use(networkMiddleware);

// -----------------------------------------------------------------------------
// Public routes
// -----------------------------------------------------------------------------
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);

// -----------------------------------------------------------------------------
// Protected routes
// -----------------------------------------------------------------------------
app.use('/api/users', authMiddleware, usersRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);
app.use('/api/settings', authMiddleware, settingsRoutes);
app.use('/api/audit-logs', authMiddleware, auditLogsRoutes);
app.use('/api/network', authMiddleware, networkRoutes);

// -----------------------------------------------------------------------------
// Error handler
// -----------------------------------------------------------------------------
app.use(errorMiddleware);

// -----------------------------------------------------------------------------
// Start server
// -----------------------------------------------------------------------------
export function startServer(port = PORT, host = HOST) {
  return new Promise<any>((resolve) => {
    const server = app.listen(port, host, () => {
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      console.log(`\n🚀 StelaTour API running on http://${host}:${actualPort}`);
      console.log(`   Environment: ${NODE_ENV}`);
      console.log(`   Local:   http://localhost:${actualPort}`);
      if (host === '0.0.0.0') {
        const nets = require('os').networkInterfaces();
        for (const name of Object.keys(nets)) {
          for (const net of nets[name] || []) {
            if (net.family === 'IPv4' && !net.internal) {
              console.log(`   Network: http://${net.address}:${actualPort}`);
            }
          }
        }
      }
      console.log('');
      resolve(server);
    });
  });
}

// Direct execution
if (require.main === module) {
  startServer();
}

export default app;
