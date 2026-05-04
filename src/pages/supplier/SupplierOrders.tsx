import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Package, Activity, ChevronRight, Search, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export default function SupplierOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = () => {
    setLoading(true);
    api.get('/supplier/orders')
      .then(res => setOrders(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting_supplier': return 'bg-yellow-50 text-yellow-600 border-yellow-100';
      case 'supplier_received':
      case 'supplier_processing':
      case 'packing': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'waiting_stock': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'packed': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case 'handed_to_carrier':
      case 'shipping': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'delivered':
      case 'completed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'cancelled':
      case 'out_of_stock': return 'bg-red-50 text-red-600 border-red-100';
      case 'support_needed': return 'bg-orange-50 text-orange-600 border-orange-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      waiting_supplier: 'Chờ tiếp nhận',
      supplier_received: 'Đã tiếp nhận',
      supplier_processing: 'Đang chuẩn bị',
      packing: 'Đang đóng gói',
      waiting_stock: 'Đang chờ hàng',
      packed: 'Đã đóng gói',
      handed_to_carrier: 'Đã giao vận chuyển',
      shipping: 'Đang vận chuyển',
      delivered: 'Giao thành công',
      completed: 'Hoàn thành',
      out_of_stock: 'Hết hàng',
      support_needed: 'Cần hỗ trợ',
      pending: 'Chờ duyệt'
    };
    return labels[status] || status;
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.phone.includes(searchTerm);
    
    // For simplicity, if any item in the order matches the status filter
    const matchesStatus = statusFilter === 'all' || order.items.some((item: any) => item.status === statusFilter);
    
    return matchesSearch && matchesStatus;
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-12 space-y-4">
      <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium font-sans">Đang tải đơn hàng...</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight font-sans">Đơn hàng</h1>
            <p className="text-slate-500 text-sm">Quản lý các đơn hàng có sản phẩm của bạn.</p>
          </div>
          <button 
            onClick={fetchOrders} 
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-purple-600 hover:border-purple-200 transition-all text-sm font-bold shadow-sm"
          >
            <Activity className="w-4 h-4" /> Làm mới
          </button>
       </div>

       {/* Filters */}
       <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <input 
               type="text" 
               placeholder="Tìm theo mã đơn, khách hàng..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-500/5 transition-all text-sm"
             />
          </div>
          <div className="relative">
             <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <select 
               value={statusFilter}
               onChange={(e) => setStatusFilter(e.target.value)}
               className="pl-10 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-500/5 transition-all text-sm appearance-none font-medium text-slate-700"
             >
                <option value="all">Tất cả trạng thái</option>
                <option value="waiting_supplier">Chờ tiếp nhận</option>
                <option value="supplier_received">Đã tiếp nhận</option>
                <option value="supplier_processing">Đang chuẩn bị</option>
                <option value="packing">Đang đóng gói</option>
                <option value="waiting_stock">Chờ hàng</option>
                <option value="packed">Đã đóng gói</option>
                <option value="handed_to_carrier">Đã bàn giao VC</option>
                <option value="shipping">Đang giao hàng</option>
                <option value="delivered">Giao thành công</option>
                <option value="completed">Hoàn thành</option>
                <option value="out_of_stock">Hết hàng</option>
                <option value="cancelled">Đã hủy</option>
             </select>
          </div>
       </div>

       <div className="space-y-4">
          {filteredOrders.map((order, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={order._id}
            >
              <Link 
                to={`/supplier/orders/${order._id}`}
                className="group block bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md hover:border-purple-200 transition-all"
              >
                <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Mã Đơn: #{order._id.substring(18).toUpperCase()}</div>
                      <div className="text-xs text-slate-500 font-medium">Đặt lúc: {new Date(order.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} • {new Date(order.createdAt).toLocaleDateString('vi-VN')}</div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${getStatusColor(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mb-5">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Khách hàng</p>
                      <p className="text-sm font-bold text-slate-800 truncate">{order.customerName}</p>
                      <p className="text-xs text-slate-500">{order.phone}</p>
                    </div>
                    <div className="hidden sm:block">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Địa chỉ</p>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{order.address}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Sản phẩm của bạn</p>
                      <p className="text-sm font-black text-slate-900">{order.items.length} món</p>
                    </div>
                </div>
                
                <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
                    {order.items.map((item: any) => (
                      <div key={item._id} className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-white rounded-xl border border-slate-200 flex-shrink-0 flex items-center justify-center overflow-hidden shadow-sm">
                            {item.productId?.images?.[0] ? (
                              <img src={item.productId.images[0]} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-6 h-6 text-slate-200" />
                            )}
                         </div>
                         <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">{item.productId?.name || 'Sản phẩm đã xóa'}</p>
                            <p className="text-xs text-slate-500 font-medium">Số lượng: {item.quantity}</p>
                         </div>
                         <div className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border shadow-sm ${getStatusColor(item.status)}`}>
                            {getStatusLabel(item.status)}
                         </div>
                      </div>
                    ))}
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex -space-x-2">
                       {/* Placeholder for other collaborators/info if needed */}
                    </div>
                    <span className="text-xs font-black text-purple-600 group-hover:translate-x-1 transition-transform flex items-center gap-1 uppercase tracking-widest bg-purple-50 px-3 py-1.5 rounded-full border border-purple-100">
                      Xử lý ngay <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                </div>
              </Link>
            </motion.div>
          ))}
          
          {filteredOrders.length === 0 && (
            <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
               <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-50 text-slate-300 rounded-full mb-4">
                  <ShoppingCart className="w-8 h-8" />
               </div>
               <h3 className="text-lg font-bold text-slate-800 mb-1">Không tìm thấy đơn hàng</h3>
               <p className="text-slate-500 text-sm">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc.</p>
            </div>
          )}
       </div>
    </div>
  );
}

import { ShoppingCart } from 'lucide-react';
