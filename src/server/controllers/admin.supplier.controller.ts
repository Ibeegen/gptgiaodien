import { Request, Response } from 'express';
import { User } from '../models/User';
import { SupplierProfile } from '../models/SupplierProfile';
import { Supplier } from '../models/Supplier';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getSuppliers = async (req: Request, res: Response) => {
  try {
    const suppliers = await User.find({ role: 'supplier' }).select('-password').sort({ createdAt: -1 }).lean();
    
    // Fetch their profiles
    const profiles = await SupplierProfile.find({ userId: { $in: suppliers.map(s => s._id) } }).lean();
    const profileMap = new Map(profiles.map(p => [p.userId.toString(), p]));

    const result = suppliers.map(s => ({
      ...s,
      profile: profileMap.get(s._id.toString()) || null
    }));

    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

export const getSupplierEntities = async (req: Request, res: Response) => {
  try {
    const suppliers = await Supplier.find().sort({ name: 1 }).lean();
    return res.json(suppliers);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

export const getSupplierDetail = async (req: Request, res: Response) => {
  try {
    const supplierId = req.params.id;
    const user = await User.findOne({ _id: supplierId, role: 'supplier' }).select('-password').lean();
    if (!user) {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    const profile = await SupplierProfile.findOne({ userId: supplierId }).lean();
    return res.json({ ...user, profile });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

export const verifySupplier = async (req: AuthRequest, res: Response) => {
  try {
    const supplierId = req.params.id;
    const adminId = req.user?.id;

    // 1. Update user status if needed (e.g., from pending_approval to active)
    const user = await User.findOne({ _id: supplierId, role: 'supplier' });
    if (!user) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    
    if (user.status === 'pending_approval') {
      user.status = 'active';
    }

    // 2. Create or Update Supplier record (for order/product linkage)
    let supplierRecord = null;
    if (user.supplierId) {
      supplierRecord = await Supplier.findById(user.supplierId);
    }
    
    // Ensure we have a profile to get the store name
    let profile = await SupplierProfile.findOne({ userId: supplierId });
    const storeName = profile?.storeName || user.name;

    if (!supplierRecord) {
      supplierRecord = new Supplier({
        name: storeName,
        phone: user.phone,
        email: user.email,
        status: 'active'
      });
      await supplierRecord.save();
      user.supplierId = supplierRecord._id as any;
    } else {
      supplierRecord.name = storeName;
      supplierRecord.phone = user.phone;
      supplierRecord.email = user.email;
      await supplierRecord.save();
    }
    await user.save();

    // 3. Update profile verification status
    if (!profile) {
      profile = new SupplierProfile({
        userId: supplierId,
        storeName: storeName
      });
    }
    
    profile.verificationStatus = 'verified';
    profile.verifiedAt = new Date();
    profile.verifiedBy = adminId as any;
    profile.rejectionReason = ''; // Clear rejection reason
    await profile.save();

    // 3. Create notification
    await Notification.create({
      userId: supplierId,
      title: 'Hồ sơ đã được duyệt',
      message: 'Chúc mừng! Hồ sơ nhà cung cấp của bạn đã được quản trị viên duyệt. Bạn có thể bắt đầu đăng sản phẩm.',
      type: 'supplier_verified',
      targetUrl: '/supplier/profile'
    });

    return res.json({ message: 'Supplier verified successfully', user, profile });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

export const rejectSupplier = async (req: AuthRequest, res: Response) => {
  try {
    const supplierId = req.params.id;
    const { reason } = req.body;

    const user = await User.findOne({ _id: supplierId, role: 'supplier' });
    if (!user) {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    // Change status if necessary? System requires no breaking changes flow, 
    // maybe we just update profile status to rejected. We can also set user to active if they still can login to check profile.
    // Or we leave user status alone (if it's active they can login)
    
    let profile = await SupplierProfile.findOne({ userId: supplierId });
    if (!profile) {
      profile = new SupplierProfile({
        userId: supplierId,
        storeName: 'Unknown Store from Admin'
      });
    }

    profile.verificationStatus = 'rejected';
    profile.rejectionReason = reason;
    await profile.save();

    // Create notification
    await Notification.create({
      userId: supplierId,
      title: 'Hồ sơ bị từ chối',
      message: reason ? `Hồ sơ của bạn bị từ chối với lý do: ${reason}` : 'Hồ sơ của bạn không đáp ứng điều kiện. Vui lòng cập nhật lại.',
      type: 'supplier_rejected',
      targetUrl: '/supplier/profile'
    });

    return res.json({ message: 'Supplier rejected successfully', profile });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
};
