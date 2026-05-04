import mongoose from 'mongoose';

const SupplierPayoutSchema = new mongoose.Schema({
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  periodStart: { type: Date, required: true },
  periodEnd: { type: Date, required: true },
  totalOrders: { type: Number, default: 0 },
  grossAmount: { type: Number, default: 0 }, // Total costPrice * quantity
  refundAmount: { type: Number, default: 0 },
  platformFee: { type: Number, default: 0 },
  shippingFee: { type: Number, default: 0 },
  netAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'paid', 'disputed', 'cancelled'], 
    default: 'pending' 
  },
  paidAt: { type: Date },
  note: { type: String },
}, { timestamps: true });

export const SupplierPayout = mongoose.model('SupplierPayout', SupplierPayoutSchema);
