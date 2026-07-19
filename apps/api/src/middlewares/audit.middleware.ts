import { Request, Response, NextFunction } from 'express';
import { prisma } from '@stelatour/database';

// Audit middleware: logs all mutation operations (POST, PUT, PATCH, DELETE)
export function auditMiddleware(entity: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const method = req.method;
    const mutationMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];

    if (!mutationMethods.includes(method)) {
      next();
      return;
    }

    // Hook into res.json to capture after response is sent
    const originalJson = res.json.bind(res);
    res.json = function (body: any) {
      // Log asynchronously (don't block response)
      setImmediate(async () => {
        try {
          const actionMap: Record<string, string> = {
            POST: 'CREATE',
            PUT: 'UPDATE',
            PATCH: 'UPDATE',
            DELETE: 'DELETE',
          };

          await prisma.auditLog.create({
            data: {
              companyId: req.user?.companyId || '',
              userId: req.user?.id,
              action: actionMap[method] || 'UPDATE',
              entity,
              entityId: req.params.id || body?.data?.id || body?.id,
              oldValue: method === 'DELETE' ? JSON.stringify(req.body) : null,
              newValue: method !== 'DELETE' ? JSON.stringify(req.body) : null,
              ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || null,
              details: `${req.method} ${req.originalUrl}`,
            },
          });
        } catch (err) {
          console.error('[AUDIT] Failed to log:', err);
        }
      });

      return originalJson(body);
    } as any;

    next();
  };
}

// Explicit audit log helper
export async function logAudit(params: {
  companyId: string;
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  oldValue?: any;
  newValue?: any;
  ip?: string;
  details?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        companyId: params.companyId,
        userId: params.userId,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        oldValue: params.oldValue ? JSON.stringify(params.oldValue) : null,
        newValue: params.newValue ? JSON.stringify(params.newValue) : null,
        ip: params.ip,
        details: params.details,
      },
    });
  } catch (err) {
    console.error('[AUDIT] Failed to log:', err);
  }
}
