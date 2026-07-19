import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { requirePermission } from '../middlewares/permissions.middleware';

const router = Router();

router.get('/stats', requirePermission('dashboard', 'view'), dashboardController.getStats);
router.get('/sales-chart', requirePermission('dashboard', 'view'), dashboardController.getSalesChart);
router.get('/ranking', requirePermission('dashboard', 'view'), dashboardController.getRanking);
router.get('/notifications', dashboardController.getNotifications);
router.put('/notifications/:id/read', dashboardController.markNotificationRead);

export default router;
