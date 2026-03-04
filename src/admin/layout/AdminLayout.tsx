import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    LayoutDashboard, Package, ShoppingBag, Users, BarChart3,
    Settings as SettingsIcon, Bell, Search, Menu, X, LogOut, ChevronRight,
    Zap, MessageSquare, Heart, Bookmark, ChevronDown,
    Command, HelpCircle, User, Activity, Smartphone, Flame, MousePointer2
} from 'lucide-react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { useAuth } from '../../store/useAuth';

const MENU_ITEMS = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        path: '/admin'
    },
    {
        id: 'products',
        label: 'Products',
        icon: Package,
        path: '/admin/products',
        submenu: [
            { label: 'All Products', path: '/admin/products' },
            { label: 'Taxonomy', path: '/admin/categories' },
            { label: 'Inventory Control', path: '/admin/inventory' },
        ]
    },
    {
        id: 'orders',
        label: 'Orders',
        icon: ShoppingBag,
        path: '/admin/orders'
    },
    {
        id: 'customers',
        label: 'Customers',
        icon: Users,
        path: '/admin/customers'
    },
    {
        id: 'marketing',
        label: 'Marketing',
        icon: Zap,
        path: '/admin/marketing',
        submenu: [
            { label: 'Campaign Hub', path: '/admin/marketing' },
            { label: 'Flash Sales', path: '/admin/marketing/flash-sales' },
            { label: 'Leakage Control', path: '/admin/marketing/abandoned' },
        ]
    },
    { id: 'analytics', label: 'Intelligence', icon: BarChart3, path: '/admin/analytics' },
    { id: 'reviews', label: 'Social Proof', icon: MessageSquare, path: '/admin/reviews' },
    { id: 'wishlist', label: 'Demand Matrix', icon: Heart, path: '/admin/wishlist' },
    { id: 'settings', label: 'Configuration', icon: SettingsIcon, path: '/admin/settings' },
];

