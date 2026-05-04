import React, { useEffect, useState } from 'react';
import { useAuth } from '../../store/useAuth';
import { Clock, ShieldAlert, LogOut, ArrowRight, User as UserIcon, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';

export default function PendingApproval() {
  const { user, token, login, logout } = useAuth();
  const [referrer, setReferrer] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user?.referrerId) {
      api.get(`/auth/agent/${user.referrerId}`).then(res => {
        setReferrer(res.data);
      }).catch(console.error);
    }
  }, [user]);

  const handleRefresh = async () => {
    if (!token) return;
    setRefreshing(true);
    try {
      const res = await api.get('/auth/me');
      const fetchedUser = res.data;
      login(token, {
        id: fetchedUser._id,
        name: fetchedUser.name,
        role: fetchedUser.role,
        status: fetchedUser.status,
        referrerId: fetchedUser.referrerId,
        rejectedReason: fetchedUser.rejectedReason
      });
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  const isRejected = user?.status === 'rejected';

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          {isRejected ? (
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-500 via-rose-500 to-red-500"></div>
          ) : (
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-500"></div>
          )}

          <div className="text-center mb-8">
            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 ${isRejected ? 'bg-red-500/10 border border-red-500/20' : 'bg-yellow-500/10 border border-yellow-500/20'}`}>
              {isRejected ? (
                <ShieldAlert className="w-8 h-8 text-red-500" />
              ) : (
                <Clock className="w-8 h-8 text-yellow-500" />
              )}
            </div>
            <h1 className="text-xl font-black text-white uppercase tracking-tight">
              {isRejected ? 'Tài khoản bị từ chối' : 'Chờ xác nhận'}
            </h1>
            <p className="text-sm text-slate-400 mt-2 mb-4">
              {isRejected 
                ? 'Yêu cầu đăng ký của bạn đã bị từ chối.'
                : 'Tài khoản của bạn đang chờ đại lý xác nhận để kích hoạt.'}
            </p>
            {!isRejected && (
              <button 
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                Tải lại trạng thái
              </button>
            )}
          </div>

          {!isRejected && referrer && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 mb-8">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Thông tin Đại lý giới thiệu</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/20 rounded-full flex items-center justify-center">
                  <UserIcon className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-200">{referrer.name}</p>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{referrer.phone}</p>
                </div>
              </div>
              <a 
                href={`https://zalo.me/${referrer.phone}`} 
                target="_blank" 
                rel="noreferrer"
                className="mt-4 w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-lg text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
              >
                Liên hệ Zalo
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          )}

          {isRejected && user?.rejectedReason && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-8 text-center">
              <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-2">Lý do từ chối</p>
              <p className="text-sm text-red-300 italic">{user.rejectedReason}</p>
            </div>
          )}

          <button 
            onClick={logout}
            className="w-full bg-transparent hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold uppercase tracking-widest text-xs py-4 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  );
}
