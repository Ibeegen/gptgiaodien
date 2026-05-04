import { Request, Response } from 'express';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

export const getSupplierProducts = async (req: AuthRequest, res: Response) => {
  try {
    const products = await Product.find({ supplierUserId: req.user?.id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching products' });
  }
};

export const getSupplierProduct = async (req: AuthRequest, res: Response) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, supplierUserId: req.user?.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching product' });
  }
};

export const createSupplierProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { retailPrice, supplierPrice, costPrice: legacyCostPrice, ...rest } = req.body;

    // Commission fields to block
    const forbiddenFields = [
      'agentCommission', 'commission', 'commissionRate', 'commissionAmount',
      'affiliateCommission', 'ctvCommission', 'resellerCommission', 'companyProfit', 'point'
    ];

    const detectedForbidden = forbiddenFields.filter(f => req.body[f] !== undefined);
    if (detectedForbidden.length > 0) {
      return res.status(403).json({ 
        message: `Bạn không có quyền cấu hình các trường hoa hồng: ${detectedForbidden.join(', ')}. Các trường này sẽ được Admin thiết lập sau.` 
      });
    }

    if (retailPrice === undefined || (supplierPrice === undefined && legacyCostPrice === undefined)) {
      return res.status(400).json({ message: 'Giá bán lẻ và Giá thu về là bắt buộc.' });
    }

    const sPrice = supplierPrice !== undefined ? Number(supplierPrice) : Number(legacyCostPrice);
    const rPrice = Number(retailPrice);

    if (sPrice > rPrice) {
      return res.status(400).json({ message: 'Giá thu về không được lớn hơn giá bán lẻ thị trường.' });
    }

    const user = await User.findById(req.user?.id);

    // Force some fields for a new product created by supplier
    const productData = {
      ...rest,
      retailPrice: rPrice,
      supplierPrice: sPrice,
      costPrice: sPrice, // Keep legacy in sync
      agentCommission: 0, // Admin sets this later
      supplierUserId: req.user?.id,
      supplierId: user?.supplierId,
      approvalStatus: 'draft',
      status: 'pending_approval' 
    };
    
    // Prevent overriding admin controls
    const fieldsToDrop = ['approvedBy', 'approvedAt', 'rejectedBy', 'rejectedAt', 'rejectionReason', 'featured'];
    fieldsToDrop.forEach(f => delete (productData as any)[f]);

    const product = new Product(productData);
    await product.save();
    res.status(201).json(product);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Error creating product' });
  }
};

export const updateSupplierProduct = async (req: AuthRequest, res: Response) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, supplierUserId: req.user?.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const updateData = { ...req.body };
    
    // Commission fields to block
    const forbiddenFields = [
      'agentCommission', 'commission', 'commissionRate', 'commissionAmount',
      'affiliateCommission', 'ctvCommission', 'resellerCommission', 'companyProfit', 'point'
    ];

    forbiddenFields.forEach(f => delete updateData[f]);

    // Prevent supplier from changing these
    const fieldsToDrop = ['supplierUserId', 'approvalStatus', 'approvedBy', 'approvedAt', 'rejectedBy', 'rejectedAt', 'rejectionReason', 'status', 'featured'];
    fieldsToDrop.forEach(f => delete updateData[f]);

    // Handle price updates and mapping
    if (updateData.supplierPrice !== undefined || updateData.costPrice !== undefined) {
       const sPrice = updateData.supplierPrice !== undefined ? Number(updateData.supplierPrice) : Number(updateData.costPrice);
       updateData.supplierPrice = sPrice;
       updateData.costPrice = sPrice;
    }

    const currentRetail = updateData.retailPrice !== undefined ? Number(updateData.retailPrice) : product.retailPrice;
    const currentSupplier = updateData.supplierPrice !== undefined ? Number(updateData.supplierPrice) : product.supplierPrice || product.costPrice;

    if (currentSupplier > currentRetail) {
      return res.status(400).json({ message: 'Giá thu về không được lớn hơn giá bán lẻ thị trường.' });
    }

    // If sensitive fields change, reset approval status for re-approval
    const sensitiveFields = ['retailPrice', 'supplierPrice', 'costPrice'];
    let needsReapproval = false;
    for (const field of sensitiveFields) {
      if (updateData[field] !== undefined && updateData[field] !== (product as any)[field]) {
        needsReapproval = true;
        break;
      }
    }

    if (needsReapproval && product.approvalStatus === 'active') {
       product.approvalStatus = 'pending_review';
       product.status = 'pending_approval';
    }

    // If it was rejected, we might move it to draft so they can edit.
    if (product.approvalStatus === 'rejected') {
        product.approvalStatus = 'draft';
        product.status = 'pending_approval';
    }

    Object.assign(product, updateData);
    await product.save();
    res.json(product);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Error updating product' });
  }
};

export const archiveSupplierProduct = async (req: AuthRequest, res: Response) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, supplierUserId: req.user?.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Mark as archived
    product.approvalStatus = 'archived';
    product.status = 'inactive';
    await product.save();

    res.json(product);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error archiving product' });
  }
};

export const submitProductForReview = async (req: AuthRequest, res: Response) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, supplierUserId: req.user?.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (['active', 'pending_review'].includes(product.approvalStatus)) {
      return res.status(400).json({ message: 'Product cannot be submitted for review at this stage' });
    }

    product.approvalStatus = 'pending_review';
    product.status = 'pending_approval'; // Sync with legacy
    await product.save();

    res.json({ message: 'Product submitted for review successfully', product });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error submitting product' });
  }
};
