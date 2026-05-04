import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { PointHistory } from '../models/PointHistory.js';
import { Notification } from '../models/Notification.js';
import { SupplierProfile } from '../models/SupplierProfile.js';
import { CommissionLog } from '../models/CommissionLog.js';
import { CommissionLogService } from '../services/commissionLog.service.js';

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    const filter = req.user?.role === 'agent' ? { agentId: req.user.id } : {};
    const orders = await Order.find(filter)
      .populate('agentId', 'name email agentCode')
      .populate('items.productId', 'name images sku costPrice')
      .populate('items.supplierId', 'name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: 'Error fetching orders', error: error instanceof Error ? error.message : String(error) });
  }
};

import { OrderHistory } from '../models/OrderHistory.js';

export const getOrderHistory = async (req: AuthRequest, res: Response) => {
  try {
    const history = await OrderHistory.find({ orderId: req.params.id })
      .populate('userId', 'name email')
      .sort({ createdAt: 1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching history', error });
  }
};

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { customerName, phone, address, items, isFreeShip, shippingPayer } = req.body;
    let totalAmount = 0;
    let totalCost = 0;
    let totalCommission = 0;
    let totalPoint = 0;

    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) return res.status(404).json({ message: `Product ${item.productId} not found` });

      totalAmount += product.retailPrice * item.quantity;
      totalCost += product.costPrice * item.quantity;
      totalCommission += (product.agentCommission || 0) * item.quantity;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        selectedAttributes: item.selectedAttributes,
        supplierId: product.supplierId,
        supplierPrice: product.costPrice,
        status: 'waiting_admin_confirm'
      });
    }

    const totalProfit = totalAmount - totalCost - totalCommission;
    totalPoint = (totalProfit / 10000) * 2;

    const order = new Order({
      agentId: req.user?.id,
      customerName, phone, address, 
      items: orderItems,
      totalAmount, totalCost, totalProfit,
      commission: totalCommission, point: totalPoint,
      isFreeShip: isFreeShip || false,
      shippingPayer: shippingPayer || 'buyer',
      status: 'waiting_admin_confirm'
    });
    
    await order.save();

    // Log history
    const history = new OrderHistory({
      orderId: order._id,
      userId: req.user?.id,
      role: req.user?.role,
      newStatus: 'waiting_admin_confirm',
      action: 'Đại lý tạo đơn',
      createdAt: new Date()
    });
    await history.save();

    // Hook: Create commission log
    await CommissionLogService.createFromOrder(order);

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: 'Error creating order', error });
  }
};

export const adminProcessOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { trackingCode, shippingProvider, actualShippingFee, processingNote } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

    if (order.status !== 'waiting_admin_confirm' && order.status !== 'pending') {
      return res.status(400).json({ message: 'Đơn hàng không ở trạng thái chờ tiếp nhận' });
    }

    const oldStatus = order.status;
    order.status = 'admin_received';
    order.trackingCode = trackingCode;
    order.shippingProvider = shippingProvider;
    order.actualShippingFee = actualShippingFee;
    order.processingNote = processingNote;

    await order.save();

    const history = new OrderHistory({
      orderId: order._id,
      userId: req.user?.id,
      role: 'admin',
      oldStatus,
      newStatus: 'admin_received',
      action: 'Admin đã tiếp nhận đơn và nhập mã vận đơn',
      note: processingNote
    });
    await history.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error processing order', error });
  }
};

export const adminConfirmOrder = async (req: AuthRequest, res: Response) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

    const oldStatus = order.status;
    if (oldStatus !== 'admin_received') {
      return res.status(400).json({ message: 'Đơn hàng chưa ở trạng thái Admin đã tiếp nhận' });
    }

    order.status = 'waiting_supplier';
    order.adminConfirmedAt = new Date();
    await order.save();

    const history = new OrderHistory({
      orderId: order._id,
      userId: req.user?.id,
      role: 'admin',
      oldStatus,
      newStatus: 'waiting_supplier',
      action: 'Admin xác nhận hoàn tất, chuyển cho Nhà cung cấp'
    });
    await history.save();

    // Notify suppliers (Delayed to this point now)
    const uniqueSupplierIds = [...new Set(order.items.map((item: any) => item.supplierId).filter((id: any) => id))];
    for (const supplierId of uniqueSupplierIds) {
      const supplierUser = await User.findOne({ supplierId });
      if (supplierUser) {
        const notification = new Notification({
          userId: supplierUser._id,
          title: 'Đơn hàng mới từ Admin',
          message: `Bạn có đơn hàng mới #${order._id.toString().slice(-6)} đã được Admin xác nhận.`,
          type: 'supplier_new_order',
          targetUrl: `/supplier/orders/${order._id}`
        });
        await notification.save();
      }
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error confirming order', error });
  }
};

