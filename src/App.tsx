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
      <div className="min-h-screen bg-black flex flex-col items-center justify-center font-black uppercase text-emerald-500 tracking-[0.5em] gap-6 animate-pulse">
        <div className="w-16 h-px bg-emerald-500/20" />
        ExoShop
        <div className="w-16 h-px bg-emerald-500/20" />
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
            background: theme === 'dark' ? '#0a0a0a' : '#fff',
            color: theme === 'dark' ? '#fff' : '#000',
            border: theme === 'dark' ? '1px solid #1a1a1a' : '1px solid #e2e8f0',
            borderRadius: '2rem',
            padding: '1.25rem 2rem',
            fontWeight: 800,
            fontSize: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          },
        }}
      />
    </Router>
  );
}

export default App;
