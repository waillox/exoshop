import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, User, Heart, Settings, ShieldCheck, Package, LayoutDashboard } from 'lucide-react';
import { cn, isAdmin } from '../lib/utils';
import { useAuth } from '../store/useAuth';

export const Sidebar = () => {
    const { user } = useAuth();
    const location = useLocation();
    const adminMode = isAdmin(user);

    const menuItems = [
        { icon: Home, label: 'Storefront', path: '/' },
        { icon: Heart, label: 'Wishlist', path: '/wishlist' },
        { icon: User, label: 'Profile', path: '/profile' },
    ];

    const adminItems = [
        { icon: LayoutDashboard, label: 'Analytics', path: '/admin' },
        { icon: Package, label: 'Inventory', path: '/admin' },
        { icon: Settings, label: 'Settings', path: '/admin' },
    ];

    return (
        <aside className="hidden lg:flex w-64 flex-col bg-black border-r border-neutral-800 h-screen sticky top-0 overflow-hidden">
            <div className="p-8 h-16 flex items-center border-b border-neutral-800">
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center p-1.5 transition-transform group-hover:scale-105">
                        <Package className="text-black w-full h-full" />
                    </div>
                    <span className="text-lg font-bold text-white tracking-tighter uppercase">ExoShop</span>
                </Link>
            </div>

            <nav className="flex-1 p-6 space-y-8 overflow-y-auto scrollbar-hide">
                {/* Discovery Section */}
                <div className="space-y-2">
                    <div className="text-[10px] font-black text-neutral-600 uppercase tracking-[0.2em] px-3 mb-4">Discovery</div>
                    {menuItems.map((item) => (
                        <Link
                            key={item.path + item.label}
                            to={item.path}
                            className={cn(
                                "flex items-center gap-3 px-3 py-3 rounded-xl text-xs font-bold transition-all group",
                                location.pathname === item.path
                                    ? "bg-white text-black shadow-2xl"
                                    : "text-neutral-500 hover:text-white hover:bg-neutral-900"
                            )}
                        >
                            <item.icon className={cn("w-4 h-4", location.pathname === item.path ? "text-black" : "text-neutral-500 group-hover:text-emerald-500")} />
                            {item.label}
                        </Link>
                    ))}
                </div>

                {/* Management Section - Only for Admins */}
                {adminMode && (
                    <div className="space-y-2">
                        <div className="text-[10px] font-black text-emerald-500/60 uppercase tracking-[0.2em] px-3 mb-4">Management</div>
                        {adminItems.map((item) => (
                            <Link
                                key={item.path + item.label}
                                to={item.path}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all group",
                                    location.pathname === item.path
                                        ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                                        : "text-neutral-500 hover:text-white hover:bg-neutral-900"
                                )}
                            >
                                <item.icon className={cn("w-4 h-4", location.pathname === item.path ? "text-black" : "text-neutral-500 group-hover:text-emerald-400")} />
                                {item.label}
                            </Link>
                        ))}
                    </div>
                )}
            </nav>

            <div className="p-6">
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-4">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black text-neutral-600 uppercase tracking-widest">Admin Console</p>
                        <p className="text-white text-[10px] font-bold">V 2.6.0 Stable</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};
