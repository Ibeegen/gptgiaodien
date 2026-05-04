import mongoose from 'mongoose';

const CommissionLogSchema = new mongoose.Schema({
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  amount: { type: Number, required: true },
  type: { 
    type: String, 
    enum: ['order_commission', 'network_commission', 'adjustment', 'refund', 'bonus'], 
    default: 'order_commission' 
  },
  status: { 
    type: String, 
    enum: ['pending', 'earned', 'pending_payout', 'paid', 'cancelled'], 
    default: 'pending' 
  },
  note: { type: String },
  payoutId: { type: mongoose.Schema.Types.ObjectId, ref: 'AgentPayout' },
  supplierPayoutId: { type: mongoose.Schema.Types.ObjectId, ref: 'SupplierPayout' },
  metadata: { type: mongoose.Schema.Types.Map, of: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

export const CommissionLog = mongoose.model('CommissionLog', CommissionLogSchema);
