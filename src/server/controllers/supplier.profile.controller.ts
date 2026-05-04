import { Request, Response } from 'express';
import { SupplierProfile } from '../models/SupplierProfile';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getSupplierProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    let profile = await SupplierProfile.findOne({ userId });
    
    // Auto-create empty profile if not exist yet
    if (!profile) {
      profile = new SupplierProfile({
        userId,
        storeName: 'My Store',
        verificationStatus: 'unsubmitted'
      });
      await profile.save();
    }
    
    return res.json(profile);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

export const updateSupplierProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const updateData = req.body;
    
    // Prevent updating sensitive fields
    delete updateData.userId;
    delete updateData.verificationStatus;
    delete updateData.verifiedAt;
    delete updateData.verifiedBy;
    delete updateData.rejectionReason;

    let profile = await SupplierProfile.findOne({ userId });
    if (!profile) {
      profile = new SupplierProfile({
        userId,
        storeName: updateData.storeName || 'My Store',
        ...updateData,
        verificationStatus: 'pending'
      });
      await profile.save();
    } else {
      Object.assign(profile, updateData);
      
      // If unsubmitted or rejected, updating profile puts it to pending for review
      if (profile.verificationStatus === 'unsubmitted' || profile.verificationStatus === 'rejected') {
        profile.verificationStatus = 'pending';
      }
      await profile.save();
    }
    
    return res.json(profile);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
};
