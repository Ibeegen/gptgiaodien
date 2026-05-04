import express from 'express';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { Order } from '../models/Order.js';
import { OrderHistory } from '../models/OrderHistory.js';
import mongoose from 'mongoose';

const router = express.Router();

// Lấy thông tin đại lý từ mã code
router.get('/agent/:code', async (req, res) => {
  try {
    const agent = await User.findOne({ agentCode: req.params.code, role: 'agent', status: 'active' }, 'name agentCode');
    if (!agent) return res.status(404).json({ message: 'Không tìm thấy đại lý' });
    res.json(agent);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// Lấy danh sách sản phẩm công khai
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find({ status: 'active' }, 'name images retailPrice description variants category')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// Lấy chi tiết sản phẩm công khai
router.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, status: 'active' }, 'name images retailPrice description variants category attributes images');
    if (!product) return res.status(404).json({ message: 'Sản phẩm không tồn tại' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// Khách lẻ đặt hàng
router.post('/orders', async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { 
      agentCode, 
      customerName, 
      phone, 
      address, 
      items, 
      shippingPayer,
      note 
    } = req.body;

    const agent = await User.findOne({ agentCode, role: 'agent', status: 'active' }).session(session);
    if (!agent) throw new Error('Đại lý không hợp lệ hoặc đã bị khóa');

    let totalAmount = 0;
    let totalCommission = 0;
    let totalPoint = 0;

    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      if (!product || product.status !== 'active') throw new Error(`Sản phẩm ${item.productId} không tồn tại hoặc ngừng bán`);
      
      const itemTotal = product.retailPrice * item.quantity;
      const itemCommission = (product.agentCommission || 0) * item.quantity;
      const itemPoint = (product.point || 0) * item.quantity;

      totalAmount += itemTotal;
      totalCommission += itemCommission;
      totalPoint += itemPoint;

      orderItems.push({
        productId: product._id,
        quantity: item.quantity,
        price: product.retailPrice,
        costPrice: product.costPrice,
        commission: product.agentCommission,
        point: product.point,
        supplierId: product.supplierId,
        selectedAttributes: item.selectedAttributes,
        status: 'pending'
      });
    }

    const order = new Order({
      agentId: agent._id,
      customerName,
      phone,
      address,
      items: orderItems,
      totalAmount,
      totalProfit: totalAmount - (orderItems.reduce((sum, i) => sum + (i.costPrice * i.quantity), 0)) - totalCommission,
      commission: totalCommission,
      point: totalPoint,
      shippingPayer: shippingPayer || 'buyer',
      status: 'pending',
      note: note || 'Đơn hàng từ link chia sẻ cửa hàng'
    });

    await order.save({ session });

    await new OrderHistory({
      orderId: order._id,
      status: 'pending',
      note: 'Khách hàng đặt hàng từ link chia sẻ của đại lý ' + agent.name,
      updatedBy: agent._id // Attribution to agent for history
    }).save({ session });

    await session.commitTransaction();
    res.status(201).json({ message: 'Đặt hàng thành công', orderId: order._id });
  } catch (error: any) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
});

export default router;