export const supplierProcessOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { status: newStatus, note, trackingCode } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const user = await User.findById(req.user?.id);
    const supplierId = user?.supplierId;

    // Validate supplier permissions
    if (req.user?.role === 'supplier' && (!supplierId || !order.items.some((item: any) => item.supplierId?.toString() === supplierId.toString()))) {
       return res.status(403).json({ message: 'Không có quyền thao tác trên đơn hàng này' });
    }

    const permittedSupplierStatuses = [
      'supplier_received', 
      'packing', 
      'waiting_stock', 
      'packed', 
      'handed_to_carrier', 
      'out_of_stock', 
      'support_needed',
      'cancelled'
    ];

    if (!permittedSupplierStatuses.includes(newStatus)) {
      return res.status(400).json({ message: 'Invalid status for supplier' });
    }

    const oldStatus = order.status;
    order.status = newStatus;
    
    if (trackingCode) {
      order.trackingCode = trackingCode;
    }
    
    // Also sync item statuses for this supplier
    order.items.forEach((item: any) => {
      if (item.supplierId?.toString() === supplierId?.toString()) {
        item.status = newStatus;
        if (note) item.supplierNote = note;
        if (trackingCode) item.trackingCode = trackingCode;
      }
    });

    await order.save();

    const history = new OrderHistory({
      orderId: order._id,
      userId: req.user?.id,
      role: 'supplier',
      oldStatus,
      newStatus,
      action: 'Nhà cung cấp cập nhật trạng thái',
      note
    });
    await history.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error processing order', error });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { status: newStatus, note } = req.body;
    const order = await Order.findById(req.params.id).session(session);
    
    if (!order) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Order not found' });
    }

    const oldStatus = order.status;

    if (oldStatus === newStatus) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Đơn hàng đã ở trạng thái này rồi.' });
    }

    // Strict transition map
    const transitionMap: Record<string, string[]> = {
      'pending': ['waiting_admin_confirm', 'admin_received', 'cancelled'],
      'waiting_admin_confirm': ['admin_received', 'cancelled'],
      'admin_received': ['waiting_supplier', 'cancelled'],
      'waiting_supplier': ['supplier_received', 'out_of_stock', 'support_needed', 'cancelled'],
      'supplier_received': ['supplier_processing', 'packing', 'waiting_stock', 'packed', 'out_of_stock', 'support_needed', 'cancelled'],
      'supplier_processing': ['packing', 'waiting_stock', 'packed', 'out_of_stock', 'support_needed', 'cancelled'],
      'packing': ['packed', 'out_of_stock', 'support_needed', 'cancelled'],
      'waiting_stock': ['supplier_processing', 'packing', 'packed', 'out_of_stock', 'support_needed', 'cancelled'],
      'packed': ['handed_to_carrier', 'cancelled'],
      'handed_to_carrier': ['shipping', 'failed_delivery', 'returned', 'cancelled'],
      'shipping': ['delivered', 'failed_delivery', 'returned', 'cancelled'],
      'delivered': ['completed', 'returned'],
      'completed': ['reconciliation_pending', 'returned'],
      'reconciliation_pending': ['reconciled'],
      'reconciled': ['paid'],
      'paid': [], 
      'out_of_stock': ['waiting_stock', 'cancelled'],
      'support_needed': ['admin_received', 'waiting_supplier', 'cancelled'],
      'cancelled': []
    };

    // Check if transition is valid
    const validNextStates = transitionMap[oldStatus] || [];
    const isAdmin = req.user?.role === 'admin';
    const isSupplier = req.user?.role === 'supplier';

    if (!validNextStates.includes(newStatus)) {
        await session.abortTransaction();
        return res.status(400).json({ message: `Không thể chuyển từ ${oldStatus} sang ${newStatus}.` });
    }

    // Role-based restrictions
    if (isSupplier) {
        const supplierAllowed = ['supplier_received', 'supplier_processing', 'packing', 'waiting_stock', 'packed', 'handed_to_carrier', 'out_of_stock', 'support_needed', 'cancelled'];
        if (!supplierAllowed.includes(newStatus)) {
            await session.abortTransaction();
            return res.status(403).json({ message: 'Nhà cung cấp không có quyền chuyển sang trạng thái này.' });
        }
    }

    if (isAdmin) {
        // Admin shouldn't trigger supplier-specific initial actions manually via general update if those steps are meant for supplier
        // But for flexibility we allow them, however let's log specifically
    }

    // Special check for 'paid'
    if (newStatus === 'paid' && oldStatus !== 'reconciled') {
        await session.abortTransaction();
        return res.status(400).json({ message: 'Cần xác nhận đối soát trước khi chuyển sang Đã thanh toán.' });
    }

    order.status = newStatus;

    // Log history
    const history = new OrderHistory({
      orderId: order._id,
      userId: req.user?.id,
      role: req.user?.role,
      oldStatus,
      newStatus,
      action: `Cập nhật trạng thái: ${newStatus}`,
      note: note || ''
    });
    await history.save({ session });
    
    // Sync item statuses if needed
    if (['completed', 'delivered'].includes(newStatus)) {
      order.items.forEach((item: any) => {
        item.status = 'delivered';
        if (!item.deliveredAt) item.deliveredAt = new Date();
      });
    } else if (newStatus === 'cancelled') {
        order.items.forEach((item: any) => {
            item.status = 'cancelled';
        });
    }

    await order.save({ session });

    // Commission Hooks based on new status
    if (newStatus === 'completed') {
      await CommissionLogService.confirmByOrder(order._id, session);
    } else if (newStatus === 'cancelled') {
      await CommissionLogService.cancelByOrder(order._id, 'Trạng thái đơn hàng chuyển sang Hủy', session);
    } else if (newStatus === 'returned') {
      await CommissionLogService.refundByOrder(order._id, 'Trạng thái đơn hàng chuyển sang Hoàn trả', session);
    }

    // Handle IbeePoint calculation based on status transition
    if (newStatus === 'completed' && oldStatus !== 'completed') {
      // Add points
      const agent = await User.findById(order.agentId).session(session);
      if (agent) {
        agent.totalRevenue += order.commission;
        agent.totalPoint += order.point;
        await agent.save({ session });

        // Create point history
        const history = new PointHistory({
          userId: agent._id,
          orderId: order._id,
          amount: order.point,
          type: 'credit',
          description: `Cộng điểm IbeePoint từ đơn hàng ${order._id.toString().slice(-6)}`,
          balanceAfter: agent.totalPoint
        });
        await history.save({ session });

        // Referral Bonus Logic: Give points to referrer (if any)
        if (agent.referrerId) {
          const referrer = await User.findById(agent.referrerId).session(session);
          if (referrer) {
            const referralPoints = Math.round(order.point * 0.1); // 10% bonus points for referrer
            if (referralPoints > 0) {
              referrer.totalPoint += referralPoints;
              await referrer.save({ session });
              
              const refHistory = new PointHistory({
                userId: referrer._id,
                orderId: order._id, // Linked to the same order
                amount: referralPoints,
                type: 'credit',
                description: `Thưởng IbeePoint từ đại lý cấp dưới ${agent.name} (Đơn #${order._id.toString().slice(-6)})`,
                balanceAfter: referrer.totalPoint
              });
              await refHistory.save({ session });
            }
          }
        }

        // Supplier External Network Bonus Logic (Now handled by Pool/Stats)
        if (agent.referredBySupplierId) {
           // We could log something here, but points are already summed in stats
           // No real-time balance update for pool-based rewards
        }
      }
    } else if (oldStatus === 'completed' && newStatus !== 'completed') {
      // Subtract points (if status was changed from completed back to something else, like returned or cancelled)
      const agent = await User.findById(order.agentId).session(session);
      if (agent) {
        agent.totalRevenue -= order.commission;
        agent.totalPoint -= order.point;
        await agent.save({ session });

        // Supplier External Network Bonus Deduction (Points subtraction is handled in stats)
        if (agent.referredBySupplierId) {
           // No real-time balance update for pool-based rewards
        }

        // Create point history
        const history = new PointHistory({
          userId: agent._id,
          orderId: order._id,
          amount: order.point,
          type: 'debit',
          description: `Trừ điểm IbeePoint do đơn hàng ${order._id.toString().slice(-6)} bị ${newStatus === 'returned' ? 'hoàn trả' : 'hủy'}`,
          balanceAfter: agent.totalPoint
        });
        await history.save({ session });
      }
    }

    await session.commitTransaction();
    session.endSession();
    
    res.json(order);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('Transaction error:', error);
    res.status(500).json({ message: 'Transaction error', error: error instanceof Error ? error.message : String(error) });
  }
};
