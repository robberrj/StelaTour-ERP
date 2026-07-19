import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '@stelatour/auth';
import { prisma } from '@stelatour/database';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        companyId: string;
        username: string;
        roles: string[];
        permissions: string[];
      };
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, error: 'No token provided' });
      return;
    }

    const token = authHeader.substring(7);
    const secret = process.env.JWT_SECRET || 'stelatour-jwt-secret';

    let payload: JwtPayload;
    try {
      payload = verifyToken<JwtPayload>(token, secret);
    } catch (err) {
      res.status(401).json({ success: false, error: 'Invalid or expired token' });
      return;
    }

    // Verify user exists and fetch permissions
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
        directPermissions: { include: { permission: true } },
      },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ success: false, error: 'User not found or inactive' });
      return;
    }

    // Collect permissions: from roles + direct permissions
    const permSet = new Set<string>();
    for (const ur of user.roles) {
      for (const rp of ur.role.permissions) {
        permSet.add(`${rp.permission.module}:${rp.permission.action}`);
      }
    }
    for (const up of user.directPermissions) {
      if (up.granted) {
        permSet.add(`${up.permission.module}:${up.permission.action}`);
      }
    }

    req.user = {
      id: user.id,
      companyId: user.companyId,
      username: user.username,
      roles: user.roles.map((ur) => ur.role.name),
      permissions: Array.from(permSet),
    };

    next();
  } catch (err) {
    next(err);
  }
}

// Optional auth: populates user if token present, but doesn't fail if missing
export async function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }
  try {
    await authMiddleware(req, res, next);
  } catch {
    next();
  }
}
