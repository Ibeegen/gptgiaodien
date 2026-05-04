import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { 
  TrendingUp, DollarSign, PackageCheck, AlertCircle, 
  Calendar, Search, Filter, ArrowUpRight, ArrowDownRight,
  Clock, Package, ChevronRight, RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';

export default function SupplierRevenue() {
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setRefreshing(true);
    try {
      const [statsRes, ordersRes] = await Promise.all([
        api.get('/supplier/revenue'),
        api.get('/supplier/revenue/orders')
      ]);
      setStats(statsRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error('Error fetching revenue data', err);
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
      case 'completed': return 'Hoàn tất';
      case 'delivered': return 'Đã giao';
      case 'cancelled': return 'Đã hủy';
      case 'returned': return 'Hoàn trả';
      case 'shipping': return 'Đang giao';
      case 'processing': return 'Đang xử lý';
      default: return 'Chờ xử lý';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'delivered': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'cancelled':
      case 'returned': return 'text-red-600 bg-red-50 border-red-100';
      case 'shipping':
      case 'processing': return 'text-blue-600 bg-blue-50 border-blue-100';
      default: return 'text-slate-500 bg-slate-50 border-slate-100';
    }
  };

  if (loading) return (
     <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium font-sans">Đang tổng hợp dữ liệu...</p>
     </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 p-4 font-sans">
       <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
             <h1 className="text-3xl font-black text-slate-800 tracking-tight italic">Doanh thu & Đối soát</h1>
             <p className="text-slate-500 text-sm font-medium">Theo dõi thu nhập từ việc bán hàng trên hệ thống.</p>
          </div>
          
          <button 
             onClick={fetchData}
             disabled={refreshing}
             className="px-6 py-3 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 flex items-center gap-2 font-bold text-sm"
          >
             <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
             Làm mới dữ liệu
          </button>
       </div>

       {/* Stats Grid */}
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden group">
             <div className="relative space-y-3">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                   <DollarSign className="w-5 h-5" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng doanh thu</p>
                   <p className="text-xl font-black text-slate-800 truncate">{formatVND(stats?.totalRevenue)}</p>
                </div>
             </div>
          </div>

          <div className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden group">
             <div className="relative space-y-3">
                <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
                   <Calendar className="w-5 h-5" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tháng này</p>
                   <p className="text-xl font-black text-slate-800 truncate">{formatVND(stats?.thisMonthRevenue)}</p>
                </div>
             </div>
          </div>

          <div className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden group">
             <div className="relative space-y-3">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                   <Clock className="w-5 h-5" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chờ xử lý</p>
                   <p className="text-xl font-black text-slate-800 truncate">{formatVND(stats?.pendingRevenue)}</p>
                </div>
             </div>
          </div>

          <div className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden group">
             <div className="relative space-y-3">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                   <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đã hoàn tất</p>
                   <p className="text-xl font-black text-slate-800 truncate">{formatVND(stats?.completedRevenue)}</p>
                </div>
             </div>
          </div>

          <div className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden group">
             <div className="relative space-y-3">
                <div className="w-10 h-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
                   <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đơn hủy</p>
                   <p className="text-xl font-black text-slate-800 truncate">{formatVND(stats?.cancelledRevenue)}</p>
                </div>
             </div>
          </div>
       </div>

       {/* Transaction List */}
       <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-100 flex items-center justify-between">
             <div>
                <h2 className="text-xl font-black text-slate-800 tracking-tight font-sans italic">Hồ sơ giao dịch</h2>
                <p className="text-xs text-slate-400 font-medium">Danh sách các đơn hàng có sản phẩm của bạn.</p>
             </div>
          </div>

          <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                   <tr className="bg-slate-50/50">
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã đơn / Ngày</th>
                      <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khách hàng</th>
                      <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">SLC sản phẩm</th>
                      <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh thu thu về</th>
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Trạng thái đơn</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                   {orders.map((order: any) => (
                      <tr key={order._id} className="hover:bg-slate-50/50 transition-colors group">
                         <td className="px-8 py-5">
                            <div className="space-y-0.5">
                               <p className="text-xs font-black text-slate-800 group-hover:text-purple-600 transition-colors uppercase tracking-wider">#{order._id.substring(order._id.length - 8)}</p>
                               <p className="text-[10px] font-medium text-slate-400">{new Date(order.createdAt).toLocaleDateString('vi-VN')} {new Date(order.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                         </td>
                         <td className="px-4 py-5 font-bold text-slate-700 text-xs">
                            {order.customerName}
                         </td>
                         <td className="px-4 py-5 text-center">
                            <span className="text-xs font-black text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">{order.itemCount}</span>
                         </td>
                         <td className="px-4 py-5">
                            <p className="text-sm font-black text-purple-600">{formatVND(order.revenue)}</p>
                         </td>
                         <td className="px-8 py-5 text-right">
                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border border-transparent shadow-sm ${getStatusColor(order.status)}`}>
                               {getStatusLabel(order.status)}
                            </span>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
             
             {orders.length === 0 && !refreshing && (
                <div className="py-20 text-center">
                   <div className="inline-flex p-4 bg-slate-50 text-slate-300 rounded-full mb-4">
                      <TrendingUp className="w-8 h-8" />
                   </div>
                   <h3 className="text-base font-bold text-slate-800">Không có dữ liệu giao dịch</h3>
                   <p className="text-xs text-slate-400 font-medium">Bán hàng ngay để bắt đầu nhận doanh thu.</p>
                </div>
             )}
          </div>
       </div>
    </div>
  );
}
