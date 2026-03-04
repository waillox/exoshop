import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Tag, Plus, Search, Filter, Edit, Trash2,
    Calendar, Percent, Gift, Flame, Trophy,
    ArrowRight, X, Check, Info, Clock, ExternalLink,
    RefreshCcw, Sparkles, Megaphone, Zap
} from 'lucide-react';
import { supabase, Coupon } from '../../lib/supabase';
import { cn, formatPrice } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export const Marketing = () => {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);

    // Form State
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [newCoupon, setNewCoupon] = useState({
        code: '',
        discount_percent: 10,
        expiry_date: '',
        is_active: true
    });

    useEffect(() => {
        fetchCoupons();
    }, []);

    const fetchCoupons = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('coupons')
                .select('*')
                .order('created_at', { ascending: false });
            if (data) setCoupons(data);
            if (error) throw error;
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!newCoupon.code || !newCoupon.expiry_date) {
            toast.error('Code and Expiry Date are required');
            return;
        }

        setSaving(true);
        try {
            const { error } = await supabase
                .from('coupons')
                .insert([{ ...newCoupon, code: newCoupon.code.toUpperCase() }]);
            if (error) throw error;

            toast.success('Campaign coupon generated');
            fetchCoupons();
            setShowForm(false);
            setNewCoupon({ code: '', discount_percent: 10, expiry_date: '', is_active: true });
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Abort this campaign?')) return;
        try {
            const { error } = await supabase.from('coupons').delete().eq('id', id);
            if (error) throw error;
            toast.success('Coupon removed');
            setCoupons(coupons.filter(c => c.id !== id));
        } catch (error: any) {
            toast.error(error.message);
        }
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        Marketing
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Deployment of promotional vectors and conversion engines.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="primary" size="md" onClick={() => setShowForm(true)}>
                        <Plus className="w-5 h-5 mr-2" /> Create Coupon
                    </Button>
                </div>
            </div>

            {/* Strategy Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="group hover:border-emerald-500/30 transition-all cursor-pointer bg-emerald-500/[0.01]">
                    <CardContent className="p-6">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6 group-hover:scale-110 transition-transform">
                            <Tag className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm font-black text-white uppercase tracking-tight mb-2">Dynamic Discounts</h3>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-relaxed">Configure bulk purchase and loyalty based pricing rules.</p>
                    </CardContent>
                </Card>
                <Card className="group hover:border-orange-500/30 transition-all cursor-pointer bg-orange-500/[0.01]">
                    <CardContent className="p-6">
                        <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500 mb-6 group-hover:scale-110 transition-transform">
                            <Flame className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm font-black text-white uppercase tracking-tight mb-2">Flash Sales</h3>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-relaxed">Schedule time-limited surges with massive price drops.</p>
                    </CardContent>
                </Card>
                <Card className="group hover:border-blue-500/30 transition-all cursor-pointer bg-blue-500/[0.01]">
                    <CardContent className="p-6">
                        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-6 group-hover:scale-110 transition-transform">
                            <Megaphone className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm font-black text-white uppercase tracking-tight mb-2">Email Drops</h3>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-relaxed">Broadcast announcements to your segmented customer base.</p>
                    </CardContent>
                </Card>
                <Card className="group hover:border-purple-500/30 transition-all cursor-pointer bg-purple-500/[0.01]">
                    <CardContent className="p-6">
                        <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 mb-6 group-hover:scale-110 transition-transform">
                            <Trophy className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm font-black text-white uppercase tracking-tight mb-2">Referral Node</h3>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-relaxed">Viral growth system through customer advocacy rewards.</p>
                    </CardContent>
                </Card>
            </div>

            {/* Coupons Section */}
            <div>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-3 lowercase">
                        <Gift className="w-5 h-5 text-emerald-500" /> Active Coupons
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        [...Array(3)].map((_, i) => <div key={i} className="h-40 bg-zinc-900/50 border border-white/5 rounded-[32px] animate-pulse" />)
                    ) : coupons.length === 0 ? (
                        <div className="col-span-full py-20 text-center bg-zinc-900/40 rounded-[32px] border border-dashed border-white/5 text-zinc-600 font-black uppercase tracking-[0.3em] text-[10px]">
                            No active coupon campaigns
                        </div>
                    ) : (
                        coupons.map((c) => (
                            <Card key={c.id} className="relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl -mr-16 -mt-16 group-hover:bg-emerald-500/20 transition-all duration-700" />
                                <CardContent className="p-8">
                                    <div className="flex items-start justify-between mb-8">
                                        <div className="space-y-1">
                                            <Badge variant="success" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]">Active Campaign</Badge>
                                            <h3 className="text-3xl font-black text-white tracking-tighter uppercase mt-2">{c.code}</h3>
                                        </div>
                                        <button onClick={() => handleDelete(c.id)} className="p-2.5 rounded-xl bg-red-500/5 text-zinc-700 hover:text-red-500 hover:bg-red-500/10 transition-all">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <div>
                                            <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-1">Impact</p>
                                            <span className="text-2xl font-black text-white">-{c.discount_percent}%</span>
                                        </div>
                                        <div className="h-8 w-px bg-white/5" />
                                        <div>
                                            <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-1">Timeline</p>
                                            <span className="text-xs font-bold text-zinc-400">Exp. {format(new Date(c.expiry_date), 'MMM dd, yyyy')}</span>
                                        </div>
                                    </div>

                                    <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Zap className="w-3.5 h-3.5 text-amber-500" />
                                            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">12 Uses Tracked</span>
                                        </div>
                                        <button className="text-[10px] font-black text-white uppercase hover:underline flex items-center gap-1 group">
                                            Details <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>

            {/* Create Coupon Modal */}
            <AnimatePresence>
                {showForm && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowForm(false)}
                            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-[110]"
                        >
                            <Card className="bg-[#080808] border-white/10 shadow-[0_30px_100px_rgba(0,0,0,1)]">
                                <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 p-6">
                                    <CardTitle className="text-xl font-black text-white tracking-tighter uppercase flex items-center gap-3">
                                        <Gift className="w-5 h-5 text-emerald-500" /> New Coupon Node
                                    </CardTitle>
                                    <button onClick={() => setShowForm(false)} className="text-zinc-500 hover:text-white"><X className="w-5 h-5" /></button>
                                </CardHeader>
                                <CardContent className="p-8 space-y-6">
                                    <Input
                                        label="Coupon Code"
                                        placeholder="EXO-2024"
                                        value={newCoupon.code}
                                        onChange={(e: any) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                                    />
                                    <div className="grid grid-cols-2 gap-6">
                                        <Input
                                            label="Discount %"
                                            type="number"
                                            value={newCoupon.discount_percent}
                                            onChange={(e: any) => setNewCoupon({ ...newCoupon, discount_percent: Number(e.target.value) })}
                                        />
                                        <Input
                                            label="Expiry Date"
                                            type="date"
                                            value={newCoupon.expiry_date}
                                            onChange={(e: any) => setNewCoupon({ ...newCoupon, expiry_date: e.target.value })}
                                        />
                                    </div>
                                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                                        <Info className="w-4 h-4 text-zinc-500" />
                                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-relaxed">This coupon will be immediately eligible for all customer orders once generated.</p>
                                    </div>
                                    <Button variant="primary" size="lg" className="w-full" onClick={handleSave} loading={saving}>
                                        Generate Campaign
                                    </Button>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
