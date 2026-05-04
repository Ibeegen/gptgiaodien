import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Save, AlertTriangle, ShieldCheck, XCircle } from 'lucide-react';

export default function SupplierProfile({ profile, fetchProfile, isVerified }: { profile: any, setProfile: any, fetchProfile: () => void, isVerified: boolean }) {
  const [formData, setFormData] = useState({
    storeName: '',
    companyName: '',
    phone: '',
    email: '',
    warehouseAddress: '',
    businessType: 'individual',
    taxCode: '',
    bankName: '',
    bankAccountNumber: '',
    bankAccountHolder: ''
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        storeName: profile.storeName || '',
        companyName: profile.companyName || '',
        phone: profile.phone || '',
        email: profile.email || '',
        warehouseAddress: profile.warehouseAddress || '',
        businessType: profile.businessType || 'individual',
        taxCode: profile.taxCode || '',
        bankName: profile.bankName || '',
        bankAccountNumber: profile.bankAccountNumber || '',
        bankAccountHolder: profile.bankAccountHolder || ''
      });
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
     e.preventDefault();
     setSaving(true);
     setSuccess(false);
     try {
       await api.patch('/supplier/profile', formData);
       setSuccess(true);
       fetchProfile();
       setTimeout(() => setSuccess(false), 3000);
     } catch (err) {
       alert('Lỗi lưu hồ sơ. Vui lòng thử lại sau.');
     } finally {
       setSaving(false);
     }
  };

  const getStatusDisplay = () => {
    switch (profile?.verificationStatus) {
      case 'verified':
        return { icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'Đã xác minh' };
      case 'rejected':
        return { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', text: 'Bị từ chối' };
      case 'pending':
        return { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'Chờ xác minh' };
      default:
        return { icon: AlertTriangle, color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200', text: 'Chưa nộp hồ sơ' };
    }
  };

  const status = getStatusDisplay();
  const StatusIcon = status.icon;

  if (!profile) return <div>Đang tải...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Hồ sơ nhà cung cấp</h1>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${status.bg} ${status.border} ${status.color}`}>
          <StatusIcon className="w-5 h-5" />
          <span className="font-bold text-sm">{status.text}</span>
        </div>
      </div>

      {profile.verificationStatus === 'rejected' && profile.rejectionReason && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-sm mb-1">Lý do từ chối:</h3>
            <p className="text-sm">{profile.rejectionReason}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-2xl text-sm font-medium">
          Lưu hồ sơ thành công!
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
        
        {/* Basic Info */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Thông tin cơ bản</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Tên Cửa hàng / Thương hiệu *</label>
              <input type="text" required value={formData.storeName} onChange={e => setFormData({...formData, storeName: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:border-purple-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Điện thoại liên hệ *</label>
              <input type="text" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:border-purple-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Email hỗ trợ *</label>
              <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:border-purple-500 outline-none" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Địa chỉ kho / Văn phòng *</label>
              <input type="text" required value={formData.warehouseAddress} onChange={e => setFormData({...formData, warehouseAddress: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:border-purple-500 outline-none" />
            </div>
          </div>
        </div>

        {/* Business Info */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Thông Pháp lý & Thuế</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Loại hình kinh doanh</label>
              <select value={formData.businessType} onChange={e => setFormData({...formData, businessType: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:border-purple-500 outline-none bg-white">
                <option value="individual">Cá nhân</option>
                <option value="household_business">Hộ kinh doanh</option>
                <option value="company">Doanh nghiệp</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Mã số thuế</label>
              <input type="text" value={formData.taxCode} onChange={e => setFormData({...formData, taxCode: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:border-purple-500 outline-none" placeholder={formData.businessType === 'individual' ? 'MST cá nhân (Tùy chọn)' : 'Nhập mã số thuế'} required={formData.businessType !== 'individual'} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Tên Công ty / Thể nhân</label>
              <input type="text" value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:border-purple-500 outline-none" placeholder="Tên in trên giấy phép kinh doanh..." />
            </div>
          </div>
        </div>

        {/* Bank Info */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Thông tin Thanh toán & Đối soát</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Ngân hàng</label>
              <input type="text" value={formData.bankName} onChange={e => setFormData({...formData, bankName: e.target.value})} placeholder="VD: Vietcombank" className="w-full p-3 border border-slate-200 rounded-xl focus:border-purple-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Số tài khoản</label>
              <input type="text" value={formData.bankAccountNumber} onChange={e => setFormData({...formData, bankAccountNumber: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:border-purple-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Chủ tài khoản</label>
              <input type="text" value={formData.bankAccountHolder} onChange={e => setFormData({...formData, bankAccountHolder: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:border-purple-500 outline-none" />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button type="submit" disabled={saving} className="w-full md:w-auto px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 active:scale-95 disabled:opacity-50 text-sm">
            <Save className="w-5 h-5" /> {saving ? 'Đang lưu...' : 'Lưu hồ sơ'}
          </button>
        </div>
      </form>
    </div>
  );
}
