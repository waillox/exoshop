import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Flame, Plus, Search, Filter, Edit, Trash2,
    Calendar, Clock, Zap, ArrowRight, X,
    Percent, ShoppingBag, TrendingUp, AlertCircle,
    RefreshCcw, Sparkles, Timer, MousePointer2
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn, formatPrice } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import { format, isAfter, isBefore } from 'date-fns';
import toast from 'react-hot-toast';

interface FlashSale {
    id: string;
    product_id: string;
    discount_price: number;
    start_time: string;
    end_time: string;
    is_active: boolean;
    product?: {
        name: string;
        image_url: string;
        price: number;
    };
}

export const FlashSales = () => {
    const [sales, setSales] = useState<FlashSale[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        fetchFlashSales();
    }, []);

    const fetchFlashSales = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('flash_sales')
                .select('*, product:products(name, image_url, price)')
                .order('start_time', { ascending: false });

            if (data) setSales(data);
            if (error) throw error;
        } catch (error: any) {
            toast.error('Failed to load flash sale protocols');
        } finally {
            setLoading(false);
        }
    };

    const getStatus = (sale: FlashSale) => {
        const now = new Date();
        const start = new Date(sale.start_time);
        const end = new Date(sale.end_time);

        if (!sale.is_active) return { label: 'Deactivated', color: 'bg-zinc-800 text-zinc-500' };
        if (isBefore(now, start)) return { label: 'Scheduled', color: 'bg-blue-500/10 text-blue-400' };
        if (isAfter(now, end)) return { label: 'Expired', color: 'bg-red-500/10 text-red-400' };
        return { label: 'Live Now', color: 'bg-emerald-500/10 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]' };
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        Flash Sales
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Deployment of high-velocity time-limited price surges.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="md" onClick={fetchFlashSales}>
                        <RefreshCcw className="w-4 h-4 mr-2" /> Sync Node
                    </Button>
                    <Button variant="primary" size="md" onClick={() => setShowForm(true)}>
                        <Plus className="w-5 h-5 mr-2" /> New Flash Sale
                    </Button>
                </div>
            </div>

            {/* Live Monitor */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="bg-orange-500/[0.02] border-orange-500/10 md:col-span-2">
                    <CardContent className="p-8 flex items-center justify-between">
                        <div className="space-y-2">
                            <p className="text-orange-500 text-[10px] font-black uppercase tracking-[0.3em]">Operational Pulse</p>
                            <h2 className="text-3xl font-black text-white">{sales.filter(s => getStatus(s).label === 'Live Now').length} Active Spikes</h2>
                            <p className="text-xs text-zinc-500 font-bold uppercase">Synthesizing real-time conversion data...</p>
                        </div>
                        <div className="w-16 h-16 rounded-3xl bg-orange-500/10 flex items-center justify-center text-orange-500 animate-pulse">
                            <Flame className="w-8 h-8" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-zinc-900 border-white/5">
                    <CardContent className="p-8">
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Avg. Traction</p>
                        <h2 className="text-2xl font-black text-white">+42.5%</h2>
                        <div className="mt-2 flex items-center gap-1 text-emerald-500">
                            <TrendingUp className="w-3 h-3" />
                            <span className="text-[10px] font-black uppercase">Velocity Increase</span>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-zinc-900 border-white/5">
                    <CardContent className="p-8">
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Scheduled</p>
                        <h2 className="text-2xl font-black text-white">{sales.filter(s => getStatus(s).label === 'Scheduled').length} Nodes</h2>
                        <div className="mt-2 flex items-center gap-1 text-blue-500">
                            <Timer className="w-3 h-3" />
                            <span className="text-[10px] font-black uppercase">Upcoming Windows</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Sales Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [...Array(3)].map((_, i) => <div key={i} className="h-80 bg-zinc-900/50 border border-white/5 rounded-[40px] animate-pulse" />)
                ) : sales.length === 0 ? (
                    <div className="col-span-full py-20 text-center bg-zinc-900/20 rounded-[40px] border border-dashed border-white/5">
                        <Zap className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
                        <h3 className="text-zinc-600 font-black uppercase tracking-[0.4em] text-[10px]">No flash sale events registered</h3>
                    </div>
                ) : (
                    sales.map((sale) => {
                        const status = getStatus(sale);
                        const progress = (() => {
                            const now = new Date().getTime();
                            const start = new Date(sale.start_time).getTime();
                            const end = new Date(sale.end_time).getTime();
                            if (now < start) return 0;
                            if (now > end) return 100;
                            return ((now - start) / (end - start)) * 100;
                        })();

                        return (
                            <Card key={sale.id} className="group relative overflow-hidden bg-[#080808] border-white/5 hover:border-orange-500/20 transition-all duration-500">
                                <div className="absolute top-0 right-0 p-6 z-10">
                                    <span className={cn("px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border", status.color)}>
                                        {status.label}
                                    </span>
                                </div>

                                <div className="p-8 space-y-8">
                                    <div className="flex items-center gap-6">
                                        <div className="w-20 h-20 rounded-2xl bg-zinc-950 border border-white/5 overflow-hidden flex-shrink-0">
                                            <img src={sale.product?.image_url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="text-md font-black text-white uppercase tracking-tighter truncate">{sale.product?.name}</h3>
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className="text-xs font-black text-red-500">{formatPrice(sale.discount_price)}</span>
                                                <span className="text-[10px] text-zinc-600 line-through font-bold">{formatPrice(sale.product?.price || 0)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex flex-col gap-3">
                                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-500">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="w-3 h-3" />
                                                    <span>Timeline Distribution</span>
                                                </div>
                                                <span>{Math.round(progress)}% Complete</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${progress}%` }}
                                                    className="h-full bg-gradient-to-r from-orange-500 to-amber-400 shadow-[0_0_15px_rgba(249,115,22,0.3)]"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 rounded-2xl bg-zinc-900 border border-white/5">
                                                <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">Window Starts</p>
                                                <p className="text-[10px] font-black text-zinc-300 uppercase">{format(new Date(sale.start_time), 'MMM dd, HH:mm')}</p>
                                            </div>
                                            <div className="p-4 rounded-2xl bg-zinc-900 border border-white/5">
                                                <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">Window Ends</p>
                                                <p className="text-[10px] font-black text-zinc-300 uppercase">{format(new Date(sale.end_time), 'MMM dd, HH:mm')}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                        <div className="flex items-center gap-2">
                                            <MousePointer2 className="w-3.5 h-3.5 text-orange-500" />
                                            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Analytics Ready</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button className="p-2 rounded-lg bg-white/5 text-zinc-500 hover:text-white"><Edit className="w-4 h-4" /></button>
                                            <button className="p-2 rounded-lg bg-red-500/5 text-zinc-700 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        );
                    })
                )}
            </div>
        </div>
    );
};
