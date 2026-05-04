import { Router } from 'express';
import { login, register, registerSupplier, getCollaborators, updateCollaboratorStatus, getAgentInfo, getMe, updateProfile, getReferrerInfo } from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/register', register as any);
router.post('/supplier-register', registerSupplier as any);
router.post('/login', login as any);
router.get('/me', requireAuth as any, getMe as any);
router.get('/referrer-info', getReferrerInfo as any);
router.put('/update-profile', requireAuth as any, updateProfile as any);
router.get('/agent/:id', getAgentInfo as any);
router.get('/collaborators', requireAuth as any, getCollaborators as any);
router.put('/collaborators/:collaboratorId/status', requireAuth as any, updateCollaboratorStatus as any);

export default router;
