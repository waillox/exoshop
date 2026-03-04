import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Package, Search, Filter, ArrowUpRight,
    ArrowDownRight, RefreshCcw, AlertCircle,
    CheckCircle, Truck, Clock, MoreVertical,
    Zap, TrendingUp, History, Download,
    Shield, Target, ChevronRight, X
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn, formatPrice } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import toast from 'react-hot-toast';

interface InventoryItem {
    id: string;
    name: string;
    sku: string;
    stock: number;
    price: number;
    category?: string;
    image_url?: string;
    status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export const Inventory = () => {
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('All');

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('products')
                .select('id, name, sku, stock, price, image_url')
                .order('stock', { ascending: true });

            if (data) {
                const formatted = data.map(p => ({
                    ...p,
                    status: p.stock > 10 ? 'In Stock' : p.stock > 0 ? 'Low Stock' : 'Out of Stock'
                })) as InventoryItem[];
                setInventory(formatted);
            }
            if (error) throw error;
        } catch (error: any) {
            toast.error('Failed to update inventory matrix');
        } finally {
            setLoading(false);
        }
    };

    const filtered = inventory.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === 'All' || p.status === filter;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        Inventory Control
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Managing stock levels, SKUs and replenishment pipelines.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="md" onClick={fetchInventory}>
                        <RefreshCcw className="w-4 h-4 mr-2" /> Synch
                    </Button>
                    <Button variant="primary" size="md">
                        Bulk Refresher
                    </Button>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-emerald-500/[0.01] border-white/5">
                    <CardContent className="p-6">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6">
                            <CheckCircle className="w-5 h-5" />
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Stocked Assets</p>
                        <h2 className="text-2xl font-black text-white">{inventory.filter(i => i.status === 'In Stock').length} Nodes</h2>
                    </CardContent>
                </Card>
                <Card className="bg-orange-500/[0.01] border-white/5">
                    <CardContent className="p-6">
                        <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500 mb-6">
                            <AlertCircle className="w-5 h-5" />
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Critically Low</p>
                        <h2 className="text-2xl font-black text-white">{inventory.filter(i => i.status === 'Low Stock').length} Alerts</h2>
                    </CardContent>
                </Card>
                <Card className="bg-red-500/[0.01] border-white/5">
                    <CardContent className="p-6">
                        <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 mb-6">
                            <Zap className="w-5 h-5" />
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Depleted Clusters</p>
                        <h2 className="text-2xl font-black text-white">{inventory.filter(i => i.status === 'Out of Stock').length} Expired</h2>
                    </CardContent>
                </Card>
            </div>

            {/* Content Area */}
            <Card className="bg-[#050505] border-white/5 overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-black/50 backdrop-blur-xl">
                    <div className="flex bg-black p-1 rounded-xl border border-white/5 overflow-x-auto">
                        {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={cn(
                                    "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                                    filter === f ? "bg-white text-black" : "text-zinc-500 hover:text-white"
                                )}
                            >
                                {f}
                            </button>
                        ))}
                    </div>

                    <div className="relative group max-w-sm w-full">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Find Asset by name or SKU..."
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
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Asset Node</th>
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">SKU Identity</th>
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Stock Capacity</th>
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Yield</th>
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Status Matrix</th>
                                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                [...Array(5)].map((_, i) => <tr key={i} className="animate-pulse py-10 h-20 bg-zinc-900/10" />)
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={6} className="py-20 text-center text-zinc-600 font-black uppercase tracking-widest text-[10px]">No records detected</td></tr>
                            ) : (
                                filtered.map((item) => (
                                    <tr key={item.id} className="group hover:bg-white/[0.01] transition-colors">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-white/5 overflow-hidden">
                                                    <img src={item.image_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                                </div>
                                                <span className="text-xs font-black text-white uppercase tracking-tight truncate max-w-[200px]">{item.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{item.sku || 'UNASSIGNED'}</span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                    <div
                                                        className={cn("h-full transition-all duration-500",
                                                            item.stock > 10 ? "bg-emerald-500" : item.stock > 0 ? "bg-orange-500" : "bg-red-500"
                                                        )}
                                                        style={{ width: `${Math.min(100, (item.stock / 50) * 100)}%` }}
                                                    />
                                                </div>
                                                <span className="text-[10px] font-black text-zinc-300 uppercase">{item.stock}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="text-xs font-black text-white">{formatPrice(item.price)}</span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <Badge variant={item.status === 'In Stock' ? 'success' : item.status === 'Low Stock' ? 'warning' : 'error'}>
                                                {item.status}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-white transition-all"><Plus className="w-4 h-4" /></button>
                                                <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-white transition-all"><History className="w-4 h-4" /></button>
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

const Plus = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
);
