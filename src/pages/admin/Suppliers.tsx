import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { 
  Building2, 
  Search, 
  MoreVertical,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  FileText,
  Clock,
  Filter,
  Eye,
  ChevronRight,
  ShieldCheck,
  Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminSuppliers() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  const fetchSuppliers = async () => {
    try {
      const res = await api.get('/admin/suppliers');
      setSuppliers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleVerify = async (id: string, name: string) => {
    if (!confirm(`Xác nhận duyệt nhà cung cấp "${name}"?`)) return;
    try {
      await api.patch(`/admin/suppliers/${id}/verify`);
      fetchSuppliers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleReject = async (id: string, name: string) => {
    const reason = prompt(`Lý do từ chối nhà cung cấp "${name}"?`);
    if (reason === null) return;
    try {
      await api.patch(`/admin/suppliers/${id}/reject`, { reason });
      fetchSuppliers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified': return <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-md text-[10px] font-black uppercase border border-emerald-200"><CheckCircle2 className="w-3 h-3"/> Đã xác duyệt</span>;
      case 'rejected': return <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 px-2.5 py-1 rounded-md text-[10px] font-black uppercase border border-red-200"><XCircle className="w-3 h-3"/> Bị từ chối</span>;
      case 'pending': return <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-600 px-2.5 py-1 rounded-md text-[10px] font-black uppercase border border-amber-200"><Clock className="w-3 h-3"/> Chờ duyệt</span>;
      default: return <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-500 px-2.5 py-1 rounded-md text-[10px] font-black uppercase">Chưa gửi</span>;
    }
  };

  const filteredSuppliers = suppliers.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         s.profile?.storeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         s.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const vStatus = s.profile?.verificationStatus || 'unsubmitted';
    const matchesStatus = statusFilter === 'all' || vStatus === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) return (
     <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Đang tải danh sách nhà cung cấp...</p>
     </div>
  );

  return (
    <div className="p-4 md:p-8 space-y-8 pb-32">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
             <h1 className="text-3xl font-black text-slate-900 tracking-tight font-sans italic uppercase">Quản lý Nhà cung cấp</h1>
             <p className="text-slate-500 text-sm font-medium">Phê duyệt và quản lý hồ sơ đăng ký bán hàng.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
             {['all', 'pending', 'verified', 'rejected'].map(status => (
                <button 
                   key={status}
                   onClick={() => setStatusFilter(status)}
                   className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                      statusFilter === status 
                      ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/20' 
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                   }`}
                >
                   {status === 'all' ? 'Tất cả' : status === 'pending' ? 'Chờ duyệt' : status === 'verified' ? 'Đã duyệt' : 'Từ chối'}
                </button>
             ))}
          </div>
       </div>

       <div className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
          <input 
             type="text"
             placeholder="Tìm kiếm theo tên shop, email, số điện thoại..."
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full bg-white border border-slate-200 rounded-[2rem] py-5 pl-16 pr-6 text-slate-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all shadow-sm"
          />
       </div>

       <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
             <table className="w-full text-left">
                <thead>
                   <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thông tin cửa hàng</th>
                      <th className="px-5 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Liên hệ</th>
                      <th className="px-5 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Trạng thái hồ sơ</th>
                      <th className="px-5 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày đăng ký</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                   {filteredSuppliers.map((s) => (
                      <tr key={s._id} className="hover:bg-slate-50/30 transition-colors group">
                         <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                               <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 text-xl font-black uppercase">
                                  {s.profile?.storeName?.charAt(0) || <Building2 className="w-6 h-6" />}
                               </div>
                               <div>
                                  <p className="text-base font-bold text-slate-900">{s.profile?.storeName || 'Chưa cập nhật'}</p>
                                  <p className="text-xs text-slate-400 font-medium">Tên user: {s.name}</p>
                               </div>
                            </div>
                         </td>
                         <td className="px-5 py-6">
                            <div className="space-y-1">
                               <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {s.email}
                               </div>
                               <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {s.phone}
                               </div>
                            </div>
                         </td>
                         <td className="px-5 py-6 text-center">
                            {getStatusBadge(s.profile?.verificationStatus)}
                         </td>
                         <td className="px-5 py-6">
                            <p className="text-xs font-bold text-slate-600">{new Date(s.createdAt).toLocaleDateString('vi-VN')}</p>
                            <p className="text-[10px] text-slate-400 uppercase font-black">{new Date(s.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</p>
                         </td>
                         <td className="px-8 py-6 text-right">
                            <div className="flex items-center justify-end gap-3 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all">
                               {s.profile?.verificationStatus === 'pending' && (
                                  <>
                                     <button 
                                        onClick={() => handleVerify(s._id, s.profile?.storeName || s.name)}
                                        className="p-3 bg-emerald-100 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                                        title="Duyệt"
                                     >
                                        <ShieldCheck className="w-4 h-4" />
                                     </button>
                                     <button 
                                        onClick={() => handleReject(s._id, s.profile?.storeName || s.name)}
                                        className="p-3 bg-red-100 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                                        title="Từ chối"
                                     >
                                        <XCircle className="w-4 h-4" />
                                     </button>
                                  </>
                               )}
                               <Link 
                                  to={`/admin/suppliers/${s._id}`}
                                  className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                  title="Xem chi tiết"
                               >
                                  <Eye className="w-4 h-4" />
                               </Link>
                            </div>
                         </td>
                      </tr>
                   ))}
                   
                   {filteredSuppliers.length === 0 && (
                      <tr>
                         <td colSpan={5} className="px-8 py-20 text-center">
                            <div className="inline-flex p-6 bg-slate-50 text-slate-300 rounded-[2rem] border-2 border-dashed border-slate-100 mb-4">
                               <Search className="w-10 h-10" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">Không tìm thấy nhà cung cấp nào</h3>
                            <p className="text-sm text-slate-400 max-w-xs mx-auto">Thử đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái để xem thêm dữ liệu.</p>
                         </td>
                      </tr>
                   )}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );
}
