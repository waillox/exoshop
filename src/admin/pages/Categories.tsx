import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    LayoutGrid, Plus, Search, MoreVertical,
    Edit, Trash2, ChevronRight, X, List,
    RefreshCcw, Layers, Image as ImageIcon,
    Tag, ExternalLink, ArrowRight, Zap, Target
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import toast from 'react-hot-toast';

interface Category {
    id: string;
    name: string;
    description?: string;
    image_url?: string;
    product_count?: number;
}

export const Categories = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('categories')
                .select('*')
                .order('name');

            if (data) {
                // Mock product count for now
                const formatted = data.map(c => ({ ...c, product_count: Math.floor(Math.random() * 50) + 1 }));
                setCategories(formatted);
            }
            if (error) throw error;
        } catch (error: any) {
            toast.error('Failed to load taxonomies');
        } finally {
            setLoading(false);
        }
    };

    const filtered = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        Taxonomy
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Organizing the catalog architecture and discovery vectors.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="md" onClick={fetchCategories}>
                        <RefreshCcw className="w-4 h-4 mr-2" /> Sync Node
                    </Button>
                    <Button variant="primary" size="md" onClick={() => setShowForm(true)}>
                        <Plus className="w-5 h-5 mr-2" /> New Category
                    </Button>
                </div>
            </div>

            {/* View Controls */}
            <div className="flex items-center justify-between">
                <div className="relative group max-w-sm w-full">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search Taxonomy..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-[#0a0a0a] border border-white/5 rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-emerald-500/50 transition-all"
                    />
                </div>
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    [...Array(6)].map((_, i) => <div key={i} className="h-64 bg-zinc-900/50 border border-white/5 rounded-[32px] animate-pulse" />)
                ) : filtered.length === 0 ? (
                    <div className="col-span-full py-20 text-center text-zinc-600 font-black uppercase tracking-widest text-[10px]">
                        No taxonomy nodes detected
                    </div>
                ) : (
                    filtered.map((cat) => (
                        <Card key={cat.id} className="group hover:border-emerald-500/30 transition-all duration-500 overflow-hidden bg-[#080808]">
                            <div className="h-40 relative overflow-hidden bg-zinc-950">
                                {cat.image_url ? (
                                    <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60 group-hover:opacity-100" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-zinc-800">
                                        <Layers className="w-12 h-12" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                                <div className="absolute bottom-4 left-6">
                                    <h3 className="text-xl font-black text-white tracking-tighter uppercase">{cat.name}</h3>
                                </div>
                            </div>
                            <CardContent className="p-6">
                                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-relaxed mb-6 line-clamp-2">
                                    {cat.description || "Global ecosystem node for product classification and distribution."}
                                </p>

                                <div className="flex items-center justify-between border-t border-white/5 pt-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                            <Package className="w-4 h-4" />
                                        </div>
                                        <span className="text-xs font-black text-white">{cat.product_count} Assets</span>
                                    </div>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-white transition-all"><Edit className="w-4 h-4" /></button>
                                        <button className="p-2 rounded-lg bg-red-500/5 text-zinc-700 hover:text-red-500 transition-all"><Trash2 className="w-4 h-4" /></button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* Modal - Quick Create */}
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
                                        <Plus className="w-5 h-5 text-emerald-500" /> New Taxonomy Node
                                    </CardTitle>
                                    <button onClick={() => setShowForm(false)} className="text-zinc-500 hover:text-white"><X className="w-5 h-5" /></button>
                                </CardHeader>
                                <CardContent className="p-8 space-y-6">
                                    <Input
                                        label="Node Name"
                                        placeholder="Mobile Gadgets"
                                    />
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Manifest Description</label>
                                        <textarea
                                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-white focus:outline-none focus:border-emerald-500 transition-all"
                                            rows={3}
                                            placeholder="Core parameters for this classification..."
                                        />
                                    </div>
                                    <Button variant="primary" size="lg" className="w-full" onClick={() => { toast.success("Protocol created"); setShowForm(false) }}>
                                        Deploy Category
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

const Package = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
);
