import { Router } from 'express';
import { requireAuth, requireSupplier } from '../middlewares/auth.middleware.js';
import { 
  getSupplierProfile, updateSupplierProfile, 
  getProducts, addProduct, updateProduct, 
  getOrders, updateOrderItemStatus, getStats 
} from '../controllers/supplier-portal.controller.js';

const router = Router();

router.use(requireAuth as any, requireSupplier as any);

router.get('/me', getSupplierProfile as any);
router.put('/me', updateSupplierProfile as any);

router.get('/products', getProducts as any);
router.post('/products', addProduct as any);
router.put('/products/:id', updateProduct as any);

router.get('/orders', getOrders as any);
router.put('/orders/:orderId/items/:itemId/status', updateOrderItemStatus as any);

router.get('/stats', getStats as any);

export default router;
