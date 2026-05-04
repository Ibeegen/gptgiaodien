import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { AgentPayout } from '../models/AgentPayout.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';
import { CommissionLog } from '../models/CommissionLog.js';
import { CommissionLogService } from '../services/commissionLog.service.js';
import mongoose from 'mongoose';

export const getAllAgentPayouts = async (req: AuthRequest, res: Response) => {
  try {
    const payouts = await AgentPayout.find().populate('agentId', 'name phone email').sort({ createdAt: -1 });
    res.json(payouts);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching agent payouts' });
  }
};

export const generateAgentPayouts = async (req: AuthRequest, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { periodStart, periodEnd } = req.body;
    if (!periodStart || !periodEnd) {
      throw new Error('Period start and end are required');
    }

    const start = new Date(periodStart);
    const end = new Date(periodEnd);
    end.setHours(23, 59, 59, 999);

    // Find all agents
    const agents = await User.find({ role: 'agent' });
    const generatedPayouts = [];

    for (const agent of agents) {
      // Find earned commission logs for this agent that are NOT linked to a payout yet
      const logs = await CommissionLog.find({
        agentId: agent._id,
        status: 'earned',
        payoutId: { $exists: false },
        createdAt: { $gte: start, $lte: end }
      }).session(session);

      if (logs.length === 0) continue;

      // Check if payout already exists for this agent and period (Optional, but good for idempotency)
      const existing = await AgentPayout.findOne({
        agentId: agent._id,
        periodStart: start,
        periodEnd: end
      }).session(session);

      if (existing) continue;

      const totalCommission = logs.reduce((sum, l) => sum + l.amount, 0);

      const newPayout = new AgentPayout({
        agentId: agent._id,
        periodStart: start,
        periodEnd: end,
        totalCommission,
        netAmount: totalCommission,
        status: 'pending',
        generatedBy: req.user?.id,
        logs: [{
          action: 'generate',
          actor: req.user?.id,
          details: `Hệ thống tự động chốt đối soát cho ${logs.length} đơn hàng. Tổng: ${totalCommission}`
        }]
      });

      await newPayout.save({ session });
      
      // Link logs to this payout
      const logIds = logs.map(l => l._id.toString());
      await CommissionLogService.linkLogsToPayout(logIds, newPayout._id.toString(), session);

      generatedPayouts.push(newPayout);
    }

    await session.commitTransaction();
    res.json({ message: `Successfully generated ${generatedPayouts.length} payouts`, payouts: generatedPayouts });
  } catch (error: any) {
    await session.abortTransaction();
    res.status(500).json({ message: error.message || 'Error generating payouts' });
  } finally {
    session.endSession();
  }
};

export const updateAgentPayoutStatus = async (req: AuthRequest, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { id } = req.params;
    const { status, transactionId, paymentNote, adjustmentAmount, adjustmentReason } = req.body;

    const payout = await AgentPayout.findById(id).session(session);
    if (!payout) throw new Error('Payout not found');

    const oldStatus = payout.status;
    
    if (status) {
      payout.status = status as any;
      if (status === 'paid') {
        payout.paidAt = new Date();
        
        // When payout is marked as paid, update all linked commission logs status to 'paid'
        await CommissionLog.updateMany(
          { payoutId: payout._id },
          { $set: { status: 'paid' } }
        ).session(session);
      }
    }

    if (transactionId !== undefined) payout.transactionId = transactionId;
    if (paymentNote !== undefined) payout.paymentNote = paymentNote;
    
    if (adjustmentAmount !== undefined) {
      payout.adjustmentAmount = adjustmentAmount;
      payout.netAmount = (payout.totalCommission || 0) + adjustmentAmount;
    }
    if (adjustmentReason !== undefined) payout.adjustmentReason = adjustmentReason;

    payout.logs.push({
      action: 'update',
      actor: req.user?.id || null as any,
      details: `Cập nhật trạng thái từ ${oldStatus} sang ${status || payout.status}. Điều chỉnh: ${adjustmentAmount || 0}`
    });

    await payout.save({ session });
    
    await session.commitTransaction();
    res.json(payout);
  } catch (error: any) {
    await session.abortTransaction();
    res.status(500).json({ message: error.message || 'Error updating payout' });
  } finally {
    session.endSession();
  }
};

export const getAgentPayoutDetails = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const payout = await AgentPayout.findById(id).populate('agentId', 'name phone email bankInfo');
    if (!payout) return res.status(404).json({ message: 'Payout not found' });

    // Get commission logs linked to this payout
    const logs = await CommissionLog.find({ payoutId: payout._id })
      .populate('orderId', 'orderNumber totalAmount commission createdAt');

    res.json({ payout, logs });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching payout details' });
  }
};

