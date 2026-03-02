import React, { useState, useEffect, useRef } from 'react';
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
  const [scrolled, setScrolled] = useState(false);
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

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Admin pages use simpler nav
  if (isAdminPage) {
    return (
      <nav className="sticky top-0 z-50 h-16 bg-black/70 backdrop-blur-md border-b border-neutral-800 transition-all duration-300">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform">
              <Package className="text-black w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-white tracking-tighter uppercase hidden sm:block">ExoShop</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/" className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-white transition-colors">
              Storefront
            </Link>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <>
      {/* Floating Glass Navbar */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 mx-4 sm:mx-6 mt-4 sm:mt-6",
          "rounded-2xl sm:rounded-3xl transition-all duration-500",
          scrolled
            ? "bg-black/70 backdrop-blur-xl border border-neutral-800/80 shadow-2xl shadow-black/50"
            : "bg-black/40 backdrop-blur-xl border border-neutral-800/40"
        )}
      >
        <div className="h-16 sm:h-[72px] px-4 sm:px-8 flex items-center justify-between relative">

          {/* 1. Logo (Left) */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition-all duration-300 shadow-lg shadow-emerald-500/20">
              <Package className="text-black w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold text-white tracking-tight hidden sm:block">
              Exo<span className="gradient-text">Shop</span>
            </span>
          </Link>

          {/* 2. Navigation Links (Center) */}
          <div className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
            {[
              { label: 'Home', path: '/' },
              { label: 'Shop', path: '/#shop' },
              { label: 'About', path: '/#about' },
            ].map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className={cn(
                  "nav-link px-5 py-2 text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-300 rounded-xl",
                  location.pathname === link.path
                    ? "text-emerald-400"
                    : "text-neutral-400 hover:text-white hover:bg-white/[0.03]"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* 3. Actions (Right) */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/wishlist"
              className="relative p-2.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-all duration-300 group"
            >
              <Heart className="w-[18px] h-[18px] group-hover:scale-110 transition-transform duration-300" />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-emerald-500 text-black text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center border-2 border-black">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setShowMiniCart(true)}
              onMouseLeave={() => setShowMiniCart(false)}
            >
              <Link
                to="/cart"
                className="relative p-2.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-all duration-300 group"
              >
                <ShoppingCart className="w-[18px] h-[18px] group-hover:scale-110 transition-transform duration-300" />
                {cartItemsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 bg-emerald-500 text-black text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center border-2 border-black">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
              <AnimatePresence>
                {showMiniCart && cartItemsCount > 0 && <MiniCart />}
              </AnimatePresence>
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px h-6 bg-neutral-800 mx-1" />

            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-all duration-300">
                  <div className="w-7 h-7 rounded-lg bg-neutral-800 flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold hidden lg:block tracking-wide">
                    {profile?.full_name?.split(' ')[0] || 'Account'}
                  </span>
                </button>
                <div className="absolute right-0 top-full mt-2 w-60 glass rounded-2xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 shadow-2xl shadow-black/50 z-50">
                  <div className="px-5 py-3 border-b border-white/5 mb-1">
                    <p className="text-neutral-500 text-[10px] font-extrabold uppercase tracking-widest">Growth Balance</p>
                    <p className="text-emerald-400 font-bold text-lg">{profile?.reward_points || 0} <span className="text-xs text-neutral-500">PTS</span></p>
                  </div>
                  {isUserAdmin && (
                    <Link to="/admin" className="flex items-center gap-2 px-5 py-2.5 text-[11px] font-bold text-emerald-400 hover:bg-white/[0.03] transition-colors">
                      <Sparkles className="w-3.5 h-3.5" />
                      Admin Dashboard
                    </Link>
                  )}
                  <Link to="/profile" className="flex items-center gap-2 px-5 py-2.5 text-[11px] font-bold text-neutral-400 hover:text-white hover:bg-white/[0.03] transition-colors">
                    <User className="w-3.5 h-3.5" />
                    Order History
                  </Link>
                  <button onClick={() => logout()} className="w-full text-left flex items-center gap-2 px-5 py-2.5 text-[11px] font-bold text-red-400 hover:bg-red-500/[0.06] transition-colors">
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/auth"
                className="px-5 py-2 rounded-xl text-[11px] font-bold text-black bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 transition-all duration-300 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:scale-105"
              >
                Sign In
              </Link>
            )}

            <button
              className="md:hidden p-2.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-all"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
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
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden overflow-hidden border-t border-white/5"
            >
              <div className="px-6 py-8 space-y-2">
                {[
                  { label: 'Home', path: '/' },
                  { label: 'Shop', path: '/#shop' },
                  { label: 'About', path: '/#about' },
                ].map((link) => (
                  <Link
                    key={link.label}
                    to={link.path}
                    className="block px-4 py-3 text-lg font-bold text-white rounded-xl hover:bg-white/[0.03] transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
                {user && (
                  <Link to="/profile" className="block px-4 py-3 text-lg font-bold text-white rounded-xl hover:bg-white/[0.03] transition-colors">
                    My Account
                  </Link>
                )}
                {isUserAdmin && (
                  <Link to="/admin" className="block px-4 py-3 text-lg font-bold text-emerald-400 rounded-xl hover:bg-emerald-500/[0.05] transition-colors">
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
};
