import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sku: { type: String },
  images: [{ type: String }],
  description: { type: String },
  retailPrice: { type: Number, required: true },
  supplierPrice: { type: Number },
  costPrice: { type: Number, required: true },
  agentCommission: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  companyProfit: { type: Number },
  point: { type: Number },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  supplierUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  stockQuantity: { type: Number, default: 0 },
  reservedQuantity: { type: Number, default: 0 },
  lowStockThreshold: { type: Number, default: 5 },
  attributes: [{
    name: { type: String, required: true },
    values: [{ type: String, required: true }]
  }],
  documentLink: { type: String },
  approvalStatus: { type: String, enum: ['draft', 'pending_review', 'active', 'rejected', 'inactive', 'out_of_stock', 'archived'], default: 'active' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectedAt: { type: Date },
  rejectionReason: { type: String },
  isFreeShip: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'inactive', 'pending_approval', 'rejected'], default: 'active' }
}, { timestamps: true });

// Auto-calculate profit and point
ProductSchema.pre('save', function () {
  this.companyProfit = this.retailPrice - this.costPrice - this.agentCommission;
  // 10.000đ lợi nhuận = 2 IbeePoint
  this.point = (this.companyProfit / 10000) * 2;
});

export const Product = mongoose.model('Product', ProductSchema);
