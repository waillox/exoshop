import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Instagram, Twitter, Facebook, ArrowUpRight, Zap } from 'lucide-react';
import { motion } from 'motion/react';

export const Footer = () => {
    return (
        <footer className="relative bg-[#0a0a0a] border-t border-white/[0.04] pt-28 pb-12 overflow-hidden">
            {/* Subtle glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px] bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-16 mb-20">
                    {/* Brand & Mission */}
                    <div className="md:col-span-5 space-y-6">
                        <Link to="/" className="flex items-center gap-2.5 group">
                            <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <Package className="text-black w-5 h-5" />
                            </div>
                            <span className="text-xl font-extrabold text-white tracking-tight">
                                Exo<span className="gradient-text">Shop</span>
                            </span>
                        </Link>
                        <p className="text-neutral-500 text-sm leading-relaxed max-w-sm">
                            Equipping the modern Moroccan professional with premium hardware and elite technology solutions. Your future, delivered.
                        </p>
                        <div className="flex gap-3 pt-2">
                            {[
                                { icon: Instagram, href: '#' },
                                { icon: Twitter, href: '#' },
                                { icon: Facebook, href: '#' },
                            ].map((social, i) => (
                                <a
                                    key={i}
                                    href={social.href}
                                    className="w-11 h-11 glass-card rounded-xl flex items-center justify-center text-neutral-500 hover:text-emerald-400 hover:border-emerald-500/20 transition-all duration-300 hover:-translate-y-1"
                                >
                                    <social.icon className="w-[18px] h-[18px]" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Navigation Columns */}
                    <div className="md:col-span-4 grid grid-cols-2 gap-8">
                        <div className="space-y-5">
                            <h4 className="text-white text-[10px] font-extrabold uppercase tracking-[0.2em]">Discovery</h4>
                            <ul className="space-y-3">
                                {['Smartphones', 'Laptops', 'Audio', 'Gaming'].map((item) => (
                                    <li key={item}>
                                        <Link to="/" className="text-neutral-500 hover:text-emerald-400 text-sm transition-colors duration-300 flex items-center gap-1 group">
                                            {item}
                                            <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="space-y-5">
                            <h4 className="text-white text-[10px] font-extrabold uppercase tracking-[0.2em]">Company</h4>
                            <ul className="space-y-3">
                                <li>
                                    <Link to="/profile" className="text-neutral-500 hover:text-emerald-400 text-sm transition-colors duration-300 flex items-center gap-1 group">
                                        Tracking
                                        <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/auth" className="text-neutral-500 hover:text-emerald-400 text-sm transition-colors duration-300 flex items-center gap-1 group">
                                        Account
                                        <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/wishlist" className="text-neutral-500 hover:text-emerald-400 text-sm transition-colors duration-300 flex items-center gap-1 group">
                                        Wishlist
                                        <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Newsletter / Status */}
                    <div className="md:col-span-3 space-y-6">
                        <h4 className="text-white text-[10px] font-extrabold uppercase tracking-[0.2em]">Status</h4>
                        <div className="glass-card rounded-2xl p-5 space-y-4">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                <span className="text-[11px] font-bold text-emerald-400 tracking-wider">All Systems Operational</span>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold tracking-wider">
                                    <span className="text-neutral-600 uppercase">Delivery</span>
                                    <span className="text-emerald-500">Active</span>
                                </div>
                                <div className="flex justify-between text-[10px] font-bold tracking-wider">
                                    <span className="text-neutral-600 uppercase">Support</span>
                                    <span className="text-emerald-500">24/7</span>
                                </div>
                                <div className="flex justify-between text-[10px] font-bold tracking-wider">
                                    <span className="text-neutral-600 uppercase">Region</span>
                                    <span className="text-neutral-400">Morocco</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-white/[0.04] flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <p className="text-neutral-600 text-[10px] font-bold uppercase tracking-[0.15em]">
                            © 2026 ExoShop Dynamics
                        </p>
                        <span className="text-neutral-800">•</span>
                        <p className="text-neutral-700 text-[10px] font-bold uppercase tracking-[0.15em]">
                            Casablanca, MA
                        </p>
                    </div>
                    <div className="flex gap-8">
                        <a href="#" className="text-neutral-600 hover:text-white text-[10px] font-bold uppercase tracking-[0.15em] transition-colors duration-300 flex items-center gap-1 group">
                            Privacy
                            <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </a>
                        <a href="#" className="text-neutral-600 hover:text-white text-[10px] font-bold uppercase tracking-[0.15em] transition-colors duration-300 flex items-center gap-1 group">
                            Terms
                            <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};
