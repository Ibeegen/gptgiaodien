import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { 
  Package, 
  ChevronLeft, 
  Search, 
  Clock, 
  CheckCircle2, 
  Truck, 
  XCircle, 
  AlertCircle,
  ChevronRight,
  ShoppingBag,
  User,
  MapPin
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

interface Order {
  _id: string;
  customerName: string;
  phone: string;
  address: string;
  totalAmount: number;
  commission: number;
  point: number;
  status: 'pending' | 'approved' | 'shipping' | 'completed' | 'cancelled';
  isFreeShip: boolean;
  shippingPayer: 'seller' | 'buyer' | 'free_ship';
  items: {
    productId: {
      _id: string;
      name: string;
      images: string[];
    };
    quantity: number;
  }[];
  createdAt: string;
}

const statusConfig: Record<string, { label: string, color: string, bg: string, icon: any }> = {
  pending: { label: 'Chờ duyệt', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Clock },
  waiting_admin_confirm: { label: 'Chờ Admin tiếp nhận', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Clock },
  admin_received: { label: 'Admin đã tiếp nhận', color: 'text-blue-500', bg: 'bg-blue-500/10', icon: AlertCircle },
  admin_created_shipping_order: { label: 'Đã tạo đơn VC', color: 'text-blue-500', bg: 'bg-blue-500/10', icon: Truck },
  waiting_supplier: { label: 'Chờ NCC tiếp nhận', color: 'text-orange-500', bg: 'bg-orange-500/10', icon: Package },
  supplier_received: { label: 'NCC đã tiếp nhận', color: 'text-indigo-500', bg: 'bg-indigo-500/10', icon: Package },
  supplier_processing: { label: 'NCC đang chuẩn bị', color: 'text-indigo-500', bg: 'bg-indigo-500/10', icon: Package },
  packing: { label: 'Đang đóng gói', color: 'text-indigo-500', bg: 'bg-indigo-500/10', icon: Package },
  waiting_stock: { label: 'Đang chờ hàng', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Clock },
  packed: { label: 'Đã đóng gói', color: 'text-indigo-500', bg: 'bg-indigo-500/10', icon: Package },
  handed_to_carrier: { label: 'Đã bàn giao VC', color: 'text-indigo-500', bg: 'bg-indigo-500/10', icon: Truck },
  shipping: { label: 'Đang giao hàng', color: 'text-indigo-500', bg: 'bg-indigo-500/10', icon: Truck },
  delivered: { label: 'Giao thành công', color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle2 },
  completed: { label: 'Hoàn thành', color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle2 },
  cancelled: { label: 'Đã hủy', color: 'text-red-500', bg: 'bg-red-500/10', icon: XCircle },
  out_of_stock: { label: 'Hết hàng', color: 'text-red-500', bg: 'bg-red-500/10', icon: XCircle },
  failed_delivery: { label: 'Giao thất bại', color: 'text-red-500', bg: 'bg-red-500/10', icon: XCircle },
  returned: { label: 'Hoàn hàng', color: 'text-orange-500', bg: 'bg-orange-500/10', icon: XCircle },
  support_needed: { label: 'Cần hỗ trợ', color: 'text-orange-500', bg: 'bg-orange-500/10', icon: AlertCircle },
  reconciliation_pending: { label: 'Chờ đối soát', color: 'text-purple-500', bg: 'bg-purple-500/10', icon: Clock },
  reconciled: { label: 'Đã đối soát', color: 'text-purple-500', bg: 'bg-purple-500/10', icon: CheckCircle2 },
  paid: { label: 'Đã thanh toán', color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle2 },
};

export default function AgentOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  const tabs = [
    { id: 'all', label: 'Tất cả' },
    { id: 'pending_processing', label: 'Đang xử lý' },
    { id: 'shipping', label: 'Đang giao' },
    { id: 'completed', label: 'Hoàn thành' },
    { id: 'cancelled', label: 'Hủy/Hết hàng' },
  ];

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders');
        setOrders(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter(order => {
    let matchesTab = activeTab === 'all';
    
    if (activeTab === 'pending_processing') {
      matchesTab = [
        'waiting_admin_confirm', 'admin_received', 'waiting_supplier', 
        'supplier_received', 'supplier_processing', 'packing', 
        'waiting_stock', 'packed', 'handed_to_carrier'
      ].includes(order.status);
    } else if (activeTab === 'shipping') {
      matchesTab = order.status === 'shipping' || order.status === 'delivered';
    } else if (activeTab === 'completed') {
      matchesTab = order.status === 'completed';
    } else if (activeTab === 'cancelled') {
      matchesTab = order.status === 'cancelled' || order.status === 'out_of_stock';
    }

    const matchesSearch = order._id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         order.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  if (loading) return <div className="p-8 text-center text-slate-400">Đang tải đơn hàng...</div>;

  return (
    <div className="bg-slate-950 min-h-screen pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900">
        <div className="p-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 bg-slate-900 rounded-full border border-slate-800">
            <ChevronLeft className="w-5 h-5 text-slate-300" />
          </button>
          <h1 className="text-sm font-black text-slate-100 uppercase tracking-widest">Đơn hàng của tôi</h1>
        </div>

        {/* Tab Scroller */}
        <div className="flex overflow-x-auto no-scrollbar px-4 pb-2 border-b border-slate-900/50">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-[11px] font-black uppercase tracking-widest whitespace-nowrap transition-colors relative ${
                activeTab === tab.id ? 'text-blue-500' : 'text-slate-500'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="tab-underline" className="absolute bottom-0 left-4 right-4 h-0.5 bg-blue-500 rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Tìm theo mã đơn hoặc tên khách..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-300 outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="p-4 space-y-4">
        {filteredOrders.map((order) => {
          const config = statusConfig[order.status];
          const StatusIcon = config.icon;
          
          return (
            <motion.div
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={order._id}
              className="bg-slate-900/50 border border-slate-800/80 rounded-3xl overflow-hidden shadow-xl"
            >
              {/* Card Header: Order ID & Status */}
              <div className="p-4 flex items-center justify-between border-b border-slate-800/50">
                <div className="flex items-center gap-2">
                   <ShoppingBag className="w-4 h-4 text-slate-500" />
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">#{order._id.slice(-8).toUpperCase()}</span>
                </div>
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full ${config.bg} ${config.color}`}>
                   <StatusIcon className="w-3 h-3" />
                   <span className="text-[10px] font-black uppercase">{config.label}</span>
                </div>
              </div>

              {/* Items List (compact) */}
              <div className="p-4 space-y-4 pb-0">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 overflow-hidden shrink-0">
                      <img src={(item.productId as any)?.images?.[0] || ''} className="w-full h-full object-cover" alt="" />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                       <p className="text-xs font-bold text-slate-200 truncate">{(item.productId as any)?.name || 'Sản phẩm đã xóa'}</p>
                       {(item as any).selectedAttributes && Object.keys((item as any).selectedAttributes).length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                             {Object.entries((item as any).selectedAttributes).map(([key, val]: [string, any]) => (
                                <span key={key} className="text-[8px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-bold uppercase">
                                   {key}: {val}
                                </span>
                             ))}
                          </div>
                       )}
                       <div className="flex justify-between items-end">
                          <p className="text-[10px] text-slate-500 font-bold uppercase">Số lượng: {item.quantity}</p>
                          <p className="text-xs font-black text-blue-400">{(order.totalAmount / order.items.length).toLocaleString()}đ</p>
                       </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals Section */}
              <div className="p-4 pt-6 space-y-4">
                <div className="flex items-center justify-between border-t border-slate-800/50 pt-4">
                   <div className="space-y-1">
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Khách hàng</p>
                      <p className="text-xs font-bold text-slate-200">{order.customerName}</p>
                   </div>
                   <div className="text-center space-y-1">
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Phí ship</p>
                      <p className={`text-[10px] font-black uppercase tracking-tight ${order.isFreeShip ? 'text-blue-400' : 'text-slate-300'}`}>
                         {order.isFreeShip || order.shippingPayer === 'free_ship' ? 'Free' : (order.shippingPayer === 'seller' ? 'Bán chịu' : 'Mua chịu')}
                      </p>
                   </div>
                   <div className="text-right space-y-1">
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Tổng thanh toán</p>
                      <p className="text-sm font-black text-blue-400">{order.totalAmount.toLocaleString()}đ</p>
                   </div>
                </div>

                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500">
                         <Package className="w-3.5 h-3.5" />
                      </div>
                      <p className="text-[10px] text-emerald-500/80 font-black uppercase tracking-widest">Hoa hồng nhận được</p>
                   </div>
                   <p className="text-base font-black text-emerald-400">+{order.commission.toLocaleString()}đ</p>
                </div>
              </div>

              {/* Action Button */}
              <div className="px-4 pb-4">
                 <button 
                  onClick={() => setSelectedOrder(order)}
                  className="w-full py-3 rounded-2xl bg-slate-800 text-slate-300 text-[10px] font-black uppercase tracking-widest hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                 >
                    Xem chi tiết
                    <ChevronRight className="w-3 h-3" />
                 </button>
              </div>
            </motion.div>
          );
        })}

        {filteredOrders.length === 0 && (
          <div className="py-20 text-center space-y-4">
            <Package className="w-16 h-16 text-slate-800 mx-auto" />
            <div className="space-y-1">
              <p className="text-slate-200 font-bold">Không có đơn hàng nào</p>
              <p className="text-slate-500 text-xs italic">Bạn chưa có đơn hàng nào trong mục này</p>
            </div>
            <button 
              onClick={() => navigate('/agent/products')}
              className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-900/20"
            >
              ĐI BÁN HÀNG NGAY
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 max-w-md w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
               <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-black text-slate-100 uppercase tracking-tight">Chi tiết đơn hàng</h3>
                    <p className="text-[10px] font-black text-slate-500 tracking-widest uppercase">#{selectedOrder._id.slice(-12).toUpperCase()}</p>
                  </div>
                  <button onClick={() => setSelectedOrder(null)} className="p-2 bg-slate-800 rounded-full text-slate-400">
                    <XCircle className="w-5 h-5" />
                  </button>
               </div>

               <div className="flex-1 overflow-y-auto space-y-6 pr-2 no-scrollbar">
                  {/* Status Badge in Details */}
                  <div className={`p-4 rounded-3xl flex items-center justify-between ${statusConfig[selectedOrder.status]?.bg || 'bg-slate-800'}`}>
                     <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl border ${statusConfig[selectedOrder.status]?.bg || 'bg-slate-800'} ${statusConfig[selectedOrder.status]?.color || 'text-slate-400'}`}>
                           {statusConfig[selectedOrder.status] && React.createElement(statusConfig[selectedOrder.status].icon, { className: "w-5 h-5" })}
                        </div>
                        <div>
                           <p className="text-[9px] font-black uppercase tracking-widest opacity-60 text-slate-400">Trạng thái đơn hàng</p>
                           <p className={`text-sm font-black uppercase tracking-tight ${statusConfig[selectedOrder.status]?.color || 'text-slate-100'}`}>
                              {statusConfig[selectedOrder.status]?.label || selectedOrder.status}
                           </p>
                        </div>
                     </div>
                  </div>
                  
                  {/* Shipping Info */}
                  <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4">
                     <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5" /> Thông tin vận chuyển
                     </p>
                     <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-300">Phương thức phí ship:</p>
                        <p className={`text-xs font-black uppercase ${selectedOrder.isFreeShip ? 'text-blue-400' : 'text-slate-100'}`}>
                           {selectedOrder.isFreeShip || selectedOrder.shippingPayer === 'free_ship' ? 'Miễn phí (Free Ship)' : 
                            (selectedOrder.shippingPayer === 'seller' ? 'Người bán chịu' : 'Người mua chịu')}
                        </p>
                     </div>
                  </div>

                  {/* Customer Info */}
                  <div className="space-y-3">
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" /> Thông tin khách hàng
                     </p>
                     <div className="bg-slate-800/50 rounded-2xl p-4 space-y-3 border border-slate-800/50">
                        <div>
                           <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">Tên người nhận</p>
                           <p className="text-xs font-bold text-slate-200">{selectedOrder.customerName}</p>
                        </div>
                        <div className="flex gap-4">
                           <div className="flex-1">
                              <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">Số điện thoại</p>
                              <p className="text-xs font-bold text-slate-200">{selectedOrder.phone}</p>
                           </div>
                        </div>
                        <div>
                           <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">Địa chỉ giao hàng</p>
                           <p className="text-xs font-medium text-slate-400 leading-relaxed">{selectedOrder.address}</p>
                        </div>
                     </div>
                  </div>

                  {/* Products */}
                  <div className="space-y-3">
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5" /> Sản phẩm ({selectedOrder.items.length})
                     </p>
                     <div className="space-y-3">
                        {selectedOrder.items.map((item, idx) => (
                           <div key={idx} className="flex gap-3 bg-slate-800/30 p-3 rounded-2xl border border-slate-800/30">
                              <div className="w-12 h-12 rounded-xl bg-slate-800 overflow-hidden shrink-0">
                                 <img src={(item.productId as any).images?.[0]} className="w-full h-full object-cover" alt="" />
                              </div>
                              <div className="flex-1 min-w-0">
                                 <p className="text-[11px] font-bold text-slate-200 truncate">{item.productId.name}</p>
                                 <div className="flex justify-between items-center mt-1">
                                    <p className="text-[10px] text-slate-500 uppercase font-black">SL: {item.quantity}</p>
                                    <p className="text-[10px] font-black text-blue-400">{(selectedOrder.totalAmount / selectedOrder.items.length).toLocaleString()}đ</p>
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* Summary */}
                  <div className="pt-4 border-t border-slate-800 space-y-2">
                     <div className="flex justify-between items-center">
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Tổng tiền sản phẩm</p>
                        <p className="text-xs font-bold text-slate-300">{selectedOrder.totalAmount.toLocaleString()}đ</p>
                     </div>
                     <div className="flex justify-between items-center">
                        <p className="text-[10px] text-emerald-500/80 font-black uppercase tracking-widest">Hoa hồng tích lũy</p>
                        <p className="text-xs font-black text-emerald-400">+{selectedOrder.commission.toLocaleString()}đ</p>
                     </div>
                     <div className="flex justify-between items-center bg-blue-500/10 p-3 rounded-xl mt-2">
                        <p className="text-xs font-black text-blue-400 uppercase tracking-widest">Tổng thanh toán</p>
                        <p className="text-lg font-black text-white">{selectedOrder.totalAmount.toLocaleString()}đ</p>
                     </div>
                  </div>
               </div>

               <button 
                onClick={() => setSelectedOrder(null)}
                className="mt-6 w-full py-4 bg-slate-800 text-slate-300 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-700 transition-colors"
               >
                 Đóng lại
               </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
