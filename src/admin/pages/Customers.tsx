import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Users, Search, Filter, MoreVertical,
    ChevronDown, X, User, Mail, Smartphone,
    MapPin, Calendar, DollarSign, ExternalLink,
    TrendingUp, Award, Clock, ArrowRight,
    ShoppingBag, Star, Shield, RefreshCcw
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn, formatPrice } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface Customer {
    id: string;
    full_name: string;
    email: string;
    phone: string;
    city: string;
    reward_points: number;
    created_at: string;
    totalSpent: number;
    orderCount: number;
    segment: 'VIP' | 'High Spender' | 'Standard' | 'Inactive';
    lastOrderDate: string;
}

export const Customers = () => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [segmentFilter, setSegmentFilter] = useState('All');

    // Detail View
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/customers');
            if (res.ok) {
                const data = await res.json();
                setCustomers(data);
            }
        } catch (error) {
            console.error('Failed to fetch customers:', error);
            toast.error('Failed to aggregate customer data');
        } finally {
            setLoading(false);
        }
    };

    const filteredCustomers = customers.filter(c => {
        const name = c.full_name || '';
        const email = c.email || '';
        const matchesSearch = name.toLowerCase().includes(search.toLowerCase()) || email.toLowerCase().includes(search.toLowerCase());
        const matchesSegment = segmentFilter === 'All' || c.segment === segmentFilter;
        return matchesSearch && matchesSegment;
    });

    const getSegmentStyles = (segment: string) => {
        switch (segment) {
            case 'VIP': return "bg-purple-500/10 text-purple-400 border-purple-500/20";
            case 'High Spender': return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
            case 'Inactive': return "bg-red-500/10 text-red-400 border-red-500/20";
            default: return "bg-zinc-800 text-zinc-400 border-white/5";
        }
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        Customers
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Analyze user behavior, segments and lifecycle.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="md" onClick={fetchCustomers}>
                        <RefreshCcw className="w-4 h-4 mr-2" /> Sync Node
                    </Button>
                    <Button variant="primary" size="md">
                        Segment Report
                    </Button>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-emerald-500/[0.02] border-emerald-500/10">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                <Users className="w-5 h-5" />
                            </div>
                            <span className="text-emerald-500 text-[10px] font-black uppercase tracking-widest">+4 New</span>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Total Profiles</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">{customers.length}</h2>
                    </CardContent>
                </Card>
                <Card className="bg-purple-500/[0.02] border-purple-500/10">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                                <Award className="w-5 h-5" />
                            </div>
                            <span className="text-purple-500 text-[10px] font-black uppercase tracking-widest">Top 5%</span>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">VIP Nodes</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">{customers.filter(c => c.segment === 'VIP').length}</h2>
                    </CardContent>
                </Card>
                <Card className="bg-blue-500/[0.02] border-blue-500/10">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                                <Star className="w-5 h-5" />
                            </div>
                            <span className="text-blue-500 text-[10px] font-black uppercase tracking-widest">Loyalty</span>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Avg. Reward Score</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">420 pts</h2>
                    </CardContent>
                </Card>
            </div>

            {/* Filters Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex bg-black p-1 rounded-xl border border-white/5 overflow-x-auto scrollbar-hide">
                    {['All', 'VIP', 'High Spender', 'Standard', 'Inactive'].map(seg => (
                        <button
                            key={seg}
                            onClick={() => setSegmentFilter(seg)}
                            className={cn(
                                "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                                segmentFilter === seg ? "bg-white text-black shadow-lg" : "text-zinc-500 hover:text-white"
                            )}
                        >
                            {seg}
                        </button>
                    ))}
                </div>

                <div className="relative group max-w-sm w-full">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search Identity or Email..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-[#0a0a0a] border border-white/5 rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-emerald-500/50 transition-all"
                    />
                </div>
            </div>

            {/* Customers Table */}
            {loading ? (
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => <div key={i} className="h-24 bg-zinc-900/50 border border-white/5 rounded-2xl animate-pulse" />)}
                </div>
            ) : filteredCustomers.length === 0 ? (
                <Card className="py-20 flex flex-col items-center justify-center text-center">
                    <Users className="w-12 h-12 text-zinc-700 mb-4" />
                    <h3 className="text-lg font-bold text-white uppercase tracking-tight">No identities detected</h3>
                </Card>
            ) : (
                <Card className="overflow-hidden border-white/5 shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-black/50 border-b border-white/5">
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Identity</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Segment</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">History</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Lifetime Value</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Status</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredCustomers.map((c) => (
                                    <tr key={c.id} className="group hover:bg-white/[0.01] transition-colors cursor-pointer" onClick={() => setSelectedCustomer(c)}>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center font-black text-zinc-600 uppercase">
                                                    {c.full_name?.charAt(0) || '?'}
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-xs font-black text-white uppercase truncate tracking-tight group-hover:text-emerald-400 transition-colors">{c.full_name || 'Anonymous Node'}</span>
                                                    <span className="text-[10px] text-zinc-600 font-bold truncate lowercase mt-0.5">{c.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={cn("px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border", getSegmentStyles(c.segment))}>
                                                {c.segment}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-zinc-300">{c.orderCount} Orders</span>
                                                <span className="text-[9px] text-zinc-600 font-black tracking-widest uppercase mt-1">Last: {c.lastOrderDate ? format(new Date(c.lastOrderDate), 'MMM dd') : 'Never'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-emerald-500">{formatPrice(c.totalSpent)}</span>
                                                <span className="text-[9px] text-zinc-600 font-black tracking-widest uppercase mt-1">{c.reward_points} Reward Points</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Online</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <button className="p-2 rounded-lg text-zinc-500 hover:text-white transition-colors bg-white/5 opacity-0 group-hover:opacity-100">
                                                <MoreVertical className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {/* DETAIL SIDEBAR */}
            <AnimatePresence>
                {selectedCustomer && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedCustomer(null)}
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 bottom-0 w-full lg:w-[600px] bg-[#050505] border-l border-white/10 z-[110] flex flex-col shadow-[-50px_0_100px_rgba(0,0,0,0.5)]"
                        >
                            <div className="h-20 px-8 border-b border-white/5 flex items-center justify-between bg-black/50 backdrop-blur-xl">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-black text-sm uppercase">
                                        {selectedCustomer.full_name?.charAt(0)}
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black text-white tracking-tighter uppercase">{selectedCustomer.full_name}</h2>
                                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em] mt-0.5 flex items-center gap-2">
                                            <Shield className="w-3 h-3 text-zinc-700" /> Member since {format(new Date(selectedCustomer.created_at), 'MMM yyyy')}
                                        </p>
                                    </div>
                                </div>
                                <button onClick={() => setSelectedCustomer(null)} className="p-3 rounded-2xl bg-white/5 text-zinc-400 hover:text-white transition-all"><X className="w-6 h-6" /></button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-10">
                                {/* Section: Summary */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-6 rounded-3xl bg-zinc-900 border border-white/5 space-y-1">
                                        <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Lifetime Spending</p>
                                        <p className="text-xl font-black text-white">{formatPrice(selectedCustomer.totalSpent)}</p>
                                    </div>
                                    <div className="p-6 rounded-3xl bg-zinc-900 border border-white/5 space-y-1">
                                        <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Reward Balance</p>
                                        <p className="text-xl font-black text-emerald-500">{selectedCustomer.reward_points} PTS</p>
                                    </div>
                                </div>

                                {/* Section: Engagement Details */}
                                <section>
                                    <h4 className="flex items-center gap-2 text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] mb-6">
                                        <TrendingUp className="w-3.5 h-3.5" /> Lifecycle Intelligence
                                    </h4>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                                            <div className="flex items-center gap-3">
                                                <ShoppingBag className="w-4 h-4 text-zinc-500" />
                                                <span className="text-xs font-bold text-zinc-300">Total Purchase Volume</span>
                                            </div>
                                            <span className="text-xs font-black text-white">{selectedCustomer.orderCount} Orders</span>
                                        </div>
                                        <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                                            <div className="flex items-center gap-3">
                                                <Clock className="w-4 h-4 text-zinc-500" />
                                                <span className="text-xs font-bold text-zinc-300">Average Order Interval</span>
                                            </div>
                                            <span className="text-xs font-black text-white">14.2 Days</span>
                                        </div>
                                        <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                                            <div className="flex items-center gap-3">
                                                <Award className="w-4 h-4 text-purple-500" />
                                                <span className="text-xs font-bold text-zinc-300">Reward Tier</span>
                                            </div>
                                            <Badge variant="purple">Platinum Node</Badge>
                                        </div>
                                    </div>
                                </section>

                                {/* Section: Contact Bridge */}
                                <section>
                                    <h4 className="flex items-center gap-2 text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] mb-6">
                                        <MapPin className="w-3.5 h-3.5" /> Network Endpoints
                                    </h4>
                                    <div className="space-y-4">
                                        <div className="p-5 rounded-2xl bg-zinc-900 border border-white/5 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 rounded-xl bg-black border border-white/5 text-zinc-500"><Mail className="w-4 h-4" /></div>
                                                <div className="flex flex-col">
                                                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Email Protocol</p>
                                                    <p className="text-xs font-black text-white">{selectedCustomer.email}</p>
                                                </div>
                                            </div>
                                            <button className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Copy</button>
                                        </div>
                                        <div className="p-5 rounded-2xl bg-zinc-900 border border-white/5 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 rounded-xl bg-black border border-white/5 text-zinc-500"><Smartphone className="w-4 h-4" /></div>
                                                <div className="flex flex-col">
                                                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Mobile Node</p>
                                                    <p className="text-xs font-black text-white">{selectedCustomer.phone}</p>
                                                </div>
                                            </div>
                                            <button className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Call</button>
                                        </div>
                                    </div>
                                </section>
                            </div>

                            {/* Footer Actions */}
                            <div className="h-24 px-8 border-t border-white/5 flex items-center gap-4 bg-black/50 backdrop-blur-xl">
                                <Button variant="outline" size="lg" className="flex-1">Restrict Node</Button>
                                <Button variant="primary" size="lg" className="flex-1">Message via WhatsApp</Button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
