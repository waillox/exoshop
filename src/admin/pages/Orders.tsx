import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    ShoppingBag, Search, Filter, MoreVertical,
    ChevronDown, X, Check, Truck, Package,
    Clock, Smartphone, MapPin, User, Hash,
    FileText, Calendar, DollarSign, ExternalLink,
    AlertCircle, CheckCircle2, XCircle, RefreshCcw,
    ArrowRight, TrendingUp
} from 'lucide-react';
import { supabase, Order } from '../../lib/supabase';
import { cn, formatPrice } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

type OrderStatus = 'all' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export const Orders = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<OrderStatus>('all');

    // Details Sidebar State
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [orderItems, setOrderItems] = useState<any[]>([]);
    const [loadingItems, setLoadingItems] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false });
            if (data) setOrders(data);
            if (error) throw error;
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchOrderItems = async (orderId: string) => {
        setLoadingItems(true);
        try {
            const { data, error } = await supabase
                .from('order_items')
                .select('*, product:products(name, image_url, price)')
                .eq('order_id', orderId);
            if (data) setOrderItems(data);
            if (error) throw error;
        } catch (error: any) {
            toast.error('Failed to load items');
        } finally {
            setLoadingItems(false);
        }
    };

    const handleStatusUpdate = async (orderId: string, newStatus: string) => {
        setUpdatingStatus(true);
        try {
            const res = await fetch(`/api/orders/${orderId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Update failed');

            toast.success(`Order set to ${newStatus}`);

            // Update local state
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus as any } : o));
            if (selectedOrder?.id === orderId) {
                setSelectedOrder({ ...selectedOrder, status: newStatus as any });
            }
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setUpdatingStatus(false);
        }
    };

    const filteredOrders = orders.filter(o => {
        const matchesSearch = o.full_name.toLowerCase().includes(search.toLowerCase()) || o.id.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const openOrderDetails = (order: Order) => {
        setSelectedOrder(order);
        fetchOrderItems(order.id);
    };

    const getStatusInfo = (status: string) => {
        switch (status) {
            case 'pending': return { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
            case 'confirmed': return { icon: CheckCircle2, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' };
            case 'shipped': return { icon: Truck, color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20' };
            case 'delivered': return { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' };
            case 'cancelled': return { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' };
            default: return { icon: AlertCircle, color: 'text-zinc-500', bg: 'bg-zinc-500/10', border: 'border-zinc-500/20' };
        }
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        Orders
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Track and manage customer shipments and transaction history.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="md" onClick={fetchOrders}>
                        <RefreshCcw className="w-4 h-4 mr-2" /> Synch
                    </Button>
                    <Button variant="primary" size="md">
                        Bulk Export
                    </Button>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex bg-black p-1 rounded-xl border border-white/5 overflow-x-auto scrollbar-hide">
                    {(['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map(status => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={cn(
                                "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                                statusFilter === status ? "bg-white text-black shadow-lg shadow-white/5" : "text-zinc-500 hover:text-white"
                            )}
                        >
                            {status}
                        </button>
                    ))}
                </div>

                <div className="relative group max-w-sm w-full">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="ID or Customer..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-[#0a0a0a] border border-white/5 rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-emerald-500/50 transition-all"
                    />
                </div>
            </div>

            {/* Orders Table */}
            {loading ? (
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-24 bg-zinc-900/50 border border-white/5 rounded-2xl animate-pulse" />
                    ))}
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="py-32 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 rounded-3xl bg-zinc-900 border border-white/5 flex items-center justify-center mb-6">
                        <ShoppingBag className="w-10 h-10 text-zinc-700" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No orders found</h3>
                    <p className="text-zinc-500 max-w-xs text-sm">No transactions matched your current filters.</p>
                </div>
            ) : (
                <Card className="overflow-hidden border-white/5 shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-black/50 border-b border-white/5">
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Order ID</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Date</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Customer</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Total</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Status</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredOrders.map((o) => {
                                    const status = getStatusInfo(o.status);
                                    return (
                                        <tr key={o.id} className="group hover:bg-white/[0.01] transition-colors cursor-pointer" onClick={() => openOrderDetails(o)}>
                                            <td className="px-6 py-5">
                                                <span className="text-[11px] font-black text-white uppercase tracking-widest group-hover:text-emerald-500 transition-colors">#{o.id.slice(0, 8)}</span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-zinc-300">{format(new Date(o.created_at), 'MMM dd, yyyy')}</span>
                                                    <span className="text-[10px] text-zinc-600 font-bold uppercase mt-0.5">{format(new Date(o.created_at), 'HH:mm')}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center text-[10px] font-black text-zinc-500 uppercase">
                                                        {o.full_name.charAt(0)}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-black text-zinc-100 uppercase tracking-tight">{o.full_name}</span>
                                                        <span className="text-[10px] text-zinc-600 font-bold uppercase mt-0.5">{o.city}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className="text-xs font-black text-white">{formatPrice(o.total_amount)}</span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className={cn("inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest", status.bg, status.border, status.color)}>
                                                    <status.icon className="w-3 h-3" />
                                                    {o.status}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                    Manage <ArrowRight className="w-3 h-3 ml-2" />
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {/* DETAILS SIDEBAR */}
            <AnimatePresence>
                {selectedOrder && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedOrder(null)}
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
                                <div>
                                    <h2 className="text-2xl font-black text-white tracking-tighter uppercase flex items-center gap-3">
                                        <Hash className="w-6 h-6 text-emerald-500" /> #{selectedOrder.id.slice(0, 8)}
                                    </h2>
                                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em] mt-0.5 flex items-center gap-2">
                                        <Calendar className="w-3 h-3" /> Captured {format(new Date(selectedOrder.created_at), 'MMMM dd, HH:mm')}
                                    </p>
                                </div>
                                <button onClick={() => setSelectedOrder(null)} className="p-3 rounded-2xl bg-white/5 text-zinc-400 hover:text-white transition-all"><X className="w-6 h-6" /></button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar">
                                {/* Flow Status Controls */}
                                <div className="p-8 border-b border-white/5 bg-zinc-950/20">
                                    <div className="mb-6 flex items-center justify-between">
                                        <h4 className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.3em]">Protocol Status Control</h4>
                                        <Badge variant="info">Manual Override</Badge>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                                        {(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as any[]).map((st) => {
                                            const active = selectedOrder.status === st;
                                            return (
                                                <button
                                                    key={st}
                                                    disabled={updatingStatus}
                                                    onClick={() => handleStatusUpdate(selectedOrder.id, st)}
                                                    className={cn(
                                                        "px-2 py-3 rounded-xl border text-[9px] font-black uppercase tracking-tighter transition-all flex flex-col items-center justify-center gap-2",
                                                        active ? "bg-emerald-500 border-emerald-500 text-black shadow-lg shadow-emerald-500/20" : "bg-black border-white/5 text-zinc-500 hover:border-white/20 hover:text-white"
                                                    )}
                                                >
                                                    {st === 'pending' && <Clock className="w-3 h-3" />}
                                                    {st === 'confirmed' && <Check className="w-3 h-3" />}
                                                    {st === 'shipped' && <Truck className="w-3 h-3" />}
                                                    {st === 'delivered' && <CheckCircle2 className="w-3 h-3" />}
                                                    {st === 'cancelled' && <XCircle className="w-3 h-3" />}
                                                    {st}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="p-8 space-y-10">
                                    {/* Section: Items */}
                                    <section>
                                        <h4 className="flex items-center gap-2 text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] mb-6">
                                            <ShoppingBag className="w-3.5 h-3.5" /> Ordered Assets ({orderItems.length})
                                        </h4>
                                        {loadingItems ? (
                                            <div className="space-y-4">
                                                {[...Array(2)].map((_, i) => <div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse" />)}
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {orderItems.map((item, i) => (
                                                    <div key={i} className="flex items-center gap-4 p-4 bg-zinc-900/50 border border-white/5 rounded-2xl group hover:border-emerald-500/30 transition-all">
                                                        <div className="w-12 h-12 rounded-xl bg-black border border-white/5 overflow-hidden flex-shrink-0">
                                                            <img src={item.product?.image_url} className="w-full h-full object-cover" alt="" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-xs font-black text-white uppercase tracking-tight truncate">{item.product?.name}</p>
                                                            <p className="text-[10px] text-zinc-500 font-bold uppercase mt-0.5">{item.quantity} x {formatPrice(item.price_at_time)}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-xs font-black text-white">{formatPrice(item.price_at_time * item.quantity)}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        <div className="mt-6 p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                                            <div className="flex justify-between text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                                                <span>Subtotal</span>
                                                <span className="text-zinc-300">{formatPrice(selectedOrder.total_amount)}</span>
                                            </div>
                                            <div className="flex justify-between text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                                                <span>Logistics/Shipping</span>
                                                <span className="text-emerald-500">FREE</span>
                                            </div>
                                            <div className="pt-3 border-t border-white/5 flex justify-between items-center">
                                                <span className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Net Total</span>
                                                <span className="text-xl font-black text-emerald-500 tracking-tighter">{formatPrice(selectedOrder.total_amount)}</span>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Section: Customer Info */}
                                    <section>
                                        <h4 className="flex items-center gap-2 text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] mb-6">
                                            <User className="w-3.5 h-3.5" /> Customer Identity
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="p-5 rounded-2xl bg-zinc-900 border border-white/5">
                                                <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-3">Identification</p>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 font-black text-xs uppercase">
                                                        {selectedOrder.full_name.charAt(0)}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-black text-white uppercase tracking-tight">{selectedOrder.full_name}</span>
                                                        <span className="text-[10px] text-zinc-500 font-bold truncate max-w-[150px]">{selectedOrder.city} Node</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="p-5 rounded-2xl bg-zinc-900 border border-white/5">
                                                <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-3">Contact Bridge</p>
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
                                                        <Smartphone className="w-3.5 h-3.5 text-zinc-500" /> {selectedOrder.phone}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-500 overflow-hidden text-ellipsis whitespace-nowrap">
                                                        <ExternalLink className="w-3.5 h-3.5" /> WhatsApp Node
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="md:col-span-2 p-5 rounded-2xl bg-zinc-900 border border-white/5">
                                                <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-3">Shipping Endpoint</p>
                                                <div className="flex gap-3">
                                                    <MapPin className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                                                    <div className="flex flex-col">
                                                        <span className="text-[11px] font-bold text-white leading-relaxed uppercase tracking-tight">{selectedOrder.address}</span>
                                                        <span className="text-[10px] text-zinc-500 font-bold uppercase mt-1">{selectedOrder.city}, Morocco</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </section>
                                </div>
                            </div>

                            {/* Footer Actions */}
                            <div className="h-24 px-8 border-t border-white/5 flex items-center gap-4 bg-black/50 backdrop-blur-xl">
                                <Button variant="outline" size="lg" className="flex-1">
                                    <FileText className="w-4 h-4 mr-2" /> Invoice
                                </Button>
                                <Button variant="primary" size="lg" className="flex-1" onClick={() => window.open(`https://wa.me/${selectedOrder.phone.replace(/[^0-9]/g, '')}`, '_blank')}>
                                    Contact Client
                                </Button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
