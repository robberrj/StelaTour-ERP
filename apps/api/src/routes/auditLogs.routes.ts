import { Router } from 'express';
import * as auditLogsController from '../controllers/auditLogs.controller';
import { requirePermission } from '../middlewares/permissions.middleware';

const router = Router();

router.get('/', requirePermission('audit_logs', 'view'), auditLogsController.list);
router.get('/export', requirePermission('audit_logs', 'view'), auditLogsController.exportExcel);

export default router;
