import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Calendar, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  FileText,
  RefreshCw,
  Plus,
  ArrowRight
} from 'lucide-react';
import { api } from '../../services/api';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminSupplierPayouts() {
  const [payouts, setPayouts] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<any>(null);

  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    supplierId: '',
    periodStart: format(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1), 'yyyy-MM-dd'),
    periodEnd: format(new Date(new Date().getFullYear(), new Date().getMonth(), 0), 'yyyy-MM-dd')
  });

  const [statusData, setStatusData] = useState({
    status: '',
    note: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setRefreshing(true);
    try {
      const [payoutsRes, suppliersRes] = await Promise.all([
        api.get('/admin/supplier-payouts'),
        api.get('/admin/suppliers/entities')
      ]);
      setPayouts(payoutsRes.data);
      setSuppliers(suppliersRes.data);
    } catch (err) {
      console.error('Error fetching payouts', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleCreatePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/admin/supplier-payouts/generate', formData);
      if (res.data.totalOrders === 0) {
        alert('Cảnh báo: Không tìm thấy đơn hàng nào thuộc NCC này trong kỳ đối soát đã chọn. Kỳ đối soát vẫn được tạo với giá trị 0đ.');
      }
      setShowCreateModal(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch(`/admin/supplier-payouts/${selectedPayout._id}/status`, statusData);
      setShowStatusModal(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Chờ duyệt';
      case 'processing': return 'Đang xử lý';
      case 'paid': return 'Đã thanh toán';
      case 'cancelled': return 'Đã hủy';
      default: return status;
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Đang tải dữ liệu đối soát...</div>;

  return (
    <div className="p-4 md:p-8 space-y-8 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Đối soát Nhà Cung Cấp</h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Quản lý dòng tiền và các kỳ thanh toán cho Supplier</p>
        </div>
        
        <div className="flex gap-3">
          <button 
             onClick={fetchData}
             className="p-3 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-all shadow-sm"
          >
             <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all shadow-lg flex items-center gap-2 font-black text-xs uppercase tracking-widest"
          >
            <Plus className="w-4 h-4" /> Tạo đối soát mới
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Mã</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhà cung cấp</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Kỳ đối soát</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Số đơn</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thực nhận</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payouts.map(p => (
                <tr key={p._id} className="hover:bg-slate-50/50 transition-colors cursor-pointer group" onClick={() => {
                  setSelectedPayout(p);
                  setStatusData({ status: p.status, note: p.note || '' });
                  setShowStatusModal(true);
                }}>
                  <td className="px-6 py-4 text-center">
                    <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg uppercase">
                      #{p._id.slice(-6)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-black text-slate-800">{p.supplierId?.name || 'N/A'}</p>
                    <p className="text-[10px] text-slate-400 font-medium">Supplier ID: {p.supplierId?._id?.slice(-8)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                      <span>{format(new Date(p.periodStart), 'dd/MM/yy')}</span>
                      <ArrowRight className="w-3 h-3 text-slate-300" />
                      <span>{format(new Date(p.periodEnd), 'dd/MM/yy')}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-xs font-black text-slate-700">{p.totalOrders}</span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-black text-purple-600">{formatVND(p.netAmount)}</p>
                    <p className="text-[9px] text-slate-400 line-through decoration-slate-300">{formatVND(p.grossAmount)}</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                      p.status === 'paid' ? 'bg-emerald-50 text-emerald-600' :
                      p.status === 'processing' ? 'bg-blue-50 text-blue-600' :
                      'bg-amber-50 text-amber-600'
                    }`}>
                      {getStatusLabel(p.status)}
                    </span>
                  </td>
                </tr>
              ))}
              {payouts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-slate-400 font-medium italic">
                    Chưa có kỳ đối soát nào được tạo.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl">
              <h2 className="text-2xl font-black text-slate-900 mb-6 tracking-tight italic">Tạo kỳ đối soát mới</h2>
              <form onSubmit={handleCreatePayout} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nhà cung cấp *</label>
                  <select 
                    required
                    value={formData.supplierId}
                    onChange={e => setFormData({...formData, supplierId: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-slate-900/10"
                  >
                    <option value="">Chọn nhà cung cấp...</option>
                    {suppliers.map(s => <option key={s._id} value={s._id}>{s.name} ({s.email || 'No email'})</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Từ ngày</label>
                      <input 
                        type="date"
                        required
                        value={formData.periodStart}
                        onChange={e => setFormData({...formData, periodStart: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-slate-900/10"
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Đến ngày</label>
                      <input 
                        type="date"
                        required
                        value={formData.periodEnd}
                        onChange={e => setFormData({...formData, periodEnd: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-slate-900/10"
                      />
                   </div>
                </div>
                <div className="pt-4 flex gap-4">
                  <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold transition-all">Hủy</button>
                  <button 
                    type="submit" 
                    disabled={submitting}
                    className="flex-1 px-6 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/20 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Generate'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Update Status Modal */}
      <AnimatePresence>
        {showStatusModal && selectedPayout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowStatusModal(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl">
              <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight italic">Cập nhật kỳ đối soát</h2>
              <p className="text-xs text-slate-400 font-black uppercase tracking-widest mb-6">#{selectedPayout._id.slice(-6)} - {selectedPayout.supplierId?.name}</p>
              
              <div className="bg-slate-50 rounded-2xl p-4 mb-6 grid grid-cols-2 gap-4">
                 <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gross</p>
                    <p className="text-sm font-bold text-slate-800">{formatVND(selectedPayout.grossAmount)}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Net</p>
                    <p className="text-sm font-black text-purple-600">{formatVND(selectedPayout.netAmount)}</p>
                 </div>
              </div>

              <form onSubmit={handleUpdateStatus} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Trạng thái thanh toán *</label>
                  <select 
                    required
                    value={statusData.status}
                    onChange={e => setStatusData({...statusData, status: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-slate-900/10"
                  >
                    <option value="pending">Chờ đối soát</option>
                    <option value="processing">Đang thanh toán</option>
                    <option value="paid">Đã thanh toán (Paid)</option>
                    <option value="cancelled">Hủy kỳ</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Ghi chú (Note)</label>
                  <textarea 
                    value={statusData.note}
                    onChange={e => setStatusData({...statusData, note: e.target.value})}
                    placeholder="Nhập nội dung chuyển khoản hoặc lý do..."
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-slate-900/10 h-24 resize-none"
                  />
                </div>
                <div className="pt-4 flex gap-4">
                  <button type="button" onClick={() => setShowStatusModal(false)} className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold transition-all">Đóng</button>
                  <button type="submit" className="flex-1 px-6 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/20 active:scale-95 transition-all">Cập nhật hồ sơ</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
