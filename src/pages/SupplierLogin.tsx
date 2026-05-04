import React, { useState } from 'react';
import { useAuth } from '../store/useAuth';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ArrowLeft, Building2 } from 'lucide-react';
import { api } from '../services/api';

export default function SupplierLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const registered = searchParams.get('registered');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      
      if (res.data.user.role !== 'supplier') {
        throw new Error('Tài khoản này không phải là nhà cung cấp');
      }

      login(res.data.token, res.data.user);
      navigate('/supplier');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
           <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors mb-6">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm font-medium">Trở về Trang chủ</span>
           </Link>
           <div className="flex justify-center mb-4 text-purple-500">
             <Building2 className="w-12 h-12" />
           </div>
           <h1 className="text-3xl font-black text-white uppercase tracking-tight">Cổng Nhà Cung Cấp</h1>
           <p className="text-slate-500 mt-2 text-sm">Quản lý sản phẩm & đơn hàng</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-6 shadow-2xl relative overflow-hidden">
          {registered && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm p-4 rounded-xl font-medium text-center relative z-10">
              Đăng ký thành công! Vui lòng chờ Admin duyệt và đăng nhập.
            </div>
          )}
          {error && <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-4 rounded-xl font-medium relative z-10">{error}</div>}
          
          <div className="space-y-4 relative z-10">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                placeholder="Email đăng nhập"
                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-sm text-slate-100 outline-none focus:border-purple-500 transition-all font-mono placeholder:font-sans focus:bg-slate-900"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                placeholder="Mật khẩu"
                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-sm text-slate-100 outline-none focus:border-purple-500 transition-all font-mono placeholder:font-sans focus:bg-slate-900"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-black uppercase py-4 rounded-xl text-xs tracking-widest transition-all shadow-lg shadow-purple-900/20 flex items-center justify-center gap-2"
          >
            {loading ? (
               <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
               'Đăng nhập'
            )}
          </button>
        </form>

        <p className="text-center text-slate-600 text-xs mt-8">
          Chưa có tài khoản NCC?{' '}
          <Link to="/biz/supplier-register" className="text-purple-500 hover:text-purple-400 font-bold">Đăng ký ngay</Link>
        </p>
      </div>
    </div>
  );
}
