import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, Package, User, Heart, LogOut, ChevronRight, Sparkles } from 'lucide-react';
import { useCart } from '../store/useCart';
import { useAuth } from '../store/useAuth';
import { useWishlist } from '../store/useWishlist';
import { useI18n } from '../lib/i18n';
import { MiniCart } from './MiniCart';
import { motion, AnimatePresence } from 'motion/react';
import { cn, isAdmin } from '../lib/utils';

export const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showMiniCart, setShowMiniCart] = useState(false);
  const cartItemsCount = useCart((state) => state.items.reduce((acc, item) => acc + item.quantity, 0));
  const wishlistCount = useWishlist((state) => state.items.length);
  const { user, logout, profile } = useAuth();
  const { t } = useI18n();
  const location = useLocation();

  const isUserAdmin = isAdmin(user);
  const isAdminPage = location.pathname.startsWith('/admin');

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 bg-black/70 backdrop-blur-md border-b border-neutral-800 transition-all duration-300">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between relative">

        {/* 1. Logo (Left) */}
        <Link to="/" className="flex items-center gap-2 group shrink-0">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform">
            <Package className="text-black w-5 h-5" />
          </div>
          <span className="text-lg font-bold text-white tracking-tighter uppercase hidden sm:block">ExoShop</span>
        </Link>

        {/* 2. Navigation Links (Center - Public Only) */}
        {!isAdminPage && (
          <div className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
            <Link to="/" className={cn("text-xs font-bold uppercase tracking-widest transition-colors", location.pathname === '/' ? "text-emerald-500" : "text-neutral-400 hover:text-white")}>
              Home
            </Link>
            <Link to="/" className={cn("text-xs font-bold uppercase tracking-widest transition-colors", location.pathname === '/shop' ? "text-emerald-500" : "text-neutral-400 hover:text-white")}>
              Shop
            </Link>
          </div>
        )}

        {/* 3. Actions (Right) */}
        <div className="flex items-center gap-2 sm:gap-6">
          <Link to="/wishlist" className="p-2 text-neutral-400 hover:text-white transition-colors relative group">
            <Heart className="w-5 h-5 group-hover:scale-110 transition-transform" />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 bg-emerald-500 text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-black px-1">
                {wishlistCount}
              </span>
            )}
          </Link>

          <div className="relative" onMouseEnter={() => setShowMiniCart(true)} onMouseLeave={() => setShowMiniCart(false)}>
            <Link to="/cart" className="p-2 text-neutral-400 hover:text-white transition-colors relative group">
              <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
              {cartItemsCount > 0 && (
                <span className="absolute top-1 right-1 bg-emerald-500 text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-black px-1">
                  {cartItemsCount}
                </span>
              )}
            </Link>
            <AnimatePresence>
              {showMiniCart && cartItemsCount > 0 && <MiniCart />}
            </AnimatePresence>
          </div>

          {user ? (
            <div className="relative group">
              <button className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors py-2">
                <User className="w-5 h-5" />
                <span className="text-xs font-bold hidden lg:block uppercase tracking-widest">
                  {profile?.full_name?.split(' ')[0] || 'Account'}
                </span>
              </button>
              <div className="absolute right-0 top-full mt-1 w-56 bg-neutral-900 border border-neutral-800 rounded-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 shadow-2xl z-50">
                <div className="px-4 py-3 border-b border-neutral-800 mb-2">
                  <p className="text-neutral-500 text-[10px] font-black uppercase tracking-widest">Growth Balance</p>
                  <p className="text-emerald-500 font-bold">{profile?.reward_points || 0} PTS</p>
                </div>
                {isUserAdmin && (
                  <Link to="/admin" className="block px-4 py-2 text-xs font-bold text-emerald-500 hover:bg-neutral-800">
                    Admin Dashboard
                  </Link>
                )}
                <Link to="/profile" className="block px-4 py-2 text-xs font-bold text-neutral-400 hover:text-white hover:bg-neutral-800">
                  Order History
                </Link>
                <button onClick={() => logout()} className="w-full text-left px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-500/10">
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <Link to="/auth" className="text-xs font-bold uppercase tracking-widest text-emerald-500 hover:text-emerald-400 transition-colors">
              Sign In
            </Link>
          )}

          <button className="md:hidden p-2 text-neutral-400 hover:text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-neutral-900 border-b border-neutral-800 px-6 py-8 space-y-4 overflow-hidden"
          >
            <Link to="/" className="block text-xl font-bold text-white uppercase tracking-tighter">Home</Link>
            <Link to="/" className="block text-xl font-bold text-white uppercase tracking-tighter">Shop</Link>
            {user && <Link to="/profile" className="block text-xl font-bold text-white uppercase tracking-tighter">My Account</Link>}
            {isUserAdmin && <Link to="/admin" className="block text-xl font-bold text-emerald-500 uppercase tracking-tighter">Admin</Link>}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
