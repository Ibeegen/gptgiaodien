import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Package, ShoppingCart, DollarSign, Clock, CheckCircle, TrendingUp, Wallet } from 'lucide-react';

export default function SupplierStats() {
  const [stats, setStats] = useState({ 
    totalProducts: 0, 
    activeProducts: 0,
    pendingProducts: 0,
    newOrders: 0,
    processingOrders: 0,
    monthlyRevenue: 0,
    pendingPayout: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Calling real endpoint if it exists, but mapping to new format for safety
    api.get('/supplier-portal/stats')
      .then(res => {
         const data = res.data;
         setStats({
           totalProducts: data.totalProducts || 0,
           activeProducts: data.activeProducts || 0,
           pendingProducts: data.pendingProducts || 0,
           newOrders: data.pendingOrders || 0,
           processingOrders: data.processingOrders || 0,
           monthlyRevenue: data.totalRevenue || 0,
           pendingPayout: data.pendingPayout || 0
         });
      })
      .catch(() => {
         // Silently keep default zeros if error
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Đang tải...</div>;

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <h1 className="text-2xl font-black text-slate-800 tracking-tight">Tổng Quan</h1>
      
      {/* Products Section */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500">Kho hàng</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl">
                <Package className="w-6 h-6" />
             </div>
             <div>
               <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Tổng sản phẩm</p>
               <p className="text-2xl font-black text-slate-900">{stats.totalProducts}</p>
             </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                <CheckCircle className="w-6 h-6" />
             </div>
             <div>
               <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Đang bán</p>
               <p className="text-2xl font-black text-slate-900">{stats.activeProducts}</p>
             </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="p-4 bg-yellow-50 text-yellow-600 rounded-2xl">
                <Clock className="w-6 h-6" />
             </div>
             <div>
               <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Chờ duyệt</p>
               <p className="text-2xl font-black text-slate-900">{stats.pendingProducts}</p>
             </div>
          </div>
        </div>
      </div>

      {/* Orders Section */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500">Đơn hàng</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="p-4 bg-orange-50 text-orange-600 rounded-2xl">
                <ShoppingCart className="w-6 h-6" />
             </div>
             <div>
               <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Đơn mới</p>
               <p className="text-2xl font-black text-slate-900">{stats.newOrders}</p>
             </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
                <Package className="w-6 h-6" />
             </div>
             <div>
               <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Đang xử lý</p>
               <p className="text-2xl font-black text-slate-900">{stats.processingOrders}</p>
             </div>
          </div>
        </div>
      </div>

      {/* Revenue Section */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500">Tài chính</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                <TrendingUp className="w-6 h-6" />
             </div>
             <div>
               <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Doanh thu tháng này</p>
               <p className="text-2xl font-black text-slate-900">{stats.monthlyRevenue.toLocaleString()}đ</p>
             </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                <Wallet className="w-6 h-6" />
             </div>
             <div>
               <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Chờ đối soát</p>
               <p className="text-2xl font-black text-slate-900">{stats.pendingPayout.toLocaleString()}đ</p>
             </div>
          </div>
        </div>
      </div>

    </div>
  );
}
