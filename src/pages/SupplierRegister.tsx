import React, { useState } from 'react';
import { useAuth } from '../store/useAuth';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { ArrowLeft, User as UserIcon, Lock, Mail, Phone, Building2 } from 'lucide-react';

export default function SupplierRegister() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      return setError('Mật khẩu xác nhận không khớp');
    }

    setLoading(true);
    try {
      await api.post('/auth/supplier-register', formData);
      navigate('/biz/supplier-login?registered=true');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng ký thất bại');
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
           <h1 className="text-3xl font-black text-white uppercase tracking-tight">Đăng ký Nhà Cung Cấp</h1>
           <p className="text-slate-500 mt-2 text-sm">Trở thành đối tác cung cấp sản phẩm</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-4 shadow-2xl relative overflow-hidden">
          {error && <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-4 rounded-xl font-medium">{error}</div>}
          
          <div className="space-y-4 relative z-10">
             <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Tên nhà cung cấp / Công ty"
                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-sm text-slate-100 outline-none focus:border-purple-500 transition-all cursor-text focus:bg-slate-900"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                placeholder="Email liên hệ"
                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-sm text-slate-100 outline-none focus:border-purple-500 transition-all font-mono placeholder:font-sans focus:bg-slate-900"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="tel"
                placeholder="Số điện thoại"
                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-sm text-slate-100 outline-none focus:border-purple-500 transition-all font-mono placeholder:font-sans focus:bg-slate-900"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                placeholder="Mật khẩu"
                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-sm text-slate-100 outline-none focus:border-purple-500 transition-all font-mono placeholder:font-sans focus:bg-slate-900"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                placeholder="Xác nhận mật khẩu"
                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-sm text-slate-100 outline-none focus:border-purple-500 transition-all font-mono placeholder:font-sans focus:bg-slate-900"
                value={formData.confirmPassword}
                onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-black uppercase py-4 rounded-xl text-xs tracking-widest transition-all shadow-lg shadow-purple-900/20 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
               <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
               'Đăng ký NCC'
            )}
          </button>
        </form>

        <p className="text-center text-slate-600 text-xs">
          Bạn đã có tài khoản NCC?{' '}
          <Link to="/biz/supplier-login" className="text-purple-500 hover:text-purple-400 font-bold">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
