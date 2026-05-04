import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ArrowLeft,
  CreditCard,
  FileText,
  Package,
  ExternalLink,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminSupplierDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [supplier, setSupplier] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [supplierRes, productsRes] = await Promise.all([
        api.get(`/admin/suppliers/${id}`),
        api.get(`/products?supplierUserId=${id}`)
      ]);
      setSupplier(supplierRes.data);
      setProducts(productsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!confirm(`Xác nhận duyệt nhà cung cấp "${supplier.profile?.storeName || supplier.name}"?`)) return;
    try {
      await api.patch(`/admin/suppliers/${id}/verify`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleReject = async () => {
    if (!rejectReason) return alert('Vui lòng nhập lý do từ chối');
    if (!confirm(`Xác nhận từ chối nhà cung cấp này?`)) return;
    try {
      await api.patch(`/admin/suppliers/${id}/reject`, { reason: rejectReason });
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  if (loading) return (
     <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Đang tải chi tiết nhà cung cấp...</p>
     </div>
  );

  if (!supplier) return <div className="p-20 text-center text-slate-500">Không tìm thấy thông tin nhà cung cấp.</div>;

  const profile = supplier.profile || {};
  const isPending = profile.verificationStatus === 'pending';

  return (
    <div className="p-4 md:p-8 space-y-8 pb-32">
       <div className="flex items-center gap-4">
          <button 
             onClick={() => navigate('/admin/suppliers')}
             className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm"
          >
             <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
             <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase italic">Chi tiết Nhà cung cấp</h1>
             <p className="text-slate-500 text-sm font-medium">Xem hồ sơ và lịch sử hoạt động của shop.</p>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Basic Info */}
          <div className="lg:col-span-1 space-y-8">
             <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm space-y-6">
                <div className="flex flex-col items-center text-center space-y-4">
                   <div className="w-24 h-24 bg-slate-100 rounded-[2rem] flex items-center justify-center text-slate-400 text-3xl font-black uppercase overflow-hidden border-2 border-slate-50 shadow-inner">
                      {profile.logo ? (
                        <img src={profile.logo} alt="" className="w-full h-full object-cover" />
                      ) : (
                        profile.storeName?.charAt(0) || <Building2 className="w-10 h-10" />
                      )}
                   </div>
                   <div>
                      <h2 className="text-xl font-bold text-slate-900">{profile.storeName || 'Chưa đặt tên shop'}</h2>
                      <p className="text-sm text-slate-400 font-medium">{profile.storeSlogan || 'Slogan chưa cập nhật'}</p>
                   </div>
                   
                   <div className="flex items-center gap-2">
                      {profile.verificationStatus === 'verified' && <span className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full text-[10px] font-black uppercase border border-emerald-100 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Đã xác thực</span>}
                      {profile.verificationStatus === 'pending' && <span className="bg-amber-50 text-amber-600 px-3 py-1.5 rounded-full text-[10px] font-black uppercase border border-amber-100 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Chờ phê duyệt</span>}
                      {profile.verificationStatus === 'rejected' && <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-[10px] font-black uppercase border border-red-100 flex items-center gap-1.5"><XCircle className="w-3.5 h-3.5" /> Bị từ chối</span>}
                   </div>
                </div>

                <div className="pt-6 border-t border-slate-50 space-y-4">
                   <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thông tin liên hệ</h3>
                   <div className="space-y-4">
                      <div className="flex items-start gap-4">
                         <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <Mail className="w-5 h-5" />
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</p>
                            <p className="text-sm font-bold text-slate-700">{supplier.email}</p>
                         </div>
                      </div>
                      <div className="flex items-start gap-4">
                         <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                            <Phone className="w-5 h-5" />
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Điện thoại</p>
                            <p className="text-sm font-bold text-slate-700">{supplier.phone}</p>
                         </div>
                      </div>
                      <div className="flex items-start gap-4">
                         <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                            <MapPin className="w-5 h-5" />
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Địa chỉ kho</p>
                            <p className="text-sm font-bold text-slate-700">{profile.businessAddress || 'Chưa cập nhật'}</p>
                         </div>
                      </div>
                   </div>
                </div>
             </div>

             {isPending && (
                <div className="bg-white border border-orange-100 rounded-[2.5rem] p-8 shadow-sm space-y-4 ring-1 ring-orange-50">
                   <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-orange-500" /> Phê duyệt hồ sơ
                   </h3>
                   <p className="text-xs text-slate-500 font-medium">Nhà cung cấp đã gửi hồ sơ và đang chờ bạn xem xét.</p>
                   
                   <div className="space-y-4 pt-2">
                      <textarea 
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Lý do từ chối (nếu có)..."
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm outline-none focus:bg-white focus:border-orange-500 transition-all resize-none h-24"
                      />
                      <div className="grid grid-cols-2 gap-3">
                         <button 
                           onClick={handleReject}
                           className="py-4 rounded-2xl bg-red-50 text-red-600 text-xs font-black uppercase tracking-widest border border-red-100 hover:bg-red-600 hover:text-white transition-all shadow-sm"
                         >
                            Từ chối
                         </button>
                         <button 
                           onClick={handleVerify}
                           className="py-4 rounded-2xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest shadow-lg shadow-slate-900/20 hover:scale-[1.02] transition-all"
                         >
                            Duyệt hồ sơ
                         </button>
                      </div>
                   </div>
                </div>
             )}

             {profile.verificationStatus === 'rejected' && profile.rejectionReason && (
                <div className="bg-red-50 border border-red-100 rounded-[2.5rem] p-8 shadow-sm space-y-2">
                   <h3 className="text-sm font-bold text-red-900 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" /> Lý do từ chối
                   </h3>
                   <p className="text-sm text-red-700 italic font-medium leading-relaxed">"{profile.rejectionReason}"</p>
                </div>
             )}
          </div>

          {/* Right Column: Other Info & Products */}
          <div className="lg:col-span-2 space-y-8">
             <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                         <FileText className="w-4 h-4" /> Thông tin pháp lý
                      </h3>
                      <div className="bg-slate-50 rounded-2xl p-5 space-y-3">
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">Mã số thuế:</span>
                            <span className="font-bold text-slate-800">{profile.taxCode || 'N/A'}</span>
                         </div>
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">Người đại diện:</span>
                            <span className="font-bold text-slate-800">{profile.legalRepresentative || 'N/A'}</span>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                         <CreditCard className="w-4 h-4" /> Tài khoản thanh toán
                      </h3>
                      <div className="bg-slate-50 rounded-2xl p-5 space-y-3 border border-slate-100">
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">Ngân hàng:</span>
                            <span className="font-bold text-slate-800">{profile.bankInfo?.bankName || 'N/A'}</span>
                         </div>
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">Số tài khoản:</span>
                            <span className="font-bold text-slate-800 font-mono">{profile.bankInfo?.accountNumber || 'N/A'}</span>
                         </div>
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">Chủ tài khoản:</span>
                            <span className="font-bold text-slate-800 uppercase">{profile.bankInfo?.accountHolder || 'N/A'}</span>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="space-y-6 pt-6 border-t border-slate-50">
                   <div className="flex items-center justify-between">
                      <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                         <Package className="w-4 h-4" /> Danh sách sản phẩm ({products.length})
                      </h3>
                      <Link to="/admin/supplier-products" className="text-[10px] font-black text-orange-600 uppercase tracking-widest hover:underline flex items-center gap-1">
                         Xem tất cả <ExternalLink className="w-3 h-3" />
                      </Link>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {products.slice(0, 4).map((p: any) => (
                         <div key={p._id} className="flex gap-4 p-4 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-all group">
                            <div className="w-16 h-16 bg-slate-100 rounded-xl overflow-hidden shrink-0 border border-slate-50 group-hover:scale-105 transition-transform">
                               {p.images?.[0] ? <img src={p.images[0]} alt="" className="w-full h-full object-cover" /> : <Package className="w-6 h-6 text-slate-300 m-auto mt-5" />}
                            </div>
                            <div className="flex-1 min-w-0">
                               <h4 className="text-sm font-bold text-slate-800 truncate">{p.name}</h4>
                               <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest mt-1">{p.retailPrice?.toLocaleString()}₫</p>
                               <div className="flex items-center gap-2 mt-2">
                                  {p.approvalStatus === 'active' ? (
                                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                                  ) : (
                                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
                                  )}
                                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                     {p.approvalStatus === 'active' ? 'Đang bán' : 'Chờ duyệt'}
                                  </span>
                               </div>
                            </div>
                         </div>
                      ))}
                      {products.length === 0 && (
                         <div className="col-span-full py-10 text-center bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-100">
                            <p className="text-slate-400 text-sm font-medium italic">Chưa có sản phẩm nào được tải lên.</p>
                         </div>
                      )}
                   </div>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
}
