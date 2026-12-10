import { Router } from 'express';
import {
  changeContactMessageStatus,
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
router.patch('/messages/:id/status', changeContactMessageStatus);

export default router;
