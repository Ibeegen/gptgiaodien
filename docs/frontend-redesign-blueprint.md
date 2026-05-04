# Frontend Redesign Blueprint (Agent / Admin / Supplier)

## 1) Agent

### 1.1 Ý tưởng thiết kế
- **Concept**: “Friendly Commerce Workspace” — sáng, thân thiện, tập trung thao tác nhanh trên mobile.
- **Tone màu**:
  - Primary: `#3B82F6` (blue-500)
  - Accent: `#22C55E` (green-500)
  - Surface: `#F8FAFC` / `#FFFFFF`
- **Phong cách**: card bo góc lớn, shadow nhẹ, icon line, typography rõ ràng.

### 1.2 Cấu trúc layout
- Mobile-first:
  - `Header (sticky)`
  - `Content`
  - `Bottom tab navigation`
- Desktop:
  - `Sidebar trái` + `Topbar` + `Content grid`
- Component chính:
  - `StatsCard`, `SupplierChip`, `ProductCard`, `OrderStatusBadge`, `CommissionSummary`, `SkeletonBlock`

### 1.3 Mapping 6 màn hình Agent
- **Trang chủ**: Banner carousel + 3 stats + supplier strip + promo cards + product nổi bật/bán chạy.
- **Sản phẩm**: chip filters (category/status), filter theo supplier, grid 2 cột mobile / 4 cột desktop.
- **Đơn hàng**: status tabs + danh sách đơn + badge trạng thái đầy đủ.
- **Tạo đơn**: receiver form + shipping selector + commission summary sticky.
- **Hồ sơ**: cover banner + avatar + stats + referral link + function menu.
- **Đăng nhập**: logo + login form + register link + social proof.

### 1.4 Code mẫu (Agent Home)
```tsx
import { TrendingUp, Package, Wallet } from "lucide-react";

const stats = [
  { label: "Doanh thu", value: "128.4M", icon: Wallet, delta: "+8.2%" },
  { label: "Đơn hàng", value: "1,284", icon: Package, delta: "+3.1%" },
  { label: "Hoa hồng", value: "24.7M", icon: TrendingUp, delta: "+5.6%" },
];

export default function AgentHomeUI() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <h1 className="text-lg font-semibold text-slate-900">Trang Chủ</h1>
          <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Tạo đơn</button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-4 px-4 py-4">
        <section className="rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 p-5 text-white">
          <p className="text-sm/5 text-blue-100">Khuyến mãi hôm nay</p>
          <h2 className="mt-1 text-2xl font-bold">Giảm 15% phí vận chuyển</h2>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {stats.map((s) => (
            <article key={s.label} className="rounded-2xl border bg-white p-4 shadow-sm hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{s.label}</p>
                <s.icon className="h-4 w-4 text-blue-600" />
              </div>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{s.value}</p>
              <p className="mt-1 text-xs text-emerald-600">{s.delta} so với tuần trước</p>
            </article>
          ))}
        </section>

        <section>
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {["Tất cả", "NCC A", "NCC B", "NCC C"].map((chip) => (
              <button key={chip} className="whitespace-nowrap rounded-full border px-4 py-1.5 text-sm hover:bg-blue-50">
                {chip}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <article key={i} className="rounded-2xl border bg-white p-3 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition">
                <div className="aspect-square rounded-xl bg-slate-100" />
                <h3 className="mt-2 line-clamp-2 text-sm font-medium text-slate-900">Sản phẩm #{i + 1}</h3>
                <p className="mt-1 text-sm font-semibold text-blue-700">320.000đ</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
```

---

## 2) Admin

### 2.1 Ý tưởng thiết kế
- **Concept**: “Operational Command Center” — trung tính, chuyên nghiệp, rõ thứ bậc dữ liệu.
- **Tone màu**:
  - Primary: `#0F172A` (slate-900)
  - Accent: `#6366F1` (indigo-500)
  - Danger/Warning rõ cho trạng thái xử lý.
- **Phong cách**: density cao hơn Agent, nhiều bảng/tab/action rõ ràng.

### 2.2 Cấu trúc layout
- Desktop-first dashboard, vẫn mobile responsive.
- `Sidebar cố định` + `Topbar filter/date/user` + `Main content`.
- Component chính:
  - `StatCard`, `DataTable`, `StatusTab`, `CsvExportButton`, `SearchInput`, `Pagination`

### 2.3 Mapping 6 màn hình Admin
- **Dashboard**: 4 stat cards + pending orders queue.
- **Đơn hàng**: tabs trạng thái + table danh sách + export CSV.
- **Đại lý**: thanh tìm kiếm + list đại lý + quick actions.
- **Sản phẩm**: CRUD UI (không đổi API) + thêm sản phẩm modal/drawer.
- **Tài chính**: doanh thu/hoa hồng/quỹ bằng summary cards + trend chart.
- **Đối soát đại lý**: bảng yêu cầu thanh toán + approve/reject CTA.

