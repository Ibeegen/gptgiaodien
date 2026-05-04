import React, { useEffect } from 'react';
import { Outlet, Navigate, NavLink } from 'react-router-dom';
import { Home, Package, MessageSquare, User, CreditCard } from 'lucide-react';
import { useAuth } from '../store/useAuth';
import PendingApproval from '../pages/agent/PendingApproval';
import { api } from '../services/api';

export default function AgentLayout() {
  const { user, token, login } = useAuth();

  useEffect(() => {
    if (user?.id && token) {
      api.get('/auth/me')
        .then(res => {
          const fetchedUser = res.data;
          login(token, {
            id: fetchedUser._id,
            name: fetchedUser.name,
            role: fetchedUser.role,
            status: fetchedUser.status,
            referrerId: fetchedUser.referrerId,
            rejectedReason: fetchedUser.rejectedReason
          });
        })
        .catch(console.error);
    }
  }, []);

  if (!user || user.role !== 'agent') {
    return <Navigate to="/biz/login" replace />;
  }

  if (user.status === 'pending_approval' || user.status === 'rejected') {
    return <PendingApproval />;
  }

  const navItems = [
    { icon: Home, label: 'Trang chủ', path: '/agent' },
    { icon: Package, label: 'Sản phẩm', path: '/agent/products' },
    { icon: CreditCard, label: 'Hoa hồng', path: '/agent/commissions' },
    { icon: MessageSquare, label: 'Chat', path: '/agent/chat' },
    { icon: User, label: 'Cá nhân', path: '/agent/profile' },
  ];

  return (
    <div className="min-h-screen bg-[--color-bg-base] text-slate-900 flex flex-col font-sans">
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>
      
      <nav className="fixed bottom-0 w-full h-16 bg-white border-t border-[--color-border] flex items-center justify-around px-2 z-50 card-shadow">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/agent'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 p-2 transition-colors ${
                isActive ? 'text-black' : 'text-[#9CA3AF]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-5 h-5 ${isActive ? 'text-[--color-primary]' : ''}`} />
                <span className="text-[10px] font-bold">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
