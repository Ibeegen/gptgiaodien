import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Download,
  Filter,
  RefreshCw,
  Search,
  Plus,
  ArrowRight,
  User as UserIcon,
  CreditCard,
  FileText,
  Shield
} from 'lucide-react';
import { api } from '../../services/api';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminAgentPayouts() {
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<any>(null);
  const [payoutDetails, setPayoutDetails] = useState<any>(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  
  // Generation state
  const [periodStart, setPeriodStart] = useState(format(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1), 'yyyy-MM-dd'));
  const [periodEnd, setPeriodEnd] = useState(format(new Date(new Date().getFullYear(), new Date().getMonth(), 0), 'yyyy-MM-dd'));

  // Update state
  const [updateStatus, setUpdateStatus] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [paymentNote, setPaymentNote] = useState('');
  const [adjustmentAmount, setAdjustmentAmount] = useState(0);
  const [adjustmentReason, setAdjustmentReason] = useState('');

  useEffect(() => {
    fetchPayouts();
  }, []);

  const fetchPayouts = async () => {
    try {
      const res = await api.get('/admin/agent-payouts');
      setPayouts(res.data);
    } catch (err) {
      console.error('Error fetching payouts', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await api.post('/admin/agent-payouts/generate', { periodStart, periodEnd });
      fetchPayouts();
      setShowGenerateModal(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi tạo đối soát');
    } finally {
      setGenerating(false);
    }
  };

  const fetchDetails = async (id: string) => {
    try {
      const res = await api.get(`/admin/agent-payouts/${id}`);
      setPayoutDetails(res.data);
      setUpdateStatus(res.data.payout.status);
      setTransactionId(res.data.payout.transactionId || '');
      setPaymentNote(res.data.payout.paymentNote || '');
      setAdjustmentAmount(res.data.payout.adjustmentAmount || 0);
      setAdjustmentReason(res.data.payout.adjustmentReason || '');
    } catch (err) {
      console.error('Error fetching details', err);
    }
  };

  const handleUpdate = async () => {
    try {
      await api.patch(`/admin/agent-payouts/${selectedPayout._id}`, {
        status: updateStatus,
        transactionId,
        paymentNote,
        adjustmentAmount,
        adjustmentReason
      });
      fetchPayouts();
      setSelectedPayout(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi cập nhật');
    }
  };

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium">Đang tải dữ liệu đối soát đại lý...</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Đối soát Hoa hồng Đại lý</h1>
          <p className="text-slate-500 text-sm">Quản lý thanh toán hoa hồng cho CTV và Đại lý.</p>
        </div>
        <button 
          onClick={() => setShowGenerateModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-sm tracking-wide hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-5 h-5" />
          Tạo kỳ đối soát mới
        </button>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tổng kỳ đối soát</p>
          <p className="text-2xl font-black text-slate-800">{payouts.length}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-amber-200 shadow-sm">
          <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">Đang chờ</p>
          <p className="text-2xl font-black text-slate-800">
            {payouts.filter(p => p.status === 'pending').length}
          </p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-blue-200 shadow-sm">
          <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Đang xử lý</p>
          <p className="text-2xl font-black text-slate-800">
            {payouts.filter(p => p.status === 'processing').length}
          </p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-emerald-200 shadow-sm">
          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Đã thanh toán</p>
          <p className="text-2xl font-black text-slate-800">
            {payouts.filter(p => p.status === 'paid').length}
          </p>
        </div>
      </div>

      {/* Payout List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-800">Danh sách kỳ thanh toán</h2>
          <div className="flex items-center gap-2">
             <button onClick={fetchPayouts} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                <RefreshCw className="w-5 h-5" />
             </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Đại lý</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Kỳ đối soát</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Hoa hồng</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thực nhận</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Trạng thái</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payouts.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                        <UserIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{p.agentId?.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{p.agentId?.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-bold text-slate-600">
                      {format(new Date(p.periodStart), 'dd/MM')} - {format(new Date(p.periodEnd), 'dd/MM/yyyy')}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="text-sm font-medium text-slate-600">{formatVND(p.totalCommission)}</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="text-sm font-black text-slate-900">{formatVND(p.netAmount)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                        p.status === 'paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        p.status === 'processing' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                        p.status === 'cancelled' ? 'bg-slate-50 text-slate-400 border-slate-100' :
                        p.status === 'disputed' ? 'bg-red-50 text-red-600 border-red-100' :
                        'bg-amber-50 text-amber-600 border-amber-100'
                      }`}>
                        {p.status === 'pending' ? 'Chờ duyệt' : 
                         p.status === 'processing' ? 'Đang xử lý' :
                         p.status === 'paid' ? 'Đã trả' :
                         p.status === 'cancelled' ? 'Hủy' : 'Khiếu nại'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => {
                        setSelectedPayout(p);
                        fetchDetails(p._id);
                      }}
                      className="p-2 text-slate-400 hover:text-indigo-600 bg-slate-50 rounded-xl transition-all"
                    >
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {payouts.length === 0 && (
             <div className="py-20 text-center">
                <div className="inline-flex p-5 bg-slate-50 text-slate-300 rounded-full mb-4">
                   <Clock className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Chưa có kỳ đối soát nào</h3>
                <p className="text-sm text-slate-500 max-w-xs mx-auto">Sử dụng nút "Tạo kỳ đối soát mới" để bắt đầu tổng hợp hoa hồng cho đại lý.</p>
             </div>
          )}
        </div>
      </div>

      {/* Generate Modal */}
      <AnimatePresence>
        {showGenerateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowGenerateModal(false)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
             />
             <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl overflow-hidden"
             >
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16"></div>
                
                <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-2">Tạo kỳ đối soát</h3>
                <p className="text-sm text-slate-500 mb-8">Hệ thống sẽ tổng hợp các đơn hàng ở trạng thái <b>Đã hoàn thành</b> trong khoảng thời gian này.</p>
                
                <div className="space-y-4 mb-8">
                   <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Ngày bắt đầu</label>
                      <input 
                        type="date" 
                        value={periodStart}
                        onChange={(e) => setPeriodStart(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                      />
                   </div>
                   <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Ngày kết thúc</label>
                      <input 
                        type="date" 
                        value={periodEnd}
                        onChange={(e) => setPeriodEnd(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                      />
                   </div>
                </div>

                <div className="flex gap-4">
                   <button 
                      onClick={() => setShowGenerateModal(false)}
                      className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold text-sm tracking-wide hover:bg-slate-200 transition-all"
                   >
                      Hủy bỏ
                   </button>
                   <button 
                      onClick={handleGenerate}
                      disabled={generating}
                      className="flex-1 px-6 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm tracking-wide hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50 flex items-center justify-center gap-2"
                   >
                      {generating && <RefreshCw className="w-4 h-4 animate-spin" />}
                      {generating ? 'Đang tạo...' : 'Xác nhận tạo'}
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedPayout && payoutDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedPayout(null)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
             />
             <motion.div 
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                className="relative bg-white rounded-[2.5rem] w-full max-w-3xl h-[90vh] flex flex-col shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                   <div>
                      <h3 className="text-xl font-black text-slate-900 tracking-tight">Chi tiết đối soát #{selectedPayout._id.substring(selectedPayout._id.length - 8)}</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                         Đại lý: {payoutDetails.payout.agentId?.name} • {format(new Date(selectedPayout.periodStart), 'dd/MM/yyyy')} - {format(new Date(selectedPayout.periodEnd), 'dd/MM/yyyy')}
                      </p>
                   </div>
                   <button onClick={() => setSelectedPayout(null)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-full">
                      <Plus className="w-6 h-6 rotate-45" />
                   </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                   {/* Summary Section */}
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="p-6 bg-slate-50 rounded-3xl space-y-1">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng hoa hồng gốc</p>
                         <p className="text-2xl font-black text-slate-800">{formatVND(payoutDetails.payout.totalCommission)}</p>
                         <p className="text-xs text-slate-400">{payoutDetails.logs.length} đơn hàng hoàn thành</p>
                      </div>
                      <div className="p-6 bg-slate-50 rounded-3xl space-y-1">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Khoản điều chỉnh</p>
                         <div className="flex items-center gap-2">
                           <input 
                              type="number"
                              value={adjustmentAmount}
                              onChange={(e) => setAdjustmentAmount(Number(e.target.value))}
                              className="w-full bg-transparent text-2xl font-black text-slate-800 focus:outline-none"
                           />
                         </div>
                         <input 
                            type="text"
                            placeholder="Lý do điều chỉnh..."
                            value={adjustmentReason}
                            onChange={(e) => setAdjustmentReason(e.target.value)}
                            className="w-full bg-transparent text-xs text-amber-600 font-medium placeholder:text-slate-300 focus:outline-none"
                         />
                      </div>
                      <div className="p-6 bg-indigo-600 text-white rounded-3xl space-y-1 shadow-xl shadow-indigo-600/20">
                         <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Thực thanh toán (NET)</p>
                         <p className="text-3xl font-black italic">{formatVND(payoutDetails.payout.totalCommission + adjustmentAmount)}</p>
                      </div>
                   </div>

                   {/* Agent Bank Info */}
                   <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-amber-600 shadow-sm shadow-amber-200/50">
                            <CreditCard className="w-6 h-6" />
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest">Thông tin thụ hưởng</p>
                            <p className="text-base font-black text-amber-900 tracking-tight">
                               {payoutDetails.payout.agentId?.bankInfo?.accountNumber || '---'} • {payoutDetails.payout.agentId?.bankInfo?.bankName || '---'}
                            </p>
                            <p className="text-xs font-bold text-amber-600 uppercase tracking-tighter opacity-70">
                               {payoutDetails.payout.agentId?.bankInfo?.accountHolder || '---'}
                            </p>
                         </div>
                      </div>
                      {payoutDetails.payout.agentId?.taxCode && (
                         <div className="flex items-center gap-4 border-l border-amber-200 pl-6 hidden md:flex">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm">
                               <Shield className="w-6 h-6" />
                            </div>
                            <div>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã số thuế</p>
                               <p className="text-base font-black text-slate-800 tracking-tight">{payoutDetails.payout.agentId.taxCode}</p>
                            </div>
                         </div>
                      )}
                   </div>

                   {/* Management Controls */}
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Cập nhật trạng thái</h4>
                         <div className="grid grid-cols-2 gap-2">
                           {['pending', 'processing', 'paid', 'cancelled', 'disputed'].map(s => (
                             <button
                                key={s}
                                onClick={() => setUpdateStatus(s)}
                                className={`px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                                  updateStatus === s 
                                    ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/20' 
                                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400'
                                }`}
                             >
                               {s === 'pending' ? 'Chờ duyệt' : 
                                s === 'processing' ? 'Đang xử lý' :
                                s === 'paid' ? 'Đã thanh toán' :
                                s === 'cancelled' ? 'Hủy' : 'Khiếu nại'}
                             </button>
                           ))}
                         </div>
                      </div>
                      <div className="space-y-4">
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Thông tin giao dịch</h4>
                         <div className="space-y-3">
                            <input 
                               type="text" 
                               placeholder="Mã giao dịch (Bank Trace ID)..."
                               value={transactionId}
                               onChange={(e) => setTransactionId(e.target.value)}
                               className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                            />
                            <textarea 
                               placeholder="Ghi chú thanh toán cho đại lý..."
                               rows={2}
                               value={paymentNote}
                               onChange={(e) => setPaymentNote(e.target.value)}
                               className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium resize-none"
                            />
                         </div>
                      </div>
                   </div>

                   {/* Order Detail Table */}
                   <div className="space-y-4">
                      <div className="flex items-center justify-between">
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Danh sách đơn hàng hoàn thành trong kỳ</h4>
                         <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1">
                            <Download className="w-3 h-3" /> Xuất Excel
                         </button>
                      </div>
                      <div className="border border-slate-100 rounded-3xl overflow-hidden">
                         <table className="w-full text-left border-collapse text-xs">
                            <thead className="bg-slate-50/50">
                               <tr>
                                  <th className="px-6 py-3 font-bold text-slate-500">Mã đơn</th>
                                  <th className="px-6 py-3 font-bold text-slate-500">Khách hàng</th>
                                  <th className="px-6 py-3 font-bold text-slate-500">Ngày đối soát</th>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-right">Hoa hồng</th>
                                </tr>
                             </thead>
                             <tbody className="divide-y divide-slate-50">
                                {payoutDetails.logs.map((log: any) => (
                                   <tr key={log._id}>
                                      <td className="px-6 py-3 font-medium text-slate-400">#{log.orderId?.orderNumber || log.orderId?._id?.substring(log.orderId._id.length - 8) || '...'}</td>
                                      <td className="px-6 py-3 font-bold text-slate-700">{log.orderId?.customerName || 'N/A'}</td>
                                      <td className="px-6 py-3 text-slate-500">{log.createdAt ? format(new Date(log.createdAt), 'dd/MM/yyyy') : '---'}</td>
                                      <td className="px-6 py-3 font-black text-slate-800 text-right">{formatVND(log.amount)}</td>
                                   </tr>
                                ))}
                             </tbody>
                          </table>
                      </div>
                   </div>
                </div>

                <div className="p-8 border-t border-slate-100 flex gap-4">
                   <button 
                      onClick={() => setSelectedPayout(null)}
                      className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold text-sm tracking-wide hover:bg-slate-200 transition-all"
                   >
                      Đóng lại
                   </button>
                   <button 
                      onClick={handleUpdate}
                      className="flex-1 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm tracking-wide hover:opacity-90 transition-all shadow-xl shadow-slate-900/20"
                   >
                      Cập nhật & Lưu thay đổi
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
