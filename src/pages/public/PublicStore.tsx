import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { ShoppingBag, Star, LayoutGrid, List, Search, ChevronRight, Phone, MapPin, Copy, Check, Package } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Product {
  _id: string;
  name: string;
  images: string[];
  retailPrice: number;
  description: string;
  category?: string;
}

const formatVND = (value: any) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return "Liên hệ";
  return number.toLocaleString("vi-VN") + "đ";
};

const PublicStore: React.FC = () => {
  const { agentCode } = useParams<{ agentCode: string }>();
  const [agent, setAgent] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (agentCode) {
      // Save agent tracking to localStorage for 90 days
      const trackingData = {
        code: agentCode,
        expiry: new Date().getTime() + 90 * 24 * 60 * 60 * 1000
      };
      localStorage.setItem('agent_ref', JSON.stringify(trackingData));
      fetchAgent();
      fetchProducts();
    }
  }, [agentCode]);

  const fetchAgent = async () => {
    try {
      const res = await api.get(`/public/agent/${agentCode}`);
      setAgent(res.data);
    } catch (err) {
      setError('Cửa hàng không tồn tại hoặc đại lý đã ngừng hoạt động.');
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/public/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
        <div className="max-w-md bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
             <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">Oops! Cửa hàng không khả dụng</h2>
          <p className="text-slate-500 mb-8 leading-relaxed font-medium">{error}</p>
          <Link to="/" className="inline-block bg-slate-800 text-white px-8 py-3 rounded-2xl font-bold hover:bg-slate-900 transition-all shadow-lg active:scale-95">Quay lại trang chủ</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-purple-200">
                {agent?.name?.charAt(0) || 'S'}
             </div>
             <div>
                <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none mb-1">Cửa hàng {agent?.name}</h1>
                <div className="flex items-center gap-2 text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
                   <ShoppingBag className="w-3 h-3" /> Link chính hãng
                </div>
             </div>
          </div>
          
          <div className="hidden md:flex flex-1 max-w-md relative">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <input 
               type="text" 
               placeholder="Tìm kiếm sản phẩm tại đây..."
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-11 pr-4 py-3 text-sm font-medium outline-none focus:border-purple-400 focus:bg-white transition-all"
             />
          </div>

          <div className="flex items-center gap-2">
             <button className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:text-slate-600 md:hidden">
                <Search className="w-5 h-5" />
             </button>
             <div className="flex flex-col items-end">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Hotline hỗ trợ</div>
                <div className="text-sm font-black text-slate-800">1900.XXXX</div>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-10 text-center md:text-left">
           <h2 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Đặc quyền dành riêng cho bạn</h2>
           <p className="text-slate-500 font-medium">Mua sắm an tâm với chính sách bảo hành chính hãng từ hệ thống Ibee.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i} className="bg-white rounded-3xl p-3 border border-slate-100 animate-pulse">
                <div className="aspect-square bg-slate-100 rounded-2xl mb-4" />
                <div className="h-4 bg-slate-100 rounded-full w-3/4 mb-2" />
                <div className="h-4 bg-slate-100 rounded-full w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {filteredProducts.map(product => (
              <motion.div 
                key={product._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group bg-white border border-slate-100 rounded-[2rem] p-4 flex flex-col hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500"
              >
                <Link to={`/products/${product._id}`} className="relative aspect-square rounded-2xl overflow-hidden bg-slate-50 mb-5">
                   <img 
                     src={product.images?.[0] || 'https://placehold.co/400x400?text=Ibee'} 
                     alt={product.name}
                     className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                   />
                   <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-slate-800 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-sm">
                      Sẵn hàng
                   </div>
                </Link>
                
                <div className="flex-1 flex flex-col">
                   <div className="mb-1">
                      <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{product.category || 'Mới nhất'}</span>
                   </div>
                   <Link to={`/products/${product._id}`} className="text-sm md:text-base font-bold text-slate-800 leading-tight mb-3 hover:text-purple-600 transition-colors line-clamp-2">
                      {product.name || "Sản phẩm chưa có tên"}
                   </Link>
                   
                   <div className="mt-auto flex flex-col gap-4">
                      <div className="flex items-baseline gap-1">
                         <span className="text-lg md:text-xl font-black text-slate-900 leading-none">{formatVND(product.retailPrice)}</span>
                      </div>
                      
                      <Link 
                        to={`/products/${product._id}`}
                        className="w-full bg-slate-900 text-white py-3 rounded-2xl text-xs font-black uppercase tracking-widest text-center hover:bg-indigo-600 transition-colors shadow-lg shadow-slate-200 active:scale-95"
                      >
                         Xem ngay
                      </Link>
                   </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 border-dashed">
             <Package className="w-16 h-16 text-slate-200 mx-auto mb-4" />
             <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Không tìm thấy sản phẩm nào</p>
          </div>
        )}
      </main>

      <footer className="bg-slate-900 text-white mt-20 py-16">
         <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-3 gap-12">
            <div>
               <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-black">IB</div>
                  <span className="text-xl font-black tracking-tight text-white uppercase italic">Ibee Solutions</span>
               </div>
               <p className="text-slate-400 text-sm leading-relaxed font-medium">Nền tảng kết nối Đại lý & Nhà cung cấp hàng đầu Việt Nam. Chất lượng và uy tín luôn được đặt lên hàng đầu.</p>
            </div>
            
            <div className="grid grid-cols-2 gap-8">
               <div>
                  <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-6 text-slate-500">Chính sách</h4>
                  <ul className="space-y-4 text-sm font-bold text-slate-300">
                     <li><a href="#" className="hover:text-purple-400 transition-colors">Bảo mật</a></li>
                     <li><a href="#" className="hover:text-purple-400 transition-colors">Vận chuyển</a></li>
                     <li><a href="#" className="hover:text-purple-400 transition-colors">Đổi trả</a></li>
                  </ul>
               </div>
               <div>
                  <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-6 text-slate-500">Hỗ trợ</h4>
                  <ul className="space-y-4 text-sm font-bold text-slate-300">
                     <li><a href="#" className="hover:text-purple-400 transition-colors">Câu hỏi thường gặp</a></li>
                     <li><a href="#" className="hover:text-purple-400 transition-colors">Liên hệ</a></li>
                  </ul>
               </div>
            </div>

            <div>
               <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-6 text-slate-500">Bản quyền của</h4>
               <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                  <p className="text-sm font-black text-white italic mb-2">Đại lý: {agent?.name}</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Cửa hàng được hỗ trợ bởi hệ thống Ibee</p>
               </div>
            </div>
         </div>
      </footer>
    </div>
  );
};

export default PublicStore;
