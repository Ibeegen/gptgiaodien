import { Request, Response } from 'express';
import { User } from '../models/User.js';
import { Supplier } from '../models/Supplier.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

export const getSupplierProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const user = await User.findById(userId).populate('supplierId');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // If supplier profile doesn't exist yet, we might need to create it
    if (!user.supplierId) {
      return res.json({ profile: null });
    }
    res.json({ profile: user.supplierId });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: String(error) });
  }
};

export const updateSupplierProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    let supplier;
    if (user.supplierId) {
      supplier = await Supplier.findByIdAndUpdate(user.supplierId, req.body, { new: true });
    } else {
      supplier = new Supplier({ ...req.body, status: 'active' });
      await supplier.save();
      user.supplierId = supplier._id as any;
      await user.save();
    }
    
    res.json({ message: 'Profile updated', profile: supplier });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: String(error) });
  }
};

export const getProducts = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).user.id);
    if (!user || !user.supplierId) return res.json([]);
    
    const products = await Product.find({ supplierId: user.supplierId }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const addProduct = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).user.id);
    if (!user || !user.supplierId) return res.status(400).json({ message: 'Please complete supplier profile first' });
    
    const productData = { 
      ...req.body, 
      supplierId: user.supplierId,
      status: 'pending_approval'
    };
    
    const product = new Product(productData);
    await product.save();
    
    res.status(201).json({ message: 'Product added and awaits approval', product });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).user.id);
    if (!user || !user.supplierId) return res.status(403).json({ message: 'Unauthorized' });
    
    const product = await Product.findOne({ _id: req.params.id, supplierId: user.supplierId });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    
    // Update product fields
    Object.assign(product, req.body);
    // Maybe set back to pending approval if critical fields changed? Let's just keep simple and allow edit
    await product.save();
    
    res.json({ message: 'Product updated', product });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getOrders = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).user.id);
    if (!user || !user.supplierId) return res.json([]);
    
    // Find all orders that have elements belonging to this supplier
    const orders = await Order.find({ "items.supplierId": user.supplierId }).sort({ createdAt: -1 });
    
    // Filter the items array to only include this supplier's items for privacy
    const filteredOrders = orders.map(o => {
      const orderObj = o.toObject() as any;
      orderObj.items = orderObj.items.filter((item: any) => String(item.supplierId) === String(user.supplierId));
      return orderObj;
    });
    
    res.json(filteredOrders);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateOrderItemStatus = async (req: Request, res: Response) => {
  try {
    const { orderId, itemId } = req.params;
    const { status } = req.body;
    
    const user = await User.findById((req as any).user.id);
    if (!user || !user.supplierId) return res.status(403).json({ message: 'Unauthorized' });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const item = order.items.find((i: any) => String(i._id) === itemId && String(i.supplierId) === String(user.supplierId));
    if (!item) return res.status(404).json({ message: 'Item not found in order for this supplier' });

    item.status = status;
    await order.save();

    res.json({ message: 'Item status updated', order });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: String(error) });
  }
};

export const getStats = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).user.id);
    if (!user || !user.supplierId) return res.json({ totalRevenue: 0, pendingOrders: 0, totalProducts: 0 });

    const productsCount = await Product.countDocuments({ supplierId: user.supplierId });
    const activeProducts = await Product.countDocuments({ supplierId: user.supplierId, status: 'approved' });
    const pendingProducts = await Product.countDocuments({ supplierId: user.supplierId, status: 'pending' });
    
    const orders = await Order.find({ "items.supplierId": user.supplierId }).populate('items.productId');
    let totalRevenue = 0;
    let pendingOrders = 0;
    let processingOrders = 0;
    let pendingPayout = 0;
    let completedOrders = 0;
    
    for (const o of orders) {
       for (const item of o.items as any) {
          if (String(item.supplierId) === String(user.supplierId)) {
             const costPrice = item.productId?.costPrice || 0;
             const itemValue = costPrice * item.quantity;

             if (item.status === 'delivered') {
                totalRevenue += itemValue;
                completedOrders++;
             } else if (item.status === 'pending') {
                pendingOrders++;
             } else if (item.status === 'processing' || item.status === 'shipped') {
                processingOrders++;
                pendingPayout += itemValue;
             }
          }
       }
    }
    
    res.json({ 
      totalRevenue, 
      pendingOrders, 
      processingOrders,
      completedOrders,
      pendingPayout,
      totalProducts: productsCount,
      activeProducts,
      pendingProducts
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
