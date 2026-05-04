import { Response } from 'express';
import { Order } from '../models/Order.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';

const getSupplierId = async (userId: string) => {
  const user = await User.findById(userId);
  return user?.supplierId;
};

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    const supplierId = await getSupplierId(req.user?.id);
    if (!supplierId) return res.status(403).json({ message: 'Supplier profile not found' });

    // Only show orders that are at least 'waiting_supplier'
    const orders = await Order.find({ 
      "items.supplierId": supplierId,
      status: { $in: [
        'waiting_supplier', 
        'supplier_received', 
        'supplier_processing', 
        'packing', 
        'waiting_stock', 
        'packed', 
        'handed_to_carrier',
        'shipping',
        'delivered',
        'completed',
        'support_needed',
        'out_of_stock'
      ] }
    })
      .sort({ createdAt: -1 })
      .populate('items.productId');

    // Filter items to show only supplier's products
    const filteredOrders = orders.map(o => {
      const orderObj = o.toObject();
      (orderObj as any).items = (orderObj.items as any[]).filter((item: any) => String(item.supplierId) === String(supplierId));
      return orderObj;
    });

    res.json(filteredOrders);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching orders' });
  }
};

export const getOrderDetails = async (req: AuthRequest, res: Response) => {
  try {
    const supplierId = await getSupplierId(req.user?.id);
    if (!supplierId) return res.status(403).json({ message: 'Supplier profile not found' });

    const order = await Order.findOne({ _id: req.params.id, "items.supplierId": supplierId })
      .populate('items.productId')
      .populate('agentId', 'name phone');

    if (!order) return res.status(404).json({ message: 'Order not found' });

    const orderObj = order.toObject();
    (orderObj as any).items = (orderObj.items as any[]).filter((item: any) => String(item.supplierId) === String(supplierId));

    res.json(orderObj);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching order details' });
  }
};

export const confirmOrderItem = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId, itemId } = req.params;
    const supplierId = await getSupplierId(req.user?.id);
    
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const item = (order.items as any[]).find(i => String(i._id) === itemId && String(i.supplierId) === String(supplierId));
    if (!item) return res.status(403).json({ message: 'Unauthorized to confirm this item' });

    item.status = 'processing';
    item.preparedAt = new Date();
    await order.save();

    // Notify agent
    const notification = new Notification({
      userId: order.agentId,
      title: 'Đơn hàng được xác nhận',
      message: `Sản phẩm trong đơn hàng #${order._id.toString().slice(-6)} đã được nhà cung cấp xác nhận và đang xử lý.`,
      type: 'order_update',
      targetUrl: '/agent/orders'
    });
    await notification.save();

    res.json({ message: 'Item confirmed and moved to processing', order });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error confirming item' });
  }
};

export const rejectOrderItem = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId, itemId } = req.params;
    const { reason } = req.body;
    const supplierId = await getSupplierId(req.user?.id);

    if (!reason) return res.status(400).json({ message: 'Rejection reason is required' });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const item = (order.items as any[]).find(i => String(i._id) === itemId && String(i.supplierId) === String(supplierId));
    if (!item) return res.status(403).json({ message: 'Unauthorized to reject this item' });

    item.status = 'rejected';
    item.rejectionReason = reason;
    await order.save();

    // Notify agent
    const notification = new Notification({
      userId: order.agentId,
      title: 'Sản phẩm bị từ chối',
      message: `Một sản phẩm trong đơn hàng #${order._id.toString().slice(-6)} đã bị nhà cung cấp từ chối với lý do: ${reason}`,
      type: 'order_update',
      targetUrl: '/agent/orders'
    });
    await notification.save();
    
    res.json({ message: 'Item rejected', order });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error rejecting item' });
  }
};

export const updateOrderItemStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId, itemId } = req.params;
    const { status, note } = req.body;
    const supplierId = await getSupplierId(req.user?.id);

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const item = (order.items as any[]).find(i => String(i._id) === itemId && String(i.supplierId) === String(supplierId));
    if (!item) return res.status(403).json({ message: 'Unauthorized to update this item' });

    item.status = status;
    if (note) item.supplierNote = note;
    
    if (status === 'shipped') item.shippedAt = new Date();
    if (status === 'delivered') item.deliveredAt = new Date();

    await order.save();

    // Notify agent
    const notification = new Notification({
      userId: order.agentId,
      title: 'Cập nhật trạng thái đơn hàng',
      message: `Sản phẩm trong đơn hàng #${order._id.toString().slice(-6)} chuyển sang trạng thái: ${status}`,
      type: 'order_update',
      targetUrl: '/agent/orders'
    });
    await notification.save();

    res.json({ message: 'Item status updated', order });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error updating item status' });
  }
};

export const updateOrderItemTracking = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId, itemId } = req.params;
    const { trackingCode, shippingProvider } = req.body;
    const supplierId = await getSupplierId(req.user?.id);

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const item = (order.items as any[]).find(i => String(i._id) === itemId && String(i.supplierId) === String(supplierId));
    if (!item) return res.status(403).json({ message: 'Unauthorized to update tracking for this item' });

    item.trackingCode = trackingCode;
    item.shippingProvider = shippingProvider;
    item.status = 'shipped';
    item.shippedAt = new Date();

    await order.save();

    // Notify agent
    const notification = new Notification({
      userId: order.agentId,
      title: 'Đơn hàng đã giao cho vận chuyển',
      message: `Sản phẩm trong đơn hàng #${order._id.toString().slice(-6)} đã được giao cho đơn vị ${shippingProvider}. Mã vận đơn: ${trackingCode}`,
      type: 'order_update',
      targetUrl: '/agent/orders'
    });
    await notification.save();

    res.json({ message: 'Tracking information updated', order });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error updating tracking info' });
  }
};
