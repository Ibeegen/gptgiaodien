import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { 
  Users, 
  Link as LinkIcon, 
  TrendingUp, 
  DollarSign, 
  CreditCard, 
  Copy, 
  Check, 
  Search, 
  Calendar, 
  ArrowUpRight, 
  PieChart,
  Wallet,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';

type Tab = 'link' | 'fund' | 'network' | 'commissions' | 'payouts';

interface GrowthStats {
  balance: number;
  totalEarned: number;
  totalSpent: number;
  referralCode: string;
  estimatedFund: number;
  effectivePoints: number;
  totalGrowthFundPool: number;
  totalSystemPoints: number;
  isEligible: boolean;
}

interface NetworkAgent {
  _id: string;
  name: string;
  phone: string;
  email: string;
  createdAt: string;
  status: string;
  orderCount: number;
  totalRevenue: number;
  commissionGenerated: number;
  totalPoints: number;
}

interface CommissionLog {
  _id: string;
  agentId: { name: string };
  orderId: { orderNumber: string; status: string };
  amount: number;
  type: string;
  status: string;
  createdAt: string;
  note?: string;
}

export default function SupplierGrowth() {
  const [activeTab, setActiveTab] = useState<Tab>('link');
  const [stats, setStats] = useState<GrowthStats | null>(null);
  const [network, setNetwork] = useState<NetworkAgent[]>([]);
  const [commissions, setCommissions] = useState<CommissionLog[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'link' || activeTab === 'fund') {
        const res = await api.get('/supplier/growth/stats');
        setStats(res.data);
      } else if (activeTab === 'network') {
        const res = await api.get('/supplier/growth/network');
        setNetwork(res.data);
      } else if (activeTab === 'commissions') {
        const res = await api.get('/supplier/growth/commissions');
        setCommissions(res.data);
      } else if (activeTab === 'payouts') {
        const res = await api.get('/supplier/growth/reconciliations');
        setPayouts(res.data);
      }
    } catch (error) {
      console.error('Error fetching growth data:', error);
      toast.error('Lỗi khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (!stats?.referralCode) {
      handleSetupCode();
      return;
    }
    const link = `${window.location.origin}/register?supplierCode=${stats.referralCode}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success('Đã sao chép link giới thiệu');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSetupCode = async () => {
    try {
      const res = await api.post('/supplier/growth/setup');
      setStats(prev => prev ? { ...prev, referralCode: res.data.referralCode } : null);
      toast.success('Đã tạo mã giới thiệu mới');
    } catch (error) {
      toast.error('Lỗi khi tạo mã giới thiệu');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const tabs = [
    { id: 'link', name: 'Link phát triển', icon: LinkIcon },
    { id: 'fund', name: 'Quỹ tăng trưởng', icon: Wallet },
    { id: 'network', name: 'Danh sách đại lý', icon: Users },
    { id: 'commissions', name: 'Hoa hồng', icon: DollarSign },
    { id: 'payouts', name: 'Đối soát', icon: CreditCard },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Phát triển kinh doanh</h1>
           <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Mở rộng mạng lưới đại lý & CTV của bạn</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto bg-white p-1.5 rounded-2xl border border-slate-200 hide-scrollbar shadow-sm">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' 
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.name}
          </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center h-64">
             <div className="w-8 h-8 border-4 border-purple-100 border-t-purple-600 rounded-full animate-spin"></div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
             <motion.div
               key={activeTab}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               transition={{ duration: 0.2 }}
             >
                {activeTab === 'link' && (
                  <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 md:p-12 text-center card-shadow overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-500"></div>
                    <div className="w-20 h-20 bg-purple-50 text-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                       <LinkIcon className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 mb-2 uppercase tracking-tight">Mời Đại lý gia nhập mạng lưới</h2>
                    <p className="text-slate-500 max-w-md mx-auto mb-10 text-sm font-medium">Chia sẻ liên kết này cho các Đại lý/CTV tiềm năng. Mỗi khi họ phát sinh đơn hàng, bạn sẽ nhận được phần thưởng từ quỹ tăng trưởng.</p>
                    
                    <div className="max-w-xl mx-auto bg-slate-50 border-2 border-dashed border-slate-200 p-4 rounded-2xl flex flex-col md:flex-row items-center gap-4">
                       <div className="flex-1 font-mono text-sm text-slate-600 break-all bg-white px-4 py-3 rounded-xl border border-slate-100 w-full text-left">
                          {window.location.origin}/register?supplierCode={stats?.referralCode || '...'}
                       </div>
                       <button 
                         onClick={handleCopyLink}
                         className="bg-purple-600 hover:bg-purple-500 text-white px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-xs flex items-center gap-2 transition-all shadow-lg shadow-purple-200 active:scale-95 w-full md:w-auto justify-center"
                       >
                          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                          {copied ? 'Đã copy' : 'Copy link'}
                       </button>
                    </div>

                    {!stats?.referralCode && (
                       <button 
                         onClick={handleSetupCode}
                         className="mt-6 text-purple-600 font-bold text-xs uppercase tracking-widest hover:underline"
                       >
                         Chưa có mã? Khởi tạo ngay
                       </button>
                    )}

                    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                       <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-blue-600 mb-4">
                             <TrendingUp className="w-6 h-6" />
                          </div>
                          <h4 className="font-black text-slate-800 text-xs uppercase tracking-widest mb-1">Mở rộng quy mô</h4>
                          <p className="text-[10px] text-slate-500 leading-relaxed font-medium">Càng nhiều Đại lý, thương hiệu của bạn càng được quảng bá rộng rãi.</p>
                       </div>
                       <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-emerald-600 mb-4">
                             <DollarSign className="w-6 h-6" />
                          </div>
                          <h4 className="font-black text-slate-800 text-xs uppercase tracking-widest mb-1">Thu nhập thụ động</h4>
                          <p className="text-[10px] text-slate-500 leading-relaxed font-medium">Nhận hoa hồng quản lý dựa trên doanh số của các Đại lý cấp dưới.</p>
                       </div>
                       <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-orange-600 mb-4">
                             <Users className="w-6 h-6" />
                          </div>
                          <h4 className="font-black text-slate-800 text-xs uppercase tracking-widest mb-1">Hợp tác bền vững</h4>
                          <p className="text-[10px] text-slate-500 leading-relaxed font-medium">Xây dựng cộng đồng bán hàng cùng phát triển với Ibeedrop.</p>
                       </div>
                    </div>
                  </div>
                )}

                {activeTab === 'fund' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                       <div className="bg-white p-6 rounded-[2rem] border border-slate-200 card-shadow">
                          <div className="flex items-center gap-3 mb-4">
                             <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                                <Wallet className="w-6 h-6" />
                             </div>
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Quỹ hiện tại</span>
                          </div>
                          <p className="text-2xl font-black text-slate-800 tracking-tight">{formatCurrency(stats?.balance || 0)}</p>
                       </div>
                       <div className="bg-white p-6 rounded-[2rem] border border-slate-200 card-shadow">
                          <div className="flex items-center gap-3 mb-4">
                             <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                                <PieChart className="w-6 h-6" />
                             </div>
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Ước tính tháng này</span>
                          </div>
                          <p className="text-2xl font-black text-emerald-600 tracking-tight">{formatCurrency(stats?.estimatedFund || 0)}</p>
                       </div>
                       <div className="bg-white p-6 rounded-[2rem] border border-slate-200 card-shadow">
                          <div className="flex items-center gap-3 mb-4">
                             <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                <Users className="w-6 h-6" />
                             </div>
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Điểm hiệu quả</span>
                          </div>
                          <p className="text-2xl font-black text-slate-800 tracking-tight">{stats?.effectivePoints.toFixed(1)} pt</p>
                       </div>
                       <div className="bg-white p-6 rounded-[2rem] border border-slate-200 card-shadow">
                          <div className="flex items-center gap-3 mb-4">
                             <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
                                <TrendingUp className="w-6 h-6" />
                             </div>
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Tổng Quỹ Hệ thống</span>
                          </div>
                          <p className="text-2xl font-black text-slate-800 tracking-tight">{formatCurrency(stats?.totalGrowthFundPool || 0)}</p>
                       </div>
                    </div>
                    
                    <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 text-center card-shadow">
                       <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto mb-4">
                          <div className="animate-pulse">💎</div>
                       </div>
                       <h3 className="text-lg font-black text-slate-800 mb-2 uppercase tracking-tight">Cơ chế Quỹ tăng trưởng</h3>
                       <p className="text-slate-500 text-sm max-w-sm mx-auto font-medium">
                         Đối với Nhà cung cấp, Quỹ tăng trưởng nhằm đảm bảo quyền lợi khi Nhà cung cấp giới thiệu và phát triển Đại lý/CTV cho hệ sinh thái Ibeedrop. Đại lý/CTV có thể kinh doanh nhiều sản phẩm khác nhau trong hệ thống, nhưng Nhà cung cấp đã giới thiệu vẫn được ghi nhận đóng góp thông qua IbeePoint hợp lệ từ mạng lưới trực tiếp của mình.
                       </p>
                    </div>
                  </div>
                )}

                {activeTab === 'network' && (
                  <div className="space-y-4">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 card-shadow flex items-center justify-between gap-4">
                       <div className="relative flex-1">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input 
                            type="text" 
                            placeholder="Tìm đại lý theo tên, sđt..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2.5 pl-12 pr-4 text-sm font-medium focus:bg-white focus:border-purple-500 outline-none transition-all"
                          />
                       </div>
                       <div className="px-4 py-2 bg-purple-50 text-purple-600 rounded-xl text-xs font-black uppercase tracking-widest">
                          Tổng: {network.length}
                       </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {network.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()) || a.phone.includes(searchTerm)).map(agent => (
                         <div key={agent._id} className="bg-white border border-slate-200 p-6 rounded-[2rem] card-shadow hover:border-purple-300 transition-all group">
                            <div className="flex items-start justify-between mb-4">
                               <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-purple-50 group-hover:text-purple-600 transition-colors">
                                     <Users className="w-6 h-6" />
                                  </div>
                                  <div>
                                     <h4 className="font-black text-slate-800 uppercase tracking-tight">{agent.name}</h4>
                                     <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(agent.createdAt).toLocaleDateString()} • {agent.status}</p>
                                  </div>
                               </div>
                               <div className="bg-emerald-50 text-emerald-600 p-2 rounded-lg">
                                  <CheckCircle2 className="w-4 h-4" />
                               </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-4">
                               <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Doanh số</p>
                                  <p className="text-xs font-black text-slate-700">{formatCurrency(agent.totalRevenue)}</p>
                               </div>
                               <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Điểm tích lũy</p>
                                  <p className="text-xs font-black text-purple-600">{agent.totalPoints || 0} pt</p>
                               </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                               <div className="flex items-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                                  <span>{agent.phone}</span>
                                  <span>{agent.orderCount} đơn hàng</span>
                               </div>
                               <button className="text-slate-400 hover:text-purple-600">
                                  <ChevronRight className="w-5 h-5" />
                               </button>
                            </div>
                         </div>
                       ))}
                       {network.length === 0 && (
                          <div className="md:col-span-2 text-center py-20 bg-white border-2 border-dashed border-slate-200 rounded-[2.5rem]">
                            <Users className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                            <p className="text-slate-400 text-sm font-black uppercase tracking-widest">Chưa có đại lý nào tham gia</p>
                          </div>
                       )}
                    </div>
                  </div>
                )}

                {activeTab === 'commissions' && (
                  <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden card-shadow">
                    <div className="overflow-x-auto">
                       <table className="w-full text-left">
                          <thead className="bg-slate-50 border-b border-slate-100">
                             <tr>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Đại lý / Đơn hàng</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Số tiền</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                             {commissions.map(log => (
                               <tr key={log._id} className="hover:bg-slate-50 transition-colors">
                                  <td className="px-6 py-5">
                                     <p className="text-sm font-black text-slate-800 uppercase tracking-tight">{log.agentId?.name}</p>
                                     <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">#{log.orderId?.orderNumber}</p>
                                  </td>
                                  <td className="px-6 py-5 text-right font-black text-purple-600">
                                     +{formatCurrency(log.amount)}
                                  </td>
                                  <td className="px-6 py-5">
                                     <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                                       log.status === 'earned' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                                       log.status === 'cancelled' ? 'bg-red-50 border-red-100 text-red-600' :
                                       'bg-yellow-50 border-yellow-100 text-yellow-600'
                                     }`}>
                                        {log.status}
                                     </span>
                                  </td>
                                  <td className="px-6 py-5 text-[10px] font-bold text-slate-400 uppercase">
                                     {new Date(log.createdAt).toLocaleString('vi-VN')}
                                  </td>
                               </tr>
                             ))}
                             {commissions.length === 0 && (
                               <tr>
                                  <td colSpan={4} className="px-6 py-20 text-center text-slate-400 text-xs font-black uppercase tracking-widest">
                                     Chưa có hoa hồng phát sinh
                                  </td>
                               </tr>
                             )}
                          </tbody>
                       </table>
                    </div>
                  </div>
                )}

                {activeTab === 'payouts' && (
                  <div className="bg-white border border-slate-200 rounded-[2.5rem] p-12 text-center card-shadow">
                    <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-center text-slate-300 mx-auto mb-6">
                       <CreditCard className="w-10 h-10" />
                    </div>
                    <h2 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tight">Đối soát hoa hồng mạng lưới</h2>
                    <p className="text-slate-500 max-w-sm mx-auto mb-8 text-sm font-medium">Lịch sử đối soát và rút tiền từ quỹ tăng trưởng sẽ hiển thị tại đây khi hệ thống chốt số liệu định kỳ vào ngày 5 hàng tháng.</p>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest">
                       <PieChart className="w-4 h-4" /> Sẽ có sau kỳ đối soát đầu tiên
                    </div>
                  </div>
                )}
             </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
