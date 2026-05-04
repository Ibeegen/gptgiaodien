import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { AgentPayout } from '../models/AgentPayout.js';
import { CommissionLog } from '../models/CommissionLog.js';

export const getMyPayouts = async (req: AuthRequest, res: Response) => {
  try {
    const payouts = await AgentPayout.find({ agentId: req.user?.id }).sort({ createdAt: -1 });
    
    // Calculate stats
    const stats = {
      pending: 0,
      processing: 0,
      paid: 0
    };

    payouts.forEach(p => {
      if (p.status === 'pending') stats.pending += p.netAmount;
      else if (p.status === 'processing') stats.processing += p.netAmount;
      else if (p.status === 'paid') stats.paid += p.netAmount;
    });

    res.json({ payouts, stats });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyPendingCommissions = async (req: AuthRequest, res: Response) => {
  try {
    const logs = await CommissionLog.find({
      agentId: req.user?.id,
      status: 'earned',
      payoutId: { $exists: false }
    }).populate('orderId', 'orderNumber totalAmount commission createdAt');
    
    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getPayoutDetail = async (req: AuthRequest, res: Response) => {
  try {
    const payout = await AgentPayout.findOne({ _id: req.params.id, agentId: req.user?.id });
    if (!payout) return res.status(404).json({ message: 'Không tìm thấy kỳ đối soát' });

    // Fetch commission logs linked to this payout
    const logs = await CommissionLog.find({
      payoutId: payout._id,
      agentId: req.user?.id
    }).populate('orderId', 'orderNumber totalAmount commission createdAt');

    res.json({ payout, logs });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

