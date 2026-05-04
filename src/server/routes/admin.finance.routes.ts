import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware.js';
import { getAllPayouts, generatePayout, updatePayoutStatus } from '../controllers/admin.finance.controller.js';

const router = Router();

router.use(requireAuth as any, requireAdmin as any);

router.get('/', getAllPayouts as any);
router.post('/generate', generatePayout as any);
router.patch('/:id/status', updatePayoutStatus as any);

export default router;
