import mongoose from 'mongoose';

const OrderHistorySchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, required: true },
  oldStatus: { type: String },
  newStatus: { type: String, required: true },
  action: { type: String, required: true },
  note: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export const OrderHistory = mongoose.model('OrderHistory', OrderHistorySchema);
