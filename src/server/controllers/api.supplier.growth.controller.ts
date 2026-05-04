import { Request, Response } from 'express';
import { User } from '../models/User.js';
import { SupplierProfile } from '../models/SupplierProfile.js';
import { CommissionLog } from '../models/CommissionLog.js';
import { AgentPayout } from '../models/AgentPayout.js';
import { Order } from '../models/Order.js';
import mongoose from 'mongoose';

export const getGrowthStats = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const profile = await SupplierProfile.findOne({ userId });
    
    if (!profile) return res.status(404).json({ message: 'Supplier profile not found' });

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // 1. Total System Profit/Growth Fund for month (20% of net profit)
    const totalGrowthFundResult = await Order.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        } 
      },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'productInfo'
        }
      },
      { $unwind: '$productInfo' },
      {
        $group: {
          _id: '$_id',
          revenue: { $first: '$totalAmount' },
          commission: { $first: '$commission' },
          cost: { $sum: { $multiply: ['$items.quantity', '$productInfo.costPrice'] } }
        }
      },
      {
        $project: {
          profit: { $subtract: [{ $subtract: ['$revenue', '$cost'] }, '$commission'] }
        }
      },
      {
        $group: {
          _id: null,
          totalProfit: { $sum: '$profit' }
        }
      }
    ]);
    const totalGrowthFundPool = (totalGrowthFundResult[0]?.totalProfit || 0) * 0.2;

    // 2. Total System Points for month
    const systemPointsResult = await Order.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        } 
      },
      {
        $group: {
          _id: null,
          totalPoints: { $sum: '$point' }
        }
      }
    ]);
    const totalSystemPoints = systemPointsResult[0]?.totalPoints || 0;

    // 3. Supplier's Effective Points (Based on their referred agents)
    // Supplier's personal points is always 0
    const personalPoints = 0;

    const agents = await User.find({ referredBySupplierId: userId }, '_id');
    const agentIds = agents.map(a => a._id);

    const agentPointsResult = await Order.aggregate([
      { 
        $match: { 
          agentId: { $in: agentIds },
          status: 'completed',
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        } 
      },
      {
        $group: {
          _id: null,
          totalPoints: { $sum: '$point' }
        }
      }
    ]);
    const agentPoints = agentPointsResult[0]?.totalPoints || 0;
    
    // Effective Points = Personal (0) + 50% of Agents
    const effectivePoints = personalPoints + (agentPoints * 0.5);

    // Estimated Fund = Share of pool
    const estimatedFund = totalSystemPoints > 0 ? (effectivePoints / totalSystemPoints) * totalGrowthFundPool : 0;

    const stats = {
      balance: profile.growthFundBalance || 0,
      totalEarned: profile.totalGrowthEarned || 0,
      totalSpent: profile.totalGrowthSpent || 0,
      referralCode: (req as any).user.supplierReferralCode,
      estimatedFund,
      effectivePoints,
      totalGrowthFundPool,
      totalSystemPoints,
      // Suppliers don't need to meet the 200 points / 3 CTVs hurdle
      isEligible: true 
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching growth stats:', error);
    res.status(500).json({ message: 'Error fetching growth stats' });
  }
};

export const getGrowthNetwork = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    
    const agents = await User.find({ referredBySupplierId: userId }, 'name phone email createdAt status')
      .sort({ createdAt: -1 });

    // For each agent, we might want to get their stats
    // But for now, let's keep it simple as requested
    const networkData = await Promise.all(agents.map(async (agent) => {
      // Get order stats for this agent
      const orders = await Order.find({ agentId: agent._id, status: 'completed' });
      const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const totalPoints = orders.reduce((sum, o) => sum + (o.point || 0), 0);
      
      const commission = await CommissionLog.aggregate([
        { $match: { agentId: agent._id, supplierId: new mongoose.Types.ObjectId(userId), type: 'network_commission', status: 'earned' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      return {
        _id: agent._id,
        name: agent.name,
        phone: agent.phone,
        email: agent.email,
        createdAt: agent.createdAt,
        status: agent.status,
        orderCount: orders.length,
        totalRevenue,
        totalPoints,
        commissionGenerated: commission[0]?.total || 0
      };
    }));

    res.json(networkData);
  } catch (error) {
    console.error('Error fetching growth network:', error);
    res.status(500).json({ message: 'Error fetching growth network' });
  }
};

export const getGrowthCommissions = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    
    const commissions = await CommissionLog.find({ 
      supplierId: userId,
      type: 'network_commission'
    })
    .populate('agentId', 'name')
    .populate('orderId', 'orderNumber status')
    .sort({ createdAt: -1 });

    res.json(commissions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching growth commissions' });
  }
};

export const getGrowthReconciliations = async (req: Request, res: Response) => {
  try {
    // Currently use AgentPayout model but filter by supplierId if we adapt it, 
    // or keep it simple for now as requested (mock/empty if no separate model yet)
    // The user suggested reusing logic.
    // If we use AgentPayout, they are linked to agentId.
    // Maybe we need a SupplierNetworkPayout?
    // Let's check if there are any payouts where the beneficiary is this supplier.
    
    // For now, let's returning empty to follow "Giai đoạn đầu có thể chỉ hiển thị dữ liệu tính toán hoặc mock"
    res.json([]);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching growth reconciliations' });
  }
};

export const setupGrowthCode = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const user = await User.findById(userId);
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.supplierReferralCode) return res.json({ referralCode: user.supplierReferralCode });

    // Generate a simple code: prefix + random
    const code = 'SUP' + Math.random().toString(36).substring(2, 8).toUpperCase();
    user.supplierReferralCode = code;
    await user.save();

    res.json({ referralCode: code });
  } catch (error) {
    res.status(500).json({ message: 'Error setting up growth code' });
  }
};
