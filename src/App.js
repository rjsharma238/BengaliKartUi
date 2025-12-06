import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProductProvider } from './context/ProductContext';
import DesktopViewCategory from './components/common/Header/DesktopViewCategory';
import CategoryList from './components/common/Header/CategoryList';

// Customer Components
import Header from './components/common/Header/Header';
import Footer from './components/common/Footer/Footer';
import BottomNavbar from './components/common/BottomNavbar/BottomNavbar';
import CouponCard from './pages/customer/CouponCard';

// Customer Pages
import Home from './pages/customer/Home';
import Category from './pages/customer/Category';
import ProductDetail from './pages/customer/ProductDetail';
import OrderSuccessPage from './pages/customer/OrderSuccess';
import OrderDetailPage from './pages/customer/OrderDetail';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import Account from './pages/customer/Account';
import Studio from './pages/customer/Studio';
import Categories from './pages/customer/Categories';

// Legal Pages
import PrivacyPolicy from './pages/legal/PrivacyPolicy';
import TermsAndConditions from './pages/legal/TermsAndConditions';
import RefundPolicy from './pages/legal/RefundPolicy';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminCategories from './pages/admin/Categories';
import AdminOrders from './pages/admin/Orders';
import AdminCustomers from './pages/admin/Customers';
import AdminOffers from './pages/admin/Offers';
import AdminAnalytics from './pages/admin/Analytics';
import AdminSettings from './pages/admin/Settings';

// Admin Layout
import AdminLayout from './components/admin/AdminLayout';
import PrivateRoute from './components/common/PrivateRoute';

// Auth Pages
import AuthLogin from './pages/auth/Login';
import AuthSignup from './pages/auth/Signup';
import AuthForgot from './pages/auth/Forgot';
import AuthReset from './pages/auth/Reset';

// CSS Import
import './styles/globals.css';
import WishlistPage from './pages/customer/Wishlist';
import Orders from './pages/customer/Orders';
import SearchResults from './pages/customer/SearchResults';
import AdminBanners from './pages/admin/Banners';
import Help from './pages/legal/Help';

// Protected Route Component for Admin (uses global auth and role)
const ProtectedAdminRoute = ({ children }) => {
  const { isAuthenticated, user, authLoading } = useAuth();
  const location = useLocation();
  const role = typeof user?.role === 'string' ? user.role.toLowerCase() : '';

  if (authLoading) {
    // You can show a loading spinner here while checking auth
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) return <Navigate to="/admin/login" state={{ from: location }} replace />;
  if (role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

const CustomerLayout = ({ children }) => {
  const location = useLocation();
  const pathname = location.pathname || '/';
  const showDesktopCategory = pathname === "/";

  return (
    <>
      <Header className="mx-1" />
      {showDesktopCategory && (
        <>
          <div className="md:hidden">
            <CategoryList />
          </div>
          <div className="hidden md:block">
            <DesktopViewCategory />
          </div>
        </>
      )}

      <main className="min-h-screen bg-gray-50">{children}</main>
      <Footer className="mx-1" />
      <BottomNavbar className="mx-1" />
    </>
  );
};

function App() {
  return (
    <Router>
      <Toaster position="top-center" reverseOrder={false} />
      <Routes>
        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="offers" element={<AdminOffers />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="banners" element={<AdminBanners />} />
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Auth routes without layout */}
        <Route path="/auth/login" element={<AuthLogin />} />
        <Route path="/auth/signup" element={<AuthSignup />} />
        <Route path="/auth/forgot" element={<AuthForgot />} />
        <Route path="/auth/reset/:token" element={<AuthReset />} />

        {/* Customer Routes */}
        <Route
          path="/*"
          element={
            <CustomerLayout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/category/:categoryId" element={<Category />} />
                <Route path="/product/:productId" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/my-orders" element={<Orders />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/order-success" element={<OrderSuccessPage />} />
                <Route path="/order/:orderId" element={<OrderDetailPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
                <Route path="/refund-policy" element={<RefundPolicy />} />
                <Route path="/search" element={<SearchResults />} />
                <Route path="/help" element={<Help />} />
                <Route
                  path="/checkout"
                  element={
                    <PrivateRoute>
                      <Checkout />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/account"
                  element={
                    <PrivateRoute>
                      <Account />
                    </PrivateRoute>
                  }
                />
                {/* Ensure account sub-screens work */}
                <Route
                  path="/account/profile"
                  element={
                    <PrivateRoute>
                      <Account />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/account/addresses"
                  element={
                    <PrivateRoute>
                      <Account />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/account/wallet"
                  element={
                    <PrivateRoute>
                      <Account />
                    </PrivateRoute>
                  }
                />

                <Route path="/studio" element={<Studio />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </CustomerLayout>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
