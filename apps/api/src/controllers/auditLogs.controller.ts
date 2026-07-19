import { Request, Response, NextFunction } from 'express';
import { prisma } from '@stelatour/database';
import ExcelJS from 'exceljs';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const {
      page = '1',
      pageSize = '50',
      search = '',
      action = '',
      entity = '',
      startDate = '',
      endDate = '',
    } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(pageSize as string);
    const take = parseInt(pageSize as string);

    const where: any = { companyId: req.user!.companyId };
    if (action) where.action = action;
    if (entity) where.entity = entity;
    if (search) {
      where.OR = [
        { details: { contains: search as string } },
        { entity: { contains: search as string } },
      ];
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, username: true } },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    res.json({
      success: true,
      data: logs,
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

export async function exportExcel(req: Request, res: Response, next: NextFunction) {
  try {
    const where: any = { companyId: req.user!.companyId };

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 10000,
      include: {
        user: { select: { name: true, username: true } },
      },
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Audit Logs');

    sheet.columns = [
      { header: 'Data/Hora', key: 'createdAt', width: 22 },
      { header: 'Usuário', key: 'user', width: 25 },
      { header: 'Ação', key: 'action', width: 12 },
      { header: 'Entidade', key: 'entity', width: 20 },
      { header: 'ID', key: 'entityId', width: 36 },
      { header: 'IP', key: 'ip', width: 18 },
      { header: 'Detalhes', key: 'details', width: 60 },
    ];

    for (const log of logs) {
      sheet.addRow({
        createdAt: log.createdAt.toISOString(),
        user: log.user?.name || log.user?.username || '-',
        action: log.action,
        entity: log.entity,
        entityId: log.entityId || '-',
        ip: log.ip || '-',
        details: log.details || '-',
      });
    }

    // Header style
    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1976D2' },
    };
    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=audit-logs-${Date.now()}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
}
