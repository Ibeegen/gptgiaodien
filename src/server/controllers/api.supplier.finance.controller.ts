import { Response } from 'express';
import { Order } from '../models/Order.js';
import { SupplierPayout } from '../models/SupplierPayout.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';

const getSupplierId = async (userId: string) => {
  const user = await User.findById(userId);
  return user?.supplierId;
};

export const getSupplierRevenue = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id);
    const supplierId = user?.supplierId;
    const userId = req.user?.id;

    // A supplier can be identified by their supplierId (ref to Supplier model) 
    // OR their userId (used in supplierUserId field in Products)
    const query: any = {
      $or: [
        { "items.supplierId": supplierId },
        { "items.supplierId": userId }
      ]
    };
    
    const orders = await Order.find(query).populate('items.productId');
    
    let totalRevenue = 0;
    let thisMonthRevenue = 0;
    let pendingRevenue = 0;
    let completedRevenue = 0;
    let cancelledRevenue = 0;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    orders.forEach(order => {
      order.items.forEach((item: any) => {
        // Check if this item belongs to the supplier
        const isSupplierItem = (supplierId && String(item.supplierId) === String(supplierId)) || (userId && String(item.supplierId) === String(userId));
        
        if (isSupplierItem) {
          const sPrice = item.supplierPrice || item.productId?.supplierPrice || item.productId?.costPrice || 0;
          const itemRevenue = sPrice * item.quantity;
          
          const status = item.status || order.status;

          if (['completed', 'delivered'].includes(status)) {
            completedRevenue += itemRevenue;
            totalRevenue += itemRevenue;
            if (order.createdAt >= startOfMonth) {
              thisMonthRevenue += itemRevenue;
            }
          } else if (['pending', 'approved', 'processing', 'shipping'].includes(status)) {
            pendingRevenue += itemRevenue;
          } else if (['cancelled', 'rejected', 'returned'].includes(status)) {
            cancelledRevenue += itemRevenue;
          }
        }
      });
    });

    res.json({
      totalRevenue,
      thisMonthRevenue,
      pendingRevenue,
      completedRevenue,
      cancelledRevenue
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching revenue' });
  }
};

export const getSupplierRevenueOrders = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id);
    const supplierId = user?.supplierId;
    const userId = req.user?.id;

    const query: any = {
      $or: [
        { "items.supplierId": supplierId },
        { "items.supplierId": userId }
      ]
    };
    
    const orders = await Order.find(query).populate('items.productId').sort({ createdAt: -1 });
    
    const result = orders.map(order => {
      let orderRevenue = 0;
      const supplierItems = order.items.filter((item: any) => 
        (supplierId && String(item.supplierId) === String(supplierId)) || (userId && String(item.supplierId) === String(userId))
      );

      supplierItems.forEach((item: any) => {
        const sPrice = item.supplierPrice || item.productId?.supplierPrice || item.productId?.costPrice || 0;
        orderRevenue += sPrice * item.quantity;
      });

      return {
        _id: order._id,
        customerName: order.customerName,
        createdAt: order.createdAt,
        status: order.status,
        revenue: orderRevenue,
        itemCount: supplierItems.length
      };
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching revenue orders' });
  }
};

export const getSupplierPayouts = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id);
    const supplierId = user?.supplierId;

    if (!supplierId) {
      return res.json({
        stats: { pending: 0, processing: 0, paid: 0 },
        payouts: []
      });
    }

    const payouts = await SupplierPayout.find({ supplierId }).sort({ createdAt: -1 });
    
    const stats = {
      pending: 0,
      processing: 0,
      paid: 0
    };

    payouts.forEach(p => {
      if (p.status === 'pending') stats.pending += p.netAmount;
      if (p.status === 'processing') stats.processing += p.netAmount;
      if (p.status === 'paid') stats.paid += p.netAmount;
    });

    res.json({
      stats,
      payouts
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching payouts' });
  }
};

export const getPayoutDetails = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id);
    const supplierId = user?.supplierId;

    if (!supplierId) return res.status(403).json({ message: 'Supplier profile not found' });

    const payout = await SupplierPayout.findOne({ _id: req.params.id, supplierId });
    if (!payout) return res.status(404).json({ message: 'Payout not found' });

    res.json(payout);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching payout details' });
  }
};
