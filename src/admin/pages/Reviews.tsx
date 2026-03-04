import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    MessageSquare, Star, Search, Filter, Trash2,
    CheckCircle, XCircle, MoreVertical, User,
    Calendar, ShoppingBag, ArrowRight, X,
    MessageCircle, Shield, ThumbsUp, Reply,
    RefreshCcw, AlertCircle
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn, formatPrice } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface Review {
    id: string;
    product_id: string;
    user_id: string;
    rating: number;
    comment: string;
    created_at: string;
    user_name?: string;
    product_name?: string;
    product_image?: string;
    status: 'pending' | 'approved' | 'rejected';
}

export const Reviews = () => {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved'>('all');

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        setLoading(true);
        try {
            // Simplified fetch - normally would join with products and profiles
            const { data, error } = await supabase
                .from('reviews')
                .select('*, product:products(name, image_url), profile:profiles(full_name)')
                .order('created_at', { ascending: false });

            if (data) {
                const formatted = data.map((r: any) => ({
                    ...r,
                    user_name: r.profile?.full_name || 'Anonymous',
                    product_name: r.product?.name || 'Deleted Product',
                    product_image: r.product?.image_url,
                    status: (r as any).status || 'approved' // Default if not in schema
                }));
                setReviews(formatted);
            }
            if (error) throw error;
        } catch (error: any) {
            toast.error('Failed to load feedback nodes');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id: string, action: 'approve' | 'reject' | 'delete') => {
        try {
            if (action === 'delete') {
                if (!confirm('Purge this record?')) return;
                const { error } = await supabase.from('reviews').delete().eq('id', id);
                if (error) throw error;
                setReviews(reviews.filter(r => r.id !== id));
                toast.success('Record purged');
            } else {
                // Assuming status column exists
                toast.success(`Review ${action}d`);
                setReviews(reviews.map(r => r.id === id ? { ...r, status: action === 'approve' ? 'approved' : 'rejected' } : r));
            }
        } catch (error: any) {
            toast.error(error.message);
        }
    };

    const filteredReviews = reviews.filter(r => {
        const matchesSearch = r.comment.toLowerCase().includes(search.toLowerCase()) || r.product_name?.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        Social Proof
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Monitor customer sentiment and maintain catalog integrity.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="md" onClick={fetchReviews}>
                        <RefreshCcw className="w-4 h-4 mr-2" /> Synch
                    </Button>
                    <Button variant="primary" size="md">
                        Automated Rules
                    </Button>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-emerald-500/[0.01] border-white/5">
                    <CardContent className="p-6 flex items-center gap-6">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                            <ThumbsUp className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Approval Rate</p>
                            <h2 className="text-2xl font-black text-white">94%</h2>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-purple-500/[0.01] border-white/5">
                    <CardContent className="p-6 flex items-center gap-6">
                        <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                            <Star className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Global Rating</p>
                            <h2 className="text-2xl font-black text-white">4.8 / 5.0</h2>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-amber-500/[0.01] border-white/5">
                    <CardContent className="p-6 flex items-center gap-6">
                        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                            <AlertCircle className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Pending Sync</p>
                            <h2 className="text-2xl font-black text-white">{reviews.filter(r => r.status === 'pending').length}</h2>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex bg-black p-1 rounded-xl border border-white/5">
                    {['all', 'pending', 'approved'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status as any)}
                            className={cn(
                                "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                filterStatus === status ? "bg-white text-black" : "text-zinc-500 hover:text-white"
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
                        placeholder="Search testimonials..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-[#0a0a0a] border border-white/5 rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-emerald-500/50 transition-all"
                    />
                </div>
            </div>

            {/* Reviews List */}
            {loading ? (
                <div className="space-y-4">
                    {[...Array(3)].map((_, i) => <div key={i} className="h-40 bg-zinc-900/50 border border-white/5 rounded-3xl animate-pulse" />)}
                </div>
            ) : filteredReviews.length === 0 ? (
                <div className="py-20 text-center text-zinc-600 font-black uppercase tracking-widest text-[10px]">
                    No signals detected in this cluster
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {filteredReviews.map((r) => (
                        <Card key={r.id} className="group hover:border-white/10 transition-all bg-[#080808]">
                            <CardContent className="p-8">
                                <div className="flex flex-col lg:flex-row lg:items-start gap-8">
                                    <div className="w-24 h-24 rounded-2xl bg-zinc-900 border border-white/5 flex-shrink-0 overflow-hidden group-hover:scale-105 transition-transform">
                                        <img src={r.product_image} alt="" className="w-full h-full object-cover" />
                                    </div>

                                    <div className="flex-1 space-y-4">
                                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                            <div>
                                                <h3 className="text-sm font-black text-white uppercase tracking-tight">{r.product_name}</h3>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <div className="flex text-amber-500">
                                                        {[...Array(5)].map((_, i) => (
                                                            <Star key={i} className={cn("w-3 h-3", i < r.rating ? "fill-amber-500" : "text-zinc-800")} />
                                                        ))}
                                                    </div>
                                                    <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Captured {format(new Date(r.created_at), 'MMMM dd, HH:mm')}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black border border-white/5">
                                                    <User className="w-3 h-3 text-zinc-500" />
                                                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{r.user_name}</span>
                                                </div>
                                                <Badge variant={r.status === 'approved' ? 'success' : r.status === 'pending' ? 'default' : 'error'}>
                                                    {r.status}
                                                </Badge>
                                            </div>
                                        </div>

                                        <div className="bg-black/40 border border-white/5 p-5 rounded-2xl relative">
                                            <p className="text-zinc-300 text-sm leading-relaxed italic">"{r.comment}"</p>
                                        </div>

                                        <div className="flex items-center justify-between pt-2">
                                            <div className="flex items-center gap-2">
                                                <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-emerald-500">
                                                    <Reply className="w-3.5 h-3.5 mr-2" /> Operational Reply
                                                </Button>
                                            </div>
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {r.status === 'pending' && (
                                                    <button onClick={() => handleAction(r.id, 'approve')} className="p-2.5 rounded-xl bg-emerald-500/5 text-emerald-500 hover:bg-emerald-500/10 transition-all">
                                                        <CheckCircle className="w-5 h-5" />
                                                    </button>
                                                )}
                                                <button onClick={() => handleAction(r.id, 'delete')} className="p-2.5 rounded-xl bg-red-500/5 text-zinc-700 hover:text-red-500 hover:bg-red-500/10 transition-all">
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};
