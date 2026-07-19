import { Request, Response, NextFunction } from 'express';
import { prisma } from '@stelatour/database';
import { isAdmin, isSeller } from '@stelatour/auth';
import dayjs from 'dayjs';

export async function getStats(req: Request, res: Response, next: NextFunction) {
  try {
    const companyId = req.user!.companyId;
    const userId = req.user!.id;
    const roles = req.user!.roles;

    // For sellers, only show own data
    const salesFilter: any = { companyId, deletedAt: null };
    const reservationsFilter: any = { companyId, deletedAt: null };
    if (isSeller(roles) && !isAdmin(roles)) {
      salesFilter.userId = userId;
      reservationsFilter.userId = userId;
    }

    const today = dayjs().startOf('day').toDate();
    const monthStart = dayjs().startOf('month').toDate();
    const monthEnd = dayjs().endOf('month').toDate();

    // Parallel queries
    const [
      salesToday,
      salesMonth,
      totalClients,
      overdueAccounts,
      upcomingDepartures,
      pendingCommissions,
    ] = await Promise.all([
      prisma.sale.findMany({
        where: { ...salesFilter, saleDate: { gte: today } },
        select: { total: true },
      }),
      prisma.sale.findMany({
        where: { ...salesFilter, saleDate: { gte: monthStart, lte: monthEnd } },
        select: { total: true },
      }),
      prisma.client.count({ where: { companyId, deletedAt: null } }),
      prisma.accountReceivable.count({
        where: { companyId, status: 'pending', dueDate: { lt: new Date() } },
      }),
      prisma.reservation.count({
        where: {
          ...reservationsFilter,
          departureDate: { gte: new Date(), lte: dayjs().add(7, 'day').toDate() },
          status: 'confirmed',
        },
      }),
      prisma.commission.count({
        where: { companyId, userId: isSeller(roles) && !isAdmin(roles) ? userId : undefined, status: 'pending' },
      }),
    ]);

    const sumToday = salesToday.reduce((acc, s) => acc + s.total, 0);
    const sumMonth = salesMonth.reduce((acc, s) => acc + s.total, 0);
    const avgTicket = salesMonth.length > 0 ? sumMonth / salesMonth.length : 0;

    // Cash flow (simplified: income from paid sales, outcome from paid accounts payable)
    const [income, outcome] = await Promise.all([
      prisma.payment.aggregate({
        where: { companyId, status: 'completed' },
        _sum: { amount: true },
      }),
      prisma.accountPayable.aggregate({
        where: { companyId, status: 'paid' },
        _sum: { amount: true },
      }),
    ]);

    const cashFlow = {
      income: income._sum.amount || 0,
      outcome: outcome._sum.amount || 0,
      balance: (income._sum.amount || 0) - (outcome._sum.amount || 0),
    };

    // Monthly revenue (last 12 months)
    const monthlyRevenue = [];
    for (let i = 11; i >= 0; i--) {
      const start = dayjs().subtract(i, 'month').startOf('month').toDate();
      const end = dayjs().subtract(i, 'month').endOf('month').toDate();
      const sales = await prisma.sale.findMany({
        where: { ...salesFilter, saleDate: { gte: start, lte: end } },
        select: { total: true },
      });
      const rev = sales.reduce((acc, s) => acc + s.total, 0);
      monthlyRevenue.push({
        month: dayjs(start).format('MMM YYYY'),
        revenue: rev,
        profit: rev * 0.15, // stub profit calculation
      });
    }

    // Top sellers
    const topSellers = await prisma.user.findMany({
      where: { companyId, deletedAt: null, isActive: true },
      include: {
        roles: { include: { role: true } },
      },
    });

    const sellerStats = [];
    for (const seller of topSellers) {
      const hasSellerRole = seller.roles.some((ur) => ur.role.name === 'Vendedor' || ur.role.name === 'Administrador' || ur.role.name === 'Gerente');
      if (!hasSellerRole) continue;
      const sellerSales = await prisma.sale.findMany({
        where: { companyId, userId: seller.id, saleDate: { gte: monthStart }, deletedAt: null },
        select: { total: true },
      });
      const total = sellerSales.reduce((acc, s) => acc + s.total, 0);
      if (total > 0) {
        sellerStats.push({ name: seller.name, total, count: sellerSales.length });
      }
    }
    sellerStats.sort((a, b) => b.total - a.total);

    res.json({
      success: true,
      data: {
        salesToday: { count: salesToday.length, total: sumToday },
        salesMonth: { count: salesMonth.length, total: sumMonth },
        averageTicket: avgTicket,
        profit: sumMonth * 0.15,
        overdueAccounts,
        upcomingDepartures,
        availableCommissions: pendingCommissions,
        cashFlow,
        monthlyRevenue,
        topSellers: sellerStats.slice(0, 5),
        totalClients,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getSalesChart(req: Request, res: Response, next: NextFunction) {
  try {
    const companyId = req.user!.companyId;
    const { period = 'month' } = req.query; // month, year
    const data = [];

    const months = period === 'year' ? 12 : 1;
    for (let i = months - 1; i >= 0; i--) {
      const start = dayjs().subtract(i, 'month').startOf('month').toDate();
      const end = dayjs().subtract(i, 'month').endOf('month').toDate();
      const sales = await prisma.sale.findMany({
        where: { companyId, saleDate: { gte: start, lte: end }, deletedAt: null },
        select: { total: true },
      });
      data.push({
        month: dayjs(start).format('MMM YYYY'),
        total: sales.reduce((acc, s) => acc + s.total, 0),
        count: sales.length,
      });
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getRanking(req: Request, res: Response, next: NextFunction) {
  try {
    const companyId = req.user!.companyId;
    const monthStart = dayjs().startOf('month').toDate();

    const users = await prisma.user.findMany({
      where: { companyId, deletedAt: null, isActive: true },
      select: { id: true, name: true },
    });

    const ranking = [];
    for (const user of users) {
      const sales = await prisma.sale.findMany({
        where: { companyId, userId: user.id, saleDate: { gte: monthStart }, deletedAt: null },
        select: { total: true },
      });
      const total = sales.reduce((acc, s) => acc + s.total, 0);
      if (total > 0) ranking.push({ userId: user.id, name: user.name, total, count: sales.length });
    }
    ranking.sort((a, b) => b.total - a.total);

    res.json({ success: true, data: ranking.map((r, i) => ({ ...r, position: i + 1 })) });
  } catch (err) {
    next(err);
  }
}

export async function getNotifications(req: Request, res: Response, next: NextFunction) {
  try {
    const notifications = await prisma.notification.findMany({
      where: {
        companyId: req.user!.companyId,
        OR: [{ userId: req.user!.id }, { userId: null }],
        isRead: false,
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json({ success: true, data: notifications });
  } catch (err) {
    next(err);
  }
}

export async function markNotificationRead(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: true },
    });
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    next(err);
  }
}
