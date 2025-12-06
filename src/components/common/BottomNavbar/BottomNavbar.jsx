import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HiHome, HiViewGrid, HiUser, HiShoppingCart, HiOutlineClipboardList } from 'react-icons/hi';

const BottomNavbar = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: HiHome, label: 'Home' },
    { path: '/categories', icon: HiViewGrid, label: 'Categories' },
    { path: '/cart', icon: HiShoppingCart, label: 'Cart' },
    { path: '/my-orders', icon: HiOutlineClipboardList, label: 'My Orders' },
    { path: '/account', icon: HiUser, label: 'Account' }
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
      <div className="flex items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-grow h-full ${isActive
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                } transition-colors duration-200`}
            >
              <Icon className="h-8 w-8 mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNavbar;