import { Router } from 'express';
import { submitContactMessage } from '../controllers/contactController.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();
const contactLimiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 5 });

router.post('/', contactLimiter, submitContactMessage);

export default router;
