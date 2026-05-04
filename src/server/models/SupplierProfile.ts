import mongoose from 'mongoose';

const SupplierProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  storeName: { type: String, required: true },
  companyName: { type: String },
  phone: { type: String },
  email: { type: String },
  logo: { type: String },
  coverImage: { type: String },
  warehouseAddress: { type: String },
  businessType: { type: String, enum: ['individual', 'household_business', 'company'], default: 'individual' },
  taxCode: { type: String },
  legalDocuments: [{ type: String }],
  bankName: { type: String },
  bankAccountNumber: { type: String },
  bankAccountHolder: { type: String },
  verificationStatus: { type: String, enum: ['unsubmitted', 'pending', 'verified', 'rejected'], default: 'unsubmitted' },
  verifiedAt: { type: Date },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: { type: String },
  growthFundBalance: { type: Number, default: 0 },
  totalGrowthEarned: { type: Number, default: 0 },
  totalGrowthSpent: { type: Number, default: 0 }
}, { timestamps: true });

export const SupplierProfile = mongoose.model('SupplierProfile', SupplierProfileSchema);
