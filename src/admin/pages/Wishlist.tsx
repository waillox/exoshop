import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Heart, Search, Filter, BarChart3, TrendingUp,
    Package, Users, ShoppingCart, ArrowRight,
    RefreshCcw, Info, Zap, LayoutGrid, List,
    Eye, Star
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn, formatPrice } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import toast from 'react-hot-toast';

interface WishlistDemand {
    id: string;
    product_name: string;
    product_image: string;
    wish_count: number;
    velocity: number; // growth in last 7 days
    price: number;
    stock: number;
}

export const Wishlist = () => {
    const [data, setData] = useState<WishlistDemand[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchWishlistAnalytics();
    }, []);

    const fetchWishlistAnalytics = async () => {
        setLoading(true);
        try {
            // This would normally be a complex SQL query or RPC
            // For now, mock or fetch from wishlists group by product_id
            const { data: raw, error } = await supabase
                .from('wishlists')
                .select('product_id, products(id, name, image_url, price, stock)');

            if (raw) {
                // Aggregate manually for demonstration
                const counts: Record<string, any> = {};
                raw.forEach((item: any) => {
                    if (!item.products) return;
                    const id = item.products.id;
                    if (!counts[id]) {
                        counts[id] = {
                            id,
                            product_name: item.products.name,
                            product_image: item.products.image_url,
                            wish_count: 0,
                            velocity: Math.floor(Math.random() * 20), // mock
                            price: item.products.price,
                            stock: item.products.stock
                        };
                    }
                    counts[id].wish_count++;
                });
                setData(Object.values(counts).sort((a, b) => b.wish_count - a.wish_count));
            }
            if (error) throw error;
        } catch (error: any) {
            console.error(error);
            toast.error('Failed to parse demand matrix');
        } finally {
            setLoading(false);
        }
    };

    const filteredData = data.filter(d => d.product_name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        Demand Analysis
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Tracking desired assets and anticipating inventory surges.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="md" onClick={fetchWishlistAnalytics}>
                        <RefreshCcw className="w-4 h-4 mr-2" /> Sync Node
                    </Button>
                    <Button variant="primary" size="md">
                        Promote Top Items
                    </Button>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-emerald-500/[0.01] border-white/5">
                    <CardContent className="p-6 flex flex-col gap-4">
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Total Wishlist Interactions</p>
                        <div className="flex items-end justify-between">
                            <h2 className="text-3xl font-black text-white">1,248</h2>
                            <div className="flex items-center gap-1 text-emerald-500 text-[10px] font-black uppercase">
                                <TrendingUp className="w-3 h-3" /> 18%
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-purple-500/[0.01] border-white/5">
                    <CardContent className="p-6 flex flex-col gap-4">
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Potential Revenue Pipeline</p>
                        <div className="flex items-end justify-between">
                            <h2 className="text-3xl font-black text-white">{formatPrice(data.reduce((acc, d) => acc + (d.price * d.wish_count), 0) / 10)}</h2>
                            <div className="p-1 px-2 rounded-lg bg-purple-500/10 text-purple-400 text-[8px] font-black uppercase">Forecast</div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-blue-500/[0.01] border-white/5">
                    <CardContent className="p-6 flex flex-col gap-4">
                        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Intended Conversion Factor</p>
                        <div className="flex items-end justify-between">
                            <h2 className="text-3xl font-black text-white">8.4%</h2>
                            <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden mb-2">
                                <div className="w-[40%] h-full bg-blue-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* List View */}
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative group max-w-sm w-full">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Find desired assets..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full bg-[#0a0a0a] border border-white/5 rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-emerald-500/50 transition-all"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => <div key={i} className="h-64 bg-zinc-900/50 border border-white/5 rounded-[40px] animate-pulse" />)}
                    </div>
                ) : filteredData.length === 0 ? (
                    <div className="py-20 text-center text-zinc-800 font-black uppercase tracking-[0.4em] text-[10px]">
                        No demand signals detected
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredData.map((item) => (
                            <Card key={item.id} className="group hover:border-emerald-500/30 transition-all duration-500 overflow-hidden bg-[#090909]">
                                <div className="aspect-square relative overflow-hidden bg-zinc-950">
                                    <img src={item.product_image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-60" />
                                    <div className="absolute top-4 right-4">
                                        <div className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 flex items-center gap-2">
                                            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                                            <span className="text-[10px] font-black text-white">{item.wish_count}</span>
                                        </div>
                                    </div>
                                    {item.stock < 10 && (
                                        <div className="absolute bottom-4 left-4">
                                            <Badge variant="error" className="bg-red-500 text-white border-none shadow-[0_0_15px_rgba(239,68,68,0.5)]">Critically Low Stock</Badge>
                                        </div>
                                    )}
                                </div>
                                <CardContent className="p-6">
                                    <h3 className="text-sm font-black text-white uppercase tracking-tight mb-2 truncate">{item.product_name}</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-3 rounded-2xl bg-black border border-white/5">
                                            <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">Velocity</p>
                                            <div className="flex items-center gap-1 text-emerald-500 text-[10px] font-black uppercase">
                                                <TrendingUp className="w-3 h-3" /> +{item.velocity}%
                                            </div>
                                        </div>
                                        <div className="p-3 rounded-2xl bg-black border border-white/5">
                                            <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">Stock</p>
                                            <p className={cn("text-[10px] font-black uppercase", item.stock < 10 ? "text-orange-500" : "text-zinc-400")}>{item.stock} Units</p>
                                        </div>
                                    </div>
                                    <div className="mt-6 flex items-center justify-between">
                                        <span className="text-xs font-black text-white">{formatPrice(item.price)}</span>
                                        <Button variant="outline" size="sm">
                                            <Zap className="w-3.5 h-3.5 mr-2" /> Discount
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
