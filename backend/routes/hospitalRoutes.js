import { Router } from 'express';
import {
  createHospital,
  deleteHospital,
  getHospitalById,
  getHospitalFilterOptions,
  listHospitals,
  updateHospital,
} from '../controllers/hospitalController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listHospitals);
router.get('/filters', getHospitalFilterOptions);
router.get('/:id', getHospitalById);
router.post('/', authenticate, authorize('admin'), createHospital);
router.put('/:id', authenticate, authorize('admin'), updateHospital);
router.delete('/:id', authenticate, authorize('admin'), deleteHospital);

export default router;
