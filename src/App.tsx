import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import AgentLayout from './layouts/AgentLayout';
import AdminLayout from './layouts/AdminLayout';

import Landing from './pages/Landing';
import AgentLogin from './pages/AgentLogin';
import AdminLogin from './pages/AdminLogin';
import AgentRegister from './pages/AgentRegister';
import Shop from './pages/Shop';
import PublicStore from './pages/public/PublicStore';
import CustomerProductDetail from './pages/public/CustomerProductDetail';
import SupplierLogin from './pages/SupplierLogin';
import SupplierRegister from './pages/SupplierRegister';
import SupplierLayout from './pages/supplier/SupplierLayout';

import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminSupplierProducts from './pages/admin/SupplierProducts';
import AdminOrders from './pages/admin/Orders';
import AdminUsers from './pages/admin/Users';
import AdminBanners from './pages/admin/Banners';
import AdminPromotions from './pages/admin/Promotions';
import FinanceStats from './pages/admin/FinanceStats';
import AdminAgentPayouts from './pages/admin/AgentPayouts';
import AdminSupplierPayouts from './pages/admin/SupplierPayouts';
import AdminSuppliers from './pages/admin/Suppliers';
import AdminSupplierDetail from './pages/admin/SupplierDetail';
import AdminChat from './pages/admin/Chat';

import AgentHome from './pages/agent/Home';
import AgentProducts from './pages/agent/Products';
import AgentOrders from './pages/agent/Orders';
import AgentCustomers from './pages/agent/Customers';
import AgentCollaborators from './pages/agent/Collaborators';
import AgentAbout from './pages/agent/About';
import AgentSettings from './pages/agent/Settings';
import AgentPointHistory from './pages/agent/PointHistory';
import AgentGrowthFund from './pages/agent/GrowthFund';
import AgentProfile from './pages/agent/Profile';
import AgentChat from './pages/agent/Chat';
import AgentCreateOrder from './pages/agent/CreateOrder';
import AgentCart from './pages/agent/Cart';
import AgentCommissions from './pages/agent/AgentCommissions';
import AgentSupplierStore from './pages/agent/SupplierStore';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        
        {/* Authentication Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/biz/login" element={<AgentLogin />} />
        <Route path="/biz/register" element={<AgentRegister />} />
        <Route path="/biz/supplier-login" element={<SupplierLogin />} />
        <Route path="/biz/supplier-register" element={<SupplierRegister />} />
        <Route path="/login" element={<Navigate to="/biz/login" replace />} />
        <Route path="/register" element={<AgentRegister />} />
        
        <Route path="/shop/:agentId" element={<Shop />} />
        <Route path="/store/:agentCode" element={<PublicStore />} />
        <Route path="/products/:id" element={<CustomerProductDetail />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="supplier-products" element={<AdminSupplierProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="banners" element={<AdminBanners />} />
          <Route path="promotions" element={<AdminPromotions />} />
          <Route path="finance" element={<FinanceStats />} />
          <Route path="agent-payouts" element={<AdminAgentPayouts />} />
          <Route path="supplier-payouts" element={<AdminSupplierPayouts />} />
          <Route path="suppliers" element={<AdminSuppliers />} />
          <Route path="suppliers/:id" element={<AdminSupplierDetail />} />
          <Route path="chat" element={<AdminChat />} />
        </Route>

        {/* Agent Routes */}
        <Route path="/agent" element={<AgentLayout />}>
          <Route index element={<AgentHome />} />
          <Route path="products" element={<AgentProducts />} />
          <Route path="orders" element={<AgentOrders />} />
          <Route path="customers" element={<AgentCustomers />} />
          <Route path="collaborators" element={<AgentCollaborators />} />
          <Route path="about" element={<AgentAbout />} />
          <Route path="settings" element={<AgentSettings />} />
          <Route path="points" element={<AgentPointHistory />} />
          <Route path="growth-fund" element={<AgentGrowthFund />} />
          <Route path="commissions" element={<AgentCommissions />} />
          <Route path="chat" element={<AgentChat />} />
          <Route path="profile" element={<AgentProfile />} />
          <Route path="create-order" element={<AgentCreateOrder />} />
          <Route path="cart" element={<AgentCart />} />
          <Route path="supplier/:supplierId" element={<AgentSupplierStore />} />
        </Route>

        {/* Supplier Routes */}
        <Route path="/supplier/*" element={<SupplierLayout />} />

        {/* Default route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