### 2.4 Code mẫu (Admin Orders)
```tsx
const statuses = ["all", "pending", "processing", "shipped", "completed", "cancelled"];

export default function AdminOrdersUI() {
  return (
    <div className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden border-r bg-white lg:block">{/* Sidebar */}</aside>
      <section>
        <header className="sticky top-0 z-10 border-b bg-white/90 backdrop-blur">
          <div className="flex flex-wrap items-center gap-3 px-4 py-3">
            <h1 className="mr-auto text-lg font-semibold">Đơn Hàng</h1>
            <input className="h-10 rounded-xl border px-3" placeholder="Tìm mã đơn / đại lý..." />
            <button className="h-10 rounded-xl border px-4 hover:bg-slate-50">Export CSV</button>
          </div>
          <div className="flex gap-2 overflow-x-auto px-4 pb-3">
            {statuses.map((s) => (
              <button key={s} className="rounded-full border px-3 py-1.5 text-sm capitalize hover:bg-slate-50">{s}</button>
            ))}
          </div>
        </header>

        <main className="p-4">
          <div className="overflow-hidden rounded-2xl border bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 text-left">Mã đơn</th>
                  <th className="px-4 py-3 text-left">Đại lý</th>
                  <th className="px-4 py-3 text-left">Tổng tiền</th>
                  <th className="px-4 py-3 text-left">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-t hover:bg-slate-50">
                    <td className="px-4 py-3">ORD-{1000 + i}</td>
                    <td className="px-4 py-3">Nguyễn Văn A</td>
                    <td className="px-4 py-3">1.240.000đ</td>
                    <td className="px-4 py-3"><span className="rounded-full bg-amber-100 px-2 py-1 text-amber-700">pending</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </section>
    </div>
  );
}
```

---

## 3) Supplier

### 3.1 Ý tưởng thiết kế
- **Concept**: “Trusted Supply Console” — xanh đậm, cảm giác ổn định và kiểm soát vận hành.
- **Tone màu**:
  - Primary: `#0B3B66`
  - Secondary: `#145DA0`
  - Accent: `#2E8BC0`
- **Phong cách**: data-focused, mạnh về đơn cần xử lý và doanh thu.

### 3.2 Cấu trúc layout
- `Sidebar dark-blue` + `Topbar nhẹ` + `Content`.
- Component chính:
  - `RevenueCard`, `InventoryBadge`, `OrderProcessTimeline`, `BarChartCard`, `PayoutHistoryTable`

### 3.3 Mapping 6 màn hình Supplier
- **Tổng quan**: revenue card + 4 stats + đơn cần xử lý.
- **Sản phẩm**: list + tồn kho + thêm sản phẩm.
- **Đơn hàng**: chi tiết đơn + địa chỉ giao + trạng thái xử lý.
- **Doanh thu**: biểu đồ cột + top sản phẩm bán chạy.
- **Đối soát**: lịch sử thanh toán theo kỳ + trạng thái nhận tiền.
- **Đăng nhập NCC**: giao diện riêng, tone xanh đậm rõ brand.

### 3.4 Code mẫu (Supplier Overview)
```tsx
import { BarChart3, Boxes, WalletCards, Truck } from "lucide-react";

const stats = [
  { icon: WalletCards, label: "Doanh thu tháng", value: "342M" },
  { icon: Truck, label: "Đơn cần xử lý", value: "38" },
  { icon: Boxes, label: "SKU đang bán", value: "426" },
  { icon: BarChart3, label: "Tăng trưởng", value: "+12.4%" },
];

export default function SupplierOverviewUI() {
  return (
    <div className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="hidden bg-[#0B3B66] text-white lg:block">{/* Supplier sidebar */}</aside>
      <main className="space-y-4 p-4">
        <section className="rounded-2xl bg-gradient-to-r from-[#0B3B66] to-[#145DA0] p-5 text-white">
          <p className="text-sm text-blue-100">Tổng Quan</p>
          <h1 className="mt-1 text-2xl font-bold">Revenue 30 ngày: 1.28B VNĐ</h1>
        </section>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <article key={s.label} className="rounded-2xl border bg-white p-4 shadow-sm">
              <s.icon className="h-5 w-5 text-[#145DA0]" />
              <p className="mt-2 text-xs text-slate-500">{s.label}</p>
              <p className="text-xl font-semibold text-slate-900">{s.value}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
```

---

## 4) Quy chuẩn UX dùng chung (3 role)
- Loading state: skeleton cho cards/table/list.
- Empty state: icon + CTA rõ ràng.
- Hover/micro-interaction: `transition-200`, lift nhẹ card, button scale `1.01`.
- Form UX: label rõ, inline validation message, disabled/loading state.
- Accessibility: màu badge đạt tương phản, focus ring đồng nhất, keyboard tab order chuẩn.

## 5) Ghi chú tích hợp
- Giữ nguyên toàn bộ API/logic/store hiện có; chỉ thay className/layout/component phân tách.
- Triển khai theo 3 pha an toàn:
  1. Tạo `ui-kit` dùng chung (Card, Badge, Table, Tabs, Skeleton)
  2. Refactor 2 màn hình trọng điểm/role trước
  3. Rollout toàn bộ màn hình còn lại theo mapping ở trên
- Không đổi tên biến nghiệp vụ hoặc contract dữ liệu trả về từ backend.

## 6) Self-check
- ✅ Không thay đổi logic/backend
- ✅ UI nhất quán toàn hệ thống
- ✅ Có phân biệt 3 role rõ ràng
- ✅ Code sạch, có thể dùng ngay
- ✅ Responsive hợp lý
- ✅ Không thiếu màn hình quan trọng
