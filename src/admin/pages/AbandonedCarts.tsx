import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    ShoppingBag, Search, Filter, Mail, ArrowRight,
    RefreshCcw, Clock, DollarSign, User, AlertCircle,
    Send, MoreVertical, X, Calendar, Trash2,
    PieChart, Zap, MousePointer2, Hammer
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn, formatPrice } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface AbandonedCart {
    id: string;
    user_id: string;
    items: any[];
    total: number;
    created_at: string;
    updated_at: string;
    user_name?: string;
    user_email?: string;
}

export const AbandonedCarts = () => {
    const [carts, setCarts] = useState<AbandonedCart[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchAbandonedCarts();
    }, []);

    const fetchAbandonedCarts = async () => {
        setLoading(true);
        try {
            // Simplified fetch - normally joined with profiles
            const { data, error } = await supabase
                .from('carts') // Assuming a carts table exists for session persistence
                .select('*, profile:profiles(full_name, email)')
                .order('updated_at', { ascending: false });

            if (data) {
                const formatted = data.map((c: any) => ({
                    ...c,
                    user_name: c.profile?.full_name || 'Anonymous Node',
                    user_email: c.profile?.email || 'unknown@endpoint.io',
                    total: Array.isArray(c.items) ? c.items.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0) : 0
                }));
                setCarts(formatted);
            }
            if (error) throw error;
        } catch (error: any) {
            toast.error('Failed to parse abandon data');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        Leakage Reports
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Tracking abandoned sessions and high-value cart drops.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="md" onClick={fetchAbandonedCarts}>
                        <RefreshCcw className="w-4 h-4 mr-2" /> Refresh
                    </Button>
                    <Button variant="primary" size="md">
                        Bulk Recovery
                    </Button>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-red-500/[0.01] border-red-500/10">
                    <CardContent className="p-8">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500">
                                <AlertCircle className="w-6 h-6" />
                            </div>
                            <span className="text-[10px] font-black uppercase text-red-500 tracking-widest">Critical Path</span>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Potential Loss</p>
                        <h2 className="text-3xl font-black text-white">{formatPrice(carts.reduce((acc, c) => acc + c.total, 0))}</h2>
                    </CardContent>
                </Card>
                <Card className="bg-blue-500/[0.01] border-blue-500/10">
                    <CardContent className="p-8">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                                <Clock className="w-6 h-6" />
                            </div>
                            <span className="text-[10px] font-black uppercase text-blue-500 tracking-widest">Active Carts</span>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Staleness Factor</p>
                        <h2 className="text-3xl font-black text-white">4.2 Days</h2>
                    </CardContent>
                </Card>
                <Card className="bg-emerald-500/[0.01] border-emerald-500/10">
                    <CardContent className="p-8">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                <Zap className="w-6 h-6" />
                            </div>
                            <span className="text-[10px] font-black uppercase text-emerald-500 tracking-widest">Recovery Rate</span>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Conversion Node</p>
                        <h2 className="text-3xl font-black text-white">12.5%</h2>
                    </CardContent>
                </Card>
            </div>

            {/* List */}
            <Card className="bg-[#050505] border-white/5 overflow-hidden">
                <div className="p-6 border-b border-white/5 bg-black/50 backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h2 className="text-lg font-black text-white tracking-tighter uppercase flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-zinc-500" /> Session Leakage Log
                    </h2>
                    <div className="relative group max-w-sm w-full">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Find victim endpoint..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full bg-[#0a0a0a] border border-white/5 rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-emerald-500/50 transition-all"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-black/30 border-b border-white/5">
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Identity</th>
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Items In Cart</th>
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">At Risk Value</th>
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Last Signal</th>
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Operational Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                [...Array(5)].map((_, i) => <tr key={i} className="animate-pulse h-16 bg-zinc-900/10" />)
                            ) : carts.length === 0 ? (
                                <tr><td colSpan={5} className="py-20 text-center text-zinc-700 font-black uppercase tracking-[0.4em] text-[10px]">No leakage detected</td></tr>
                            ) : (
                                carts.map((cart) => (
                                    <tr key={cart.id} className="group hover:bg-white/[0.01] transition-colors">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center font-black text-zinc-600 text-[10px]">
                                                    {cart.user_name?.charAt(0)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-black text-white uppercase tracking-tight">{cart.user_name}</span>
                                                    <span className="text-[10px] text-zinc-600 font-bold lowercase">{cart.user_email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex -space-x-2">
                                                {cart.items?.slice(0, 3).map((item: any, i: number) => (
                                                    <div key={i} className="w-8 h-8 rounded-lg border-2 border-[#050505] bg-zinc-900 overflow-hidden">
                                                        <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                                                    </div>
                                                ))}
                                                {cart.items?.length > 3 && (
                                                    <div className="w-8 h-8 rounded-lg border-2 border-[#050505] bg-zinc-800 flex items-center justify-center text-[10px] font-black text-zinc-400">
                                                        +{cart.items.length - 3}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="text-sm font-black text-white">{formatPrice(cart.total)}</span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-zinc-400">{format(new Date(cart.updated_at), 'MMM dd, HH:mm')}</span>
                                                <span className="text-[9px] font-black text-orange-500 uppercase tracking-widest mt-0.5">Abandoned Presence</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button variant="outline" size="sm" className="bg-emerald-500/5 text-emerald-500 border-emerald-500/10 hover:bg-emerald-500/10 uppercase font-black text-[9px] tracking-widest py-1.5 px-3">
                                                    <Mail className="w-3 h-3 mr-2" /> Recover Node
                                                </Button>
                                                <button className="p-2 rounded-lg text-zinc-700 hover:text-white transition-colors bg-white/5">
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};
