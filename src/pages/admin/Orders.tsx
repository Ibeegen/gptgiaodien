import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { X, Truck, Package, User, MapPin, Phone, Download, FileSpreadsheet } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface OrderItem {
  productId: { _id: string; name: string; sku?: string; images?: string[]; costPrice?: number };
  quantity: number;
  supplierId?: { _id: string; name: string };
  selectedAttributes?: Record<string, string>;
  trackingCode?: string;
}

interface Order {
  _id: string;
  agentId: { _id: string; name: string; email: string; phone?: string; agentCode?: string };
  customerName: string;
  phone: string;
  address: string;
  items: OrderItem[];
  totalAmount: number;
  commission: number;
  point: number;
  status: string;
  isFreeShip: boolean;
  shippingPayer: 'seller' | 'buyer' | 'free_ship';
  trackingCode?: string;
  actualShippingFee?: number;
  createdAt: string;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderHistory, setOrderHistory] = useState<any[]>([]);

  const handleExportCSV = () => {
    if (orders.length === 0) return;

    // BOM for UTF-8 to fix Vietnamese in Excel
    const BOM = '\uFEFF';
    
    const headers = [
      'Đại lý bán',
      'Mã đại lý',
      'Mã đơn hệ thống Ibee',
      'Tên khách hàng',
      'SĐT',
      'Địa chỉ khách',
      'Tên sản phẩm',
      'Giá bán',
      'Hoa hồng',
      'Mã bill vận chuyển NCC nhập',
      'Trạng thái ship',
      'Phí ship thực tế',
      'Trạng thái đơn'
    ];

    const getShippingPayerLabel = (payer: string) => {
      if (payer === 'seller') return 'Người bán chịu ship';
      if (payer === 'buyer') return 'Người mua chịu ship';
      if (payer === 'free_ship') return 'Free ship';
      return '';
    };

    const csvContent = orders.flatMap(o => {
      // If one order has multiple products, we have one row per product as before
      return o.items.map(item => {
        const agentCode = o.agentId?.agentCode || o.agentId?._id.slice(-6).toUpperCase() || '';
        
        return [
          o.agentId?.name || '',
          agentCode,
          o._id.toUpperCase(),
          o.customerName || '',
          o.phone || '',
          o.address || '',
          item.productId?.name || '',
          o.totalAmount || 0,
          o.commission || 0,
          o.trackingCode || item.trackingCode || '',
          getShippingPayerLabel(o.shippingPayer),
          o.actualShippingFee !== undefined && o.actualShippingFee !== null ? o.actualShippingFee : '',
          getStatusLabel(o.status)
        ].map(val => {
          // Escape quotes and wrap in quotes if contains comma/newline
          const str = (val === undefined || val === null) ? '' : String(val);
          const escaped = str.replace(/"/g, '""');
          return `"${escaped}"`;
        }).join(',');
      });
    }).join('\n');

    const fullContent = BOM + headers.join(',') + '\n' + csvContent;
    const blob = new Blob([fullContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `danh_sach_don_hang_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const fetchOrderHistory = async (id: string) => {
    try {
      const res = await api.get(`/orders/${id}/history`);
      setOrderHistory(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (selectedOrder) {
      fetchOrderHistory(selectedOrder._id);
    } else {
      setOrderHistory([]);
    }
  }, [selectedOrder]);

  const [processingOrder, setProcessingOrder] = useState<Order | null>(null);
  const [shippingInfo, setShippingInfo] = useState({
    trackingCode: '',
    shippingProvider: '',
    actualShippingFee: '',
    processingNote: ''
  });

  const handleAdminProcess = async () => {
    if (!processingOrder) return;
    try {
      await api.put(`/orders/${processingOrder._id}/admin-process`, {
        ...shippingInfo,
        actualShippingFee: Number(shippingInfo.actualShippingFee) || 0
      });
      setProcessingOrder(null);
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi xử lý đơn');
    }
  };

  const handleAdminConfirm = async (id: string) => {
    try {
      await api.put(`/orders/${id}/admin-confirm`);
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi xác nhận đơn');
    }
  };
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

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi cập nhật trạng thái');
      console.error(err);
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'Chờ duyệt',
      waiting_admin_confirm: 'Chờ Admin tiếp nhận',
      admin_received: 'Admin đã tiếp nhận',
      admin_created_shipping_order: 'Đã tạo đơn vận chuyển',
      waiting_supplier: 'Chờ Nhà cung cấp tiếp nhận',
      supplier_received: 'NCC đã tiếp nhận',
      supplier_processing: 'NCC đang xử lý',
      packing: 'Đang đóng gói',
      waiting_stock: 'Đang chờ hàng',
      packed: 'Đã đóng gói',
      handed_to_carrier: 'Đã đóng gói và giao hàng cho vận chuyển',
      shipping: 'Đang giao hàng',
      delivered: 'Giao thành công',
      completed: 'Hoàn thành',
      failed_delivery: 'Giao thất bại',
      returned: 'Hoàn hàng',
      out_of_stock: 'Hết hàng',
      support_needed: 'Cần Admin hỗ trợ',
      cancelled: 'Đã hủy',
      reconciliation_pending: 'Chờ đối soát',
      reconciled: 'Đã đối soát',
      paid: 'Đã thanh toán',
    };
    return labels[status] || status;
  };

  const statusColors: any = {
    waiting_admin_confirm: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    admin_received: 'bg-blue-100 text-blue-700 border-blue-200',
    waiting_supplier: 'bg-orange-100 text-orange-700 border-orange-200',
    handed_to_carrier: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    shipping: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    reconciled: 'bg-purple-100 text-purple-700 border-purple-200',
  };

  if (loading) return <div className="p-8 text-center text-[--color-text-secondary]">Đang tải...</div>;

  return (
    <>
      <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-black text-[--color-text-main] tracking-tight uppercase">Quản lý Đơn hàng</h1>
        <button 
          onClick={handleExportCSV}
          className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
        >
          <FileSpreadsheet className="w-4 h-4" />
          Xuất file CSV
        </button>
      </div>

      <div className="bg-white border border-[--color-border] rounded-[--radius-2xl] overflow-hidden card-shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 text-[--color-text-secondary]">
              <tr>
                <th className="px-5 py-4 font-bold uppercase tracking-widest text-[10px]">Mã đơn</th>
                <th className="px-5 py-4 font-bold uppercase tracking-widest text-[10px]">Đại lý</th>
                <th className="px-5 py-4 font-bold uppercase tracking-widest text-[10px]">Sản phẩm</th>
                <th className="px-5 py-4 font-bold uppercase tracking-widest text-[10px]">Nhà CC sản phẩm</th>
                <th className="px-5 py-4 font-bold uppercase tracking-widest text-[10px]">Mã vận chuyển</th>
                <th className="px-5 py-4 font-bold uppercase tracking-widest text-[10px]">Tổng tiền</th>
                <th className="px-5 py-4 font-bold uppercase tracking-widest text-[10px]">Trạng thái</th>
                <th className="px-5 py-4 font-bold uppercase tracking-widest text-[10px]">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map(o => (
                <tr key={o._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 font-bold text-[--color-text-main]">
                    <button 
                      onClick={() => setSelectedOrder(o)}
                      className="text-blue-600 hover:underline text-left block"
                    >
                      #{o._id.substring(o._id.length - 6).toUpperCase()}
                    </button>
                    <div className="text-xs text-[--color-text-secondary] font-normal mt-0.5">{new Date(o.createdAt).toLocaleDateString()}</div>
                  </td>
                  <td className="px-5 py-4 text-gray-700 font-medium">
                    {o.agentId?.name || 'N/A'}
                    <div className="text-xs text-[--color-text-secondary] font-normal mt-0.5">{o.agentId?.email}</div>
                  </td>
                  <td className="px-5 py-4 max-w-xs overflow-hidden">
                    {o.items.map((item, idx) => (
                      <div key={idx} className="mb-2 last:mb-0">
                        <div className="text-sm font-bold text-slate-800 break-words">{item.productId?.name} x{item.quantity}</div>
                        {item.selectedAttributes && Object.keys(item.selectedAttributes).length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {Object.entries(item.selectedAttributes).map(([key, val]) => (
                               <span key={key} className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 font-bold uppercase">
                                  {key}: {val}
                               </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </td>
                  <td className="px-5 py-4 text-gray-700 font-medium">
                    <div className="flex flex-col gap-1">
                      {Array.from(new Set(o.items.map(i => i.supplierId?.name).filter(Boolean))).map((name, i) => (
                        <span key={i} className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded font-bold">{name}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-1">
                      {(o.trackingCode || o.items.find(i => i.trackingCode)?.trackingCode) && (
                        <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100">
                          {o.trackingCode || o.items.find(i => i.trackingCode)?.trackingCode}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-bold text-[--color-text-main]">{o.totalAmount.toLocaleString()}đ</span>
                    <div className="text-[10px] font-bold text-emerald-600 bg-emerald-50 inline-block px-1.5 py-0.5 rounded mt-1">HH: {o.commission.toLocaleString()}đ</div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase border ${statusColors[o.status] || 'bg-slate-100'}`}>
                      {getStatusLabel(o.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-2">
                       {o.status === 'waiting_admin_confirm' && (
                          <button 
                            onClick={() => {
                               setProcessingOrder(o);
                               setShippingInfo({ trackingCode: '', shippingProvider: '', actualShippingFee: '', processingNote: '' });
                            }}
                            className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-sm"
                          >
                             Tiếp nhận & Tạo đơn
                          </button>
                       )}
                       
                       {o.status === 'admin_received' && (
                          <button 
                            onClick={() => handleAdminConfirm(o._id)}
                            className="bg-orange-500 text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 transition-all shadow-sm"
                          >
                             Xác nhận
                          </button>
                       )}

                       {(() => {
                          const transitionMap: Record<string, string[]> = {
                            'pending': ['waiting_admin_confirm', 'admin_received', 'cancelled'],
                            'waiting_admin_confirm': ['admin_received', 'cancelled'],
                            'admin_received': ['waiting_supplier', 'cancelled'],
                            'waiting_supplier': ['cancelled'], // Admin can only cancel or wait for supplier
                            'supplier_received': ['shipping', 'cancelled'],
                            'supplier_processing': ['shipping', 'cancelled'],
                            'packing': ['shipping', 'cancelled'],
                            'waiting_stock': ['cancelled'],
                            'packed': ['shipping', 'cancelled'],
                            'handed_to_carrier': ['shipping', 'failed_delivery', 'returned', 'cancelled'],
                            'shipping': ['delivered', 'failed_delivery', 'returned', 'cancelled'],
                            'delivered': ['completed', 'returned'],
                            'completed': ['reconciliation_pending', 'returned'],
                            'reconciliation_pending': ['reconciled'],
                            'reconciled': ['paid'],
                            'paid': [], 
                            'out_of_stock': ['cancelled'],
                            'support_needed': ['admin_received', 'waiting_supplier', 'cancelled'],
                            'cancelled': []
                          };
                          
                          const nextStates = transitionMap[o.status] || [];
                          const isAdmin = true; // This is the Admin Orders page
                          
                          if (nextStates.length === 0 || ['waiting_supplier', 'supplier_received', 'supplier_processing', 'packing', 'waiting_stock', 'packed'].includes(o.status)) {
                            return (
                              <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center py-1">
                                   {o.status === 'paid' ? 'Đã hoàn tất' : 'Chờ NCC xử lý'}
                                </span>
                                {isAdmin && ['waiting_supplier', 'supplier_received', 'supplier_processing', 'packing', 'waiting_stock', 'packed', 'handed_to_carrier', 'shipping'].includes(o.status) && (
                                   <button 
                                     onClick={() => {
                                        if (confirm('Xác nhận hủy đơn hàng này?')) handleUpdateStatus(o._id, 'cancelled');
                                     }}
                                     className="text-[9px] font-bold text-red-500 hover:text-red-700 uppercase"
                                   >
                                      Hủy đơn (Admin)
                                   </button>
                                )}
                              </div>
                            );
                          }

                          return (
                            <select
                              value={o.status}
                              onChange={(e) => handleUpdateStatus(o._id, e.target.value)}
                              className="bg-white border border-[--color-border] text-[--color-text-main] font-medium rounded-lg px-2 py-1.5 outline-none focus:border-[--color-primary] focus:ring-2 focus:ring-[--color-primary]/20 text-[10px] transition-all shadow-sm uppercase tracking-tight"
                            >
                              <option value={o.status} disabled>{getStatusLabel(o.status)} (Hiện tại)</option>
                              {nextStates.map(state => (
                                <option key={state} value={state}>{getStatusLabel(state)}</option>
                              ))}
                            </select>
                          );
                       })()}
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-[--color-text-secondary]">Chưa có đơn hàng nào.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
      
      <AnimatePresence>
        {processingOrder && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               onClick={() => setProcessingOrder(null)}
               className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
             />
             <motion.div 
               initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
               className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
             >
                <div className="p-6 border-b border-gray-100 bg-slate-50 flex justify-between items-center">
                   <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Tiếp nhận & Tạo đơn</h3>
                   <button onClick={() => setProcessingOrder(null)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400"><X className="w-5 h-5" /></button>
                </div>
                <div className="p-6 space-y-4">
                   <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mã vận đơn</label>
                      <input 
                        type="text" 
                        value={shippingInfo.trackingCode} onChange={e => setShippingInfo({...shippingInfo, trackingCode: e.target.value})}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500/20 outline-none font-bold" 
                        placeholder="Nhập mã vận đơn..."
                      />
                   </div>
                   <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Đơn vị vận chuyển</label>
                      <input 
                        type="text" 
                        value={shippingInfo.shippingProvider} onChange={e => setShippingInfo({...shippingInfo, shippingProvider: e.target.value})}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500/20 outline-none font-bold" 
                        placeholder="VD: GHTK, GHN, Viettel Post..."
                      />
                   </div>
                   <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phí ship thực tế (nếu có)</label>
                      <input 
                        type="number" 
                        value={shippingInfo.actualShippingFee} onChange={e => setShippingInfo({...shippingInfo, actualShippingFee: e.target.value})}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500/20 outline-none font-bold" 
                        placeholder="0"
                      />
                   </div>
                   <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ghi chú xử lý</label>
                      <textarea 
                        value={shippingInfo.processingNote} onChange={e => setShippingInfo({...shippingInfo, processingNote: e.target.value})}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500/20 outline-none font-medium h-24 italic" 
                        placeholder="Ghi chú cho Nhà cung cấp hoặc Agent..."
                      />
                   </div>
                </div>
                <div className="p-6 bg-slate-50 border-t border-gray-100 flex gap-3">
                   <button onClick={() => setProcessingOrder(null)} className="flex-1 py-4 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 rounded-2xl transition-all">Hủy bỏ</button>
                   <button 
                    onClick={handleAdminProcess}
                    className="flex-[2] py-4 bg-blue-600 text-white font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 rounded-2xl transition-all shadow-lg shadow-blue-600/20"
                   >
                     Xác nhận Tiếp nhận
                   </button>
                </div>
             </motion.div>
          </div>
        )}

        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-slate-50">
                 <div>
                    <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Chi tiết đơn hàng</h2>
                    <p className="text-xs font-bold text-slate-400 mt-0.5 tracking-widest uppercase">#{selectedOrder._id.toUpperCase()}</p>
                 </div>
                 <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400">
                    <X className="w-5 h-5" />
                 </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                          <User className="w-4 h-4" /> Khách hàng
                       </h3>
                       <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                          <p className="text-sm font-bold text-slate-800">{selectedOrder.customerName}</p>
                          <p className="text-xs font-medium text-slate-500 flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {selectedOrder.phone}</p>
                          <p className="text-xs font-medium text-slate-500 flex items-start gap-2"><MapPin className="w-3.5 h-3.5 mt-0.5" /> {selectedOrder.address}</p>
                       </div>
                    </div>
                    
                    <div className="space-y-4">
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                          <Truck className="w-4 h-4" /> Vận chuyển
                       </h3>
                       <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-left">Phương thức phí ship</p>
                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                               selectedOrder.isFreeShip || selectedOrder.shippingPayer === 'free_ship' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                               selectedOrder.shippingPayer === 'seller' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}>
                               {selectedOrder.isFreeShip || selectedOrder.shippingPayer === 'free_ship' ? 'Free Ship' : (selectedOrder.shippingPayer === 'seller' ? 'Người bán chịu' : 'Người mua chịu')}
                            </span>
                          </div>
                          <Truck className={`w-8 h-8 ${selectedOrder.isFreeShip ? 'text-blue-500' : 'text-slate-300'}`} />
                       </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                       <Package className="w-4 h-4" /> Chi tiết bổ sung
                    </h3>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                       <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-left">Mã vận đơn (NCC nhập)</p>
                         <p className="text-sm font-mono font-bold text-blue-600">
                            {selectedOrder.trackingCode || selectedOrder.items.find(i => i.trackingCode)?.trackingCode || 'Chưa có mã'}
                         </p>
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-left">Ghi chú từ NCC</p>
                          <div className="space-y-1">
                             {selectedOrder.items.map((item, idx) => item.supplierNote ? (
                               <p key={idx} className="text-[10px] text-slate-500 italic">
                                  {item.supplierId?.name}: {item.supplierNote}
                                </p>
                             ) : null)}
                             {selectedOrder.items.every(i => !i.supplierNote) && <p className="text-[10px] text-slate-400 italic">Không có ghi chú</p>}
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                       <Package className="w-4 h-4" /> Sản phẩm
                    </h3>
                    <div className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
                       <table className="w-full text-left text-sm whitespace-nowrap">
                          <thead className="bg-slate-50">
                             <tr>
                                <th className="px-4 py-3 font-black text-[10px] uppercase tracking-widest text-slate-400">Sản phẩm</th>
                                <th className="px-4 py-3 font-black text-[10px] uppercase tracking-widest text-slate-400 text-center">SL</th>
                                <th className="px-4 py-3 font-black text-[10px] uppercase tracking-widest text-slate-400 text-right">Phân loại</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 italic">
                             {selectedOrder.items.map((item, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/50">
                                   <td className="px-4 py-3 font-bold text-slate-800">{item.productId?.name}</td>
                                   <td className="px-4 py-3 font-black text-slate-400 text-center">x{item.quantity}</td>
                                   <td className="px-4 py-3 text-right">
                                      {item.selectedAttributes && Object.entries(item.selectedAttributes).map(([k, v]) => (
                                         <span key={k} className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded ml-1 text-slate-500 font-bold uppercase">{v}</span>
                                      ))}
                                   </td>
                                </tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                       Lịch sử xử lý
                    </h3>
                    <div className="space-y-3">
                       {orderHistory.map((h, i) => (
                          <div key={i} className="flex gap-4 items-start bg-slate-50 p-3 rounded-xl border border-slate-100">
                             <div className="mt-1 w-2 h-2 rounded-full bg-slate-300" />
                             <div>
                                <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">{h.action}</p>
                                <div className="flex gap-2 items-center mt-1">
                                   <span className="text-[9px] bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-500 font-bold uppercase">{h.role}</span>
                                   <span className="text-[9px] text-slate-400 font-medium">{new Date(h.createdAt).toLocaleString()}</span>
                                </div>
                                {h.note && <p className="text-[10px] text-slate-500 mt-1 italic">Ghi chú: {h.note}</p>}
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>

                 <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest mb-1">Đại lý đặt đơn</p>
                        <p className="text-sm font-black text-emerald-800">{selectedOrder.agentId?.name}</p>
                        <p className="text-xs font-medium text-emerald-600/80 mt-1">{selectedOrder.agentId?.email}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest mb-1">Tổng cộng hóa đơn</p>
                        <p className="text-2xl font-black text-emerald-600">{selectedOrder.totalAmount.toLocaleString()}đ</p>
                    </div>
                 </div>
              </div>
              
              <div className="p-6 border-t border-gray-100 bg-slate-50">
                 <button 
                  onClick={() => setSelectedOrder(null)}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-colors shadow-xl shadow-slate-900/20"
                 >
                   Đóng cửa sổ
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
