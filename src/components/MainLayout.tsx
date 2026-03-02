import React from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { WhatsAppFloatingButton } from './WhatsAppFloatingButton';

interface MainLayoutProps {
    children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const location = useLocation();
    const isAdminPage = location.pathname.startsWith('/admin');

    return (
        <div className="min-h-screen flex flex-col bg-black text-white selection:bg-emerald-500/30 selection:text-emerald-500">
            <div className="flex flex-1">
                {/* Admin-only Sidebar */}
                {isAdminPage && <Sidebar />}

                <div className="flex-1 flex flex-col min-w-0">
                    {/* Top Navbar - Sticky for Public, Variable for Admin */}
                    <Navbar />

                    {/* Main Content: pt-16 to accommodate the h-16 Navbar */}
                    <main className={isAdminPage
                        ? 'flex-1 pt-20 px-8 max-w-7xl mx-auto w-full space-y-6'
                        : 'flex-1 pt-16 w-full'
                    }>
                        {children}
                    </main>
                </div>
            </div>

            {/* Footer only on Public pages */}
            {!isAdminPage && <Footer />}

            {/* Direct Support Channel */}
            <WhatsAppFloatingButton />
        </div>
    );
};
