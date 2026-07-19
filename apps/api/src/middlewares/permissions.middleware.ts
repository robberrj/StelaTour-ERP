import { Request, Response, NextFunction } from 'express';
import { checkPermission } from '@stelatour/auth';

export function requirePermission(module: string, action: string | string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const actions = Array.isArray(action) ? action : [action];
    const hasPermission = actions.some((a) => checkPermission(req.user!.permissions, module, a));

    if (!hasPermission) {
      res.status(403).json({
        success: false,
        error: `Permission denied: ${module}.${Array.isArray(action) ? action.join('/') : action}`,
      });
      return;
    }

    next();
  };
}

// Admin-only check
export function requireAdmin() {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }
    if (!req.user.roles.includes('Administrador')) {
      res.status(403).json({ success: false, error: 'Admin access required' });
      return;
    }
    next();
  };
}
