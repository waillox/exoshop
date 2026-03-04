import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
    DollarSign, ShoppingBag, Users, TrendingUp, AlertCircle,
    ArrowUpRight, ArrowDownRight, Package, Clock, Activity,
    Calendar, Filter, RefreshCcw, ExternalLink, MoreVertical,
    CheckCircle2, AlertTriangle, ArrowRight, UserPlus
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../components/ui';
import { formatPrice, cn } from '../../lib/utils';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

interface AnalyticsData {
    totalRevenue: number;
    totalOrders: number;
    deliveredOrders: number;
    conversionRate: number;
    revenueByDay: Record<string, number>;
    ordersByDay: Record<string, number>;
    topProducts: { id: string; name: string; image_url: string; price: number; total_qty: number; revenue: number }[];
    lowStock: any[];
    abandonedCarts: any[];
}

export const Dashboard = () => {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        setRefreshing(true);
        try {
            const res = await fetch('/api/analytics');
            if (res.ok) {
                const result = await res.json();
                setData(result);
            }
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 space-y-4">
                <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center animate-pulse">
                        <Activity className="w-8 h-8 text-emerald-500" />
                    </div>
                </div>
                <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Aggregating Global Infrastructure Data</p>
            </div>
        );
    }

    // Prepare chart data (last 7 days)
    const last7Days = [...Array(7)].map((_, i) => {
        const d = subDays(new Date(), 6 - i);
        const dateStr = format(d, 'yyyy-MM-dd');
        return {
            date: format(d, 'MMM dd'),
            revenue: data?.revenueByDay[dateStr] || 0,
            orders: data?.ordersByDay[dateStr] || 0
        };
    });

    const maxRevenue = Math.max(...last7Days.map(d => d.revenue), 100);

    return (
        <div className="space-y-8 pb-12">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="success" className="bg-emerald-500/10 text-emerald-500">System Healthy</Badge>
                        <span className="text-zinc-700 font-bold text-[10px] uppercase tracking-tighter">• v4.2.0 Stable</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter">Command Center</h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Comprehensive overview of <span className="text-zinc-300 font-bold">ExoShop Infrastructure</span> performance.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="md"
                        onClick={fetchData}
                        loading={refreshing}
                        className="border-white/5 bg-white/5"
                    >
                        <RefreshCcw className={cn("w-4 h-4 mr-2", refreshing && "animate-spin")} />
                        Synch Data
                    </Button>
                    <Button variant="primary" size="md">
                        <Calendar className="w-4 h-4 mr-2" />
                        Custom Range
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card delay={0.1}>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                <DollarSign className="w-5 h-5 text-emerald-500" />
                            </div>
                            <div className="text-emerald-500 flex items-center gap-1 text-xs font-black">
                                <ArrowUpRight className="w-4 h-4" />
                                +12.5%
                            </div>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Gross Revenue</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">{formatPrice(data?.totalRevenue || 0)}</h2>
                    </CardContent>
                </Card>

                <Card delay={0.15}>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                <ShoppingBag className="w-5 h-5 text-blue-500" />
                            </div>
                            <div className="text-blue-500 flex items-center gap-1 text-xs font-black">
                                <ArrowUpRight className="w-4 h-4" />
                                +5.2%
                            </div>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Total Orders</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">{data?.totalOrders || 0}</h2>
                    </CardContent>
                </Card>

                <Card delay={0.2}>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                                <TrendingUp className="w-5 h-5 text-purple-500" />
                            </div>
                            <div className="text-red-500 flex items-center gap-1 text-xs font-black">
                                <ArrowDownRight className="w-4 h-4" />
                                -1.8%
                            </div>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Conv. Rate</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">{data?.conversionRate || 0}%</h2>
                    </CardContent>
                </Card>

                <Card delay={0.25}>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                                <Users className="w-5 h-5 text-amber-500" />
                            </div>
                            <Badge variant="warning">Alert</Badge>
                        </div>
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Active Sessions</p>
                        <h2 className="text-2xl font-black text-white tracking-tight">42</h2>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Analytics Chart Area */}
                <Card className="lg:col-span-2 relative overflow-hidden group" delay={0.3}>
                    <CardHeader className="flex flex-row items-center justify-between bg-zinc-950/20">
                        <div>
                            <CardTitle>Revenue Flow (Last 7 Days)</CardTitle>
                        </div>
                        <div className="flex bg-black/40 p-1 rounded-lg border border-white/5">
                            <button className="px-3 py-1 rounded-md bg-white text-black text-[10px] font-black tracking-widest uppercase shadow-sm">Revenue</button>
                            <button className="px-3 py-1 rounded-md text-zinc-500 hover:text-white text-[10px] font-black tracking-widest uppercase transition-colors">Orders</button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="h-[300px] w-full flex items-end gap-3 lg:gap-6 px-2 lg:px-6 relative">
                            {/* Horizontal Lines */}
                            <div className="absolute inset-x-6 inset-y-0 flex flex-col justify-between pointer-events-none opacity-[0.03]">
                                {[...Array(6)].map((_, i) => <div key={i} className="w-full h-[1px] bg-white" />)}
                            </div>

                            {last7Days.map((d, i) => {
                                const height = (d.revenue / maxRevenue) * 100;
                                return (
                                    <div key={i} className="flex-1 flex flex-col justify-end group/bar relative">
                                        {/* Value tooltip on hover */}
                                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-black px-2 py-1 rounded-md opacity-0 group-hover/bar:opacity-100 transition-all text-[10px] font-black pointer-events-none whitespace-nowrap shadow-xl z-20">
                                            {formatPrice(d.revenue)}
                                        </div>

                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${Math.max(height, 5)}%` }}
                                            transition={{ delay: 0.5 + (i * 0.05), duration: 0.8, ease: "circOut" }}
                                            className={cn(
                                                "w-full rounded-t-xl transition-all duration-300 relative overflow-hidden",
                                                i === 6 ? "bg-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.2)]" : "bg-gradient-to-t from-emerald-500/20 to-emerald-500/60 hover:to-emerald-400 group-hover/bar:from-emerald-500/40"
                                            )}
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-50" />
                                        </motion.div>
                                        <div className="mt-4 text-[10px] font-black text-zinc-600 uppercase text-center group-hover/bar:text-white transition-colors">{d.date}</div>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Top Assets */}
                <Card delay={0.4}>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Top Performing Assets</CardTitle>
                        <button className="text-zinc-500 hover:text-white transition-colors"><MoreVertical className="w-4 h-4" /></button>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-white/5">
                            {(data?.topProducts || []).slice(0, 5).map((p, i) => (
                                <div key={p.id} className="flex items-center gap-4 p-4 hover:bg-white/[0.02] transition-colors group cursor-pointer">
                                    <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 overflow-hidden relative">
                                        <img src={p.image_url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                        <div className="absolute inset-0 bg-black/20" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-zinc-200 truncate group-hover:text-emerald-400 transition-colors uppercase tracking-tight">{p.name}</p>
                                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">{p.total_qty} units sold</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-black text-white">{formatPrice(p.revenue)}</p>
                                        <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-tighter">Hot Asset</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 bg-zinc-950/20">
                            <Button variant="outline" size="sm" className="w-full border-white/5 hover:border-emerald-500/30">
                                View Full Inventory Report
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Secondary Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-10">
                {/* Recent Activity / Event Log */}
                <Card delay={0.5}>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                            <CardTitle>System Activity Logger</CardTitle>
                        </div>
                        <Badge variant="info">Real-time</Badge>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="p-4 space-y-5">
                            {[
                                { icon: ShoppingBag, color: 'text-emerald-500', bg: 'bg-emerald-500/10', title: 'New Node Transaction Captured', desc: 'Order #7281 matching checkout fingerprint', time: '2 mins ago' },
                                { icon: UserPlus, color: 'text-blue-500', bg: 'bg-blue-500/10', title: 'Network Expansion: New Customer', desc: 'Profile encryption completed for wail@example.com', time: '14 mins ago' },
                                { icon: CheckCircle2, color: 'text-purple-500', bg: 'bg-purple-500/10', title: 'Logistics Protocol: Shipped', desc: 'Order #7260 dispatched via Morocco Node 01', time: '45 mins ago' },
                                { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-500/10', title: 'Integrity Warning: Low Stock', desc: 'Product "AirPods Max" reached critical threshold (2)', time: '1 hour ago' },
                            ].map((item, i) => (
                                <div key={i} className="flex gap-4 group cursor-help">
                                    <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300", item.bg)}>
                                        <item.icon className={cn("w-4.5 h-4.5", item.color)} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-0.5">
                                            <p className="text-[11px] font-black text-white uppercase tracking-tighter">{item.title}</p>
                                            <span className="text-[9px] text-zinc-600 font-bold uppercase">{item.time}</span>
                                        </div>
                                        <p className="text-xs text-zinc-500 font-medium truncate">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 bg-zinc-950/20 flex justify-center">
                            <button className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 hover:text-emerald-500 transition-colors flex items-center gap-2">
                                Access Full System Logs <ArrowRight className="w-3 h-3" />
                            </button>
                        </div>
                    </CardContent>
                </Card>

                {/* Security & Risk Management */}
                <Card className="bg-gradient-to-br from-[#0a0a0a] to-[#0d0d0d] border-white/5 shadow-2xl" delay={0.6}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="w-4 h-4 text-blue-500" /> Infrastructure Stability
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="grid grid-cols-2 gap-8 mb-8">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Server Load</span>
                                    <span className="text-xs font-black text-emerald-500">22%</span>
                                </div>
                                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full w-[22%] bg-emerald-500" />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">DB Latency</span>
                                    <span className="text-xs font-black text-blue-500">14ms</span>
                                </div>
                                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full w-[14%] bg-blue-500" />
                                </div>
                            </div>
                        </div>

                        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                    <span className="text-xs font-bold text-zinc-300">Global SSL Protection</span>
                                </div>
                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Active</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                    <span className="text-xs font-bold text-zinc-300">DDoS Mitigation Engine</span>
                                </div>
                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Secure</span>
                            </div>
                            <div className="flex items-center justify-between opacity-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-zinc-700" />
                                    <span className="text-xs font-bold text-zinc-500">Auto-Backup Frequency</span>
                                </div>
                                <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Every 6H</span>
                            </div>
                        </div>

                        <Button variant="outline" className="w-full mt-8 border-white/5 hover:border-blue-500/30 font-black tracking-[0.2em]">
                            Enter Maintenance Protocol
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
