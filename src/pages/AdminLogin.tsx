import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/useAuth';
import { api } from '../services/api';
import { ShieldAlert } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const login = useAuth((state) => state.login);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const res = await api.post('/auth/login', { email, password });
      
      if (res.data.user.role !== 'admin') {
        setError('Truy cập bị từ chối. Bạn không có quyền Administrator.');
        return;
      }
      
      login(res.data.token, res.data.user);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-500 via-orange-500 to-red-500"></div>
          
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-red-500/10 border border-red-500/20 rounded-xl mb-4">
              <ShieldAlert className="w-6 h-6 text-red-500" />
            </div>
            <h1 className="text-xl font-bold text-white uppercase tracking-widest">Admin Portal</h1>
            <p className="text-xs text-slate-500 mt-2 font-mono">Restricted Access Data Center</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs text-center font-mono">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Admin Identity</label>
              <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-red-500/50 transition-colors font-mono text-sm"
                placeholder="admin@sys.local"
                required
              />
            </div>
            <div>
              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Security Key</label>
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-red-500/50 transition-colors font-mono text-sm"
                placeholder="••••••••"
                required
              />
            </div>
            
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold uppercase tracking-widest text-xs py-3.5 rounded-lg transition-all mt-6"
            >
              {loading ? 'Authenticating...' : 'Authorize Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
