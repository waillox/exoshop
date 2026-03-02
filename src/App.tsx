import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MainLayout } from './components/MainLayout';
import { Home } from './pages/Home';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { AdminDashboard } from './pages/AdminDashboard';
import { Auth } from './pages/Auth';
import { Profile } from './pages/Profile';
import { Wishlist } from './pages/Wishlist';
import { useAuth } from './store/useAuth';
import { useI18n } from './lib/i18n';
import { useTheme } from './store/useTheme';
import { isAdmin } from './lib/utils';

function App() {
  const { init: initAuth, user, loading: authLoading } = useAuth();
  const { dir, locale } = useI18n();
  const { theme } = useTheme();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    document.documentElement.dir = dir();
    document.documentElement.lang = locale;
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [dir, locale, theme]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-8">
        {/* Glow orb */}
        <div className="relative">
          <div className="absolute inset-0 w-20 h-20 rounded-full bg-emerald-500/20 blur-xl animate-pulse" />
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center animate-pulse">
            <span className="text-black font-extrabold text-2xl tracking-tighter">E</span>
          </div>
        </div>
        <div className="space-y-2 text-center">
          <p className="font-extrabold uppercase text-white tracking-[0.3em] text-sm">ExoShop</p>
          <p className="text-neutral-600 text-[10px] font-bold uppercase tracking-[0.2em]">Loading Experience</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />

          {/* Protected Admin Route */}
          <Route
            path="/admin"
            element={
              isAdmin(user)
                ? <AdminDashboard />
                : <Navigate to="/" replace />
            }
          />

          <Route path="/auth" element={!user ? <Auth /> : <Navigate to="/profile" replace />} />
          <Route path="/profile" element={user ? <Profile /> : <Navigate to="/auth" replace />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MainLayout>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#0a0a0a',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '1rem',
            padding: '1rem 1.5rem',
            fontWeight: 700,
            fontSize: '12px',
            letterSpacing: '0.05em',
            boxShadow: '0 25px 60px -12px rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(20px)',
          },
        }}
      />
    </Router>
  );
}

export default App;
