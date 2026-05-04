import { CommissionLog } from '../models/CommissionLog.js';
import { User } from '../models/User.js';
import { ClientSession } from 'mongoose';

export class CommissionLogService {
  /**
   * Create a commission log entry from a new order
   */
  static async createFromOrder(order: any, session?: ClientSession) {
    const logs = [];

    // 1. Agent Commission (Retail)
    if (order.commission && order.commission > 0) {
      const existingAgentLog = await CommissionLog.findOne({ 
        orderId: order._id, 
        type: 'order_commission' 
      }).session(session || null);

      if (!existingAgentLog) {
        const agentLog = new CommissionLog({
          agentId: order.agentId,
          orderId: order._id,
          amount: order.commission,
          type: 'order_commission',
          status: 'pending',
          note: `Hoa hồng đang chờ xử lý cho đơn hàng #${order._id.toString().slice(-6)}`
        });
        logs.push(await agentLog.save({ session }));
      }
    }

    // Note: Supplier and Agent network commissions (Growth Fund) are pool-based 
    // and calculated monthly, so we don't create individual network_commission logs here 
    // to avoid redundancy and maintain consistency with the sharing formula.

    return logs;
  }

  /**
   * Confirm commission when order is completed/delivered
   */
  static async confirmByOrder(orderId: any, session?: ClientSession) {
    const logs = await CommissionLog.find({ 
      orderId, 
      status: 'pending'
    }).session(session || null);

    const updatedLogs = [];
    for (const log of logs) {
      log.status = 'earned';
      log.note = (log.note || '') + ` (Đã xác nhận)`;
      updatedLogs.push(await log.save({ session }));
    }
    return updatedLogs;
  }

  /**
   * Cancel commission
   */
  static async cancelByOrder(orderId: any, reason: string = 'Đơn hàng bị hủy', session?: ClientSession) {
    const logs = await CommissionLog.find({ 
      orderId, 
      status: { $in: ['pending', 'earned'] } 
    }).session(session || null);

    const updatedLogs = [];
    for (const log of logs) {
      log.status = 'cancelled';
      log.note = `${log.note || ''} | Bị hủy: ${reason}`;
      updatedLogs.push(await log.save({ session }));
    }
    return updatedLogs;
  }

  /**
   * Refund commission
   */
  static async refundByOrder(orderId: any, reason: string = 'Đơn hàng hoàn tiền', session?: ClientSession) {
    const logs = await CommissionLog.find({ 
      orderId, 
      status: { $in: ['pending', 'earned'] } 
    }).session(session || null);

    const updatedLogs = [];
    for (const log of logs) {
      log.status = 'cancelled';
      log.note = `${log.note || ''} | Hoàn tiền: ${reason}`;
      updatedLogs.push(await log.save({ session }));
    }
    return updatedLogs;
  }

  /**
   * Get pending commissions for an agent
   */
  static async getPendingCommissions(agentId: string, session?: ClientSession) {
    return await CommissionLog.find({
      agentId,
      status: 'earned',
      payoutId: { $exists: false }
    }).session(session || null);
  }

  /**
   * Link logs to a payout
   */
  static async linkLogsToPayout(logIds: string[], payoutId: string, session?: ClientSession) {
    return await CommissionLog.updateMany(
      { _id: { $in: logIds } },
      { 
        $set: { 
          status: 'pending_payout',
          payoutId: payoutId 
        } 
      }
    ).session(session || null);
  }
}
