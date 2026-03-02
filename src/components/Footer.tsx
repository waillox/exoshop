import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Instagram, Twitter, Facebook, ArrowUpRight } from 'lucide-react';

export const Footer = () => {
    return (
        <footer className="bg-black border-t border-neutral-900 pt-24 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-16 mb-16">
                    {/* Brand & Mission */}
                    <div className="space-y-6">
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                                <Package className="text-black w-5 h-5" />
                            </div>
                            <span className="text-xl font-bold text-white tracking-tighter uppercase">ExoShop</span>
                        </Link>
                        <p className="text-neutral-500 text-sm leading-relaxed max-w-xs">
                            Equipping the modern Moroccan professional with premium hardware and elite technology solutions for 2026.
                        </p>
                    </div>

                    {/* Navigation */}
                    <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <h4 className="text-white text-[10px] font-black uppercase tracking-widest">Discovery</h4>
                            <ul className="space-y-3">
                                <li><Link to="/" className="text-neutral-500 hover:text-emerald-500 text-sm transition-colors">Smartphones</Link></li>
                                <li><Link to="/" className="text-neutral-500 hover:text-emerald-500 text-sm transition-colors">Laptops</Link></li>
                                <li><Link to="/" className="text-neutral-500 hover:text-emerald-500 text-sm transition-colors">Audio</Link></li>
                            </ul>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-white text-[10px] font-black uppercase tracking-widest">Company</h4>
                            <ul className="space-y-3">
                                <li><Link to="/profile" className="text-neutral-500 hover:text-emerald-500 text-sm transition-colors">Tracking</Link></li>
                                <li><Link to="/auth" className="text-neutral-500 hover:text-emerald-500 text-sm transition-colors">Account</Link></li>
                                <li><Link to="/wishlist" className="text-neutral-500 hover:text-emerald-500 text-sm transition-colors">Wishlist</Link></li>
                            </ul>
                        </div>
                    </div>

                    {/* Social & Legal */}
                    <div className="space-y-6">
                        <h4 className="text-white text-[10px] font-black uppercase tracking-widest">Connect</h4>
                        <div className="flex gap-4">
                            <a href="#" className="w-10 h-10 bg-neutral-900 border border-neutral-800 rounded-xl flex items-center justify-center text-neutral-400 hover:text-emerald-400 transition-all hover:-translate-y-1">
                                <Instagram className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 bg-neutral-900 border border-neutral-800 rounded-xl flex items-center justify-center text-neutral-400 hover:text-emerald-400 transition-all hover:-translate-y-1">
                                <Twitter className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 bg-neutral-900 border border-neutral-800 rounded-xl flex items-center justify-center text-neutral-400 hover:text-emerald-400 transition-all hover:-translate-y-1">
                                <Facebook className="w-5 h-5" />
                            </a>
                        </div>
                        <p className="text-neutral-600 text-[10px] font-bold uppercase tracking-widest">
                            Authorized Dealer • Casablanca, MA
                        </p>
                    </div>
                </div>

                <div className="pt-8 border-t border-neutral-900 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-neutral-600 text-[10px] font-bold uppercase tracking-widest">
                        © 2026 ExoShop Dynamics. All Rights Reserved.
                    </p>
                    <div className="flex gap-8">
                        <a href="#" className="text-neutral-600 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center gap-1">Privacy <ArrowUpRight className="w-3 h-3" /></a>
                        <a href="#" className="text-neutral-600 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center gap-1">Terms <ArrowUpRight className="w-3 h-3" /></a>
                    </div>
                </div>
            </div>
        </footer>
    );
};
