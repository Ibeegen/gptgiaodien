import { Response, Request } from 'express';
import { SupplierPayout } from '../models/SupplierPayout.js';
import { Order } from '../models/Order.js';
import { Supplier } from '../models/Supplier.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';

export const getAllPayouts = async (req: Request, res: Response) => {
  try {
    const payouts = await SupplierPayout.find().populate('supplierId', 'name').sort({ createdAt: -1 });
    res.json(payouts);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const generatePayout = async (req: Request, res: Response) => {
  try {
    const { supplierId, periodStart, periodEnd } = req.body;
    
    // Find all orders for this supplier in the period
    const start = new Date(periodStart);
    const end = new Date(periodEnd);
    end.setHours(23, 59, 59, 999); // Include the entire end day

    console.log(`Generating payout for supplier ${supplierId} from ${start.toISOString()} to ${end.toISOString()}`);

    const orders = await Order.find({
      "items.supplierId": supplierId,
      createdAt: { $gte: start, $lte: end }
    }).populate('items.productId');

    console.log(`Found ${orders.length} orders potentially containing items for this supplier.`);

    let totalOrders = 0;
    let grossAmount = 0;

    orders.forEach(order => {
      let orderHasSupplierItem = false;
      order.items.forEach((item: any) => {
        const isMatch = String(item.supplierId) === String(supplierId);
        // We include items that are shipped, delivered or completed (anything past pending/processing)
        // Or maybe just delivered/completed for payout
        const isEligible = ['delivered', 'completed', 'shipped'].includes(item.status);
        
        if (isMatch && isEligible) {
          const sPrice = item.supplierPrice || item.productId?.supplierPrice || item.productId?.costPrice || 0;
          grossAmount += sPrice * item.quantity;
          orderHasSupplierItem = true;
          console.log(`- Included item from Order ${order._id}: ${item.quantity} x ${sPrice}`);
        }
      });
      if (orderHasSupplierItem) totalOrders++;
    });

    console.log(`Final results: ${totalOrders} orders, gross: ${grossAmount}`);

    const platformFee = Math.round(grossAmount * 0.02); // 2% platform fee
    const netAmount = grossAmount - platformFee;

    const payout = new SupplierPayout({
      supplierId,
      periodStart,
      periodEnd,
      totalOrders,
      grossAmount,
      platformFee,
      netAmount,
      status: 'pending'
    });

    await payout.save();
    res.status(201).json(payout);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePayoutStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const payout = await SupplierPayout.findById(id);
    if (!payout) return res.status(404).json({ message: 'Payout not found' });

    payout.status = status;
    if (note) payout.note = note;
    
    if (status === 'paid') {
      payout.paidAt = new Date();
      
      // Notify supplier
      const supplierUser = await User.findOne({ supplierId: payout.supplierId });
      if (supplierUser) {
        await Notification.create({
          userId: supplierUser._id,
          title: 'Thanh toán đối soát đã hoàn tất',
          message: `Kỳ đối soát từ ${payout.periodStart.toLocaleDateString('vi-VN')} đến ${payout.periodEnd.toLocaleDateString('vi-VN')} đã được thanh toán.`,
          type: 'supplier_payout_paid',
          targetUrl: '/supplier/payouts'
        });
      }
    }

    await payout.save();
    res.json(payout);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
