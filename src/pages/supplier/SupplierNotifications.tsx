import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { 
  Bell, CheckCircle2, ShoppingBag, Truck, CreditCard, 
  Trash2, ChevronRight, Package, UserCheck, XCircle,
  AlertCircle, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SupplierNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = () => {
    setLoading(true);
    api.get('/supplier/notifications')
      .then(res => setNotifications(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const markRead = (id: string) => {
    api.patch(`/supplier/notifications/${id}/read`)
      .then(() => {
        setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
      })
      .catch(err => console.error(err));
  };

  const markAllRead = () => {
    api.patch('/supplier/notifications/read-all')
      .then(() => {
        setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      })
      .catch(err => console.error(err));
  };

  const handleNotifClick = (notif: any) => {
    if (!notif.isRead) markRead(notif._id);
    if (notif.targetUrl) navigate(notif.targetUrl);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'supplier_new_order': return <ShoppingBag className="w-5 h-5" />;
      case 'supplier_order_updated': return <Truck className="w-5 h-5" />;
      case 'supplier_payout_paid': return <CreditCard className="w-5 h-5" />;
      case 'supplier_verified': return <UserCheck className="w-5 h-5" />;
      case 'supplier_rejected': return <XCircle className="w-5 h-5" />;
      case 'supplier_product_approved': return <Package className="w-5 h-5" />;
      case 'supplier_product_rejected': return <AlertCircle className="w-5 h-5" />;
      default: return <Bell className="w-5 h-5" />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'supplier_new_order': return 'bg-purple-100 text-purple-600';
      case 'supplier_payout_paid': return 'bg-emerald-100 text-emerald-600';
      case 'supplier_verified': return 'bg-blue-100 text-blue-600';
      case 'supplier_rejected': return 'bg-red-100 text-red-600';
      case 'supplier_product_approved': return 'bg-amber-100 text-amber-600';
      default: return 'bg-slate-100 text-slate-500';
    }
  };

  if (loading && notifications.length === 0) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium">Đang tải thông báo...</p>
    </div>
  );

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-slate-800 tracking-tight font-sans italic">Thông báo</h1>
          <p className="text-slate-500 text-sm font-medium">Bạn có {unreadCount} thông báo chưa đọc.</p>
        </div>
        
        {unreadCount > 0 && (
          <button 
            onClick={markAllRead}
            className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" /> Đánh dấu đã đọc hết
          </button>
        )}
      </div>

      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {notifications.map((notif) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={notif._id}
              onClick={() => handleNotifClick(notif)}
              className={`group relative overflow-hidden bg-white border rounded-[2rem] p-6 shadow-sm transition-all cursor-pointer hover:shadow-md ${
                notif.isRead ? 'border-slate-100 opacity-70' : 'border-purple-200 shadow-purple-500/5 ring-1 ring-purple-100'
              }`}
            >
              {!notif.isRead && (
                <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full -mr-10 -mt-10"></div>
              )}
              
              <div className="relative flex gap-5">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${getColor(notif.type)}`}>
                  {getIcon(notif.type)}
                </div>
                
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-base font-bold tracking-tight ${notif.isRead ? 'text-slate-700' : 'text-slate-900'}`}>{notif.title}</h3>
                    {!notif.isRead && (
                       <span className="w-2 h-2 bg-purple-600 rounded-full"></span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed font-medium">{notif.message}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                       {new Date(notif.createdAt).toLocaleDateString('vi-VN')} {new Date(notif.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {notif.targetUrl && (
                       <span className="flex items-center gap-1 text-[10px] font-black text-purple-600 uppercase tracking-widest group-hover:translate-x-1 transition-transform">
                          Xem chi tiết <ArrowRight className="w-3 h-3" />
                       </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {notifications.length === 0 && (
          <div className="py-24 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100">
            <div className="inline-flex p-6 bg-slate-50 text-slate-300 rounded-full mb-4">
              <Bell className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Hộp thư rỗng</h3>
            <p className="text-sm text-slate-400 max-w-xs mx-auto">Bạn chưa có thông báo nào. Mọi hoạt động về đơn hàng và sản phẩm sẽ xuất hiện ở đây.</p>
          </div>
        )}
      </div>
    </div>
  );
}
