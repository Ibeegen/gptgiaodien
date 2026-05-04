import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search, 
  ShieldCheck, 
  Package, 
  Building2, 
  SearchX,
  Eye,
  AlertCircle,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminSupplierProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending'); // Default to pending for admin focus
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [agentCommission, setAgentCommission] = useState('0');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/admin/suppliers/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const approveProduct = async (id: string, name: string) => {
    if (!agentCommission || Number(agentCommission) < 0) return alert('Vui lòng nhập hoa hồng CTV hợp lệ');
    if (!confirm(`Xác nhận duyệt sản phẩm "${name}" với mức hoa hồng ${Number(agentCommission).toLocaleString()}đ?`)) return;
    
    setSubmitting(true);
    try {
      await api.patch(`/admin/suppliers/products/${id}/approve`, { agentCommission: Number(agentCommission) });
      fetchProducts();
      setSelectedProduct(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const rejectProduct = async () => {
    if (!rejectReason) return alert('Vui lòng nhập lý do từ chối');
    setSubmitting(true);
    try {
      await api.patch(`/admin/suppliers/products/${selectedProduct._id}/reject`, { reason: rejectReason });
      fetchProducts();
      setShowRejectModal(false);
      setSelectedProduct(null);
      setRejectReason('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProducts = products.filter(p => {
    const storeName = p.supplierUserId?.profile?.storeName || '';
    const userName = p.supplierUserId?.name || '';
    const name = p.name || '';
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         userName.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    if (filter === 'pending') return p.approvalStatus === 'pending_review' && matchesSearch;
    if (filter === 'active') return p.approvalStatus === 'active' && matchesSearch;
    if (filter === 'rejected') return p.approvalStatus === 'rejected' && matchesSearch;
    return matchesSearch;
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
       <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
       <p className="text-slate-500 font-medium">Đang tải danh sách sản phẩm...</p>
    </div>
  );

  return (
    <div className="p-4 md:p-8 space-y-8 pb-32">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
             <h1 className="text-3xl font-black text-slate-900 tracking-tight italic uppercase">Duyệt sản phẩm NCC</h1>
             <p className="text-slate-500 text-sm font-medium">Kiểm định chất lượng và thông tin sản phẩm trước khi hiển thị.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
             {[
               { id: 'all', label: 'Tất cả' },
               { id: 'pending', label: 'Chờ duyệt' },
               { id: 'active', label: 'Đã duyệt' },
               { id: 'rejected', label: 'Từ chối' }
             ].map(f => (
                <button 
                   key={f.id}
                   onClick={() => setFilter(f.id)}
                   className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                      filter === f.id 
                      ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/20' 
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                   }`}
                >
                   {f.label}
                </button>
             ))}
          </div>
       </div>

       <div className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
          <input 
             type="text"
             placeholder="Tìm kiếm theo tên sản phẩm hoặc tên shop nhà cung cấp..."
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full bg-white border border-slate-200 rounded-[2rem] py-5 pl-16 pr-6 text-slate-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all shadow-sm"
          />
       </div>

       <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
             <table className="w-full text-left">
                <thead>
                   <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sản phẩm</th>
                      <th className="px-5 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhà cung cấp</th>
                      <th className="px-5 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Trạng thái</th>
                      <th className="px-5 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Giá bán / Vốn</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-50/50">
                   {filteredProducts.map(p => (
                      <tr key={p._id} className="hover:bg-slate-50/30 transition-colors group">
                         <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                               <div className="w-14 h-14 bg-slate-100 rounded-2xl overflow-hidden shrink-0 border border-slate-50">
                                  {p.images?.[0] ? <img src={p.images[0]} alt="" className="w-full h-full object-cover" /> : <Package className="w-6 h-6 text-slate-300 m-auto mt-4" />}
                               </div>
                               <div>
                                  <p className="text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors">{p.name}</p>
                                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-1">SKU: {p.sku || 'N/A'} • Kho: {p.stockQuantity}</p>
                               </div>
                            </div>
                         </td>
                         <td className="px-5 py-6">
                            <div className="space-y-0.5">
                               <p className="text-sm font-bold text-slate-700">{p.supplierUserId?.profile?.storeName || p.supplierUserId?.name || 'Unknown Store'}</p>
                               <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                  <Building2 className="w-3 h-3" /> {p.supplierUserId?.email}
                               </div>
                            </div>
                         </td>
                         <td className="px-5 py-6 text-center">
                            {p.approvalStatus === 'pending_review' && <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-600 px-2.5 py-1 rounded-md text-[10px] font-black uppercase border border-amber-200 shadow-sm shadow-amber-500/5"><Clock className="w-3 h-3"/> Chờ duyệt</span>}
                            {p.approvalStatus === 'active' && <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-md text-[10px] font-black uppercase border border-emerald-200 shadow-sm shadow-emerald-500/5"><CheckCircle className="w-3 h-3"/> Hoạt động</span>}
                            {p.approvalStatus === 'rejected' && <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 px-2.5 py-1 rounded-md text-[10px] font-black uppercase border border-red-200 shadow-sm shadow-red-500/5"><XCircle className="w-3 h-3"/> Bị từ chối</span>}
                         </td>
                         <td className="px-5 py-6 text-right">
                            <p className="text-sm font-black text-slate-900">{p.retailPrice?.toLocaleString()}₫</p>
                            <p className="text-[10px] font-bold text-slate-500 italic">Net: {(p.supplierPrice || p.costPrice)?.toLocaleString()}₫</p>
                             <p className="text-[9px] font-bold text-emerald-600">Lãi: {(p.retailPrice - (p.supplierPrice || p.costPrice)).toLocaleString()}₫</p>
                         </td>
                         <td className="px-8 py-6 text-right">
                            <div className="flex items-center justify-end gap-2 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all">
                               <button 
                                 onClick={() => setSelectedProduct(p)}
                                 className="p-2.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                               >
                                  <Eye className="w-4 h-4" />
                               </button>
                               {p.approvalStatus === 'pending_review' && (
                                 <>
                                    <button 
                                      onClick={() => approveProduct(p._id, p.name)} 
                                      className="p-2.5 bg-emerald-100 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                                    >
                                       <ShieldCheck className="w-4 h-4" />
                                    </button>
                                    <button 
                                      onClick={() => { setSelectedProduct(p); setShowRejectModal(true); }} 
                                      className="p-2.5 bg-red-100 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                                    >
                                       <XCircle className="w-4 h-4" />
                                    </button>
                                 </>
                               )}
                            </div>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
          
          {filteredProducts.length === 0 && (
             <div className="py-32 text-center">
                <div className="inline-flex p-6 bg-slate-50 text-slate-300 rounded-[2.5rem] border-2 border-dashed border-slate-100 mb-6">
                   <SearchX className="w-12 h-12" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">Không tìm thấy sản phẩm nào</h3>
                <p className="text-sm text-slate-400 max-w-xs mx-auto">Sản phẩm từ nhà cung cấp sẽ hiển thị ở đây khi họ gửi kiểm duyệt.</p>
             </div>
          )}
       </div>

       {/* Product Detail Modal */}
       <AnimatePresence>
          {selectedProduct && !showRejectModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedProduct(null)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
               <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-2xl bg-white rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                     <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase italic">{selectedProduct.name}</h2>
                     <button onClick={() => setSelectedProduct(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
                  </div>
                  
                  <div className="p-8 overflow-y-auto space-y-8">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                           <div className="aspect-square bg-slate-100 rounded-3xl overflow-hidden border border-slate-50">
                              <img src={selectedProduct.images?.[0]} alt="" className="w-full h-full object-cover" />
                           </div>
                           <div className="flex gap-2 overflow-x-auto pb-2">
                              {selectedProduct.images?.map((img: string, idx: number) => (
                                 <div key={idx} className="w-16 h-16 rounded-xl bg-slate-50 shrink-0 overflow-hidden border border-slate-100">
                                    <img src={img} alt="" className="w-full h-full object-cover" />
                                 </div>
                              ))}
                           </div>
                        </div>
                        
                        <div className="space-y-6">
                           <div className="p-6 bg-slate-50 rounded-[2rem] space-y-4">
                              <div className="flex justify-between items-center">
                                 <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Giá bán lẻ</span>
                                 <span className="text-lg font-black text-slate-900 whitespace-nowrap">{selectedProduct.retailPrice?.toLocaleString()}₫</span>
                              </div>
                              <div className="flex justify-between items-center">
                                 <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Giá thu về (Net)</span>
                                 <span className="text-sm font-bold text-slate-600 ml-auto bg-slate-100 px-2 py-0.5 rounded-lg">{(selectedProduct.supplierPrice || selectedProduct.costPrice)?.toLocaleString()}₫</span>
                              </div>
                              <div className="flex justify-between items-center pt-2">
                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Biên chênh lệch</span>
                                 <span className="text-sm font-bold text-emerald-600">{(selectedProduct.retailPrice - (selectedProduct.supplierPrice || selectedProduct.costPrice)).toLocaleString()}₫</span>
                              </div>
                              <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hoa hồng ĐL hiện tại</span>
                                 <span className="text-base font-black text-blue-600">{selectedProduct.agentCommission?.toLocaleString()}₫</span>
                              </div>
                           </div>
                           
                           <div className="space-y-3">
                              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Thông tin kho</h3>
                              <div className="grid grid-cols-2 gap-3">
                                 <div className="p-4 bg-white border border-slate-100 rounded-2xl">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tồn kho</p>
                                    <p className="text-xl font-bold text-slate-800">{selectedProduct.stockQuantity}</p>
                                 </div>
                                 <div className="p-4 bg-white border border-slate-100 rounded-2xl">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Đã đặt</p>
                                    <p className="text-xl font-bold text-slate-800">{selectedProduct.reservedQuantity || 0}</p>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
                     
                     <div className="space-y-2">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Mô tả sản phẩm</h3>
                        <div className="bg-slate-50 p-6 rounded-[2rem] text-sm text-slate-600 leading-relaxed max-h-48 overflow-y-auto font-medium">
                           {selectedProduct.description || 'Không có mô tả.'}
                        </div>
                     </div>
                  </div>
                  
                  {selectedProduct.approvalStatus === 'pending_review' && (
                    <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex flex-col gap-4">
                       {selectedProduct.approvalStatus === 'pending_review' && (
                         <div className="bg-white p-4 rounded-2xl border border-slate-200">
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Cấu hình hoa hồng cho CTV/Đại lý (VNĐ) *</label>
                            <input 
                              type="number" 
                              value={agentCommission} 
                              onChange={e => setAgentCommission(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm font-bold text-slate-800 focus:bg-white focus:border-blue-500 transition-all outline-none"
                              placeholder="Nhập số tiền hoa hồng..."
                            />
                            <p className="mt-2 text-[9px] text-slate-400 italic">Admin quyết định mức hoa hồng này. Lợi nhuận công ty = (Giá bán lẻ - Giá thu về - Hoa hồng CTV).</p>
                         </div>
                       )}
                       
                       <div className="grid grid-cols-2 gap-4">
                          <button 
                            onClick={() => setShowRejectModal(true)}
                            className="py-4 bg-white border border-red-100 text-red-600 text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                          >
                             Từ chối
                          </button>
                          <button 
                            onClick={() => approveProduct(selectedProduct._id, selectedProduct.name)}
                            disabled={selectedProduct.approvalStatus !== 'pending_review' || submitting}
                            className="py-4 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-slate-900/20 hover:scale-[1.02] transition-all disabled:opacity-50"
                          >
                             Duyệt SP
                          </button>
                       </div>
                    </div>
                  )}
               </motion.div>
            </div>
          )}
       </AnimatePresence>

       {/* Reject Reason Modal */}
       <AnimatePresence>
          {showRejectModal && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowRejectModal(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
               <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl space-y-6">
                  <div className="flex items-center gap-4 text-red-600">
                     <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center">
                        <AlertCircle className="w-6 h-6" />
                     </div>
                     <h3 className="text-xl font-bold tracking-tight">Từ chối sản phẩm</h3>
                  </div>
                  
                  <p className="text-slate-500 text-sm font-medium">Vui lòng cung cấp lý do từ chối để nhà cung cấp có thể cập nhật lại sản phẩm.</p>
                  
                  <textarea 
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Lý do không duyệt sản phẩm này..."
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 text-sm outline-none focus:bg-white focus:border-red-500 transition-all resize-none h-32"
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                     <button 
                       onClick={() => setShowRejectModal(false)}
                       disabled={submitting}
                       className="py-4 bg-slate-100 text-slate-500 text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-slate-200 transition-all"
                     >
                        Quay lại
                     </button>
                     <button 
                       onClick={rejectProduct}
                       disabled={submitting}
                       className="py-4 bg-red-600 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-red-900/20 hover:scale-[1.02] transition-all disabled:opacity-50"
                     >
                        {submitting ? 'Đang lưu...' : 'Xác nhận từ chối'}
                     </button>
                  </div>
               </motion.div>
            </div>
          )}
       </AnimatePresence>
    </div>
  );
}
