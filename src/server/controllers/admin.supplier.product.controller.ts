import { Request, Response } from 'express';
import { Product } from '../models/Product.js';
import { Notification } from '../models/Notification.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

export const getSupplierProducts = async (req: AuthRequest, res: Response) => {
  try {
    const products = await Product.find({ supplierUserId: { $exists: true, $ne: null } }).populate('supplierUserId', 'name email phone').sort({ createdAt: -1 });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching supplier products' });
  }
};

export const approveSupplierProduct = async (req: AuthRequest, res: Response) => {
  try {
    const productId = req.params.id;
    const adminId = req.user?.id;
    const { agentCommission } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.approvalStatus = 'active';
    product.status = 'active'; // Sync
    product.approvedBy = adminId as any;
    product.approvedAt = new Date();
    product.rejectionReason = '';
    
    if (agentCommission !== undefined) {
      product.agentCommission = Number(agentCommission);
    }
    
    await product.save();

    await Notification.create({
      userId: product.supplierUserId,
      title: 'Sản phẩm đã được duyệt',
      message: `Sản phẩm "${product.name}" của bạn đã được duyệt và đang hiển thị trên hệ thống.`,
      type: 'supplier_product_approved',
      targetUrl: '/supplier/products'
    });

    res.json({ message: 'Product approved successfully', product });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error approving product' });
  }
};

export const rejectSupplierProduct = async (req: AuthRequest, res: Response) => {
  try {
    const productId = req.params.id;
    const adminId = req.user?.id;
    const { reason } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.approvalStatus = 'rejected';
    product.status = 'rejected'; // Sync
    product.rejectedBy = adminId as any;
    product.rejectedAt = new Date();
    product.rejectionReason = reason;
    await product.save();

    await Notification.create({
      userId: product.supplierUserId,
      title: 'Sản phẩm bị từ chối',
      message: `Sản phẩm "${product.name}" của bạn bị từ chối với lý do: "${reason || 'Không đáp ứng điều kiện'}".`,
      type: 'supplier_product_rejected',
      targetUrl: '/supplier/products'
    });

    res.json({ message: 'Product rejected successfully', product });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error rejecting product' });
  }
};
