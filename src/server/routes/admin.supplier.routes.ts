import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware.js';
import { getSuppliers, getSupplierDetail, verifySupplier, rejectSupplier, getSupplierEntities } from '../controllers/admin.supplier.controller.js';
import { getSupplierProducts, approveSupplierProduct, rejectSupplierProduct } from '../controllers/admin.supplier.product.controller.js';
import { getAllPayouts, generatePayout, updatePayoutStatus } from '../controllers/admin.finance.controller.js';

const router = Router();

router.use(requireAuth as any, requireAdmin as any);

router.get('/products', getSupplierProducts as any);
router.patch('/products/:id/approve', approveSupplierProduct as any);
router.patch('/products/:id/reject', rejectSupplierProduct as any);

router.get('/entities', getSupplierEntities as any);
router.get('/', getSuppliers as any);
router.get('/:id', getSupplierDetail as any);
router.patch('/:id/verify', verifySupplier as any);
router.patch('/:id/reject', rejectSupplier as any);

// Payout management
router.get('/finance/payouts', getAllPayouts as any);
router.post('/finance/payouts/generate', generatePayout as any);
router.patch('/finance/payouts/:id', updatePayoutStatus as any);

export default router;
