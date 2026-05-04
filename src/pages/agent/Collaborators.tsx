import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Users, Search, Mail, Phone, Calendar, ArrowUpRight, CheckCircle2, XCircle } from 'lucide-react';

interface Collaborator {
  _id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  createdAt: string;
  rejectedReason?: string;
}

export default function AgentCollaborators() {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchCollaborators();
  }, []);

  const fetchCollaborators = () => {
    setLoading(true);
    api.get('/auth/collaborators')
      .then(res => setCollaborators(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    let rejectedReason = '';
    if (newStatus === 'rejected') {
      const reason = window.prompt("Nhập lý do từ chối (tùy chọn):");
      if (reason === null) return; // User cancelled
      rejectedReason = reason;
    }

    try {
      setActionLoading(id);
      await api.put(`/auth/collaborators/${id}/status`, { status: newStatus, rejectedReason });
      fetchCollaborators();
    } catch (error) {
      console.error('Error updating status', error);
      alert('Có lỗi xảy ra, vui lòng thử lại');
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = collaborators.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  if (loading && collaborators.length === 0) return <div className="p-8 text-center text-[--color-text-secondary]">Đang tải...</div>;

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'active':
        return <span className="bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-emerald-100">Hoạt động</span>;
      case 'pending_approval':
        return <span className="bg-yellow-50 text-yellow-600 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-yellow-100">Chờ duyệt</span>;
      case 'rejected':
        return <span className="bg-red-50 text-red-600 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-red-100">Từ chối</span>;
      default:
        return <span className="bg-gray-100 text-gray-600 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full">{status}</span>;
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-4xl mx-auto pb-24 bg-[--color-bg-base] min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-black text-[--color-text-main] uppercase tracking-tight">Cộng tác viên</h1>
           <p className="text-[10px] text-[--color-text-secondary] font-bold uppercase tracking-widest mt-1">Yêu cầu đăng ký & Mạng lưới CTV</p>
        </div>
        <div className="relative">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
           <input 
             type="text" 
             placeholder="Tìm kiếm..."
             value={searchTerm}
             onChange={e => setSearchTerm(e.target.value)}
             className="bg-white border border-[--color-border] text-sm text-[--color-text-main] pl-10 pr-4 py-2.5 rounded-xl outline-none focus:border-[--color-primary] transition-all w-full md:w-64 card-shadow"
           />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
         {filtered.map(c => (
           <div key={c._id} className="bg-white border border-[--color-border] p-5 rounded-2xl group hover:border-[--color-primary] transition-all relative overflow-hidden card-shadow">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-[--color-primary-light] rounded-full blur-2xl group-hover:scale-150 transition-transform opacity-30"></div>
              
              <div className="flex items-start justify-between mb-4 relative z-10">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[--color-primary-light] rounded-xl flex items-center justify-center text-orange-600 border border-orange-100">
                       <Users className="w-5 h-5" />
                    </div>
                    <div>
                       <h3 className="text-sm font-black text-[--color-text-main] uppercase tracking-tight">{c.name}</h3>
                       <div className="mt-0.5">
                         {getStatusBadge(c.status)}
                       </div>
                    </div>
                 </div>
              </div>

              <div className="space-y-2.5 relative z-10 mb-4 bg-gray-50 border border-gray-100 p-3 rounded-xl">
                 <div className="flex items-center gap-3 text-[--color-text-secondary]">
                    <Mail className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium">{c.email}</span>
                 </div>
                 <div className="flex items-center gap-3 text-[--color-text-secondary]">
                    <Phone className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium">{c.phone}</span>
                 </div>
                 <div className="flex items-center gap-3 text-gray-500 pt-2 border-t border-gray-200/60 mt-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold tracking-tight">Đăng ký: {new Date(c.createdAt).toLocaleDateString()}</span>
                 </div>
              </div>

              {c.status === 'pending_approval' && (
                <div className="flex gap-2 relative z-10 pt-2 border-t border-[--color-border]">
                  <button 
                    onClick={() => handleUpdateStatus(c._id, 'active')}
                    disabled={actionLoading === c._id}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg text-[10px] uppercase tracking-widest flex items-center justify-center gap-1 transition-colors"
                  >
                    {actionLoading === c._id ? '...' : <><CheckCircle2 className="w-3.5 h-3.5" /> Xác nhận</>}
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(c._id, 'rejected')}
                    disabled={actionLoading === c._id}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 font-bold py-2 rounded-lg text-[10px] uppercase tracking-widest flex items-center justify-center gap-1 transition-colors"
                  >
                    {actionLoading === c._id ? '...' : <><XCircle className="w-3.5 h-3.5" /> Từ chối</>}
                  </button>
                </div>
              )}

              {c.status === 'rejected' && c.rejectedReason && (
                <div className="relative z-10 mt-2 text-[10px] text-red-500 font-medium italic bg-red-50 p-2 rounded-lg">
                  Lý do: {c.rejectedReason}
                </div>
              )}
           </div>
         ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 bg-white border border-dashed border-[--color-border] rounded-2xl">
           <div className="w-16 h-16 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center text-[--color-text-secondary] mx-auto mb-4">
              <Users className="w-8 h-8" />
           </div>
           <p className="text-sm text-[--color-text-secondary] font-bold uppercase tracking-widest">Không có dữ liệu</p>
        </div>
      )}
    </div>
  );
}
