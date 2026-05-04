import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  supplierPrice: { type: Number },
  selectedAttributes: { type: Map, of: String },
  status: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'rejected', 'waiting_admin_confirm', 'admin_received', 'admin_created_shipping_order', 'waiting_supplier', 'supplier_received', 'supplier_processing', 'packing', 'waiting_stock', 'packed', 'handed_to_carrier', 'failed_delivery', 'returned', 'reconciliation_pending', 'reconciled', 'paid'], default: 'pending' },
  supplierNote: { type: String },
  trackingCode: { type: String },
  shippingProvider: { type: String },
  actualShippingFee: { type: Number },
  processingNote: { type: String },
  rejectionReason: { type: String },
  preparedAt: { type: Date },
  shippedAt: { type: Date },
  deliveredAt: { type: Date }
});

const OrderSchema = new mongoose.Schema({
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customerName: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  items: [OrderItemSchema],
  totalAmount: { type: Number, required: true },
  totalCost: { type: Number, required: true },
  totalProfit: { type: Number, required: true },
  commission: { type: Number, required: true },
  point: { type: Number, required: true },
  isFreeShip: { type: Boolean, default: false },
  shippingPayer: { 
    type: String, 
    enum: ['seller', 'buyer', 'free_ship'],
    default: 'buyer'
  },
  status: { 
    type: String, 
    enum: [
      'pending', 
      'waiting_admin_confirm', 
      'admin_received', 
      'admin_created_shipping_order', 
      'waiting_supplier', 
      'supplier_received', 
      'supplier_processing', 
      'packing', 
      'waiting_stock', 
      'packed', 
      'handed_to_carrier', 
      'shipping', 
      'delivered', 
      'completed', 
      'failed_delivery', 
      'returned', 
      'cancelled', 
      'reconciliation_pending', 
      'reconciled', 
      'paid'
    ], 
    default: 'waiting_admin_confirm' 
  },
  trackingCode: { type: String },
  shippingProvider: { type: String },
  actualShippingFee: { type: Number },
  processingNote: { type: String },
  adminConfirmedAt: { type: Date }
}, { timestamps: true });

export const Order = mongoose.model('Order', OrderSchema);
