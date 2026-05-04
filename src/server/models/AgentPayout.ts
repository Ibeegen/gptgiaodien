import mongoose from 'mongoose';

const AgentPayoutSchema = new mongoose.Schema({
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  periodStart: { type: Date, required: true },
  periodEnd: { type: Date, required: true },
  totalCommission: { type: Number, default: 0 },
  adjustmentAmount: { type: Number, default: 0 },
  adjustmentReason: { type: String },
  netAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'paid', 'disputed', 'cancelled'], 
    default: 'pending' 
  },
  paidAt: { type: Date },
  transactionId: { type: String },
  paymentNote: { type: String },
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  logs: [{
    action: { type: String },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
    details: { type: String }
  }]
}, { timestamps: true });

export const AgentPayout = mongoose.model('AgentPayout', AgentPayoutSchema);
