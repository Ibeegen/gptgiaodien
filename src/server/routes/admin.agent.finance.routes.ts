import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware.js';
import { 
  getAllAgentPayouts, 
  generateAgentPayouts, 
  updateAgentPayoutStatus, 
  getAgentPayoutDetails 
} from '../controllers/admin.agent.finance.controller.js';

const router = Router();

router.use(requireAuth as any, requireAdmin as any);

router.get('/', getAllAgentPayouts as any);
router.post('/generate', generateAgentPayouts as any);
router.get('/:id', getAgentPayoutDetails as any);
router.patch('/:id', updateAgentPayoutStatus as any);

export default router;
