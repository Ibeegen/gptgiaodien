import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'agent', 'supplier'], default: 'agent' },
  agentCode: { type: String, unique: true, sparse: true },
  totalRevenue: { type: Number, default: 0 },
  totalPoint: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive', 'suspended', 'pending_approval', 'rejected'], default: 'active' },
  rejectedReason: { type: String },
  referrerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  supplierReferralCode: { type: String, unique: true, sparse: true },
  referredBySupplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  dob: { type: Date },
  idNumber: { type: String },
  taxCode: { type: String },
  bankInfo: {
    bankName: { type: String },
    accountNumber: { type: String },
    accountHolder: { type: String }
  }
}, { timestamps: true });

export const User = mongoose.model('User', UserSchema);
