import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Plus, CheckCircle, Clock, X, Save, Edit3, Send, AlertTriangle, Archive, PackageX } from 'lucide-react';

export default function SupplierProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  
  const [filter, setFilter] = useState('all');

  // Form fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [retailPrice, setRetailPrice] = useState('');
  const [supplierPrice, setSupplierPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('0');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [attributes, setAttributes] = useState<{ name: string; values: string[] }[]>([]);
  const [documentLink, setDocumentLink] = useState('');
  const [isFreeShip, setIsFreeShip] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    api.get('/supplier/products')
      .then(res => setProducts(res.data))
      .finally(() => setLoading(false));
  };

  const openAddModal = () => {
     setEditingProduct(null);
     setName('');
     setSku('');
     setDescription('');
     setRetailPrice('');
     setSupplierPrice('');
     setStockQuantity('0');
     setLowStockThreshold('5');
     setAttributes([]);
     setDocumentLink('');
     setIsFreeShip(false);
     setIsModalOpen(true);
  };
  
  const openEditModal = (p: any) => {
     setEditingProduct(p);
     setName(p.name);
     setSku(p.sku || '');
     setDescription(p.description || '');
     setRetailPrice(p.retailPrice);
     setSupplierPrice(p.supplierPrice || p.costPrice);
     setStockQuantity(p.stockQuantity?.toString() || '0');
     setLowStockThreshold(p.lowStockThreshold?.toString() || '5');
     setAttributes(p.attributes || []);
     setDocumentLink(p.documentLink || '');
     setIsFreeShip(p.isFreeShip || false);
     setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     setSubmitting(true);
     
     const payload = {
        name,
        sku,
        description,
        retailPrice: Number(retailPrice),
        supplierPrice: Number(supplierPrice),
        stockQuantity: Number(stockQuantity),
        lowStockThreshold: Number(lowStockThreshold),
        attributes,
        documentLink,
        isFreeShip
     };
     
     try {
       if (editingProduct) {
         await api.patch(`/supplier/products/${editingProduct._id}`, payload);
       } else {
         await api.post('/supplier/products', payload);
       }
       setIsModalOpen(false);
       fetchProducts();
     } catch (err: any) {
       alert(err.response?.data?.message || 'Có lỗi xảy ra');
     } finally {
       setSubmitting(false);
     }
  };

  const submitReview = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.post(`/supplier/products/${id}/submit-review`);
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const archiveProduct = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(confirm('Bạn có chắc chắn muốn lưu trữ sản phẩm này? Nó sẽ không còn hiển thị ở cửa hàng.')){
       try {
         await api.patch(`/supplier/products/${id}/archive`);
         fetchProducts();
       } catch (err: any) {
         alert(err.response?.data?.message || 'Có lỗi xảy ra');
       }
    }
  };


  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div></div>;

  const filteredProducts = products.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'draft') return p.approvalStatus === 'draft';
    if (filter === 'pending') return p.approvalStatus === 'pending_review';
    if (filter === 'active') return p.approvalStatus === 'active';
    if (filter === 'rejected') return p.approvalStatus === 'rejected';
    if (filter === 'out_of_stock') return p.stockQuantity <= 0;
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-200"><CheckCircle className="w-3 h-3" /> Đang bán</span>;
      case 'pending_review': return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-200"><Clock className="w-3 h-3" /> Chờ duyệt</span>;
      case 'draft': return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200"><Edit3 className="w-3 h-3" /> Bản nháp</span>;
      case 'rejected': return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-600 border border-red-200"><X className="w-3 h-3" /> Bị từ chối</span>;
      case 'archived': return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 border border-gray-200"><Archive className="w-3 h-3" /> Lưu trữ</span>;
      default: return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-50 text-slate-500 border border-slate-200">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Sản phẩm của tôi</h1>
          <button onClick={openAddModal} className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-sm tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-purple-500/30 transition-all active:scale-95">
             <Plus className="w-5 h-5" /> Thêm sản phẩm
          </button>
       </div>

       {/* Filters */}
       <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
         {['all', 'draft', 'pending', 'active', 'rejected', 'out_of_stock'].map(f => (
           <button 
             key={f}
             onClick={() => setFilter(f)}
             className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest border transition-all ${
               filter === f ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
             }`}
           >
             {f === 'all' ? 'Tất cả' : f === 'draft' ? 'Bản nháp' : f === 'pending' ? 'Chờ duyệt' : f === 'active' ? 'Đang bán' : f === 'rejected' ? 'Bị từ chối' : 'Hết hàng'}
           </button>
         ))}
       </div>

       {/* Mobile-first Product Cards */}
       <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProducts.map(p => (
            <div key={p._id} className="bg-white border border-slate-200 rounded-3xl p-4 flex flex-col shadow-sm">
              <div className="flex gap-4 items-start mb-4">
                 <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center overflow-hidden shrink-0">
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <PackageX className="w-8 h-8 text-slate-300" />
                    )}
                 </div>
                 <div className="flex-1 min-w-0">
                    <div className="mb-1">{getStatusBadge(p.approvalStatus)}</div>
                    <h3 className="font-bold text-slate-800 truncate">{p.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">SKU: {p.sku || 'N/A'} • Kho: {p.stockQuantity}</p>
                 </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mb-4 bg-slate-50 p-3 rounded-2xl">
                 <div>
                   <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Giá bán lẻ</p>
                   <p className="font-bold text-slate-800">{p.retailPrice?.toLocaleString() || 0}đ</p>
                 </div>
                 <div>
                   <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Giá thu về</p>
                   <p className="font-bold text-slate-600">{(p.supplierPrice || p.costPrice)?.toLocaleString() || 0}đ</p>
                 </div>
              </div>

              {p.approvalStatus === 'rejected' && p.rejectionReason && (
                 <div className="mb-4 bg-red-50 p-3 rounded-xl flex gap-2 text-red-700 items-start">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="text-xs">{p.rejectionReason}</p>
                 </div>
              )}

              <div className="mt-auto flex gap-2 pt-4 border-t border-slate-100">
                 <button onClick={() => openEditModal(p)} className="flex-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-1">
                   <Edit3 className="w-4 h-4" /> Sửa
                 </button>
                 {p.approvalStatus === 'draft' && (
                    <button onClick={(e) => submitReview(p._id, e)} className="flex-1 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-1">
                      <Send className="w-4 h-4" /> Gửi duyệt
                    </button>
                 )}
                 {(p.approvalStatus === 'active' || p.approvalStatus === 'rejected') && (
                    <button onClick={(e) => archiveProduct(p._id, e)} className="px-3 py-2 bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-xl transition-colors">
                      <Archive className="w-4 h-4" />
                    </button>
                 )}
              </div>
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500 bg-white border border-slate-200 rounded-3xl border-dashed">
               Không tìm thấy sản phẩm nào.
            </div>
          )}
       </div>
       
       {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-0 sm:p-4 transition-all">
           <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
                 <h2 className="text-lg font-black text-slate-800 tracking-tight">{editingProduct ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}</h2>
                 <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                    <X className="w-5 h-5" />
                 </button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                 {/* Cảnh báo status */}
                 {editingProduct?.approvalStatus === 'pending_review' && (
                    <div className="bg-yellow-50 text-yellow-700 p-4 rounded-2xl flex items-start gap-3 border border-yellow-200">
                       <Clock className="w-5 h-5 shrink-0" />
                       <div className="text-sm">Sản phẩm đang <b>chờ duyệt</b>. Việc sửa chữa thông tin quan trọng có thể ảnh hưởng đến quá trình duyệt.</div>
                    </div>
                 )}

                 <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                       <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Tên sản phẩm *</label>
                       <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3.5 focus:border-purple-500 outline-none" />
                    </div>
                    <div>
                       <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Mã SKU</label>
                       <input type="text" value={sku} onChange={e => setSku(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3.5 focus:border-purple-500 outline-none" placeholder="VD: SP-001" />
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-3 bg-blue-50 p-4 rounded-2xl border border-blue-100">
                      <input 
                        type="checkbox" 
                        id="isFreeShip"
                        checked={isFreeShip} onChange={e => setIsFreeShip(e.target.checked)}
                        className="w-5 h-5 rounded border-blue-300 bg-white text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                      <label htmlFor="isFreeShip" className="text-sm font-bold text-blue-700 cursor-pointer select-none uppercase tracking-tight">Free ship (Miễn phí vận chuyển)</label>
                    </div>
                 </div>

                 <div className="grid sm:grid-cols-2 gap-6 p-4 sm:p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <div className="sm:col-span-2">
                       <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-start gap-3 shadow-sm">
                          <AlertTriangle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Ngoài giá thu về của Nhà cung cấp, các khoản hoa hồng cho CTV/Đại lý và chính sách phân phối sẽ do <b>Admin cấu hình</b> sau khi sản phẩm được gửi duyệt.
                          </p>
                       </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Giá bán lẻ thị trường (VNĐ) *</label>
                      <input 
                        type="number" 
                        required 
                        min="0" 
                        value={retailPrice} 
                        onChange={e => setRetailPrice(e.target.value)} 
                        className="w-full border border-slate-200 rounded-xl p-3.5 focus:border-purple-500 outline-none bg-white font-bold" 
                        placeholder="VD: 299000"
                      />
                      <p className="mt-2 text-[10px] text-slate-400">Đây là giá bán lẻ tham khảo/giá thị trường của sản phẩm.</p>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Giá thu về (VNĐ) *</label>
                      <input 
                        type="number" 
                        required 
                        min="0" 
                        value={supplierPrice} 
                        onChange={e => setSupplierPrice(e.target.value)} 
                        className={`w-full border rounded-xl p-3.5 outline-none bg-white font-bold transition-all ${Number(supplierPrice) > Number(retailPrice) ? 'border-red-500 text-red-600 focus:border-red-600' : 'border-slate-200 focus:border-purple-500'}`} 
                        placeholder="VD: 180000"
                      />
                      <p className="mt-2 text-[10px] text-slate-400">Số tiền bạn nhận được cho mỗi sản phẩm bán thành công.</p>
                      {Number(supplierPrice) > Number(retailPrice) && (
                        <p className="mt-1 text-[10px] font-bold text-red-500 animate-pulse">Cảnh báo: Giá thu về đang lớn hơn giá bán lẻ!</p>
                      )}
                    </div>
                 </div>

                 <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Tồn kho hiện tại *</label>
                      <input type="number" required min="0" value={stockQuantity} onChange={e => setStockQuantity(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3.5 focus:border-purple-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Ngưỡng cảnh báo hết hàng</label>
                      <input type="number" required min="0" value={lowStockThreshold} onChange={e => setLowStockThreshold(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3.5 focus:border-purple-500 outline-none" />
                    </div>
                 </div>

                 <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Mô tả sản phẩm</label>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3.5 focus:border-purple-500 outline-none h-32 resize-none" placeholder="Viết mô tả chi tiết cho sản phẩm..."/>
                 </div>
                 
                 <div>
                   <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Link tải tài liệu (Tùy chọn)</label>
                   <input 
                     type="url" 
                     value={documentLink} 
                     onChange={e => setDocumentLink(e.target.value)} 
                     className="w-full border border-slate-200 rounded-xl p-3.5 focus:border-purple-500 outline-none transition-all" 
                     placeholder="VD: https://drive.google.com/..." 
                   />
                   <p className="mt-2 text-[10px] text-slate-400 font-medium">Lưu ý: Link phải bắt đầu bằng http:// hoặc https://. Link này sẽ hiển thị cho Đại lý tải tài liệu bán hàng.</p>
                 </div>

                 <div className="space-y-4 border-t border-slate-100 pt-5 mt-2">
                   <div className="flex items-center justify-between">
                     <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Đặc tính sản phẩm (Tùy chọn)</label>
                     <button 
                       type="button" 
                       onClick={() => setAttributes([...attributes, { name: '', values: [] }])}
                       className="text-purple-600 hover:text-purple-700 text-xs font-black uppercase tracking-widest flex items-center gap-1"
                     >
                       <Plus className="w-3.5 h-3.5" /> Thêm đặc tính
                     </button>
                   </div>
                   
                   {attributes.map((attr, idx) => (
                     <div key={idx} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl relative group/attr">
                       <button 
                         type="button" 
                         onClick={() => setAttributes(attributes.filter((_, i) => i !== idx))}
                         className="absolute -top-2 -right-2 bg-white border border-red-100 text-red-500 p-1.5 rounded-full shadow-sm opacity-0 group-hover/attr:opacity-100 transition-opacity hover:bg-red-50"
                       >
                         <X className="w-3.5 h-3.5" />
                       </button>
                       
                       <div className="space-y-4">
                         <div>
                           <input 
                             type="text"
                             placeholder="Tên đặc tính (VD: Size, Màu sắc...)"
                             value={attr.name}
                             onChange={(e) => {
                               const newAttrs = [...attributes];
                               newAttrs[idx].name = e.target.value;
                               setAttributes(newAttrs);
                             }}
                             className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold focus:border-purple-500 outline-none"
                           />
                         </div>
                         
                         <div className="space-y-2">
                           <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Giá trị đặc tính</label>
                           <div className="flex flex-wrap gap-2">
                             {attr.values.map((val, vIdx) => (
                               <div key={vIdx} className="bg-white border border-slate-200 pl-3 pr-1.5 py-1.5 rounded-lg flex items-center gap-2 group/val shadow-sm">
                                 <span className="text-xs font-bold text-slate-700">{val}</span>
                                 <button 
                                   type="button"
                                   onClick={() => {
                                     const newAttrs = [...attributes];
                                     newAttrs[idx].values = attr.values.filter((_, i) => i !== vIdx);
                                     setAttributes(newAttrs);
                                   }}
                                   className="text-slate-300 hover:text-red-500 transition-colors"
                                 >
                                   <X className="w-3 h-3" />
                                 </button>
                               </div>
                             ))}
                             <div className="flex-1 min-w-[120px]">
                               <input 
                                 type="text"
                                 placeholder="Nhập value rồi Enter..."
                                 className="w-full bg-transparent border-b border-dashed border-slate-300 px-2 py-1.5 text-xs font-medium focus:border-purple-500 outline-none"
                                 onKeyDown={(e) => {
                                   if (e.key === 'Enter') {
                                     e.preventDefault();
                                     const val = e.currentTarget.value.trim();
                                     if (val && !attr.values.includes(val)) {
                                       const newAttrs = [...attributes];
                                       newAttrs[idx].values = [...attr.values, val];
                                       setAttributes(newAttrs);
                                       e.currentTarget.value = '';
                                     }
                                   }
                                 }}
                               />
                             </div>
                           </div>
                         </div>
                       </div>
                     </div>
                   ))}
                   
                   {attributes.length === 0 && (
                     <p className="text-[11px] text-slate-400 italic font-medium">Sản phẩm này chưa có đặc tính riêng.</p>
                   )}
                 </div>
              </form>

              <div className="p-4 sm:p-6 bg-white border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-end gap-3 shrink-0">
                 <button 
                   type="button"
                   onClick={() => setIsModalOpen(false)}
                   className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-slate-600 hover:bg-slate-100 text-xs uppercase tracking-widest transition-colors"
                 >
                   Hủy
                 </button>
                 <button 
                   type="button"
                   onClick={handleSubmit}
                   disabled={submitting}
                   className="w-full sm:w-auto px-6 py-3.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg flex justify-center items-center gap-2 active:scale-95 disabled:opacity-50"
                 >
                   <Save className="w-4 h-4" /> {submitting ? 'Đang lưu...' : (editingProduct ? 'Cập nhật' : 'Lưu lại (Bản nháp)')}
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
