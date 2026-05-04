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
  FileText,
  CreditCard
} from 'lucide-react';
import { api } from '../../services/api';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';

export default function SupplierPayouts() {
  const [stats, setStats] = useState({ pending: 0, processing: 0, paid: 0 });
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<any>(null);

  useEffect(() => {
    fetchPayouts();
  }, []);

  const fetchPayouts = async () => {
    setRefreshing(true);
    try {
      const res = await api.get('/supplier/payouts');
      setStats(res.data.stats || { pending: 0, processing: 0, paid: 0 });
      setPayouts(res.data.payouts || []);
    } catch (err) {
      console.error('Error fetching payouts', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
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
      case 'disputed': return 'Khiếu nại';
      case 'cancelled': return 'Đã hủy';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'processing': return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'pending': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'disputed': return 'text-red-600 bg-red-50 border-red-100';
      default: return 'text-slate-500 bg-slate-50 border-slate-100';
    }
  };

  if (loading) return (
     <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium font-sans">Đang tải dữ liệu đối soát...</p>
     </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 p-4 font-sans">
       <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
             <h1 className="text-3xl font-black text-slate-800 tracking-tight italic">Đối soát & Thanh toán</h1>
             <p className="text-slate-500 text-sm font-medium">Theo dõi các kỳ thanh toán và trạng thái dòng tiền của bạn.</p>
          </div>
          
          <button 
             onClick={fetchPayouts}
             disabled={refreshing}
             className="px-6 py-3 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 flex items-center gap-2 font-bold text-sm"
          >
             <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
             Làm mới dữ liệu
          </button>
       </div>

       {/* Stats Grid */}
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden group">
             <div className="relative space-y-4">
                <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
                   <Clock className="w-6 h-6" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Chờ đối soát</p>
                   <p className="text-2xl font-black text-slate-800">{formatVND(stats.pending)}</p>
                </div>
                <div className="pt-2 border-t border-slate-50">
                   <p className="text-[10px] text-slate-400 font-medium italic">Kỳ thanh toán đang được tổng hợp</p>
                </div>
             </div>
          </div>

          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden group">
             <div className="relative space-y-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
                   <RefreshCw className="w-6 h-6" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Đang xử lý</p>
                   <p className="text-2xl font-black text-slate-800">{formatVND(stats.processing)}</p>
                </div>
                <div className="pt-2 border-t border-slate-50">
                   <p className="text-[10px] text-slate-400 font-medium italic">Tiền đang được chuyển tới ngân hàng</p>
                </div>
             </div>
          </div>

          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden group">
             <div className="relative space-y-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
                   <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Đã thanh toán</p>
                   <p className="text-2xl font-black text-slate-800">{formatVND(stats.paid)}</p>
                </div>
                <div className="pt-2 border-t border-slate-50">
                   <p className="text-[10px] text-slate-400 font-medium italic">Tổng số tiền đã nhận về tài khoản</p>
                </div>
             </div>
          </div>
       </div>

       {/* Payout List */}
       <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
             <div>
                <h2 className="text-xl font-black text-slate-800 tracking-tight italic font-sans uppercase">Lịch sử đối soát</h2>
                <p className="text-xs text-slate-400 font-medium">Chi tiết các kỳ thanh toán định kỳ của bạn.</p>
             </div>
             
             <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest cursor-pointer">
                   <Filter className="w-3 h-3" /> Lọc kỳ
                </div>
             </div>
          </div>

          <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                   <tr className="bg-slate-50/50">
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Kỳ đối soát</th>
                      <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Số đơn</th>
                      <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh số (Net)</th>
                      <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Hoa hồng/Phí</th>
                      <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Thực nhận</th>
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Trạng thái</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                   {payouts.map((p: any) => (
                      <tr key={p._id} className="hover:bg-slate-50/50 transition-colors group cursor-pointer" onClick={() => setSelectedPayout(p)}>
                         <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                               <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-purple-100 group-hover:text-purple-600 transition-colors">
                                  <FileText className="w-5 h-5" />
                               </div>
                               <div>
                                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">#{p._id.substring(p._id.length - 8)}</p>
                                  <p className="text-xs font-bold text-slate-800 whitespace-nowrap">
                                     {format(new Date(p.periodStart), 'dd/MM', { locale: vi })} - {format(new Date(p.periodEnd), 'dd/MM/yyyy', { locale: vi })}
                                  </p>
                               </div>
                            </div>
                         </td>
                         <td className="px-4 py-5 text-center">
                            <span className="text-xs font-black text-slate-700 bg-slate-100 px-2 py-1 rounded-lg italic whitespace-nowrap">
                               {p.totalOrders} đơn
                            </span>
                         </td>
                         <td className="px-4 py-5 font-bold text-slate-700 text-sm whitespace-nowrap">
                            {formatVND(p.grossAmount)}
                         </td>
                         <td className="px-4 py-5 text-center whitespace-nowrap">
                            <span className="text-xs font-bold text-red-500">
                               -{formatVND(p.platformFee + (p.refundAmount || 0))}
                            </span>
                         </td>
                         <td className="px-4 py-5 text-center whitespace-nowrap">
                            <p className="text-sm font-black text-slate-900 bg-purple-50 px-3 py-1 rounded-xl inline-block">
                               {formatVND(p.netAmount)}
                            </p>
                         </td>
                         <td className="px-8 py-5 text-right whitespace-nowrap">
                           <div className="flex flex-col items-end gap-1">
                              <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border border-transparent shadow-sm ${getStatusColor(p.status)}`}>
                                 {getStatusLabel(p.status)}
                              </span>
                              {p.paidAt && (
                                <p className="text-[9px] font-medium text-slate-400">Ngày TT: {format(new Date(p.paidAt), 'dd/MM/yyyy')}</p>
                              )}
                           </div>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
             
             {payouts.length === 0 && !refreshing && (
                <div className="py-24 text-center">
                   <div className="inline-flex p-5 bg-slate-50 text-slate-300 rounded-3xl mb-4">
                      <CreditCard className="w-10 h-10" />
                   </div>
                   <h3 className="text-lg font-black text-slate-800 tracking-tight">Chưa có kỳ đối soát nào</h3>
                   <p className="text-sm text-slate-500 max-w-xs mx-auto font-medium">Khi các đơn hàng được hoàn tất, hệ thống sẽ tự động tổng hợp kỳ đối soát định kỳ cho bạn.</p>
                </div>
             )}
          </div>
       </div>

       {/* Payout Detail Modal */}
       <AnimatePresence>
          {selectedPayout && (
             <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div 
                   initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                   className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                   onClick={() => setSelectedPayout(null)}
                />
                <motion.div 
                   initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
                   className="relative bg-white rounded-[2.5rem] p-8 md:p-10 max-w-xl w-full shadow-2xl overflow-y-auto max-h-[90vh]"
                >
                   <div className="flex items-center justify-between mb-8">
                      <div className="space-y-1">
                         <h3 className="text-2xl font-black text-slate-900 tracking-tight">Chi tiết kỳ đối soát</h3>
                         <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                            Kỳ {format(new Date(selectedPayout.periodStart), 'dd/MM/yyyy')} - {format(new Date(selectedPayout.periodEnd), 'dd/MM/yyyy')}
                         </p>
                      </div>
                      <button 
                         onClick={() => setSelectedPayout(null)}
                         className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                      >
                         <AlertCircle className="w-6 h-6 text-slate-400" />
                      </button>
                   </div>

                   <div className="space-y-6">
                      <div className="bg-slate-50 rounded-3xl p-6 grid grid-cols-2 gap-y-6">
                         <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tổng tiền hàng</p>
                            <p className="text-lg font-bold text-slate-800">{formatVND(selectedPayout.grossAmount)}</p>
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Số đơn hàng</p>
                            <p className="text-lg font-bold text-slate-800">{selectedPayout.totalOrders}</p>
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cần hoàn trả</p>
                            <p className="text-lg font-bold text-red-500">-{formatVND(selectedPayout.refundAmount || 0)}</p>
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Phí sàn/Xử lý</p>
                            <p className="text-lg font-bold text-slate-500">-{formatVND(selectedPayout.platformFee || 0)}</p>
                         </div>
                      </div>

                      <div className="p-6 bg-slate-900 rounded-3xl text-white">
                         <div className="flex items-center justify-between mb-1">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Thực nhận chuyển khoản</p>
                            <div className="px-2 py-1 bg-white/10 rounded-lg text-[9px] font-black uppercase tracking-widest">
                               {getStatusLabel(selectedPayout.status)}
                            </div>
                         </div>
                         <p className="text-4xl font-black italic">{formatVND(selectedPayout.netAmount)}</p>
                      </div>

                      {selectedPayout.note && (
                        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-3">
                           <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                           <div className="space-y-1">
                              <p className="text-xs font-black text-amber-600 uppercase tracking-widest">Ghi chú</p>
                              <p className="text-sm text-slate-600 font-medium italic">"{selectedPayout.note}"</p>
                           </div>
                        </div>
                      )}

                      {selectedPayout.paidAt && (
                         <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-2xl text-emerald-600">
                            <CheckCircle2 className="w-5 h-5" />
                            <div className="text-xs font-bold">
                               Đã giải ngân vào lúc: {format(new Date(selectedPayout.paidAt), 'HH:mm dd/MM/yyyy')}
                            </div>
                         </div>
                      )}
                   </div>

                   <div className="mt-10 pt-8 border-t border-slate-100 flex gap-4">
                      <button className="flex-1 px-6 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                         <Download className="w-4 h-4" /> Xuất đối soát
                      </button>
                      <button 
                         onClick={() => setSelectedPayout(null)}
                         className="px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-sm transition-all"
                      >
                         Đóng
                      </button>
                   </div>
                </motion.div>
             </div>
          )}
       </AnimatePresence>

       {/* FAQ/Help Section */}
       <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 blur-[100px] rounded-full -mr-32 -mt-32"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
             <div className="space-y-4 max-w-xl">
                <h3 className="text-2xl font-black tracking-tight italic">Quy trình đối soát định kỳ</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                   Hệ thống chốt dữ liệu đối soát vào ngày cuối cùng của tháng. Các đơn hàng ở trạng thái <b>Đã giao</b> hoặc <b>Hoàn tất</b> sẽ được tính vào doanh thu kỳ đó. Tiền sẽ được thanh toán qua tài khoản ngân hàng đã đăng ký.
                </p>
             </div>
             <button className="px-6 py-3 bg-white text-slate-900 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-all flex items-center gap-2 shadow-xl shadow-white/5">
                <FileText className="w-4 h-4" />
                Hướng dẫn chi tiết
             </button>
          </div>
       </div>
    </div>
  );
}
