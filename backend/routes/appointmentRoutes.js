import { Router } from 'express';
import {
  cancelAppointment,
  createAppointment,
  downloadAppointmentCalendar,
  getAppointmentById,
  getMyAppointments,
  listAllAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', authenticate, authorize('patient', 'admin'), createAppointment);
router.get('/my', authenticate, getMyAppointments);
router.get('/', authenticate, authorize('admin'), listAllAppointments);
router.get('/:id/calendar', authenticate, downloadAppointmentCalendar);
router.get('/:id', authenticate, getAppointmentById);
router.patch('/:id/cancel', authenticate, cancelAppointment);
router.patch('/:id/status', authenticate, authorize('doctor', 'admin'), updateAppointmentStatus);

export default router;
