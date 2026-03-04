import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../store/useAuth';
import { useWishlist } from '../store/useWishlist';
import { useI18n } from '../lib/i18n';
import { supabase, Order, OrderItem, PointsTransaction } from '../lib/supabase';
import { formatPrice } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
    User, Package, Heart, Settings, Loader2, LogOut,
    Clock, CheckCircle, Truck, Sparkles, TrendingUp, Printer, ArrowRight, XCircle,
    Gift, ArrowDown, ArrowUp, Coins
} from 'lucide-react';
import { cn } from '../lib/utils';

const OrderTimeline = ({ status }: { status: Order['status'] }) => {
    const steps: Order['status'][] = ['pending', 'confirmed', 'shipped', 'delivered'];
    const currentIndex = steps.indexOf(status);
    if (status === 'cancelled') return <div className="flex items-center gap-2 text-red-500 font-black text-xs uppercase bg-red-500/10 px-4 py-2 rounded-xl border border-red-500/10"><XCircle className="w-4 h-4" /> Order Cancelled</div>;

    return (
        <div className="relative w-full py-8">
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-[var(--muted)] -translate-y-1/2 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(currentIndex / 3) * 100}%` }} className="h-full bg-emerald-500" />
            </div>
            <div className="relative flex justify-between">
                {steps.map((step, idx) => {
                    const isCompleted = idx < currentIndex;
                    const isActive = idx === currentIndex;
                    return (
                        <div key={step} className="flex flex-col items-center">
                            <div className={cn(
                                "w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all duration-500 z-10",
                                isCompleted || isActive ? "bg-emerald-500 border-[var(--background)] text-black scale-110" : "bg-[var(--background)] border-[var(--border)] text-zinc-800"
                            )}>
                                {step === 'pending' && <Clock className="w-3.5 h-3.5" />}
                                {step === 'confirmed' && <CheckCircle className="w-3.5 h-3.5" />}
                                {step === 'shipped' && <Truck className="w-3.5 h-3.5" />}
                                {step === 'delivered' && <Sparkles className="w-3.5 h-3.5" />}
                            </div>
                            <span className={cn("text-[9px] font-black uppercase mt-2 tracking-widest", isActive ? "text-emerald-500" : "text-zinc-600")}>{step}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export const Profile = () => {
    const { user, profile, loading: authLoading, logout, updateProfile, fetchProfile } = useAuth();
    const { items: wishlistItems, fetchWishlist } = useWishlist();
    const { t } = useI18n();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState<'orders' | 'rewards' | 'wishlist' | 'settings'>('orders');
    const [orders, setOrders] = useState<Order[]>([]);
    const [orderItems, setOrderItems] = useState<Record<string, OrderItem[]>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Points state
    const [pointsTransactions, setPointsTransactions] = useState<PointsTransaction[]>([]);
    const [pointsBalance, setPointsBalance] = useState(0);
    const [pointsLoading, setPointsLoading] = useState(false);

    const [form, setForm] = useState({ full_name: '', phone_number: '', city: '', address: '' });

    useEffect(() => { if (user) { fetchOrders(); fetchWishlist(); fetchProfile(); } }, [user]);
    useEffect(() => { if (profile) setForm({ full_name: profile.full_name || '', phone_number: profile.phone_number || '', city: profile.city || '', address: profile.address || '' }); }, [profile]);
    useEffect(() => { if (activeTab === 'rewards' && user) fetchPointsHistory(); }, [activeTab, user]);

    async function fetchOrders() {
        if (!user) return;
        setLoading(true);
        const { data, error } = await supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
        if (!error && data) {
            setOrders(data);
            for (const order of data) {
                const { data: items } = await supabase.from('order_items').select('*, product:products(*)').eq('order_id', order.id);
                if (items) setOrderItems(prev => ({ ...prev, [order.id]: items }));
            }
        }
        setLoading(false);
    }

    async function fetchPointsHistory() {
        if (!user) return;
        setPointsLoading(true);
        try {
            const response = await fetch(`/api/points/history/${user.id}`);
            if (response.ok) {
                const data = await response.json();
                setPointsTransactions(data.transactions || []);
                setPointsBalance(data.currentBalance || 0);
            }
        } catch (error) {
            console.error('Failed to fetch points history:', error);
        }
        setPointsLoading(false);
    }

    async function handleSaveProfile() {
        setSaving(true);
        const result = await updateProfile(form);
        if (result.error) toast.error(result.error);
        else toast.success('Profile updated!');
        setSaving(false);
    }

    const handlePrintInvoice = (order: Order) => {
        const items = orderItems[order.id] || [];
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;
        const html = `<html><head><title>Invoice #${order.id.slice(0, 8)}</title><style>body { font-family: sans-serif; padding: 40px; color: #333; }.header { display: flex; justify-content: space-between; margin-bottom: 40px; border-bottom: 2px solid #eee; padding-bottom: 20px; }.logo { font-size: 24px; font-weight: bold; color: #10b981; }.details { display: grid; grid-template-cols: 1fr 1fr; gap: 40px; margin-bottom: 40px; }table { width: 100%; border-collapse: collapse; }th { text-align: left; padding: 12px; border-bottom: 1px solid #eee; background: #f9f9f9; }td { padding: 12px; border-bottom: 1px solid #eee; }.total-row { font-weight: bold; font-size: 18px; }.footer { margin-top: 60px; text-align: center; color: #999; font-size: 12px; }</style></head><body><div class="header"><div class="logo">EXOSHOP</div><div><p><strong>Invoice:</strong> #${order.id.slice(0, 8)}</p><p><strong>Date:</strong> ${format(new Date(order.created_at), 'MMM dd, yyyy')}</p></div></div><div class="details"><div><h3>Billed To:</h3><p>${order.full_name}</p><p>${order.address}</p><p>${order.city}</p><p>${order.phone_number}</p></div><div><h3>Order Status:</h3><p style="text-transform: capitalize;">${order.status}</p></div></div><table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>${items.map(item => `<tr><td>${item.product?.name || 'Product'}</td><td>${item.quantity}</td><td>${formatPrice(item.price_at_time)}</td><td>${formatPrice(item.price_at_time * item.quantity)}</td></tr>`).join('')}</tbody><tfoot><tr class="total-row"><td colspan="3" style="text-align: right;">Total Amount:</td><td>${formatPrice(order.total_amount)}</td></tr></tfoot></table><div class="footer"><p>Thank you for shopping with ExoShop!</p><p>This is a computer-generated invoice.</p></div><script>window.print();</script></body></html>`;
        printWindow.document.write(html); printWindow.document.close();
    };

    if (loading && !profile) return <div className="flex items-center justify-center py-20"><Loader2 className="animate-spin w-8 h-8 text-emerald-500" /></div>;

    // Calculate total earned and redeemed
    const totalEarned = pointsTransactions.filter(t => t.type === 'earn').reduce((acc, t) => acc + t.points, 0);
    const totalRedeemed = pointsTransactions.filter(t => t.type === 'redeem').reduce((acc, t) => acc + t.points, 0);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-[var(--card)] border border-[var(--border)] rounded-[32px] p-8 text-center relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[60px] rounded-full -translate-y-12 translate-x-12" />
                        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/20"><User className="w-10 h-10 text-emerald-500" /></div>
                        <h2 className="text-xl font-black text-[var(--foreground)] truncate mb-1">{profile?.full_name || 'My Profile'}</h2>
                        <p className="text-zinc-500 text-xs truncate mb-6">{user?.email}</p>

                        <div className="bg-[var(--background)] border border-[var(--border)] rounded-2xl p-4 mb-8">
                            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Reward Points</p>
                            <div className="flex items-center justify-center gap-2">
                                <Sparkles className="w-5 h-5 text-emerald-500" />
                                <span className="text-3xl font-black text-[var(--foreground)]">{profile?.reward_points || 0}</span>
                            </div>
                            <p className="text-emerald-500 text-[9px] font-black uppercase mt-2">≈ {formatPrice((profile?.reward_points || 0) / 10)} Bonus</p>
                        </div>

                        <nav className="space-y-1">
                            {[
                                { key: 'orders' as const, icon: Package, label: 'My Orders' },
                                { key: 'rewards' as const, icon: Gift, label: 'Rewards' },
                                { key: 'wishlist' as const, icon: Heart, label: 'Wishlist' },
                                { key: 'settings' as const, icon: Settings, label: 'Settings' },
                            ].map(({ key, icon: Icon, label }) => (
                                <button key={key} onClick={() => setActiveTab(key)} className={cn("w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl font-black transition-all text-xs uppercase tracking-widest", activeTab === key ? "bg-[var(--foreground)] text-[var(--background)] shadow-xl" : "text-zinc-500 hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5")}>
                                    <Icon className="w-4 h-4" />{label}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Content */}
                <div className="lg:col-span-3">
                    {/* ORDERS TAB */}
                    {activeTab === 'orders' && (
                        <div className="space-y-8">
                            <div className="flex items-center justify-between"><h2 className="text-3xl font-black text-[var(--foreground)] tracking-tight">Orders History</h2><TrendingUp className="w-6 h-6 text-emerald-500" /></div>
                            {orders.length === 0 ? (
                                <div className="bg-[var(--card)] border border-[var(--border)] rounded-[40px] p-20 text-center"><Package className="w-20 h-20 text-zinc-300 mx-auto mb-6" /><h3 className="text-[var(--foreground)] font-black text-2xl">No orders yet</h3></div>
                            ) : (
                                orders.map((order) => (
                                    <motion.div key={order.id} initial={{ opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} className="bg-[var(--card)] border border-[var(--border)] rounded-[40px] overflow-hidden group hover:border-emerald-500/10 transition-all shadow-xl mb-6">
                                        <div className="p-8 border-b border-[var(--border)] flex flex-wrap justify-between items-center bg-[var(--background)]/50">
                                            <div><p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Reference #{order.id.slice(0, 8)}</p><p className="text-zinc-400 text-xs mt-1">{format(new Date(order.created_at), 'MMMM dd, yyyy')}</p></div>
                                            <button onClick={() => handlePrintInvoice(order)} className="opacity-0 group-hover:opacity-100 bg-[var(--foreground)] text-[var(--background)] px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all tracking-widest flex items-center gap-2 active:scale-95"><Printer className="w-3.5 h-3.5" />Invoice PDF</button>
                                        </div>
                                        <div className="p-8">
                                            <OrderTimeline status={order.status} />
                                            <div className="mt-8 space-y-4">
                                                {(orderItems[order.id] || []).map((item) => (
                                                    <div key={item.id} className="flex items-center gap-4 bg-[var(--background)] p-4 rounded-2xl border border-[var(--border)]">
                                                        <img src={item.product?.image_url} className="w-12 h-12 rounded-xl object-cover" />
                                                        <div className="flex-1 min-w-0"><p className="text-[var(--foreground)] font-bold text-sm truncate">{item.product?.name}</p><p className="text-zinc-500 text-xs">Qty: {item.quantity}</p></div>
                                                        <span className="text-emerald-500 font-black">{formatPrice(item.price_at_time * item.quantity)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="mt-8 pt-8 border-t border-[var(--border)] flex justify-between items-center"><span className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Final Amount (Paid)</span><span className="text-3xl font-black text-[var(--foreground)]">{formatPrice(order.total_amount)}</span></div>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    )}

                    {/* REWARDS TAB */}
                    {activeTab === 'rewards' && (
                        <div className="space-y-8">
                            <div className="flex items-center justify-between">
                                <h2 className="text-3xl font-black text-[var(--foreground)] tracking-tight">Rewards & Points</h2>
                                <Gift className="w-6 h-6 text-emerald-500" />
                            </div>

                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-[var(--card)] border border-[var(--border)] rounded-3xl p-6 space-y-3"
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                            <Coins className="w-5 h-5 text-emerald-500" />
                                        </div>
                                        <span className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Balance</span>
                                    </div>
                                    <p className="text-4xl font-black text-[var(--foreground)]">{pointsBalance || profile?.reward_points || 0}</p>
                                    <p className="text-emerald-500 text-xs font-bold">≈ {formatPrice((pointsBalance || profile?.reward_points || 0) / 10)} value</p>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="bg-[var(--card)] border border-[var(--border)] rounded-3xl p-6 space-y-3"
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                            <ArrowUp className="w-5 h-5 text-emerald-500" />
                                        </div>
                                        <span className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Total Earned</span>
                                    </div>
                                    <p className="text-4xl font-black text-emerald-500">+{totalEarned}</p>
                                    <p className="text-zinc-500 text-xs font-bold">{pointsTransactions.filter(t => t.type === 'earn').length} transactions</p>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="bg-[var(--card)] border border-[var(--border)] rounded-3xl p-6 space-y-3"
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                                            <ArrowDown className="w-5 h-5 text-orange-500" />
                                        </div>
                                        <span className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Total Redeemed</span>
                                    </div>
                                    <p className="text-4xl font-black text-orange-500">-{totalRedeemed}</p>
                                    <p className="text-zinc-500 text-xs font-bold">{pointsTransactions.filter(t => t.type === 'redeem').length} transactions</p>
                                </motion.div>
                            </div>

                            {/* How it works */}
                            <div className="bg-[var(--card)] border border-[var(--border)] rounded-3xl p-6">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-4">How Points Work</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="bg-[var(--background)] border border-[var(--border)] rounded-2xl p-4 space-y-2">
                                        <p className="text-[var(--foreground)] font-bold text-sm">🛒 Earn Points</p>
                                        <p className="text-zinc-500 text-xs">Earn 1 point for every 10 MAD spent on confirmed orders.</p>
                                    </div>
                                    <div className="bg-[var(--background)] border border-[var(--border)] rounded-2xl p-4 space-y-2">
                                        <p className="text-[var(--foreground)] font-bold text-sm">💰 Redeem Points</p>
                                        <p className="text-zinc-500 text-xs">Use 10 points = 1 MAD discount at checkout.</p>
                                    </div>
                                    <div className="bg-[var(--background)] border border-[var(--border)] rounded-2xl p-4 space-y-2">
                                        <p className="text-[var(--foreground)] font-bold text-sm">✅ Auto-Award</p>
                                        <p className="text-zinc-500 text-xs">Points are automatically credited when your order is confirmed.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Transaction History */}
                            <div className="bg-[var(--card)] border border-[var(--border)] rounded-[40px] overflow-hidden shadow-xl">
                                <div className="p-8 border-b border-[var(--border)]">
                                    <h3 className="text-lg font-black text-[var(--foreground)]">Transaction History</h3>
                                </div>
                                {pointsLoading ? (
                                    <div className="flex items-center justify-center py-16">
                                        <Loader2 className="animate-spin w-6 h-6 text-emerald-500" />
                                    </div>
                                ) : pointsTransactions.length === 0 ? (
                                    <div className="p-16 text-center">
                                        <Coins className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
                                        <h3 className="text-[var(--foreground)] font-black text-xl mb-2">No transactions yet</h3>
                                        <p className="text-zinc-500 text-sm">Place your first order to start earning points!</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-[var(--border)]">
                                        {pointsTransactions.map((txn, index) => (
                                            <motion.div
                                                key={txn.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.03 }}
                                                className="flex items-center justify-between p-6 hover:bg-[var(--foreground)]/[0.02] transition-colors"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={cn(
                                                        "w-10 h-10 rounded-xl flex items-center justify-center",
                                                        txn.type === 'earn' ? "bg-emerald-500/10" : "bg-orange-500/10"
                                                    )}>
                                                        {txn.type === 'earn' ? (
                                                            <ArrowUp className="w-5 h-5 text-emerald-500" />
                                                        ) : (
                                                            <ArrowDown className="w-5 h-5 text-orange-500" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-[var(--foreground)] font-bold text-sm">
                                                            {txn.type === 'earn' ? 'Points Earned' : 'Points Redeemed'}
                                                        </p>
                                                        <p className="text-zinc-500 text-[11px] mt-0.5">{txn.description || (txn.order_id ? `Order #${txn.order_id.slice(0, 8)}` : 'Reward')}</p>
                                                        <p className="text-zinc-600 text-[10px] font-bold mt-1">{format(new Date(txn.created_at), 'MMM dd, yyyy • HH:mm')}</p>
                                                    </div>
                                                </div>
                                                <span className={cn(
                                                    "text-xl font-black",
                                                    txn.type === 'earn' ? "text-emerald-500" : "text-orange-500"
                                                )}>
                                                    {txn.type === 'earn' ? '+' : '-'}{txn.points}
                                                </span>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* WISHLIST TAB */}
                    {activeTab === 'wishlist' && (
                        <div className="space-y-8">
                            <h2 className="text-3xl font-black text-[var(--foreground)] tracking-tight">Your Favorites</h2>
                            {wishlistItems.length === 0 ? (<div className="bg-[var(--card)] border border-[var(--border)] rounded-[40px] p-20 text-center"><Heart className="w-20 h-20 text-zinc-300 mx-auto mb-6" /><h3 className="text-[var(--foreground)] font-black text-2xl italic">Wishlist is empty</h3></div>) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {wishlistItems.map((item) => item.product && (
                                        <div key={item.id} className="group relative bg-[var(--card)] border border-[var(--border)] rounded-3xl p-6 hover:bg-[var(--foreground)] hover:text-[var(--background)] transition-all">
                                            <img src={item.product.image_url} className="w-full h-40 object-cover rounded-2xl mb-4 group-hover:scale-95 transition-transform" />
                                            <h3 className="font-black text-lg truncate mb-1">{item.product.name}</h3>
                                            <p className="text-emerald-500 font-black mb-4">{formatPrice(item.product.price)}</p>
                                            <Link to={`/product/${item.product.id}`} className="absolute top-4 right-4 p-2 bg-[var(--foreground)] text-[var(--background)] rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><ArrowRight className="w-4 h-4" /></Link>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* SETTINGS TAB */}
                    {activeTab === 'settings' && (
                        <div className="space-y-8">
                            <h2 className="text-3xl font-black text-[var(--foreground)] tracking-tight">Profile Settings</h2>
                            <div className="bg-[var(--card)] border border-[var(--border)] rounded-[40px] p-10 space-y-8 shadow-2xl">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-4">Full Name</label>
                                        <input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-2xl px-6 py-4 text-sm text-[var(--foreground)] focus:outline-none focus:border-emerald-500 transition-all font-bold" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-4">Phone Number</label>
                                        <input value={form.phone_number} onChange={e => setForm({ ...form, phone_number: e.target.value })} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-2xl px-6 py-4 text-sm text-[var(--foreground)] focus:outline-none focus:border-emerald-500 transition-all font-bold" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-4">City</label>
                                        <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-2xl px-6 py-4 text-sm text-[var(--foreground)] focus:outline-none focus:border-emerald-500 transition-all font-bold" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-4">Detailed Address</label>
                                    <textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} rows={4} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-2xl px-6 py-4 text-sm text-[var(--foreground)] focus:outline-none focus:border-emerald-500 transition-all font-bold resize-none" />
                                </div>
                                <button onClick={handleSaveProfile} disabled={saving} className="bg-[var(--foreground)] text-[var(--background)] px-12 py-5 rounded-2xl font-black hover:bg-emerald-500 hover:text-black transition-all flex items-center gap-2 active:scale-95 shadow-xl">
                                    {saving ? <><Loader2 className="animate-spin w-4 h-4" /> Saving...</> : 'Save Changes'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
