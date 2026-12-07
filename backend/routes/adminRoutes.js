import { Router } from 'express';
import {
  getAdminStats,
  listContactMessages,
  listUsers,
  toggleUserStatus,
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', listUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/messages', listContactMessages);

export default router;
