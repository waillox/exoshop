import React, { useEffect, useState, useCallback } from 'react';
import { supabase, Product } from '../lib/supabase';
import { ProductCard } from '../components/ProductCard';
import { useI18n } from '../lib/i18n';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Search, X, SlidersHorizontal, ChevronDown, Sparkles, TrendingUp, ShieldCheck } from 'lucide-react';
import { cn, formatPrice } from '../lib/utils';

const CATEGORIES = ['All', 'Smartphones', 'Laptops', 'Audio', 'Accessories', 'Gaming'];
type SortOption = 'newest' | 'price_low' | 'price_high' | 'rating' | 'best_seller';

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export const Home = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000]);
  const [showFilters, setShowFilters] = useState(false);
  const { t } = useI18n();

  const debouncedSearch = useDebounce(searchQuery, 300);
  const debouncedPrice = useDebounce(priceRange, 500);

  const fetchProducts = useCallback(async (search: string, category: string, sort: SortOption, price: [number, number]) => {
    setLoading(true);
    let query = supabase.from('products').select('*');
    if (search.trim()) query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    if (category !== 'All') query = query.ilike('category', category);
    query = query.gte('price', price[0]).lte('price', price[1]);

    switch (sort) {
      case 'newest': query = query.order('created_at', { ascending: false }); break;
      case 'price_low': query = query.order('price', { ascending: true }); break;
      case 'price_high': query = query.order('price', { ascending: false }); break;
      case 'rating': query = query.order('avg_rating', { ascending: false }); break;
      case 'best_seller': query = query.order('best_seller', { ascending: false }); break;
    }

    const { data } = await query;
    if (data) setProducts(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProducts(debouncedSearch, selectedCategory, sortBy, debouncedPrice);
  }, [debouncedSearch, selectedCategory, sortBy, debouncedPrice, fetchProducts]);

  return (
    <div className="space-y-24 bg-black pb-24">
      {/* 1. Centered Premium Hero Section */}
      <section className="relative h-[85vh] flex items-center justify-center text-center overflow-hidden px-4">
        {/* Subtle Background & Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/10 via-transparent to-black" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05),transparent_70%)]" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <h1 className="text-6xl md:text-8xl font-bold tracking-tight text-white leading-[0.9]">
              Elevate Your<br />Tech Experience
            </h1>
            <p className="text-neutral-400 text-lg md:text-xl max-w-2xl mx-auto font-medium">
              Discover premium electronics crafted for Morocco. Experience innovation, performance, and elite design in every product.
            </p>
            <div className="pt-4">
              <button
                onClick={() => window.scrollTo({ top: window.innerHeight * 0.8, behavior: 'smooth' })}
                className="px-10 py-5 bg-emerald-500 text-black rounded-2xl font-bold hover:scale-105 transition-all shadow-xl shadow-emerald-500/20"
              >
                Shop Discovery
              </button>
            </div>
          </motion.div>
        </div>

        {/* Stat Bar */}
        <div className="absolute bottom-12 left-0 right-0 hidden md:flex items-center justify-center gap-12 text-neutral-500 text-[10px] font-bold uppercase tracking-widest opacity-50">
          <div className="flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Morocco Fast Shipping</div>
          <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Certified Premium Tech</div>
          <div className="flex items-center gap-2"><Sparkles className="w-4 h-4" /> 24/7 Concierge Support</div>
        </div>
      </section>

      {/* 2. Filter Ecosystem */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row gap-6 items-center justify-between bg-neutral-900 border border-neutral-800 p-6 rounded-3xl shadow-2xl">
          <div className="relative flex-1 w-full max-w-xl group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-600 group-focus-within:text-emerald-500 transition-colors" />
            <input
              type="text"
              placeholder="Find your next upgrade..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black border border-neutral-800 rounded-2xl pl-16 pr-6 py-4 text-sm text-white focus:outline-none focus:border-emerald-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-6 py-3.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all shrink-0",
                  selectedCategory === cat ? "bg-white text-black" : "bg-black border border-neutral-800 text-neutral-500 hover:text-white"
                )}
              >
                {cat}
              </button>
            ))}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "p-4 rounded-2xl transition-all border border-neutral-800",
                showFilters ? "bg-emerald-500 text-black shadow-lg" : "bg-black text-neutral-500 hover:text-white"
              )}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-4">Discovery Order</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['newest', 'price_low', 'price_high', 'rating', 'best_seller'] as const).map(opt => (
                      <button
                        key={opt}
                        onClick={() => setSortBy(opt)}
                        className={cn(
                          "px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest text-left transition-all",
                          sortBy === opt ? "bg-emerald-500 text-black" : "bg-black text-neutral-500 border border-neutral-800"
                        )}
                      >
                        {opt.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-4">Price Calibration (MAD)</p>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" value={priceRange[0]} onChange={e => setPriceRange([Number(e.target.value), priceRange[1]])} placeholder="Min" className="bg-black border border-neutral-800 rounded-xl px-6 py-4 text-sm text-white focus:border-emerald-500 outline-none" />
                    <input type="number" value={priceRange[1]} onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])} placeholder="Max" className="bg-black border border-neutral-800 rounded-xl px-6 py-4 text-sm text-white focus:border-emerald-500 outline-none" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 3. High-Res Identity Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-12">
          <div className="space-y-2">
            <h2 className="text-4xl font-bold text-white tracking-tight">Active Collection</h2>
            <p className="text-neutral-500 text-sm font-medium">Authentic Hardware • Authorized Distribution</p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-6">
            <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
            <p className="text-neutral-500 font-bold uppercase text-xs tracking-widest animate-pulse">Syncing Inventory</p>
          </div>
        ) : products.length === 0 ? (
          <div className="py-40 text-center bg-neutral-900 border border-neutral-800 rounded-[40px]">
            <X className="w-16 h-16 text-neutral-800 mx-auto mb-4" />
            <h3 className="text-white font-bold text-2xl uppercase tracking-tighter">Inventory Empty</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
