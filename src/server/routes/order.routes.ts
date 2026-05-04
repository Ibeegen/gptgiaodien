import { Router } from 'express';
import { getOrders, createOrder, updateOrderStatus, adminProcessOrder, adminConfirmOrder, supplierProcessOrder, getOrderHistory } from '../controllers/order.controller.js';
import { requireAuth, requireAdmin, requireAgent, requireActiveAgent, requireSupplier } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', requireAuth as any, getOrders as any);
router.post('/', requireAuth as any, requireActiveAgent as any, createOrder as any);
router.get('/:id/history', requireAuth as any, getOrderHistory as any);
router.put('/:id/status', requireAuth as any, requireAdmin as any, updateOrderStatus as any);
router.put('/:id/admin-process', requireAuth as any, requireAdmin as any, adminProcessOrder as any);
router.put('/:id/admin-confirm', requireAuth as any, requireAdmin as any, adminConfirmOrder as any);
router.put('/:id/supplier-process', requireAuth as any, requireSupplier as any, supplierProcessOrder as any);

export default router;
