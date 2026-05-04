import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/useAuth';
import { LogOut, Home, Package, ShoppingCart, User as UserIcon, Menu, X, Bell, FileText, Activity, TrendingUp, CreditCard, AlertTriangle } from 'lucide-react';
import SupplierStats from './SupplierStats';
import SupplierProducts from './SupplierProducts';
import SupplierOrders from './SupplierOrders';
import SupplierProfile from './SupplierProfile';
import SupplierNotifications from './SupplierNotifications';
import SupplierOrderDetail from './SupplierOrderDetail';
import SupplierRevenue from './SupplierRevenue';
import SupplierPayouts from './SupplierPayouts';
import SupplierGrowth from './SupplierGrowth';
import { api } from '../../services/api';

export default function SupplierLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'supplier' && (user?.status === 'active' || user?.status === 'pending_approval')) {
      Promise.all([
        api.get('/supplier/profile').catch(() => ({ data: null })), // Handle 404 if profile doesn't exist
        api.get('/supplier/notifications/unread-count').catch(() => ({ data: { unreadCount: 0 } }))
      ])
        .then(([profileRes, unreadRes]) => {
          setProfile(profileRes.data);
          setUnreadCount(unreadRes.data.unreadCount);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || user.role !== 'supplier') {
    return <Navigate to="/biz/supplier-login" replace />;
  }

  if (user.status !== 'active' && user.status !== 'pending_approval') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="text-center p-8 bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full">
           <h2 className="text-xl font-bold text-white mb-2">Tài khoản chưa kích hoạt</h2>
           <p className="text-slate-400 text-sm mb-6">Tài khoản của bạn đã bị khóa hoặc chưa được kích hoạt bởi quản trị viên.</p>
           <button onClick={logout} className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-sm transition-colors">Đăng xuất</button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  const isVerified = profile?.verificationStatus === 'verified';
  const isPending = profile?.verificationStatus === 'pending';
  const isRejected = profile?.verificationStatus === 'rejected';
  const isUnsubmitted = !profile || profile.verificationStatus === 'unsubmitted';

  const navItems: { name: string, path: string, icon: any, hidden?: boolean, badge?: number }[] = [
    { name: 'Tổng quan', path: '/supplier', icon: Home },
    { name: 'Sản phẩm', path: '/supplier/products', icon: Package },
    { name: 'Đơn hàng', path: '/supplier/orders', icon: ShoppingCart },
    { name: 'Doanh thu', path: '/supplier/revenue', icon: TrendingUp },
    { name: 'Đối soát', path: '/supplier/payouts', icon: CreditCard },
    { name: 'Phát triển kinh doanh', path: '/supplier/growth', icon: Activity },
    { name: 'Thông báo', path: '/supplier/notifications', icon: Bell, badge: unreadCount },
    { name: 'Hồ sơ', path: '/supplier/profile', icon: UserIcon },
  ];

  // If not verified, only allow accessing profile
  if (!isVerified && location.pathname !== '/supplier/profile') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-8 shadow-sm text-center">
          <div className="flex justify-center mb-6">
            <div className={`p-4 rounded-full border ${isRejected ? 'bg-red-50 text-red-600 border-red-100' : isPending ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
               {isRejected ? <X className="w-12 h-12" /> : isPending ? <Activity className="w-12 h-12" /> : <FileText className="w-12 h-12" />}
            </div>
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-4">
            {isRejected ? 'Hồ sơ bị từ chối' : isPending ? 'Hồ sơ đang chờ duyệt' : 'Hoàn thiện hồ sơ nhà cung cấp'}
          </h1>
          <p className="text-slate-600 mb-8 max-w-lg mx-auto">
            {isRejected 
              ? `Hồ sơ nhà cung cấp của bạn bị từ chối với lý do: "${profile?.rejectionReason || 'Không hợp lệ'}". Vui lòng cập nhật lại thông tin để được xem xét lại.` 
              : isPending
              ? 'Hồ sơ của bạn đã được gửi và đang trong quá trình xét duyệt. Chúng tôi sẽ thông báo cho bạn ngay khi có kết quả. Thông thường mất 24h làm việc.'
              : 'Chào mừng bạn đến với Cổng Nhà Cung Cấp. Vui lòng hoàn thiện hồ sơ thông tin doanh nghiệp để được ban quản trị xét duyệt và bắt đầu bán hàng.'}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/supplier/profile" 
              className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold uppercase tracking-widest text-sm transition-all shadow-lg shadow-blue-500/30 flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <FileText className="w-5 h-5" />
              {isRejected ? 'Cập nhật lại hồ sơ' : isPending ? 'Xem lại hồ sơ' : 'Thiết lập hồ sơ ngay'}
            </Link>
            <button 
              onClick={logout} 
              className="px-8 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold uppercase tracking-widest text-sm transition-all w-full sm:w-auto justify-center"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-20">
        <Link to="/supplier" className="text-xl font-black text-purple-600 tracking-tight flex items-center gap-2">
           <Package className="w-6 h-6" /> Portal
        </Link>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600">
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar (Desktop) & Mobile Menu */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 flex flex-col transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 hidden md:block">
          <Link to="/" className="text-2xl font-black text-purple-600 tracking-tight flex items-center gap-2">
             <Package className="w-6 h-6" /> Supplier<span className="text-slate-900">Portal</span>
          </Link>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">Dành cho Nhà Cung Cấp</p>
        </div>
        
        <div className="p-6 md:hidden flex items-center justify-between border-b border-slate-100">
           <span className="font-bold text-slate-800">Menu</span>
           <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 text-slate-400"><X className="w-5 h-5"/></button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.filter(i => !i.hidden).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-colors ${
                  isActive 
                    ? 'bg-purple-50 text-purple-600' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="relative">
                   <Icon className={`w-5 h-5 ${isActive ? 'text-purple-600' : 'text-slate-400'}`} />
                   {(item as any).badge > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                         {(item as any).badge}
                      </span>
                   )}
                </div>
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-200">
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3.5 text-red-600 hover:bg-red-50 rounded-xl font-medium transition-colors w-full"
          >
            <LogOut className="w-5 h-5" />
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <header className="hidden md:flex h-16 bg-white border-b border-slate-200 items-center px-8 justify-between sticky top-0 z-10">
           <div className="text-lg font-bold text-slate-800">
              {profile?.storeName || 'Cổng Nhà Cung Cấp'}
           </div>
           <div className="flex items-center gap-4">
              {profile && (
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest border ${
                  profile.verificationStatus === 'verified' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                  profile.verificationStatus === 'rejected' ? 'bg-red-50 border-red-100 text-red-600' :
                  'bg-yellow-50 border-yellow-100 text-yellow-600'
                }`}>
                  {profile.verificationStatus}
                </span>
              )}
              <span className="text-sm font-medium text-slate-600">Xin chào, {user.name}</span>
           </div>
        </header>

        {/* Mobile Status Header if not verified */}
        {!isVerified && profile && (
          <div className="md:hidden bg-yellow-50 border-b border-yellow-100 p-3 text-xs font-medium text-yellow-700 flex items-center justify-center gap-2">
            <AlertTriangle className="w-4 h-4" /> 
            {profile.verificationStatus === 'rejected' ? 'Hồ sơ bị từ chối' : 'Hồ sơ đang chờ duyệt'}
          </div>
        )}

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Routes>
            <Route path="/" element={<SupplierStats />} />
            <Route path="/products" element={<SupplierProducts />} />
            <Route path="/orders" element={<SupplierOrders />} />
            <Route path="/orders/:id" element={<SupplierOrderDetail />} />
            <Route path="/revenue" element={<SupplierRevenue />} />
            <Route path="/payouts" element={<SupplierPayouts />} />
            <Route path="/growth" element={<SupplierGrowth />} />
            <Route path="/notifications" element={<SupplierNotifications />} />
            <Route path="/profile" element={
              <SupplierProfile 
                profile={profile} 
                setProfile={setProfile} 
                isVerified={isVerified}
                fetchProfile={() => {
                  api.get('/supplier/profile').then(res => setProfile(res.data));
                }}
              />
            } />
          </Routes>
        </main>
      </div>

      {/* Bottom Nav for Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-2 z-20 pb-safe">
        {navItems.filter(i => !i.hidden).map(item => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center p-2 rounded-xl relative ${
                isActive ? 'text-purple-600' : 'text-slate-500'
              }`}
            >
              <div className="relative">
                 <Icon className="w-6 h-6 mb-1" />
                 {(item as any).badge > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                       {(item as any).badge}
                    </span>
                 )}
              </div>
              <span className="text-[10px] font-medium">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

