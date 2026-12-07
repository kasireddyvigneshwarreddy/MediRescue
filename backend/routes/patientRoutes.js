import { Router } from 'express';
import {
  getPatientDashboardStats,
  getPatientProfile,
  listPatients,
  updatePatientProfile,
} from '../controllers/patientController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/me', authenticate, authorize('patient', 'admin'), getPatientProfile);
router.put('/me', authenticate, authorize('patient'), updatePatientProfile);
router.get('/me/dashboard', authenticate, authorize('patient'), getPatientDashboardStats);
router.get('/', authenticate, authorize('admin'), listPatients);

export default router;
