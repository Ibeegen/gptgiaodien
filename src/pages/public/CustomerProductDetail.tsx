import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { ShoppingBag, ChevronLeft, Minus, Plus, Truck, ShieldCheck, MapPin, Phone, User, MessageCircle, ArrowRight, Package } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Product {
  _id: string;
  name: string;
  images: string[];
  retailPrice: number;
  description: string;
  category?: string;
  attributes?: Array<{ name: string; values: string[] }>;
}

const formatVND = (value: any) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return "Liên hệ";
  return number.toLocaleString("vi-VN") + "đ";
};

const CustomerProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});
  const [showOrderForm, setShowOrderForm] = useState(false);
  
  // Order form state
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    address: '',
    note: ''
  });
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/public/products/${id}`);
      setProduct(res.data);
      // Set default attributes if available
      if (res.data.attributes) {
        const defaults: Record<string, string> = {};
        res.data.attributes.forEach((attr: any) => {
          if (attr.values.length > 0) defaults[attr.name] = attr.values[0];
        });
        setSelectedAttributes(defaults);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.phone || !formData.address) {
       alert('Vui lòng điền đầy đủ thông tin bắt buộc');
       return;
    }

    const refData = localStorage.getItem('agent_ref');
    if (!refData) {
       alert('Lỗi tracking đại lý. Vui lòng bấm lại vào link chia sẻ của đại lý.');
       return;
    }

    const { code, expiry } = JSON.parse(refData);
    if (new Date().getTime() > expiry) {
       alert('Link đại lý đã hết hạn (quá 90 ngày).');
       return;
    }

    try {
      setOrdering(true);
      await api.post('/public/orders', {
        agentCode: code,
        customerName: formData.customerName,
        phone: formData.phone,
        address: formData.address,
        note: formData.note,
        items: [{
          productId: product?._id,
          quantity,
          selectedAttributes
        }]
      });

      alert('Đặt hàng thành công! Chúng tôi sẽ sớm liên hệ xác nhận.');
      setShowOrderForm(false);
      // Reset form
      setFormData({ customerName: '', phone: '', address: '', note: '' });
      setQuantity(1);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Không thể đặt hàng, vui lòng thử lại sau.');
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return (
     <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
     </div>
  );

  if (!product) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
      <div className="max-w-md">
        <div className="w-20 h-20 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-6">
           <Package className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-black text-slate-800 mb-2 tracking-tight">Sản phẩm không khả dụng</h2>
        <p className="text-slate-500 mb-8 font-medium">Có vẻ như sản phẩm này đã ngừng bán hoặc bị xóa khỏi hệ thống.</p>
        <button onClick={() => navigate(-1)} className="bg-slate-800 text-white px-8 py-3 rounded-2xl font-bold">Quay lại</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-40 transition-all">
         <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-400 hover:text-slate-600">
               <ChevronLeft className="w-6 h-6" />
            </button>
            <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Chi tiết sản phẩm</span>
            <div className="w-8" /> {/* Placeholder for balance */}
         </div>
      </header>

      <main className="max-w-7xl mx-auto md:px-4 md:py-8">
         <div className="bg-white md:rounded-[3rem] shadow-xl shadow-indigo-500/5 md:overflow-hidden grid md:grid-cols-2">
            {/* Gallery */}
            <div className="bg-slate-50 p-6 md:p-12 flex flex-col">
               <div className="aspect-square bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 mb-6 group">
                  <img 
                    src={product.images?.[0] || 'https://placehold.co/800x800?text=Ibee'} 
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                  />
               </div>
               {product.images && product.images.length > 1 && (
                 <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                    {product.images.map((img, idx) => (
                      <div key={idx} className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-transparent bg-white flex-shrink-0 cursor-pointer hover:border-purple-500 transition-all">
                         <img src={img} className="w-full h-full object-cover" />
                      </div>
                    ))}
                 </div>
               )}
            </div>

            {/* Content */}
            <div className="p-8 md:p-16 flex flex-col">
               <div className="mb-6">
                  <span className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-3 block">{product.category || 'Nổi bật'}</span>
                  <h1 className="text-2xl md:text-4xl font-black text-slate-800 tracking-tight leading-tight mb-4">{product.name || "Sản phẩm chưa có tên"}</h1>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-slate-900">{formatVND(product.retailPrice)}</span>
                  </div>
               </div>

               <div className="space-y-8 mb-10">
                  {/* Attributes */}
                  {product.attributes?.map((attr) => (
                    <div key={attr.name}>
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 block">Chọn {attr.name}:</label>
                       <div className="flex flex-wrap gap-2">
                          {attr.values.map(val => (
                            <button
                              key={val}
                              onClick={() => setSelectedAttributes(prev => ({ ...prev, [attr.name]: val }))}
                              className={`px-6 py-2.5 rounded-2xl text-xs font-bold border-2 transition-all shadow-sm ${
                                selectedAttributes[attr.name] === val 
                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-indigo-100' 
                                : 'bg-white border-slate-100 text-slate-600 hover:border-slate-200'
                              }`}
                            >
                               {val}
                            </button>
                          ))}
                       </div>
                    </div>
                  ))}

                  {/* Quantity */}
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 block">Số lượng:</label>
                    <div className="inline-flex items-center bg-slate-50 p-1 rounded-2xl border border-slate-100">
                       <button 
                         onClick={() => setQuantity(q => Math.max(1, q - 1))}
                         className="w-10 h-10 flex items-center justify-center bg-white rounded-xl text-slate-400 hover:text-slate-800 transition-colors shadow-sm"
                       >
                          <Minus className="w-4 h-4" />
                       </button>
                       <span className="w-12 text-center font-black text-slate-800">{quantity}</span>
                       <button 
                         onClick={() => setQuantity(q => q + 1)}
                         className="w-10 h-10 flex items-center justify-center bg-white rounded-xl text-slate-400 hover:text-slate-800 transition-colors shadow-sm"
                       >
                          <Plus className="w-4 h-4" />
                       </button>
                    </div>
                  </div>
               </div>

               <div className="mt-auto pt-8 border-t border-slate-100 flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                     <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-emerald-500" /> Vận chuyển nhanh
                     </div>
                     <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-blue-500" /> Bảo hành 12 tháng
                     </div>
                  </div>
                  
                  <button 
                    onClick={() => {
                      if (!product.retailPrice || product.retailPrice <= 0) {
                        alert('Sản phẩm này chưa có giá bán lẻ chính thức, vui lòng liên hệ đại lý.');
                        return;
                      }
                      setShowOrderForm(true);
                    }}
                    className="w-full bg-slate-900 text-white py-5 rounded-[2rem] text-sm font-black uppercase tracking-[0.2em] hover:bg-indigo-600 transition-all shadow-2xl shadow-slate-200 active:scale-95 flex items-center justify-center gap-3"
                  >
                     <ShoppingBag className="w-5 h-5" /> Mua hàng ngay
                  </button>
               </div>
            </div>
         </div>

         {/* Description */}
         <div className="mt-8 bg-white md:rounded-[3rem] p-8 md:p-16 border border-slate-100 shadow-xl shadow-indigo-500/5">
            <h3 className="text-xl font-black text-slate-800 mb-8 border-l-4 border-purple-500 pl-4">Mô tả sản phẩm</h3>
            <div className="prose prose-slate max-w-none text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">
               {product.description || 'Chưa có mô tả chi tiết cho sản phẩm này.'}
            </div>
         </div>
      </main>

      {/* Order Modal */}
      <AnimatePresence>
        {showOrderForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }}
               onClick={() => setShowOrderForm(false)}
               className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] relative overflow-hidden shadow-2xl"
            >
               <div className="p-8 md:p-12">
                  <div className="flex items-center justify-between mb-8">
                     <h2 className="text-2xl font-black text-slate-800 tracking-tight">Xác nhận đặt hàng</h2>
                     <button onClick={() => setShowOrderForm(false)} className="p-2 text-slate-400 hover:text-slate-600 bg-slate-50 rounded-xl transition-all">
                        <ChevronLeft className="w-5 h-5 rotate-90" />
                     </button>
                  </div>

                  <form onSubmit={handleOrder} className="space-y-6">
                     <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Tên người nhận *</label>
                        <div className="relative">
                           <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                           <input 
                             type="text" 
                             required
                             placeholder="Nhập tên của bạn..."
                             value={formData.customerName}
                             onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                             className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold outline-none focus:border-purple-400 focus:bg-white transition-all shadow-sm"
                           />
                        </div>
                     </div>

                     <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Số điện thoại *</label>
                        <div className="relative">
                           <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                           <input 
                             type="tel" 
                             required
                             placeholder="Nhập số điện thoại để liên hệ..."
                             value={formData.phone}
                             onChange={(e) => setFormData({...formData, phone: e.target.value})}
                             className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold outline-none focus:border-purple-400 focus:bg-white transition-all shadow-sm font-mono"
                           />
                        </div>
                     </div>

                     <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Địa chỉ nhận hàng *</label>
                        <div className="relative">
                           <MapPin className="absolute left-4 top-4 w-4 h-4 text-slate-300" />
                           <textarea 
                             required
                             placeholder="Nhập số nhà, tên đường, phường/xã, quận/huyện, tỉnh..."
                             rows={3}
                             value={formData.address}
                             onChange={(e) => setFormData({...formData, address: e.target.value})}
                             className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold outline-none focus:border-purple-400 focus:bg-white transition-all shadow-sm resize-none"
                           />
                        </div>
                     </div>

                     <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-2">
                        <div className="flex justify-between text-xs font-bold text-slate-500">
                           <span>Tạm tính ({quantity} sản phẩm)</span>
                           <span>{formatVND(product.retailPrice * quantity)}</span>
                        </div>
                        <div className="flex justify-between text-base font-black text-slate-800 pt-2 border-t border-slate-200">
                           <span>Tổng thanh toán</span>
                           <span className="text-purple-600">{formatVND(product.retailPrice * quantity)}</span>
                        </div>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest text-center pt-2">* Giá chưa bao gồm phí vận chuyển (sẽ xác nhận sau)</p>
                     </div>

                     <button 
                       type="submit"
                       disabled={ordering}
                       className="w-full bg-indigo-600 text-white py-5 rounded-[2rem] text-sm font-black uppercase tracking-[0.2em] hover:bg-slate-900 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50 flex items-center justify-center gap-3"
                     >
                        {ordering ? (
                           <>
                             <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                             Hệ thống đang xử lý...
                           </>
                        ) : (
                           <>
                             <ShoppingBag className="w-5 h-5" /> Đặt hàng ngay
                           </>
                        )}
                     </button>
                  </form>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CustomerProductDetail;
