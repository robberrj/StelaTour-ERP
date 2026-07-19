import { Router } from 'express';
import * as settingsController from '../controllers/settings.controller';
import { requirePermission, requireAdmin } from '../middlewares/permissions.middleware';
import { auditMiddleware } from '../middlewares/audit.middleware';

const router = Router();

router.get('/', requirePermission('settings', 'view'), settingsController.getAll);
router.put('/', requirePermission('settings', 'edit'), auditMiddleware('Settings'), settingsController.update);
router.get('/themes', settingsController.getThemes);
router.post('/backup', requirePermission('backup', 'create'), settingsController.triggerBackup);
router.get('/backups', requirePermission('backup', 'view'), settingsController.listBackups);
router.post('/backups/:id/restore', requireAdmin(), settingsController.restoreBackup);
router.get('/logo', settingsController.getLogo);
router.post('/logo', requireAdmin(), settingsController.uploadLogo);

export default router;
