import { Request, Response, NextFunction } from 'express';
import { prisma } from '@stelatour/database';
import { hashPassword } from '@stelatour/auth';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const { page = '1', pageSize = '25', search = '', sortBy = 'name', sortOrder = 'asc' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(pageSize as string);
    const take = parseInt(pageSize as string);

    const where: any = {
      companyId: req.user!.companyId,
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { email: { contains: search as string } },
        { username: { contains: search as string } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { [sortBy as string]: sortOrder },
        include: {
          roles: { include: { role: true } },
        },
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
          phone: true,
          avatar: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          roles: { include: { role: { select: { id: true, name: true } } } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data: users,
      meta: {
        page: parseInt(page as string),
        pageSize: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findFirst({
      where: { id: req.params.id, companyId: req.user!.companyId, deletedAt: null },
      include: {
        roles: { include: { role: true } },
        directPermissions: { include: { permission: true } },
      },
    });
    if (!user) return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, username, password, phone, isActive, roleIds } = req.body;
    if (!name || !email || !username || !password) {
      return res.status(400).json({ success: false, error: 'Nome, email, usuário e senha são obrigatórios' });
    }

    // Check existing
    const existing = await prisma.user.findFirst({
      where: {
        companyId: req.user!.companyId,
        OR: [{ username }, { email }],
        deletedAt: null,
      },
    });
    if (existing) {
      return res.status(400).json({ success: false, error: 'Usuário ou e-mail já cadastrado' });
    }

    const hash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        companyId: req.user!.companyId,
        name,
        email,
        username,
        password: hash,
        phone,
        isActive: isActive ?? true,
      },
    });

    // Assign roles
    if (roleIds && roleIds.length > 0) {
      await prisma.userRole.createMany({
        data: roleIds.map((roleId: string) => ({ userId: user.id, roleId })),
      });
    }

    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, phone, isActive, roleIds } = req.body;

    const user = await prisma.user.findFirst({
      where: { id: req.params.id, companyId: req.user!.companyId, deletedAt: null },
    });
    if (!user) return res.status(404).json({ success: false, error: 'Usuário não encontrado' });

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { name, email, phone, isActive },
    });

    // Update roles
    if (roleIds !== undefined) {
      await prisma.userRole.deleteMany({ where: { userId: user.id } });
      if (roleIds.length > 0) {
        await prisma.userRole.createMany({
          data: roleIds.map((roleId: string) => ({ userId: user.id, roleId })),
        });
      }
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findFirst({
      where: { id: req.params.id, companyId: req.user!.companyId, deletedAt: null },
    });
    if (!user) return res.status(404).json({ success: false, error: 'Usuário não encontrado' });

    // Soft delete
    await prisma.user.update({
      where: { id: user.id },
      data: { deletedAt: new Date(), isActive: false },
    });

    res.json({ success: true, message: 'Usuário removido' });
  } catch (err) {
    next(err);
  }
}

export async function toggleActive(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findFirst({
      where: { id: req.params.id, companyId: req.user!.companyId, deletedAt: null },
    });
    if (!user) return res.status(404).json({ success: false, error: 'Usuário não encontrado' });

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { isActive: !user.isActive },
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function resetUserPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { newPassword } = req.body;
    if (!newPassword) {
      return res.status(400).json({ success: false, error: 'Nova senha é obrigatória' });
    }

    const user = await prisma.user.findFirst({
      where: { id: req.params.id, companyId: req.user!.companyId, deletedAt: null },
    });
    if (!user) return res.status(404).json({ success: false, error: 'Usuário não encontrado' });

    const hash = await hashPassword(newPassword);
    await prisma.user.update({ where: { id: user.id }, data: { password: hash } });

    res.json({ success: true, message: 'Senha resetada com sucesso' });
  } catch (err) {
    next(err);
  }
}
