import { Router } from 'express';
import * as usersController from '../controllers/users.controller';
import { requirePermission } from '../middlewares/permissions.middleware';
import { auditMiddleware } from '../middlewares/audit.middleware';

const router = Router();

router.get('/', requirePermission('users', 'view'), usersController.list);
router.get('/:id', requirePermission('users', 'view'), usersController.getById);
router.post('/', requirePermission('users', 'create'), auditMiddleware('User'), usersController.create);
router.put('/:id', requirePermission('users', 'edit'), auditMiddleware('User'), usersController.update);
router.delete('/:id', requirePermission('users', 'delete'), auditMiddleware('User'), usersController.remove);
router.post('/:id/toggle-active', requirePermission('users', 'edit'), auditMiddleware('User'), usersController.toggleActive);
router.put('/:id/password', requirePermission('users', 'edit'), usersController.resetUserPassword);

export default router;
