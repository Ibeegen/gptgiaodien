import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { 
  DollarSign, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  FileText,
  ChevronRight,
  TrendingUp,
  CreditCard,
  Building2,
  X,
  History,
  Info
} from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface PayoutDetail {
  payout: any;
  logs: any[];
}

export default function AgentCommissions() {
  const [payouts, setPayouts] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [pendingLogs, setPendingLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<PayoutDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [payoutRes, pendingRes] = await Promise.all([
        api.get('/agent/finance/payouts'),
        api.get('/agent/finance/pending')
      ]);
      setPayouts(payoutRes.data.payouts || []);
      setStats(payoutRes.data.stats || null);
      setPendingLogs(pendingRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPayouts = fetchData;

  const fetchDetail = async (id: string) => {
    try {
      setLoadingDetail(true);
      setSelectedId(id);
      const res = await api.get(`/agent/finance/payouts/${id}`);
      setDetail(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'processing': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'pending': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'disputed': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-slate-50 text-slate-400 border-slate-100';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid': return 'Đã thanh toán';
      case 'processing': return 'Đang xử lý';
      case 'pending': return 'Chờ thanh toán';
      case 'disputed': return 'Khiếu nại';
      case 'cancelled': return 'Đã hủy';
      default: return status;
    }
  };

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  };

  if (loading && payouts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium font-sans">Đang tải lịch sử hoa hồng...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-32 p-4 font-sans">
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-slate-800 tracking-tight italic">Đối soát hoa hồng</h1>
        <p className="text-slate-500 text-sm font-medium">Theo dõi các kỳ chuyển khoản hoa hồng định kỳ mồng 10 hằng tháng.</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            <div className="relative z-10 space-y-4">
               <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-white">
                  <TrendingUp className="w-6 h-6" />
               </div>
               <div>
                  <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">Tổng hoa hồng thực nhận</p>
                  <p className="text-3xl font-black italic">
                     {formatVND(stats?.paid || 0)}
                  </p>
               </div>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm relative overflow-hidden group">
             <div className="relative z-10 space-y-4">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
                   <Clock className="w-6 h-6" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Đang chờ thanh toán</p>
                   <p className="text-3xl font-black italic text-slate-800">
                      {formatVND((stats?.pending || 0) + (stats?.processing || 0))}
                   </p>
                </div>
             </div>
          </div>

         <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm relative overflow-hidden group">
            <div className="relative z-10 space-y-4 flex flex-col h-full">
               <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 mb-4">
                  <CreditCard className="w-6 h-6" />
               </div>
               <div className="flex-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Ngày chốt hằng tháng</p>
                  <p className="text-2xl font-black italic text-slate-800">Mồng 10</p>
               </div>
               <div className="mt-4 flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase">
                  <Info className="w-3 h-3" /> Dự kiến kỳ tiếp theo
               </div>
            </div>
         </div>
      </div>

      {/* Pending Commissions Section */}
      {pendingLogs.length > 0 && (
         <div className="bg-orange-50 rounded-[2.5rem] border border-orange-100 overflow-hidden shadow-sm">
            <div className="p-8 border-b border-orange-100 flex items-center justify-between">
               <div>
                  <h2 className="text-xl font-black text-orange-900 tracking-tight italic uppercase">Hoa hồng đang chờ chốt</h2>
                  <p className="text-xs text-orange-800/60 font-medium">Các đơn hàng đã hoàn tất, đang chờ hệ thống chốt đối soát định kỳ.</p>
               </div>
               <div className="text-right">
                  <p className="text-xl font-black text-orange-900">{formatVND(pendingLogs.reduce((sum, l) => sum + l.amount, 0))}</p>
                  <p className="text-[10px] text-orange-800/60 font-bold uppercase">{pendingLogs.length} đơn hàng</p>
               </div>
            </div>
            <div className="divide-y divide-orange-100 max-h-[300px] overflow-y-auto custom-scrollbar">
               {pendingLogs.map((log) => (
                  <div key={log._id} className="p-6 flex items-center justify-between hover:bg-orange-100/30 transition-colors">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-orange-500 shadow-sm">
                           <FileText className="w-5 h-5" />
                        </div>
                        <div>
                           <p className="text-sm font-bold text-orange-900">Đơn hàng #{log.orderId?.orderNumber || '...'}</p>
                           <p className="text-[10px] text-orange-800/60 font-medium">{format(new Date(log.createdAt), 'dd/MM/yyyy HH:mm')}</p>
                        </div>
                     </div>
                     <div className="text-right">
                        <p className="text-sm font-black text-orange-900">{formatVND(log.amount)}</p>
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                           log.status === 'earned' ? 'text-emerald-600 bg-white border-emerald-100' : 'text-orange-600 bg-white border-orange-100'
                        }`}>
                           {log.status === 'earned' ? 'Khả dụng' : 'Đang xử lý'}
                        </span>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      )}

      {/* Payout List */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
           <div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight italic uppercase">Lịch sử thanh toán</h2>
              <p className="text-xs text-slate-400 font-medium">Bảng kê chi tiết các đợt đối soát đã chốt.</p>
           </div>
           <button 
              onClick={fetchPayouts}
              className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-100 transition-all shadow-inner"
           >
              <History className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
           </button>
        </div>

        <div className="divide-y divide-slate-50">
           {payouts.map((p) => (
              <div 
                key={p._id} 
                className="p-8 hover:bg-slate-50/50 transition-all cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                onClick={() => fetchDetail(p._id)}
              >
                 <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-slate-50 rounded-[1.25rem] border border-slate-100 flex items-center justify-center text-slate-300 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
                       <FileText className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          #{p._id.substring(p._id.length - 8)} / Kỳ: {format(new Date(p.periodStart), 'MM/yyyy')}
                       </p>
                       <h4 className="text-lg font-bold text-slate-800 tracking-tight">
                          Đối soát từ {format(new Date(p.periodStart), 'dd/MM')} đến {format(new Date(p.periodEnd), 'dd/MM/yyyy')}
                       </h4>
                       <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest border ${getStatusBadge(p.status)}`}>
                             {getStatusLabel(p.status)}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">{p.totalOrders} đơn hàng</span>
                       </div>
                    </div>
                 </div>

                 <div className="flex items-center justify-between sm:flex-col sm:items-end sm:justify-center gap-2">
                    <p className="text-2xl font-black text-slate-900 italic tracking-tight">{formatVND(p.netAmount)}</p>
                    <ChevronRight className="w-6 h-6 text-slate-300 group-hover:translate-x-1 group-hover:text-slate-900 transition-all" />
                 </div>
              </div>
           ))}

           {payouts.length === 0 && !loading && (
              <div className="p-20 text-center space-y-4 opacity-30">
                 <History className="w-16 h-16 mx-auto mb-4" />
                 <p className="text-xl font-black text-slate-800 tracking-tight">Bạn chưa có kỳ đối soát nào</p>
                 <p className="text-sm font-medium max-w-xs mx-auto">Khi các đơn hàng hoàn tất, hệ thống sẽ thực hiện đối soát tự động vào cuối tháng.</p>
              </div>
           )}
        </div>
      </div>

      {/* Recommendation Card */}
      <div className="bg-amber-50 rounded-[2.5rem] p-10 border border-amber-100 flex flex-col md:flex-row items-center gap-10">
         <div className="w-20 h-20 bg-white rounded-3xl shadow-xl shadow-amber-900/5 flex items-center justify-center text-amber-500 shrink-0">
            <Building2 className="w-10 h-10" />
         </div>
         <div className="space-y-4">
            <h3 className="text-2xl font-black text-amber-900 tracking-tight italic">Cập nhật thông tin ngân hàng</h3>
            <p className="text-sm text-amber-800/70 font-medium leading-relaxed">
               Để quá trình nhận hoa hồng không bị gián đoạn, hãy đảm bảo thông tin tài khoản ngân hàng trong phần <b>Hồ sơ</b> của bạn luôn chính xác. Các khoản thanh toán sẽ được thực hiện mặc định vào mồng 10 hằng tháng.
            </p>
         </div>
         <a 
           href="/agent/profile" 
           className="px-8 py-4 bg-amber-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-amber-900/20 whitespace-nowrap"
         >
            Kiểm tra ngay
         </a>
      </div>

      {/* Details Modal */}
      {selectedId && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setSelectedId(null)}></div>
            <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-[3rem] p-10 relative shadow-2xl flex flex-col">
               <button 
                  onClick={() => setSelectedId(null)}
                  className="absolute top-8 right-8 p-3 bg-slate-50 text-slate-400 rounded-full hover:bg-slate-100 transition-all hover:rotate-90"
               >
                  <X className="w-6 h-6" />
               </button>

               {loadingDetail ? (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                     <div className="w-12 h-12 border-4 border-slate-100 border-t-slate-900 rounded-full animate-spin"></div>
                     <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Đang truy xuất bảng kê...</p>
                  </div>
               ) : detail ? (
                  <div className="flex-1 overflow-y-auto space-y-12 pr-4 custom-scrollbar">
                     <div className="space-y-2">
                        <h3 className="text-3xl font-black text-slate-900 tracking-tight italic uppercase">Bảng kê chi tiết</h3>
                        <p className="text-sm text-slate-400 font-medium italic">
                           Kỳ đối soát hoa hồng từ {format(new Date(detail.payout.periodStart), 'dd/MM/yyyy')} 
                           đến {format(new Date(detail.payout.periodEnd), 'dd/MM/yyyy')}
                        </p>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="bg-slate-900 rounded-[2rem] p-8 text-white space-y-6">
                           <div className="space-y-4">
                              <p className="text-[10px] font-black text-white/50 uppercase tracking-widest">Tóm tắt tất toán</p>
                              <div className="space-y-3">
                                 <div className="flex justify-between items-center text-sm">
                                    <span className="opacity-60">Hoa hồng gốc ({detail.payout.totalOrders} đơn)</span>
                                    <span className="font-bold">{formatVND(detail.payout.totalCommission)}</span>
                                 </div>
                                 <div className="flex justify-between items-center text-sm">
                                    <span className="opacity-60">Điều chỉnh / Phụ thu</span>
                                    <span className={`font-bold ${detail.payout.adjustmentAmount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                       {detail.payout.adjustmentAmount > 0 ? '+' : ''}{formatVND(detail.payout.adjustmentAmount)}
                                    </span>
                                 </div>
                                 <div className="pt-4 mt-2 border-t border-white/10 flex justify-between items-center">
                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Thực nhận cuối</span>
                                    <span className="text-3xl font-black italic">{formatVND(detail.payout.netAmount)}</span>
                                 </div>
                              </div>
                           </div>

                           <div className={`p-4 rounded-2xl border flex items-center gap-3 ${getStatusBadge(detail.payout.status)}`}>
                              {detail.payout.status === 'paid' ? <CheckCircle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                              <div className="space-y-0.5">
                                 <p className="text-[10px] font-black uppercase tracking-widest">Trạng thái</p>
                                 <p className="text-xs font-bold leading-none">{getStatusLabel(detail.payout.status)}</p>
                              </div>
                           </div>

                           {detail.payout.status === 'paid' && detail.payout.transactionId && (
                              <div className="p-5 bg-white/10 rounded-2xl space-y-2">
                                 <p className="text-[10px] font-black text-white/50 uppercase tracking-widest">Mã giao dịch ngân hàng</p>
                                 <p className="text-sm font-mono font-bold tracking-widest flex items-center gap-2">
                                    {detail.payout.transactionId}
                                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                                 </p>
                              </div>
                           )}
                        </div>

                        <div className="space-y-6">
                           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Danh sách đơn được tính</h4>
                           <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                              {detail.logs.map((log: any) => (
                                 <div key={log._id} className="p-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] flex items-center justify-between gap-4">
                                    <div className="space-y-1">
                                       <p className="text-sm font-bold text-slate-800">Đơn #{log.orderId?.orderNumber || '...'}</p>
                                       <p className="text-[10px] text-slate-400 font-medium">{format(new Date(log.createdAt), 'dd/MM/yyyy HH:mm')}</p>
                                    </div>
                                    <div className="text-right">
                                       <p className="text-sm font-black text-slate-900">{formatVND(log.amount)}</p>
                                       <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest italic">{log.status === 'paid' ? 'Đã thanh toán' : 'Chờ tất toán'}</p>
                                    </div>
                                 </div>
                              ))}
                              {detail.logs.length === 0 && (
                                 <p className="text-sm text-slate-400 italic py-10 text-center">Không có dữ liệu đơn hàng cụ thể.</p>
                              )}
                           </div>
                        </div>
                     </div>

                     {detail.payout.adjustmentReason && (
                        <div className="space-y-4">
                           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Chi tiết khoản điều chỉnh</h4>
                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                 <div className="p-5 bg-slate-50 rounded-[1.5rem] border border-slate-100 flex items-center justify-between">
                                    <div>
                                       <p className="text-sm font-bold text-slate-700">{detail.payout.adjustmentReason}</p>
                                    </div>
                                    <span className={`text-base font-black ${detail.payout.adjustmentAmount >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                       {detail.payout.adjustmentAmount > 0 ? '+' : ''}{formatVND(detail.payout.adjustmentAmount)}
                                    </span>
                                 </div>
                           </div>
                        </div>
                     )}

                     {detail.payout.paymentNote && (
                        <div className="p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100 flex gap-6">
                           <AlertCircle className="w-8 h-8 text-blue-500 flex-shrink-0" />
                           <div className="space-y-2">
                              <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest">Ghi chú từ quản trị viên</p>
                              <p className="text-sm text-blue-800 leading-relaxed font-medium">{detail.payout.paymentNote}</p>
                           </div>
                        </div>
                     )}
                  </div>
               ) : (
                  <div className="flex-1 flex items-center justify-center">
                     <p className="text-slate-400 italic">Không thể tải thông tin chi tiết.</p>
                  </div>
               )}
            </div>
         </div>
      )}
    </div>
  );
}
