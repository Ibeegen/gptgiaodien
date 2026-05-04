import { Router } from 'express';
import { requireAuth, requireAgent } from '../middlewares/auth.middleware.js';
import { getMyPayouts, getPayoutDetail, getMyPendingCommissions } from '../controllers/api.agent.finance.controller.js';

const router = Router();

router.use(requireAuth as any, requireAgent as any);

router.get('/payouts', getMyPayouts as any);
router.get('/pending', getMyPendingCommissions as any);
router.get('/payouts/:id', getPayoutDetail as any);

export default router;
