import { Router } from 'express';
import {
  createDoctor,
  deleteDoctor,
  getDoctorAvailableSlots,
  getDoctorById,
  getDoctorDashboard,
  getDoctorSpecializations,
  listDoctors,
  updateDoctor,
  updateDoctorAvailability,
} from '../controllers/doctorController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listDoctors);
router.get('/specializations', getDoctorSpecializations);
router.get('/dashboard/me', authenticate, authorize('doctor'), getDoctorDashboard);
router.put('/:id/availability', authenticate, authorize('admin'), updateDoctorAvailability);
router.get('/:id', getDoctorById);
router.get('/:id/slots', getDoctorAvailableSlots);
router.post('/', authenticate, authorize('admin'), createDoctor);
router.put('/:id', authenticate, authorize('admin'), updateDoctor);
router.delete('/:id', authenticate, authorize('admin'), deleteDoctor);

export default router;
