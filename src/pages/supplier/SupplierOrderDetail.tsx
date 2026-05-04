import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { 
  ChevronLeft, Package, Truck, CheckCircle2, XCircle, 
  Clock, MapPin, Phone, User, AlertCircle, ExternalLink, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SupplierOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [trackingCode, setTrackingCode] = useState('');

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/supplier/orders/${id}`);
      setOrder(res.data);
      if (res.data.trackingCode) {
        setTrackingCode(res.data.trackingCode);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSupplierProcess = async (status: string, note?: string) => {
    try {
      await api.put(`/orders/${order._id}/supplier-process`, { status, note, trackingCode });
      fetchOrder();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Không thể cập nhật trạng thái');
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      waiting_supplier: 'Chờ NCC tiếp nhận',
      supplier_received: 'NCC đã tiếp nhận',
      supplier_processing: 'NCC đang chuẩn bị',
      packing: 'Đang đóng gói',
      waiting_stock: 'Đang chờ hàng',
      packed: 'Đã đóng gói',
      handed_to_carrier: 'Đã bàn giao vận chuyển',
      shipping: 'Đang giao hàng',
      delivered: 'Giao hàng thành công',
      completed: 'Hoàn thành',
      out_of_stock: 'Hết hàng',
      support_needed: 'Cần hỗ trợ'
    };
    return labels[status] || status;
  };

  if (loading) return (
     <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Đang tải chi tiết đơn hàng...</p>
     </div>
  );

  if (!order) return (
    <div className="text-center p-12 bg-white rounded-3xl border border-slate-200 max-w-md mx-auto mt-20 shadow-sm">
      <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
         <AlertCircle className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-bold text-slate-800">Không tìm thấy đơn hàng</h2>
      <p className="text-slate-500 text-sm mt-2 mb-6">Đơn hàng có thể đã bị xóa hoặc bạn không có quyền truy cập.</p>
      <button onClick={() => navigate('/supplier/orders')} className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold">Quay lại danh sách</button>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
       <button onClick={() => navigate('/supplier/orders')} className="flex items-center gap-1 text-slate-500 hover:text-slate-800 font-bold text-xs tracking-widest uppercase transition-colors">
          <ChevronLeft className="w-4 h-4" /> TRỞ LẠI DANH SÁCH
       </button>

       {/* Order Header */}
       <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-purple-50 rounded-full -mr-24 -mt-24 opacity-50"></div>
          <div className="relative flex flex-col md:flex-row justify-between gap-6">
             <div className="space-y-1">
                <div className="flex items-center gap-3 mb-2">
                   <h1 className="text-2xl font-black text-slate-800 tracking-tight">Chi tiết đơn hàng</h1>
                   {order.isFreeShip || order.shippingPayer === 'free_ship' ? (
                      <div className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-blue-500 text-white shadow-sm">FREESHIP</div>
                   ) : (
                      <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                         order.shippingPayer === 'seller' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                         Ship: {order.shippingPayer === 'seller' ? 'Bán chịu' : 'Mua chịu'}
                      </div>
                   )}
                   <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                      order.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      order.status === 'cancelled' ? 'bg-red-50 text-red-600 border-red-100' :
                      order.status === 'pending' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' :
                      'bg-blue-50 text-blue-600 border-blue-100'
                   }`}>
                      {getStatusLabel(order.status)}
                   </div>
                </div>
                <p className="text-sm font-medium text-slate-400">Mã: <span className="text-slate-900 font-bold tracking-wider uppercase">#{order._id.substring(18).toUpperCase()}</span></p>
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                   <Clock className="w-3.5 h-3.5" />
                   {new Date(order.createdAt).toLocaleDateString('vi-VN')} lúc {new Date(order.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </div>
             </div>
             
             <div className="flex flex-col items-start md:items-end justify-center bg-slate-50/50 p-4 md:p-0 rounded-2xl md:bg-transparent">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-right">Phần tiền của bạn</p>
                <p className="text-3xl font-black text-purple-600">
                   {order.items.reduce((acc: number, item: any) => acc + (item.quantity * (item.productId?.costPrice || 0)), 0).toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-slate-400 font-medium mt-1">Đã bao gồm chi phí sản xuất & vận chuyển tạm tính</p>
             </div>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col">
             <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                   <User className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-800 tracking-tight">Người nhận hàng</h2>
             </div>
             <div className="space-y-5 flex-1">
                <div className="flex items-start gap-4">
                   <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center flex-shrink-0 border border-slate-100">
                      <User className="w-5 h-5 text-slate-400" />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Họ và tên</p>
                      <p className="text-base font-bold text-slate-800">{order.customerName}</p>
                   </div>
                </div>
                <div className="flex items-start gap-4">
                   <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center flex-shrink-0 border border-slate-100">
                      <Phone className="w-5 h-5 text-slate-400" />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Số điện thoại</p>
                      <p className="text-base font-bold text-slate-800">{order.phone}</p>
                   </div>
                </div>
                <div className="flex items-start gap-4">
                   <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center flex-shrink-0 border border-slate-100 mt-1">
                      <MapPin className="w-5 h-5 text-slate-400" />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Địa chỉ giao hàng</p>
                      <p className="text-sm font-medium text-slate-600 leading-relaxed">{order.address}</p>
                   </div>
                </div>
             </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col">
             <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                   <Activity className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-800 tracking-tight">Nhân viên / CTV</h2>
             </div>
             
             <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 mb-6">
                <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                   <AlertCircle className="w-3.5 h-3.5" /> Ghi chú đơn hàng
                </p>
                <p className="text-sm text-slate-600 italic font-medium leading-relaxed">
                   {order.processingNote || "Không có ghi chú đặc biệt cho đơn hàng này."}
                </p>
             </div>

             <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100">
                         <span className="font-bold text-emerald-600">{order.agentId?.name?.charAt(0) || 'A'}</span>
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đại lý đặt đơn</p>
                         <p className="text-sm font-bold text-slate-800">{order.agentId?.name}</p>
                      </div>
                   </div>
                   <button 
                     onClick={() => window.open(`tel:${order.agentId?.phone}`)}
                     className="p-2.5 bg-emerald-100 text-emerald-600 rounded-full hover:bg-emerald-200 transition-colors"
                   >
                      <Phone className="w-4 h-4" />
                   </button>
                </div>
             </div>
          </div>
       </div>

       {/* Supplier Actions Dashboard */}
       {['waiting_supplier', 'supplier_received', 'supplier_processing', 'packing', 'waiting_stock', 'packed'].includes(order.status) && (
          <div className="bg-white rounded-3xl border-2 border-purple-100 p-6 shadow-xl shadow-purple-500/5 space-y-6">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                   <Activity className="w-6 h-6" />
                </div>
                <div>
                   <h2 className="text-xl font-black text-slate-800 tracking-tight">Bảng điều khiển xử lý</h2>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Trạng thái hiện tại: <span className="text-purple-600">{getStatusLabel(order.status)}</span></p>
                </div>
             </div>
             
             <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Mã vận đơn / Bill vận chuyển (NCC nhập)</label>
                <div className="flex gap-2">
                   <input 
                     type="text" 
                     value={trackingCode}
                     onChange={(e) => setTrackingCode(e.target.value)}
                     placeholder="Nhập mã vận đơn từ đơn vị vận chuyển..."
                     className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-purple-400 transition-all font-mono"
                   />
                   <button 
                     onClick={() => handleSupplierProcess(order.status)}
                     className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700 transition-colors shadow-sm whitespace-nowrap"
                   >
                      Lưu mã
                   </button>
                </div>
                <p className="text-[9px] text-slate-400 mt-2 italic">* Vui lòng nhập mã vận đơn tại đây, sau đó bấm "Lưu mã" hoặc chuyển trạng thái đơn hàng.</p>
             </div>

             <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {order.status === 'waiting_supplier' && (
                  <button 
                    onClick={() => handleSupplierProcess('supplier_received')}
                    className="flex flex-col items-center justify-center p-4 bg-emerald-50 border border-emerald-100 rounded-2xl hover:bg-emerald-100 transition-all group"
                  >
                     <CheckCircle2 className="w-6 h-6 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
                     <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest text-center">Tiếp nhận đơn</span>
                  </button>
                )}

                {order.status === 'out_of_stock' && (
                   <button 
                     onClick={() => handleSupplierProcess('waiting_stock')}
                     className="flex flex-col items-center justify-center p-4 bg-amber-50 border border-amber-100 rounded-2xl hover:bg-amber-100 transition-all group"
                   >
                      <Clock className="w-6 h-6 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
                      <span className="text-[10px] font-black text-amber-700 uppercase tracking-widest text-center">Đã có hàng lại</span>
                   </button>
                )}

                {['supplier_received', 'supplier_processing', 'waiting_stock'].includes(order.status) && (
                   <>
                      <button 
                        onClick={() => handleSupplierProcess('packing')}
                        className="flex flex-col items-center justify-center p-4 bg-blue-50 border border-blue-100 rounded-2xl hover:bg-blue-100 transition-all group"
                      >
                         <Package className="w-6 h-6 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
                         <span className="text-[10px] font-black text-blue-700 uppercase tracking-widest text-center">Đang đóng gói</span>
                      </button>
                   </>
                )}

                {['packing', 'supplier_received', 'supplier_processing'].includes(order.status) && (
                   <button 
                     onClick={() => handleSupplierProcess('packed')}
                     className="flex flex-col items-center justify-center p-4 bg-indigo-50 border border-indigo-100 rounded-2xl hover:bg-indigo-100 transition-all group"
                   >
                      <CheckCircle2 className="w-6 h-6 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
                      <span className="text-[10px] font-black text-indigo-700 uppercase tracking-widest text-center">Đã đóng gói</span>
                   </button>
                )}

                {order.status === 'packed' && (
                   <button 
                     onClick={() => handleSupplierProcess('handed_to_carrier')}
                     className="col-span-2 flex flex-col items-center justify-center p-6 bg-slate-900 border border-slate-800 rounded-2xl hover:bg-slate-800 transition-all group shadow-xl shadow-slate-900/20"
                   >
                      <Truck className="w-8 h-8 text-white mb-3 group-hover:translate-x-2 transition-transform" />
                      <span className="text-xs font-black text-white uppercase tracking-[0.2em] text-center">Bàn giao vận chuyển</span>
                   </button>
                )}

                {['waiting_supplier', 'supplier_received', 'supplier_processing', 'packing', 'waiting_stock'].includes(order.status) && (
                   <>
                      <button 
                        onClick={() => {
                           const note = prompt('Nhập lý do hết hàng:');
                           if (note) handleSupplierProcess('out_of_stock', note);
                        }}
                        className="flex flex-col items-center justify-center p-4 bg-red-50 border border-red-100 rounded-2xl hover:bg-red-100 transition-all group"
                      >
                         <XCircle className="w-6 h-6 text-red-600 mb-2 group-hover:scale-110 transition-transform" />
                         <span className="text-[10px] font-black text-red-700 uppercase tracking-widest text-center">Hết hàng</span>
                      </button>

                      <button 
                        onClick={() => {
                           const note = prompt('Nhập lý do hủy:');
                           if (note) handleSupplierProcess('cancelled', note);
                        }}
                        className="flex flex-col items-center justify-center p-4 bg-slate-100 border border-slate-200 rounded-2xl hover:bg-slate-200 transition-all group"
                      >
                         <XCircle className="w-6 h-6 text-slate-600 mb-2 group-hover:scale-110 transition-transform" />
                         <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest text-center">Hủy đơn</span>
                      </button>

                      <button 
                        onClick={() => {
                           const note = prompt('Nội dung cần hỗ trợ:');
                           if (note) handleSupplierProcess('support_needed', note);
                        }}
                        className="flex flex-col items-center justify-center p-4 bg-orange-50 border border-orange-100 rounded-2xl hover:bg-orange-100 transition-all group"
                      >
                         <AlertCircle className="w-6 h-6 text-orange-600 mb-2 group-hover:scale-110 transition-transform" />
                         <span className="text-[10px] font-black text-orange-700 uppercase tracking-widest text-center">Cần hỗ trợ</span>
                      </button>
                   </>
                )}
             </div>
          </div>
       )}

       {/* Items list */}
       <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
             <h2 className="text-xl font-black text-slate-800 tracking-tight">Danh sách sản phẩm của bạn</h2>
             <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{order.items.length} món</span>
          </div>

          <div className="space-y-4">
             {order.items.map((item: any) => (
                <div key={item._id} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                   <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8">
                      <div className="w-32 h-32 bg-slate-50 rounded-2xl border border-slate-100 flex-shrink-0 overflow-hidden shadow-sm flex items-center justify-center relative group">
                         {item.productId?.images?.[0] ? (
                           <img src={item.productId.images[0]} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                         ) : (
                           <Package className="w-10 h-10 text-slate-200" />
                         )}
                         <div className="absolute top-2 right-2 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-xs font-black text-slate-900 shadow-sm">
                            x{item.quantity}
                         </div>
                      </div>
                      
                      <div className="flex-1 space-y-6">
                         <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div className="min-w-0">
                               <h3 className="text-xl font-black text-slate-800 mb-1">{item.productId?.name}</h3>
                               {item.selectedAttributes && Object.keys(item.selectedAttributes).length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 mt-2 mb-3">
                                     {Object.entries(item.selectedAttributes).map(([key, val]: [string, any]) => (
                                        <span key={key} className="px-2 py-1 bg-purple-50 border border-purple-100 rounded-lg text-[10px] font-black text-purple-600 uppercase tracking-widest shadow-sm">
                                           {key}: {val}
                                        </span>
                                     ))}
                                  </div>
                               )}
                               <p className="text-sm font-medium text-slate-500">Mã SKU: <span className="font-bold text-slate-700 uppercase tracking-wider">{item.productId?.sku || 'N/A'}</span></p>
                               <p className="text-sm font-medium text-slate-500 mt-0.5">Giá nhập: <span className="font-bold text-purple-600">{item.productId?.costPrice?.toLocaleString('vi-VN')}đ</span></p>
                            </div>
                            
                            <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 shadow-sm whitespace-nowrap self-start bg-slate-50 text-slate-600 border-slate-100`}>
                               {getStatusLabel(order.status)}
                            </div>
                         </div>

                         {/* Actions Button Logic - Handled at order level now */}
                         <div className="pt-2 border-t border-slate-100 mt-2">
                            {['shipping', 'delivered', 'completed'].includes(order.status) && (
                               <div className="p-4 bg-emerald-50 rounded-2xl flex items-center gap-3 text-emerald-600">
                                  <div className="p-2 bg-emerald-600 text-white rounded-full">
                                     <CheckCircle2 className="w-4 h-4" />
                                  </div>
                                  <span className="text-sm font-bold">Đơn hàng ở trạng thái vận chuyển/hoàn thành.</span>
                               </div>
                            )}
                         </div>
                      </div>
                   </div>
                </div>
             ))}
          </div>
       </div>
    </div>
  );
}
