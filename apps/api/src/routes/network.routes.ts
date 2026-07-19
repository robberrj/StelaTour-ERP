import { Router } from 'express';
import * as networkController from '../controllers/network.controller';
import { requirePermission } from '../middlewares/permissions.middleware';

const router = Router();

router.get('/clients', requirePermission('network', 'view'), networkController.getClients);
router.get('/status', requirePermission('network', 'view'), networkController.getServerStatus);

export default router;
