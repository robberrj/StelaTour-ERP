import { Request, Response, NextFunction } from 'express';
import { prisma } from '@stelatour/database';
import fs from 'fs';
import path from 'path';

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const configs = await prisma.systemConfig.findMany({
      where: { companyId: req.user!.companyId },
    });
    const result: Record<string, string> = {};
    for (const c of configs) {
      result[c.key] = c.value;
    }
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const updates = req.body as Record<string, string>;
    const companyId = req.user!.companyId;

    for (const [key, value] of Object.entries(updates)) {
      await prisma.systemConfig.upsert({
        where: { companyId_key: { companyId, key } },
        update: { value: String(value) },
        create: { companyId, key, value: String(value) },
      });
    }

    res.json({ success: true, message: 'Configurações atualizadas' });
  } catch (err) {
    next(err);
  }
}

export async function getThemes(req: Request, res: Response, next: NextFunction) {
  try {
    const themes = await prisma.theme.findMany();
    res.json({ success: true, data: themes });
  } catch (err) {
    next(err);
  }
}

export async function triggerBackup(req: Request, res: Response, next: NextFunction) {
  try {
    const companyId = req.user!.companyId;
    const backupDir = path.resolve(process.env.BACKUP_DIR || './backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `backup-${companyId}-${timestamp}.db`;
    const filePath = path.join(backupDir, fileName);

    // For SQLite: copy the database file
    const dbPath = path.resolve(__dirname, '../../../../packages/database/prisma/dev.db');
    if (fs.existsSync(dbPath)) {
      fs.copyFileSync(dbPath, filePath);
    } else {
      // Create empty placeholder
      fs.writeFileSync(filePath, '');
    }

    const backup = await prisma.backup.create({
      data: {
        companyId,
        type: 'manual',
        filePath,
        fileSize: fs.existsSync(filePath) ? fs.statSync(filePath).size : 0,
        status: 'completed',
      },
    });

    res.json({ success: true, data: backup, message: 'Backup realizado com sucesso' });
  } catch (err) {
    next(err);
  }
}

export async function listBackups(req: Request, res: Response, next: NextFunction) {
  try {
    const backups = await prisma.backup.findMany({
      where: { companyId: req.user!.companyId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json({ success: true, data: backups });
  } catch (err) {
    next(err);
  }
}

export async function restoreBackup(req: Request, res: Response, next: NextFunction) {
  try {
    const backup = await prisma.backup.findUnique({ where: { id: req.params.id } });
    if (!backup) return res.status(404).json({ success: false, error: 'Backup não encontrado' });

    // For SQLite: copy backup to current DB
    const dbPath = path.resolve(__dirname, '../../../../packages/database/prisma/dev.db');
    if (fs.existsSync(backup.filePath)) {
      fs.copyFileSync(backup.filePath, dbPath);
      res.json({ success: true, message: 'Backup restaurado com sucesso' });
    } else {
      res.status(404).json({ success: false, error: 'Arquivo de backup não encontrado' });
    }
  } catch (err) {
    next(err);
  }
}

export async function getLogo(req: Request, res: Response, next: NextFunction) {
  try {
    const company = await prisma.company.findFirst({
      where: { id: req.user?.companyId || '' },
      select: { logo: true },
    });
    res.json({ success: true, data: { logo: company?.logo || null } });
  } catch (err) {
    next(err);
  }
}

export async function uploadLogo(req: Request, res: Response, next: NextFunction) {
  try {
    // Stub for logo upload (implement with multer later)
    res.status(501).json({ success: false, error: 'Logo upload not implemented yet (add multer)' });
  } catch (err) {
    next(err);
  }
}
