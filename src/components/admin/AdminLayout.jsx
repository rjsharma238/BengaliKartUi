import React, { useState } from 'react';
import { HiMenu, HiX, HiShoppingCart, HiUsers, HiCollection, HiPhotograph, HiChartBar, HiCog, HiTag, HiGift, HiHome } from 'react-icons/hi';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: HiHome },
    { name: 'Products', path: '/admin/products', icon: HiCollection },
    { name: 'Categories', path: '/admin/categories', icon: HiTag },
    { name: 'Orders', path: '/admin/orders', icon: HiShoppingCart },
    { name: 'Customers', path: '/admin/customers', icon: HiUsers },
    { name: 'Banners', path: '/admin/banners', icon: HiPhotograph },
    { name: 'Offers', path: '/admin/offers', icon: HiGift },
    { name: 'Analytics', path: '/admin/analytics', icon: HiChartBar },
    { name: 'Settings', path: '/admin/settings', icon: HiCog },
  ];

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/auth/login');
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-purple-800 transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between h-16 px-4 bg-purple-900">
          <span className="text-white font-bold text-xl">Bengalikart Admin</span>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white">
            <HiX className="h-6 w-6" />
          </button>
        </div>
        <nav className="mt-8">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center px-6 py-3 ${isActive ? 'bg-purple-700 text-white' : 'text-purple-100 hover:bg-purple-700'}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="h-5 w-5 mr-3" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Top header */}
        <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-500 lg:hidden">
            <HiMenu className="h-6 w-6" />
          </button>
          <div className="flex items-center">
            <span className="text-gray-700 mr-4">Welcome, {user?.name || 'Admin'}</span>
            <button
              onClick={handleLogout}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default AdminLayout;