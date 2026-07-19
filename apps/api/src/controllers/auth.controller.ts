import { Request, Response, NextFunction } from 'express';
import { prisma } from '@stelatour/database';
import { verifyPassword, generateToken, hashPassword, refreshToken as refreshTok } from '@stelatour/auth';
import { logAudit } from '../middlewares/audit.middleware';
import { updateClientUsername } from '../middlewares/network.middleware';

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Usuário e senha são obrigatórios' });
    }

    // Find user by username (across all companies for now)
    const user = await prisma.user.findFirst({
      where: { username, deletedAt: null },
      include: {
        company: true,
        roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
        directPermissions: { include: { permission: true } },
      },
    });

    if (!user) {
      return res.status(401).json({ success: false, error: 'Usuário ou senha incorretos' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, error: 'Usuário desativado' });
    }

    const valid = await verifyPassword(password, user.password);
    if (!valid) {
      return res.status(401).json({ success: false, error: 'Usuário ou senha incorretos' });
    }

    // Build permissions list
    const permSet = new Set<string>();
    for (const ur of user.roles) {
      for (const rp of ur.role.permissions) {
        permSet.add(`${rp.permission.module}:${rp.permission.action}`);
      }
    }
    for (const up of user.directPermissions) {
      if (up.granted) permSet.add(`${up.permission.module}:${up.permission.action}`);
    }

    const secret = process.env.JWT_SECRET || 'stelatour-jwt-secret';
    const payload = {
      sub: user.id,
      companyId: user.companyId,
      username: user.username,
      roles: user.roles.map((ur) => ur.role.name),
    };

    const { token, refreshToken, expiresAt } = generateToken(payload, secret);

    // Create session
    await prisma.session.create({
      data: {
        userId: user.id,
        companyId: user.companyId,
        token,
        ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
        userAgent: req.headers['user-agent'] || '',
        expiresAt: new Date(expiresAt * 1000),
      },
    });

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Update network client username
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '';
    updateClientUsername(ip, user.username);

    await logAudit({
      companyId: user.companyId,
      userId: user.id,
      action: 'LOGIN',
      entity: 'User',
      entityId: user.id,
      ip: ip,
      details: `Login: ${user.username}`,
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          companyId: user.companyId,
          name: user.name,
          email: user.email,
          username: user.username,
          avatar: user.avatar,
          phone: user.phone,
          roles: user.roles.map((ur) => ur.role.name),
          permissions: Array.from(permSet),
        },
        token,
        refreshToken,
        expiresAt,
        company: {
          id: user.company.id,
          name: user.company.name,
          logo: user.company.logo,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.substring(7);
      await prisma.session.deleteMany({ where: { token } });
      if (req.user) {
        await logAudit({
          companyId: req.user.companyId,
          userId: req.user.id,
          action: 'LOGOUT',
          entity: 'User',
          entityId: req.user.id,
          details: `Logout: ${req.user.username}`,
        });
      }
    }
    res.json({ success: true, message: 'Logout realizado' });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, error: 'Refresh token required' });
    }

    const secret = process.env.JWT_SECRET || 'stelatour-jwt-secret';
    const session = await prisma.session.findFirst({
      where: { token: refreshToken },
      include: {
        user: {
          include: {
            roles: { include: { role: true } },
          },
        },
      },
    });

    if (!session || !session.user) {
      return res.status(401).json({ success: false, error: 'Invalid refresh token' });
    }

    const payload = {
      sub: session.user.id,
      companyId: session.user.companyId,
      username: session.user.username,
      roles: session.user.roles.map((ur) => ur.role.name),
    };

    const newTokens = refreshTok(refreshToken, secret, payload);

    // Update session token
    await prisma.session.update({
      where: { id: session.id },
      data: { token: newTokens.token, expiresAt: new Date(newTokens.expiresAt * 1000) },
    });

    res.json({ success: true, data: newTokens });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Not authenticated' });
    }
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        company: true,
        roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
      },
    });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({
      success: true,
      data: {
        ...req.user,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        phone: user.phone,
        company: user.company,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;
    // For now, just return success (email sending not configured yet)
    // In future: generate token, send email
    res.json({ success: true, message: 'Se o e-mail existir, um link será enviado' });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { token, newPassword } = req.body;
    // Stub: implement token verification later
    res.status(501).json({ success: false, error: 'Not implemented yet' });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Not authenticated' });

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Senha atual e nova senha são obrigatórias' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    const valid = await verifyPassword(currentPassword, user.password);
    if (!valid) return res.status(400).json({ success: false, error: 'Senha atual incorreta' });

    const hash = await hashPassword(newPassword);
    await prisma.user.update({ where: { id: user.id }, data: { password: hash } });

    await logAudit({
      companyId: req.user.companyId,
      userId: req.user.id,
      action: 'UPDATE',
      entity: 'User',
      entityId: user.id,
      details: 'Password changed',
    });

    res.json({ success: true, message: 'Senha alterada com sucesso' });
  } catch (err) {
    next(err);
  }
}
