import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: [
      'system', 'order', 'promotion', 'supplier_verification', 
      'new_order', 'order_update',
      'supplier_verified', 'supplier_rejected', 
      'supplier_product_approved', 'supplier_product_rejected', 
      'supplier_new_order', 'supplier_order_updated', 
      'supplier_payout_paid'
    ], 
    default: 'system' 
  },
  targetUrl: { type: String },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

export const Notification = mongoose.model('Notification', NotificationSchema);
