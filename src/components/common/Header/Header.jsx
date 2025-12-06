import React, { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  Search,
  Heart,
  ShoppingCart,
  User,
  ChevronDown,
  PlayCircle,
  LogOut,
  ArrowLeft,
} from "lucide-react";
import Navbar from "./Navbar";
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../context/CartContext';
import { useWishlist } from '../../../context/WishlistContext';
import { API_BASE_URL } from '../../../utils/constants';
import { resolveImageUrl } from '../../../utils/helpers';

// Data for account dropdown menu
const accountMenuItems = [
  { label: "My Profile", href: "/account/profile", icon: User },
  { label: "My Orders", href: "/my-orders", icon: ShoppingCart },
  { label: "My Wishlist", href: "/wishlist", icon: Heart },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const routerLocation = useLocation();

  const { isAuthenticated, user, logout } = useAuth();
  const { getCartItemsCount } = useCart();
  const { getWishlistCount } = useWishlist();

  // Search suggestions
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const suggestAbort = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (suggestAbort.current) {
        try { suggestAbort.current.abort(); } catch (_) { }
      }
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = (searchQuery || "").trim();
    if (!q) return;
    setShowSuggestions(false);
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const fetchSuggestions = (q) => {
    if (suggestAbort.current) {
      try { suggestAbort.current.abort(); } catch (_) { }
    }
    if (!q || q.length < 2) {
      setSuggestions([]);
      setSuggestLoading(false);
      return;
    }
    setSuggestLoading(true);
    const controller = new AbortController();
    suggestAbort.current = controller;
    fetch(`${API_BASE_URL}/products?search=${encodeURIComponent(q)}&limit=8`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || 'Search failed');
        return Array.isArray(data?.data) ? data.data.slice(0, 8) : [];
      })
      .then((items) => setSuggestions(items))
      .catch(() => { })
      .finally(() => setSuggestLoading(false));
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    setShowSuggestions(!!val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 200);
  };

  const handleLogout = () => {
    setIsAccountOpen(false);
    logout();
  };

  return (
    <>
      <header className={"bg-pink-400 shadow-md"}>
        {/* Main header */}
        <div className="mx-auto px-2 lg:px-6">
          <div className="flex items-center justify-between !h-20">
            {/* Left section - Logo and hamburger */}
            <div className="flex items-center space-x-4">
              <button
                className="md:hidden relative p-2 rounded-xl hover:bg-white/10"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? (
                  <X className="h-7 w-7 text-white" />
                ) : (
                  <Menu className="h-7 w-7 text-white" />
                )}
              </button>

              {routerLocation.pathname !== '/' && (
                <button
                  onClick={() => navigate(-1)}
                  className="relative p-2.5 rounded-xl bg-white hover:bg-gray-100"
                  aria-label="Go Back"
                  title="Go Back"
                >
                  <ArrowLeft className="h-6 w-6 text-black" />
                </button>
              )}

              <a href="/" className="flex items-center space-x-3">
                <div className="block">
                  <span className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                    Bengalikart
                  </span>
                </div>
              </a>
            </div>


            <div className="md:hidden ml-auto flex items-center space-x-3">
              <Link to="/wishlist" className="relative inline-flex items-center justify-center text-white hover:text-white/80">
                <Heart className="h-7 w-7" />
                {getWishlistCount() > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs font-bold shadow-lg">
                    {getWishlistCount()}
                  </span>
                )}
              </Link>
              <Link to="/studio" className="relative inline-flex items-center justify-center text-white hover:text-white/80">
                <PlayCircle className="h-7 w-7" />
              </Link>
            </div>

            {/* Center section - Search (Desktop only) */}
            <div className="hidden md:flex flex-1 max-w-3xl mx-8">
              <form onSubmit={handleSearchSubmit} className="w-full">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400" />
                  <input
                    type="search"
                    placeholder="Search for products, brands and more"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onFocus={() => setShowSuggestions(!!searchQuery)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                    className="w-full pl-12 pr-4 py-2.5 bg-white/90 border border-gray-300/50 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white text-base shadow-sm transition-all duration-300"
                  />
                  {showSuggestions && (
                    <div className="absolute z-50 mt-2 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-80 overflow-auto">
                      {suggestLoading ? (
                        <div className="p-3 text-sm text-gray-500">Searching...</div>
                      ) : suggestions.length > 0 ? (
                        suggestions.map((p) => {
                          const id = p._id || p.id;
                          const img =
                            (Array.isArray(p.images) && p.images[0]) ||
                            p.thumbnail ||
                            '/images/products/placeholder.png';
                          return (
                            <button
                              key={id}
                              type="button"
                              onMouseDown={() => {
                                setShowSuggestions(false);
                                navigate(`/product/${id}`);
                              }}
                              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-left"
                            >
                              <img src={resolveImageUrl(img)} alt={p.name} className="w-8 h-8 rounded object-cover" />
                              <div className="flex-1">
                                <div className="text-sm font-medium text-gray-900 truncate">{p.name}</div>
                                <div className="text-xs text-gray-500 truncate">₹{p.price}</div>
                              </div>
                            </button>
                          );
                        })
                      ) : (
                        <div className="p-3 text-sm text-gray-500">No results</div>
                      )}
                    </div>
                  )}
                </div>
              </form>
            </div>

            {/* Right section - Actions */}
            <div className="flex items-center space-x-3 lg:space-x-4">
              {/* Wishlist - Hidden on mobile */}
              <a
                href="/wishlist"
                className="relative p-3 lg:p-4 rounded-xl bg-white/10 hidden md:block"
                aria-label="Wishlist"
                title="Wishlist"
              >
                <Heart className="h-7 w-7 text-white" />
                {getWishlistCount() > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg">
                    {getWishlistCount()}
                  </span>
                )}
              </a>

              {/* Cart */}
              <a
                href="/cart"
                className="relative p-3 lg:p-4 rounded-xl bg-white/10 hidden md:block"
              >
                <ShoppingCart className="h-7 w-7 text-white" />
                {getCartItemsCount() > 0 && (
                  <span className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg">
                    {getCartItemsCount()}
                  </span>
                )}
              </a>

              {/* User account */}
              <div className="relative hidden md:block">
                {isAuthenticated ? (
                  <>
                    <button
                      onClick={() => setIsAccountOpen(!isAccountOpen)}
                      className="flex items-center space-x-3 p-2.5 lg:p-3 rounded-xl bg-white hover:bg-gray-100"
                    >
                      {/* User Avatar */}
                      <div className="relative">
                        {user?.avatar ? (
                          <img
                            src={resolveImageUrl(user.avatar)}
                            alt={user.name}
                            className="h-8 w-8 rounded-lg object-cover border-2 border-gray-200"
                          />
                        ) : (
                          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center border-2 border-gray-200">
                            <User className="h-6 w-6 text-black" />
                          </div>
                        )}
                        {/* Online indicator */}
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                      </div>

                      {/* User Info - Hidden on mobile */}
                      <div className="hidden lg:block text-left">
                        <div className="text-sm font-bold text-black">
                          {user?.name?.split(" ")?.[0] || "Account"}
                        </div>
                        <div className="text-xs text-black/80">
                          Welcome back!
                        </div>
                      </div>

                      {/* Dropdown Arrow - Hidden on mobile */}
                      <ChevronDown className="h-5 w-5 text-black/80 hidden lg:block" />
                    </button>

                    {/* Enhanced Dropdown Menu */}
                    {isAccountOpen && (
                      <div className="absolute right-0 mt-4 w-64 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">
                        {/* User Header */}
                        <div className="bg-blue-600 p-6 text-white">
                          <div className="flex items-center space-x-4">
                            {user?.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="h-12 w-12 rounded-lg object-cover border-2 border-white/30"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-lg bg-white/20 flex items-center justify-center border-2 border-white/30">
                                <User className="h-7 w-7 text-white" />
                              </div>
                            )}
                            <div>
                              <div className="font-bold text-base">
                                {user?.name || "User"}
                              </div>
                              <div className="text-sm text-white/90">
                                {user?.email}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Menu Items */}
                        <div className="py-2">
                          {accountMenuItems.map((item) => {
                            const Icon = item.icon;
                            return (
                              <Link key={item.label} to={item.href} onClick={() => setIsAccountOpen(false)} className="flex items-center px-6 py-3 text-sm text-gray-700 hover:bg-blue-50 font-medium">
                                <Icon className="h-5 w-5 mr-3 text-gray-500" />
                                {item.label}
                              </Link>
                            );
                          })}

                          {/* Divider */}
                          <hr className="my-2 border-gray-200" />

                          <button
                            onClick={handleLogout}
                            className="flex items-center w-full px-6 py-3 text-sm text-red-600 hover:bg-red-50 font-medium group"
                          >
                            <LogOut className="h-5 w-5 mr-3 text-gray-500 group-hover:text-red-600" />
                            Logout
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <a
                    href="/auth/login"
                    className="flex items-center space-x-2 p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 shadow-md"
                  >
                    <User className="h-7 w-7 text-white" />
                    <span className="hidden lg:inline text-sm font-bold text-white">Sign In</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Mobile search bar - second line, compact like Amazon */}
          <div className="md:hidden px-4 pb-3">
            <form onSubmit={handleSearchSubmit} className="w-full">
              <div className="relative">
                {/* Gradient Border Wrapper */}
                <div className="p-[2px] rounded-full bg-gradient-to-r from-pink-400 via-purple-400 to-orange-300">
                  <div className="relative flex items-center bg-white rounded-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400" />

                    <input
                      type="search"
                      placeholder="Search for products..."
                      value={searchQuery}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      onFocus={() => setShowSuggestions(!!searchQuery)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                      className="w-full pl-12 pr-4 py-2.5 bg-transparent rounded-full focus:outline-none text-base"
                    />
                  </div>
                </div>

                {/* Suggestions Dropdown */}
                {showSuggestions && (
                  <div className="absolute z-50 mt-2 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-80 overflow-auto">
                    {suggestLoading ? (
                      <div className="p-3 text-sm text-gray-500">Searching...</div>
                    ) : suggestions.length > 0 ? (
                      suggestions.map((p) => {
                        const id = p._id || p.id;
                        const img =
                          (Array.isArray(p.images) && p.images[0]) ||
                          p.thumbnail ||
                          "/images/products/placeholder.png";
                        return (
                          <button
                            key={id}
                            type="button"
                            onMouseDown={() => {
                              setShowSuggestions(false);
                              navigate(`/product/${id}`);
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-left"
                          >
                            <img
                              src={resolveImageUrl(img)}
                              alt={p.name}
                              className="w-8 h-8 rounded object-cover"
                            />
                            <div className="flex-1">
                              <div className="text-sm font-medium text-gray-900 truncate">{p.name}</div>
                              <div className="text-xs text-gray-500 truncate">₹{p.price}</div>
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-3 text-sm text-gray-500">No results</div>
                    )}
                  </div>
                )}
              </div>

            </form>
          </div>

          {/* Navigation */}
        </div>
      </header>
      <Navbar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
};

export default Header;