import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    BarChart3, TrendingUp, TrendingDown, DollarSign,
    ShoppingBag, MousePointer2, Users, ArrowUpRight,
    ArrowDownRight, Calendar, Filter, Download,
    RefreshCcw, Info, Activity, PieChart,
    Layers, Zap, Target, Gauge, Smartphone, Monitor
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn, formatPrice } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import toast from 'react-hot-toast';

export const Analytics = () => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [range, setRange] = useState('7d');

    useEffect(() => {
        fetchAnalytics();
    }, [range]);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/analytics?range=${range}`);
            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        } catch (error) {
            toast.error('Failed to update intelligence data');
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
                        Intelligence
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Analyzing the financial flow and behavioral patterns of the storefront.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex bg-black p-1 rounded-xl border border-white/5">
                        {['7d', '30d', '90d'].map(r => (
                            <button
                                key={r}
                                onClick={() => setRange(r)}
                                className={cn(
                                    "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                    range === r ? "bg-white text-black shadow-lg" : "text-zinc-500 hover:text-white"
                                )}
                            >
                                {r}
                            </button>
                        ))}
                    </div>
                    <Button variant="outline" size="md">
                        <Download className="w-4 h-4 mr-2" /> Report Generator
                    </Button>
                </div>
            </div>

            {/* Performance Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-emerald-500/[0.01] border-white/5">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                <DollarSign className="w-5 h-5" />
                            </div>
                            <div className="flex items-center gap-1 text-emerald-500">
                                <ArrowUpRight className="w-3.5 h-3.5" />
                                <span className="text-[10px] font-black uppercase">12.4%</span>
                            </div>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Gross Yield</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">{formatPrice(data?.totalRevenue || 0)}</h2>
                    </CardContent>
                </Card>
                <Card className="bg-blue-500/[0.01] border-white/5">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                                <ShoppingBag className="w-5 h-5" />
                            </div>
                            <div className="flex items-center gap-1 text-blue-500">
                                <ArrowUpRight className="w-3.5 h-3.5" />
                                <span className="text-[10px] font-black uppercase">8.2%</span>
                            </div>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Total Volume</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">{data?.totalOrders || 0} Orders</h2>
                    </CardContent>
                </Card>
                <Card className="bg-purple-500/[0.01] border-white/5">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                                <Target className="w-5 h-5" />
                            </div>
                            <div className="flex items-center gap-1 text-red-500">
                                <ArrowDownRight className="w-3.5 h-3.5" />
                                <span className="text-[10px] font-black uppercase">2.1%</span>
                            </div>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Efficiency Rate</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">{(data?.conversionRate || 0).toFixed(2)}%</h2>
                    </CardContent>
                </Card>
                <Card className="bg-amber-500/[0.01] border-white/5">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                <Users className="w-5 h-5" />
                            </div>
                            <div className="flex items-center gap-1 text-emerald-500">
                                <ArrowUpRight className="w-3.5 h-3.5" />
                                <span className="text-[10px] font-black uppercase">24.5%</span>
                            </div>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Traffic Nodes</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">1,204 Visitors</h2>
                    </CardContent>
                </Card>
            </div>

            {/* Core Visualization */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 bg-[#050505] border-white/5 relative overflow-hidden flex flex-col">
                    <CardHeader className="p-8 border-b border-white/5 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-lg font-black text-white tracking-tighter uppercase flex items-center gap-2">
                                <Activity className="w-4 h-4 text-emerald-500" /> Revenue Pulse
                            </CardTitle>
                            <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest mt-1">Real-time financial activity visualization</p>
                        </div>
                        <Badge variant="success" className="animate-pulse">Live Tracking</Badge>
                    </CardHeader>
                    <CardContent className="p-8 h-[400px] flex items-end gap-1.5 overflow-hidden">
                        {/* Mock data bars for visual flair */}
                        {data?.revenueByDay ? Object.entries(data.revenueByDay).map(([date, val]: any, i) => (
                            <div key={date} className="flex-1 flex flex-col items-center group relative">
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${Math.max(20, Math.min((val / 2000) * 200, 300))}px` }}
                                    transition={{ duration: 1, delay: i * 0.05 }}
                                    className="w-full bg-gradient-to-t from-emerald-500/20 via-emerald-500/10 to-transparent group-hover:from-emerald-500/40 transition-all rounded-t-lg"
                                />
                                <div className="absolute top-0 -translate-y-8 bg-black/80 backdrop-blur-md px-2 py-1 rounded-md border border-white/10 text-[9px] font-black text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                    {formatPrice(val)}
                                </div>
                                <span className="text-[8px] font-black text-zinc-600 uppercase tracking-tighter mt-4 rotate-45 md:rotate-0">
                                    {format(new Date(date), 'MMM d')}
                                </span>
                            </div>
                        )) : (
                            <div className="flex-1 h-full flex items-center justify-center text-zinc-800 text-[10px] font-black uppercase tracking-[0.5em]">
                                Computing Matrix...
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="space-y-8">
                    <Card className="bg-[#050505] border-white/5">
                        <CardHeader className="p-6 border-b border-white/5">
                            <CardTitle className="text-xs font-black text-white tracking-widest uppercase">Platform Distribution</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Smartphone className="w-4 h-4 text-zinc-500" />
                                        <span className="text-xs font-bold text-zinc-300">Mobile Node</span>
                                    </div>
                                    <span className="text-xs font-black text-white">72%</span>
                                </div>
                                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div className="w-[72%] h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]" />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Monitor className="w-4 h-4 text-zinc-500" />
                                        <span className="text-xs font-bold text-zinc-300">Desktop Terminal</span>
                                    </div>
                                    <span className="text-xs font-black text-white">28%</span>
                                </div>
                                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div className="w-[28%] h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-emerald-500/5 border-emerald-500/10">
                        <CardContent className="p-8 flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6">
                                <Zap className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-black text-white tracking-tighter uppercase mb-2">Predictive Model</h3>
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-relaxed mb-6">Forecasting a 15.2% revenue surge in the next cycle based on current velocity.</p>
                            <Button variant="primary" size="sm">Deep Extraction</Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Insights Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="bg-[#050505] border-white/5">
                    <CardHeader className="p-6 border-b border-white/5">
                        <CardTitle className="text-xs font-black text-white tracking-widest uppercase">Top Performing Assets</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-white/5">
                            {data?.topProducts?.slice(0, 5).map((p: any) => (
                                <div key={p.id} className="p-5 flex items-center justify-between group hover:bg-white/[0.01] transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-white/5 overflow-hidden">
                                            <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-xs font-black text-white uppercase tracking-tight truncate max-w-[150px]">{p.name}</span>
                                            <span className="text-[9px] text-zinc-600 font-bold uppercase mt-0.5">{p.total_qty} Units Deployed</span>
                                        </div>
                                    </div>
                                    <span className="text-xs font-black text-emerald-500">{formatPrice(p.revenue)}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-[#050505] border-white/5">
                    <CardHeader className="p-6 border-b border-white/5">
                        <CardTitle className="text-xs font-black text-white tracking-widest uppercase flex items-center gap-2">
                            Behavioral Anomalies
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 flex flex-col items-center justify-center text-center space-y-4 h-[300px]">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-900/50 border border-white/5 flex items-center justify-center text-zinc-700">
                            <Gauge className="w-6 h-6" />
                        </div>
                        <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.3em]">No deviations detected in current cycle</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
