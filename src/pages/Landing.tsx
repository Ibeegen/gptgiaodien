import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, TrendingUp, ShieldCheck, Box, Users, Building2 } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 selection:bg-blue-500/30">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-black text-white">
              iB
            </div>
            <span className="font-bold text-lg tracking-tight">iBeeDrop</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-6">
              <Link to="/biz/supplier-register" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Dành cho Nhà cung cấp</Link>
            </div>
            <div className="flex items-center gap-4">
              <Link 
                to="/biz/login" 
                className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Đăng nhập
              </Link>
              <Link 
                to="/biz/register"
                className="text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-blue-500/20"
              >
                Bán hàng ngay
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full mb-8">
             <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
             <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">Nền tảng Dropshipping Hàng đầu</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-tight">
            Kinh doanh trực tuyến <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              Không cần vốn
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            iBeeDrop cung cấp nguồn hàng phong phú, hệ thống vận hành tự động và công cụ bán hàng tối ưu giúp bạn bắt đầu kinh doanh ngay hôm nay.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/biz/register"
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2"
            >
              Trở thành đại lý
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link 
              to="/biz/login"
              className="w-full sm:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all border border-slate-700"
            >
              Đăng nhập hệ thống
            </Link>
          </div>
        </div>
      </section>

      {/* Features/Benefits Section */}
      <section className="py-20 bg-slate-900 border-t border-slate-800 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Tại sao chọn iBeeDrop?</h2>
            <p className="text-slate-400">Mọi thứ bạn cần để thành công trong mô hình dropshipping</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-slate-950 p-8 rounded-2xl border border-slate-800">
               <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-6">
                 <Box className="w-6 h-6 text-blue-400" />
               </div>
               <h3 className="text-xl font-bold mb-3">Nguồn hàng đa dạng</h3>
               <p className="text-slate-400 line-clamp-3">Hàng ngàn sản phẩm chất lượng cao từ các nhà cung cấp uy tín. Không cần nhập hàng, không lo tồn kho.</p>
            </div>
            
            <div className="bg-slate-950 p-8 rounded-2xl border border-slate-800">
               <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-6">
                 <TrendingUp className="w-6 h-6 text-purple-400" />
               </div>
               <h3 className="text-xl font-bold mb-3">Lợi nhuận hấp dẫn</h3>
               <p className="text-slate-400 line-clamp-3">Chiết khấu cao, hoa hồng minh bạch. Rút tiền nhanh chóng và dễ dàng mọi lúc.</p>
            </div>

            <div className="bg-slate-950 p-8 rounded-2xl border border-slate-800">
               <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-6">
                 <ShieldCheck className="w-6 h-6 text-emerald-400" />
               </div>
               <h3 className="text-xl font-bold mb-3">Vận hành Tự động</h3>
               <p className="text-slate-400 line-clamp-3">iBeeDrop lo toàn bộ quy trình đóng gói và giao hàng. Bạn chỉ cần tập trung vào việc bán hàng.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Partner/Supplier Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-[3rem] p-8 md:p-16 flex flex-col md:flex-row items-center gap-12 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] rounded-full -mr-32 -mt-32"></div>
            <div className="flex-1 space-y-6 relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">Hợp tác kinh doanh</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
                Bạn là Nhà cung cấp? <br/>
                <span className="text-slate-400">Đưa sản phẩm tới 10,000+ đại lý.</span>
              </h2>
              <p className="text-slate-400 text-lg leading-relaxed max-w-xl">
                Tăng trưởng doanh thu đột phá bằng cách kết nối với mạng lưới đại lý rộng khắp Việt Nam. Chúng tôi lo phần marketing và bán hàng, bạn chỉ cần lo sản phẩm.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Link to="/biz/supplier-register" className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-600/20">
                  Đăng ký Nhà cung cấp
                </Link>
                <Link to="/biz/supplier-login" className="px-8 py-4 bg-slate-800 text-white font-bold rounded-2xl border border-slate-700 hover:bg-slate-700 transition-all">
                  Đăng nhập Portal
                </Link>
              </div>
            </div>
            <div className="flex-1 relative hidden md:block">
              <div className="aspect-square bg-slate-800/50 rounded-[2.5rem] border border-slate-700 flex items-center justify-center">
                 <Building2 className="w-24 h-24 text-slate-700 animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-24 px-4 text-center">
        <h2 className="text-4xl font-bold mb-8">Sẵn sàng bứt phá doanh thu?</h2>
        <Link 
          to="/biz/register"
          className="inline-flex items-center gap-2 px-10 py-5 bg-white text-slate-950 font-black uppercase tracking-widest rounded-xl hover:bg-slate-200 transition-colors"
        >
          Mở Cửa Hàng Ngay
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>
      
      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} iBeeDrop. Mọi quyền được bảo lưu.</p>
      </footer>
    </div>
  );
}
