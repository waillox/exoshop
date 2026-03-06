import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Package, Plus, Search, Filter, Edit, Trash2,
    ExternalLink, MoreVertical, Star, Inbox, Flame,
    Tag, BarChart, ChevronDown, Image as ImageIcon,
    Loader2, X, Check, AlertTriangle, ArrowRight,
    LayoutGrid, List, SlidersHorizontal, Download, Upload,
    Settings2, Info, DollarSign, Archive, Eye
} from 'lucide-react';
import { supabase, Product } from '../../lib/supabase';
import { cn, formatPrice } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import toast from 'react-hot-toast';

// Dynamic CATEGORIES will be fetched from DB

type EditorTab = 'general' | 'inventory' | 'pricing' | 'marketing';

export const Products = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');

    // Editor State
    const [showEditor, setShowEditor] = useState(false);
    const [activeTab, setActiveTab] = useState<EditorTab>('general');
    const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [categories, setCategories] = useState<string[]>([]);

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    async function fetchCategories() {
        try {
            const { data } = await supabase.from('categories').select('name');
            if (data) setCategories(data.map(c => c.name));
        } catch (e) {
            setCategories(['General']);
        }
    }

    async function fetchProducts() {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .order('created_at', { ascending: false });
            if (data) setProducts(data);
            if (error) throw error;
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    }

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;
        setIsDeleting(id);
        try {
            const { error } = await supabase.from('products').delete().eq('id', id);
            if (error) throw error;
            toast.success('Product removed successfully');
            setProducts(products.filter(p => p.id !== id));
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsDeleting(null);
        }
    };

    const openEditor = (product?: Product) => {
        setEditingProduct(product || {
            name: '', description: '', price: 0, stock: 0, category: 'General',
            image_url: '', best_seller: false, discount_rules: [],
            flash_sale_price: null, flash_sale_end: null
        });
        setActiveTab('general');
        setShowEditor(true);
    };

    const handleSave = async () => {
        if (!editingProduct?.name || !editingProduct?.price) {
            toast.error('Name and price are required');
            return;
        }

        setIsSaving(true);
        const isNew = !editingProduct.id;

        try {
            const { data, error } = isNew
                ? await supabase.from('products').insert([editingProduct]).select()
                : await supabase.from('products').update(editingProduct).eq('id', editingProduct.id!).select();

            if (error) throw error;

            toast.success(isNew ? 'Product created' : 'Product updated');
            fetchProducts();
            setShowEditor(false);
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const updateEditingProduct = (fields: Partial<Product>) => {
        setEditingProduct(prev => ({ ...prev, ...fields }));
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error('File size exceeds 5MB limit');
            return;
        }

        setIsUploading(true);
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `${fileName}`;

        try {
            const { error: uploadError } = await supabase.storage
                .from('products')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('products')
                .getPublicUrl(filePath);

            updateEditingProduct({ image_url: publicUrl });
            toast.success('Image uploaded successfully');
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header Area */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        Products
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Manage your catalog, inventory and promotions.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="md">
                        <Download className="w-4 h-4 mr-2" /> Export
                    </Button>
                    <Button variant="primary" size="md" onClick={() => openEditor()}>
                        <Plus className="w-5 h-5 mr-2" /> Add Product
                    </Button>
                </div>
            </div>

            {/* Controls Bar */}
            <Card className="bg-[#0a0a0a]/50 border-white/5 backdrop-blur-md">
                <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="relative flex-1 max-w-md group">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full bg-black border border-white/5 rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-emerald-500/50 transition-all"
                            />
                        </div>
                        <div className="flex bg-black p-1 rounded-xl border border-white/5">
                            <button
                                onClick={() => setCategoryFilter('All')}
                                className={cn(
                                    "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                    categoryFilter === 'All' ? "bg-white text-black" : "text-zinc-500 hover:text-white"
                                )}
                            >All</button>
                            <div className="relative group/cat">
                                <button className="px-3 py-1.5 rounded-lg text-zinc-500 hover:text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                    {categoryFilter !== 'All' ? categoryFilter : 'Categories'}
                                    <ChevronDown className="w-3 h-3" />
                                </button>
                                <div className="absolute top-full left-0 mt-2 w-48 bg-[#111] border border-white/10 rounded-xl shadow-2xl opacity-0 invisible group-hover/cat:opacity-100 group-hover/cat:visible transition-all z-50">
                                    <div className="p-2 space-y-1">
                                        {categories.map(cat => (
                                            <button
                                                key={cat}
                                                onClick={() => setCategoryFilter(cat)}
                                                className="w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                                            >
                                                {cat}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="flex bg-black p-1 rounded-xl border border-white/5 mr-2">
                            <button
                                onClick={() => setViewMode('table')}
                                className={cn(
                                    "p-1.5 rounded-lg transition-all",
                                    viewMode === 'table' ? "bg-white text-black" : "text-zinc-500 hover:text-white"
                                )}
                            >
                                <List className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => setViewMode('grid')}
                                className={cn(
                                    "p-1.5 rounded-lg transition-all",
                                    viewMode === 'grid' ? "bg-white text-black" : "text-zinc-500 hover:text-white"
                                )}
                            >
                                <LayoutGrid className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <Button variant="outline" size="sm" className="h-9 px-3">
                            <SlidersHorizontal className="w-3.5 h-3.5 mr-2" /> More Filters
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* List View */}
            {loading ? (
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-20 bg-zinc-900/50 border border-white/5 rounded-2xl animate-pulse" />
                    ))}
                </div>
            ) : filteredProducts.length === 0 ? (
                <div className="py-32 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 rounded-3xl bg-zinc-900 border border-white/5 flex items-center justify-center mb-6">
                        <Package className="w-10 h-10 text-zinc-700" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No products found</h3>
                    <p className="text-zinc-500 max-w-xs text-sm">Try adjusting your filters or search query to find what you're looking for.</p>
                </div>
            ) : viewMode === 'table' ? (
                <Card className="overflow-hidden border-white/5 shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-black/50 border-b border-white/5">
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Product</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest hidden md:table-cell">Category</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Price</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Inventory</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Status</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredProducts.map((p) => (
                                    <tr key={p.id} className="group hover:bg-white/[0.01] transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-white/10 overflow-hidden flex-shrink-0">
                                                    <img src={p.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-zinc-100 truncate group-hover:text-emerald-400 transition-colors uppercase tracking-tight">{p.name}</p>
                                                    <p className="text-[10px] text-zinc-600 font-mono mt-0.5 truncate uppercase">#{p.id.slice(0, 8)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 hidden md:table-cell">
                                            <Badge variant="default" className="bg-zinc-900 border-white/5 text-zinc-400">{p.category}</Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-white">{formatPrice(p.price)}</span>
                                                {p.flash_sale_price && (
                                                    <span className="text-[9px] text-orange-500 font-bold uppercase tracking-tighter">Sale: {formatPrice(p.flash_sale_price)}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1.5">
                                                <div className="flex items-center justify-between gap-4 max-w-[100px]">
                                                    <span className={cn(
                                                        "text-[10px] font-black uppercase tracking-widest",
                                                        p.stock < 5 ? "text-red-500" : "text-zinc-400"
                                                    )}>{p.stock} in stock</span>
                                                </div>
                                                <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                                                    <div
                                                        className={cn("h-full rounded-full", p.stock < 5 ? "bg-red-500" : "bg-emerald-500")}
                                                        style={{ width: `${Math.min((p.stock / 20) * 100, 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {p.stock > 0 ? (
                                                <Badge variant="success">Active</Badge>
                                            ) : (
                                                <Badge variant="error" className="bg-red-500/10 text-red-500 border-red-500/20">Out of Stock</Badge>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button onClick={() => openEditor(p)} className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-white/5 transition-all">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-all">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 rounded-lg text-zinc-500 hover:text-blue-400 hover:bg-blue-400/10 transition-all">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="bg-black/50 p-4 flex items-center justify-between border-t border-white/5">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Showing {filteredProducts.length} of {products.length} products</p>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" disabled>Previous</Button>
                            <Button variant="outline" size="sm" disabled>Next</Button>
                        </div>
                    </div>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProducts.map((p) => (
                        <Card key={p.id} className="group hover:border-emerald-500/30 transition-all duration-500 relative overflow-hidden">
                            <div className="aspect-square relative overflow-hidden bg-zinc-950">
                                <img src={p.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-60" />
                                <div className="absolute top-4 right-4 flex flex-col gap-2">
                                    {p.best_seller && <Badge variant="purple" className="shadow-lg shadow-purple-500/20">Best Seller</Badge>}
                                    {p.flash_sale_price && <Badge variant="warning" className="shadow-lg shadow-amber-500/20">Sale</Badge>}
                                </div>
                                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                    <Button variant="secondary" size="sm" onClick={() => openEditor(p)}><Edit className="w-4 h-4 mr-2" /> Edit</Button>
                                    <Button variant="outline" size="sm" className="bg-white/10 text-white border-white/10"><Eye className="w-4 h-4" /></Button>
                                </div>
                            </div>
                            <CardContent className="p-5">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-sm font-black text-white uppercase tracking-tight truncate flex-1 mr-2">{p.name}</h3>
                                    <span className="text-sm font-black text-emerald-500">{formatPrice(p.price)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{p.category}</span>
                                    <span className={cn("text-[10px] font-black uppercase tracking-widest", p.stock < 5 ? "text-red-500" : "text-zinc-600")}>{p.stock} Units</span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Sidebar Editor */}
            <AnimatePresence>
                {showEditor && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => !isSaving && setShowEditor(false)}
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 bottom-0 w-full lg:w-[650px] bg-[#050505] border-l border-white/10 z-[110] flex flex-col shadow-[-50px_0_100px_rgba(0,0,0,0.5)]"
                        >
                            {/* Editor Header */}
                            <div className="h-20 px-8 border-b border-white/5 flex items-center justify-between bg-black/50 backdrop-blur-xl">
                                <div>
                                    <h2 className="text-2xl font-black text-white tracking-tighter">
                                        {editingProduct?.id ? 'Edit Product' : 'Add New Product'}
                                    </h2>
                                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                                        {editingProduct?.id ? `ID: ${editingProduct.id}` : 'Create a new catalog entry'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowEditor(false)}
                                    className="p-3 rounded-2xl bg-white/5 text-zinc-400 hover:text-white transition-all"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Editor Tabs Nav */}
                            <div className="flex bg-zinc-950 border-b border-white/5 px-6">
                                {(['general', 'inventory', 'pricing', 'marketing'] as EditorTab[]).map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={cn(
                                            "relative py-4 px-4 text-[10px] font-black uppercase tracking-widest transition-colors",
                                            activeTab === tab ? "text-emerald-500" : "text-zinc-500 hover:text-zinc-300"
                                        )}
                                    >
                                        {tab}
                                        {activeTab === tab && (
                                            <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                        )}
                                    </button>
                                ))}
                            </div>

                            {/* Editor Body */}
                            <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                                <AnimatePresence mode="wait">
                                    {activeTab === 'general' && (
                                        <motion.div
                                            key="general"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="space-y-8"
                                        >
                                            <div className="space-y-6">
                                                <Input
                                                    label="Product Name"
                                                    value={editingProduct?.name || ''}
                                                    onChange={(e: any) => updateEditingProduct({ name: e.target.value })}
                                                    placeholder="e.g. iPhone 15 Pro Max"
                                                />
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Description</label>
                                                    <textarea
                                                        className="w-full h-32 bg-[#0d0d0d] border border-white/5 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-700 focus:outline-none focus:border-emerald-500/50 transition-all resize-none"
                                                        value={editingProduct?.description || ''}
                                                        onChange={(e) => updateEditingProduct({ description: e.target.value })}
                                                        placeholder="Detailed product information..."
                                                    />
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div className="space-y-1.5">
                                                        <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Category</label>
                                                        <select
                                                            className="w-full bg-[#0d0d0d] border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all"
                                                            value={editingProduct?.category || 'General'}
                                                            onChange={(e) => updateEditingProduct({ category: e.target.value })}
                                                        >
                                                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                                        </select>
                                                    </div>
                                                    <div className="flex items-end">
                                                        <button
                                                            onClick={() => updateEditingProduct({ best_seller: !editingProduct?.best_seller })}
                                                            className={cn(
                                                                "w-full h-[46px] flex items-center gap-3 px-4 rounded-xl border transition-all",
                                                                editingProduct?.best_seller ? "bg-purple-500/10 border-purple-500/20 text-purple-400" : "bg-[#0d0d0d] border-white/5 text-zinc-500"
                                                            )}
                                                        >
                                                            <Star className={cn("w-4 h-4", editingProduct?.best_seller && "fill-purple-400")} />
                                                            <span className="text-[10px] font-black uppercase tracking-widest">Mark as Bestseller</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1 flex items-center gap-2">
                                                    <ImageIcon className="w-3.5 h-3.5" /> Product Media
                                                </label>
                                                <div className="relative group aspect-video rounded-3xl border-2 border-dashed border-white/5 bg-[#0d0d0d] overflow-hidden flex flex-col items-center justify-center">
                                                    {editingProduct?.image_url ? (
                                                        <>
                                                            <img src={editingProduct.image_url} alt="" className="w-full h-full object-cover group-hover:opacity-40 transition-all duration-500" />
                                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                                                                <Button variant="secondary" size="sm" onClick={() => updateEditingProduct({ image_url: '' })}>Change Image</Button>
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div className="flex flex-col items-center justify-center p-8">
                                                                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-zinc-500 mb-4 group-hover:text-emerald-500 group-hover:bg-emerald-500/10 transition-all duration-500">
                                                                    <Upload className="w-8 h-8" />
                                                                </div>
                                                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-6 text-center">
                                                                    Upload high-resolution product assets
                                                                </p>
                                                                <label className="cursor-pointer">
                                                                    <input
                                                                        type="file"
                                                                        className="hidden"
                                                                        accept="image/*"
                                                                        onChange={handleImageUpload}
                                                                        disabled={isUploading}
                                                                    />
                                                                    <Button
                                                                        variant="outline"
                                                                        size="md"
                                                                        as="div"
                                                                        loading={isUploading}
                                                                        className="pointer-events-none"
                                                                    >
                                                                        {isUploading ? 'Syncing Node...' : 'Browse Local Files'}
                                                                    </Button>
                                                                </label>
                                                                <p className="text-[9px] text-zinc-700 font-bold uppercase tracking-widest mt-4">PNG, JPG, WEBP (Max 5MB)</p>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {activeTab === 'pricing' && (
                                        <motion.div
                                            key="pricing"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="space-y-10"
                                        >
                                            <Card className="bg-zinc-900/40 border-white/5">
                                                <CardContent className="p-6 space-y-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                                            <DollarSign className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-xs font-black uppercase tracking-widest text-white">Base Pricing</h4>
                                                            <p className="text-[10px] text-zinc-500 font-bold uppercase mt-0.5">Control your product margins</p>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                                                        <Input
                                                            label="Sale Price (MAD)"
                                                            type="number"
                                                            value={editingProduct?.price || ''}
                                                            onChange={(e: any) => updateEditingProduct({ price: Number(e.target.value) })}
                                                        />
                                                        <Input
                                                            label="Compare at Price (MAD)"
                                                            type="number"
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                </CardContent>
                                            </Card>

                                            <Card className="bg-orange-500/[0.03] border-orange-500/10">
                                                <CardContent className="p-6 space-y-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                                                            <Flame className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-xs font-black uppercase tracking-widest text-white text-orange-400">Flash Sale Price</h4>
                                                            <p className="text-[10px] text-zinc-500 font-bold uppercase mt-0.5">Time-limited special offer price</p>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                                                        <Input
                                                            label="Special Price (MAD)"
                                                            type="number"
                                                            value={editingProduct?.flash_sale_price || ''}
                                                            onChange={(e: any) => updateEditingProduct({ flash_sale_price: Number(e.target.value) || null })}
                                                        />
                                                        <Input
                                                            label="End Date"
                                                            type="datetime-local"
                                                            value={editingProduct?.flash_sale_end ? new Date(editingProduct.flash_sale_end).toISOString().slice(0, 16) : ''}
                                                            onChange={(e: any) => updateEditingProduct({ flash_sale_end: e.target.value })}
                                                        />
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    )}

                                    {activeTab === 'inventory' && (
                                        <motion.div
                                            key="inventory"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="space-y-8"
                                        >
                                            <Card className="bg-zinc-900/40 border-white/5">
                                                <CardContent className="p-8 text-center space-y-6">
                                                    <div className="w-20 h-20 rounded-full bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center mx-auto">
                                                        <Package className="w-10 h-10 text-emerald-500" />
                                                    </div>
                                                    <div className="max-w-xs mx-auto">
                                                        <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">Inventory Stock</h3>
                                                        <p className="text-xs text-zinc-500 font-medium mb-8 uppercase tracking-widest">Adjust the current units available for this asset.</p>

                                                        <div className="flex items-center justify-center gap-4">
                                                            <button
                                                                onClick={() => updateEditingProduct({ stock: Math.max(0, (editingProduct?.stock || 0) - 1) })}
                                                                className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/10 text-xl font-black"
                                                            >-</button>
                                                            <input
                                                                type="number"
                                                                className="w-24 h-12 bg-black border border-emerald-500/30 rounded-2xl text-center text-xl font-black text-white focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                                                                value={editingProduct?.stock || 0}
                                                                onChange={(e: any) => updateEditingProduct({ stock: Number(e.target.value) })}
                                                            />
                                                            <button
                                                                onClick={() => updateEditingProduct({ stock: (editingProduct?.stock || 0) + 1 })}
                                                                className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/10 text-xl font-black"
                                                            >+</button>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    )}

                                    {activeTab === 'marketing' && (
                                        <motion.div
                                            key="marketing"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="space-y-8"
                                        >
                                            <Card className="bg-blue-500/[0.03] border-blue-500/10">
                                                <CardContent className="p-8 space-y-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                                                            <Settings2 className="w-6 h-6" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <h4 className="text-sm font-black uppercase tracking-widest text-white">Dynamic Pricing Rules</h4>
                                                            <p className="text-[10px] text-zinc-500 font-bold uppercase mt-1">Implement BOGO or Bulk discounts.</p>
                                                        </div>
                                                        <Button variant="outline" size="sm">Add Rule</Button>
                                                    </div>

                                                    <div className="p-6 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-center opacity-40 italic">
                                                        <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">No active dynamic rules found.</p>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Editor Footer */}
                            <div className="h-24 px-8 border-t border-white/5 flex items-center justify-between gap-4 bg-black/50 backdrop-blur-xl">
                                <Button variant="outline" size="lg" className="flex-1" onClick={() => setShowEditor(false)} disabled={isSaving}>Cancel</Button>
                                <Button variant="primary" size="lg" className="flex-1" onClick={handleSave} loading={isSaving}>
                                    {editingProduct?.id ? 'Save Changes' : 'Create Product'}
                                </Button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
