import { Router } from 'express';
import * as authController from '../controllers/auth.controller';

const router = Router();

// Public
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Protected
router.post('/logout', authController.logout);
router.get('/me', authController.me);
router.put('/change-password', authController.changePassword);

export default router;
