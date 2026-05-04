import { Router } from 'express';
import { requireAuth, requireSupplier, requireVerifiedSupplier } from '../middlewares/auth.middleware.js';
import { getSupplierProfile, updateSupplierProfile } from '../controllers/supplier.profile.controller.js';
import {
  getSupplierProducts,
  getSupplierProduct,
  createSupplierProduct,
  updateSupplierProduct,
  archiveSupplierProduct,
  submitProductForReview
} from '../controllers/api.supplier.product.controller.js';
import {
  getOrders,
  getOrderDetails,
  confirmOrderItem,
  rejectOrderItem,
  updateOrderItemStatus,
  updateOrderItemTracking
} from '../controllers/api.supplier.order.controller.js';
import {
  getSupplierRevenue,
  getSupplierRevenueOrders,
  getSupplierPayouts,
  getPayoutDetails
} from '../controllers/api.supplier.finance.controller.js';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount
} from '../controllers/notification.controller.js';
import {
  getGrowthStats,
  getGrowthNetwork,
  getGrowthCommissions,
  getGrowthReconciliations,
  setupGrowthCode
} from '../controllers/api.supplier.growth.controller.js';

const router = Router();

router.use(requireAuth as any, requireSupplier as any);

router.get('/profile', getSupplierProfile as any);
router.patch('/profile', updateSupplierProfile as any);

// Verified Supplier routes
router.get('/products', requireVerifiedSupplier as any, getSupplierProducts as any);
router.post('/products', requireVerifiedSupplier as any, createSupplierProduct as any);
router.get('/products/:id', requireVerifiedSupplier as any, getSupplierProduct as any);
router.patch('/products/:id', requireVerifiedSupplier as any, updateSupplierProduct as any);
router.patch('/products/:id/archive', requireVerifiedSupplier as any, archiveSupplierProduct as any);
router.post('/products/:id/submit-review', requireVerifiedSupplier as any, submitProductForReview as any);

// Order Management routes
router.get('/orders', requireVerifiedSupplier as any, getOrders as any);
router.get('/orders/:id', requireVerifiedSupplier as any, getOrderDetails as any);
router.patch('/orders/:orderId/items/:itemId/confirm', requireVerifiedSupplier as any, confirmOrderItem as any);
router.patch('/orders/:orderId/items/:itemId/reject', requireVerifiedSupplier as any, rejectOrderItem as any);
router.patch('/orders/:orderId/items/:itemId/status', requireVerifiedSupplier as any, updateOrderItemStatus as any);
router.patch('/orders/:orderId/items/:itemId/tracking', requireVerifiedSupplier as any, updateOrderItemTracking as any);

// Finance routes
router.get('/revenue', requireVerifiedSupplier as any, getSupplierRevenue as any);
router.get('/revenue/orders', requireVerifiedSupplier as any, getSupplierRevenueOrders as any);
router.get('/payouts', requireVerifiedSupplier as any, getSupplierPayouts as any);
router.get('/payouts/:id', requireVerifiedSupplier as any, getPayoutDetails as any);

// Growth routes
router.get('/growth/stats', requireVerifiedSupplier as any, getGrowthStats as any);
router.get('/growth/network', requireVerifiedSupplier as any, getGrowthNetwork as any);
router.get('/growth/commissions', requireVerifiedSupplier as any, getGrowthCommissions as any);
router.get('/growth/reconciliations', requireVerifiedSupplier as any, getGrowthReconciliations as any);
router.post('/growth/setup', requireVerifiedSupplier as any, setupGrowthCode as any);

// Notification routes
router.get('/notifications', getNotifications as any);
router.get('/notifications/unread-count', getUnreadCount as any);
router.patch('/notifications/read-all', markAllAsRead as any);
router.patch('/notifications/:id/read', markAsRead as any);

export default router;