export const AdminLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    // Persist sidebar state
    useEffect(() => {
        const stored = localStorage.getItem('admin_sidebar_expanded');
        if (stored !== null) setIsSidebarOpen(stored === 'true');
    }, []);

    const toggleSidebar = () => {
        const newState = !isSidebarOpen;
        setIsSidebarOpen(newState);
        localStorage.setItem('admin_sidebar_expanded', String(newState));
    };

    const toggleSubmenu = (id: string) => {
        if (expandedMenu === id) setExpandedMenu(null);
        else setExpandedMenu(id);
        if (!isSidebarOpen) setIsSidebarOpen(true);
    };

    return (
        <div className="min-h-screen bg-[#050505] text-zinc-100 flex overflow-hidden font-sans selection:bg-emerald-500/30 selection:text-emerald-400">
            {/* Background elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 blur-[150px] rounded-full translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 blur-[150px] rounded-full -translate-x-1/2 translate-y-1/2" />
            </div>

            {/* Desktop Sidebar */}
            <motion.aside
                initial={false}
                animate={{ width: isSidebarOpen ? 260 : 80 }}
                className={cn(
                    "hidden md:flex flex-col border-r border-white/5 bg-[#0a0a0a]/80 backdrop-blur-xl relative z-40 shadow-[20px_0_50px_rgba(0,0,0,0.5)]",
                    "transition-all duration-300 ease-in-out"
                )}
            >
                {/* Brand Section */}
                <div className="h-16 flex items-center px-5 border-b border-white/5 mb-4">
                    <Link to="/admin" className="flex items-center gap-3 group">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
                            <Smartphone className="w-5 h-5 text-black stroke-[2.5]" />
                        </div>
                        <AnimatePresence mode="wait">
                            {isSidebarOpen && (
                                <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="flex flex-col whitespace-nowrap overflow-hidden"
                                >
                                    <span className="text-sm font-black uppercase tracking-widest leading-none bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
                                        ExoShop
                                    </span>
                                    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">Command Center</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Link>
                </div>

                {/* Main Navigation */}
                <nav className="flex-1 overflow-y-auto py-2 px-3 space-y-1.5 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                    {MENU_ITEMS.map((item) => {
                        const isActive = location.pathname === item.path || (item.id !== 'dashboard' && location.pathname.startsWith(item.path));
                        const isExpanded = expandedMenu === item.id;

                        return (
                            <div key={item.id} className="space-y-1">
                                <Link
                                    to={item.submenu ? '#' : item.path}
                                    onClick={item.submenu ? (e) => { e.preventDefault(); toggleSubmenu(item.id); } : undefined}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative overflow-hidden",
                                        isActive && !item.submenu
                                            ? "bg-white text-black shadow-[0_10px_20px_rgba(255,255,255,0.05)] border border-white/10"
                                            : "text-zinc-400 hover:text-zinc-100 hover:bg-white/5 border border-transparent"
                                    )}
                                >
                                    <item.icon className={cn(
                                        "w-5 h-5 transition-colors duration-300",
                                        isActive ? "text-emerald-400" : "text-zinc-500 group-hover:text-emerald-300"
                                    )} />
                                    <AnimatePresence>
                                        {isSidebarOpen && (
                                            <motion.span
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="text-[11px] font-black uppercase tracking-widest flex-1"
                                            >
                                                {item.label}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>

                                    {isSidebarOpen && item.submenu && (
                                        <ChevronDown className={cn(
                                            "w-3 h-3 transition-transform duration-300",
                                            isExpanded && "rotate-180"
                                        )} />
                                    )}

                                    {isActive && !isSidebarOpen && (
                                        <div className="absolute right-0 w-1 h-5 bg-emerald-500 rounded-l-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                    )}
                                </Link>

                                {/* Submenu */}
                                <AnimatePresence>
                                    {isSidebarOpen && item.submenu && isExpanded && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="ml-5 pl-4 border-l border-white/5 space-y-1 overflow-hidden"
                                        >
                                            {item.submenu.map((sub) => (
                                                <Link
                                                    key={sub.path}
                                                    to={sub.path}
                                                    className={cn(
                                                        "block py-2 text-[10px] font-black uppercase tracking-widest transition-colors hover:text-emerald-400",
                                                        location.pathname === sub.path ? "text-emerald-400" : "text-zinc-600"
                                                    )}
                                                >
                                                    {sub.label}
                                                </Link>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </nav>

                {/* Footer Navigation */}
                <div className="p-4 border-t border-white/5 space-y-3">
                    <div className="flex items-center gap-3 px-2">
                        <div className="relative">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 border border-white/10 flex items-center justify-center text-[10px] font-bold uppercase overflow-hidden group/avatar">
                                <User className="w-4 h-4 text-zinc-400 group-hover/avatar:text-zinc-100 transition-colors" />
                            </div>
                            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#0a0a0a] rounded-full" />
                        </div>
                        {isSidebarOpen && (
                            <div className="flex flex-col min-w-0">
                                <p className="text-[10px] font-black uppercase truncate text-zinc-200">{user?.email?.split('@')[0] || 'Administrator'}</p>
                                <p className="text-[9px] text-zinc-600 font-black uppercase tracking-tight">Root Node</p>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <button
                            onClick={toggleSidebar}
                            className="bg-white/5 hover:bg-white/10 h-10 rounded-xl flex items-center justify-center transition-all group"
                        >
                            <ChevronRight className={cn("w-4 h-4 text-zinc-500 group-hover:text-zinc-100 transition-transform duration-300", isSidebarOpen && "rotate-180")} />
                        </button>
                        <button
                            onClick={() => logout()}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-500 h-10 rounded-xl flex items-center justify-center gap-2 transition-all font-bold text-xs"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </motion.aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                {/* Header */}
                <header className="h-16 flex items-center justify-between px-6 border-b border-white/5 bg-[#050505]/60 backdrop-blur-md sticky top-0 z-30">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            className="md:hidden p-2 text-zinc-400 hover:text-white"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        <div className="hidden lg:flex items-center gap-2 text-[10px] uppercase font-black tracking-widest text-zinc-600">
                            <Command className="w-3.5 h-3.5" />
                            <span>Root</span>
                            <span className="text-zinc-800">/</span>
                            <span className="text-zinc-400">{location.pathname.split('/').filter(Boolean).slice(-1)[0] || 'Dashboard'}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 lg:gap-6">
                        <div className="relative group hidden sm:block">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-emerald-500 flex items-center justify-center pointer-events-none transition-colors">
                                <Search className="w-3.5 h-3.5" strokeWidth={3} />
                            </div>
                            <input
                                type="text"
                                placeholder="Universal Search... (⌘K)"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-48 lg:w-72 bg-white/[0.03] border border-white/5 rounded-xl pl-9 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-emerald-500/50 focus:bg-white/[0.05] focus:ring-1 focus:ring-emerald-500/10 transition-all placeholder:text-zinc-600 placeholder:font-bold placeholder:uppercase placeholder:tracking-tighter"
                            />
                        </div>

                        <div className="flex items-center gap-2 lg:gap-4">
                            <button className="p-2.5 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-all relative">
                                <Bell className="w-4.5 h-4.5" />
                                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-emerald-500 border-2 border-[#050505]" />
                            </button>
                            <Link to="/admin/settings" className="p-2.5 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-all">
                                <SettingsIcon className="w-4.5 h-4.5" />
                            </Link>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar">
                    <div className="max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-2 duration-700">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* Mobile Navigation Sidebar */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMobileMenuOpen(false)}
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] md:hidden"
                        />
                        <motion.div
                            initial={{ x: -280 }}
                            animate={{ x: 0 }}
                            exit={{ x: -280 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed left-0 top-0 bottom-0 w-72 bg-[#0a0a0a] border-r border-white/5 z-[101] md:hidden flex flex-col"
                        >
                            <div className="h-16 flex items-center justify-between px-6 border-b border-white/5">
                                <div className="flex items-center gap-3">
                                    <Smartphone className="w-6 h-6 text-emerald-500" />
                                    <span className="text-[11px] font-black uppercase tracking-widest text-white">ExoShop Root</span>
                                </div>
                                <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-zinc-500 hover:text-white bg-white/5 rounded-lg">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
                                {MENU_ITEMS.map((item) => (
                                    <div key={item.id}>
                                        <Link
                                            to={item.path}
                                            onClick={() => setMobileMenuOpen(false)}
                                            className={cn(
                                                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                                                location.pathname === item.path ? "bg-white text-black font-black" : "text-zinc-400 hover:bg-white/5"
                                            )}
                                        >
                                            <item.icon className="w-5 h-5" />
                                            <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
