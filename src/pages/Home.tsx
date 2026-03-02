import React, { useEffect, useState, useCallback } from 'react';
import { supabase, Product } from '../lib/supabase';
import { ProductCard } from '../components/ProductCard';
import { useI18n } from '../lib/i18n';
import { motion, AnimatePresence } from 'motion/react';
import {
  Loader2, Search, X, SlidersHorizontal, ChevronDown,
  Sparkles, TrendingUp, ShieldCheck, Zap, Headphones,
  ArrowRight, Star, Quote, Truck, Award, Clock
} from 'lucide-react';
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

/* Features data */
const features = [
  {
    icon: Truck,
    title: 'Express Delivery',
    desc: 'Free nationwide shipping across Morocco within 24-48 hours.',
  },
  {
    icon: ShieldCheck,
    title: 'Certified Premium',
    desc: 'Every product is 100% authentic with manufacturer warranty.',
  },
  {
    icon: Headphones,
    title: '24/7 Concierge',
    desc: 'Dedicated support team available around the clock via WhatsApp.',
  },
  {
    icon: Award,
    title: 'Rewards Program',
    desc: 'Earn points on every purchase and unlock exclusive discounts.',
  },
];

/* Testimonials data */
const testimonials = [
  {
    name: 'Youssef A.',
    location: 'Casablanca',
    text: 'ExoShop completely changed how I buy tech. The quality and delivery speed are unmatched in Morocco.',
    rating: 5,
  },
  {
    name: 'Amina K.',
    location: 'Rabat',
    text: 'The products are genuine and the packaging is premium. I feel like I\'m shopping from a European store.',
    rating: 5,
  },
  {
    name: 'Omar M.',
    location: 'Marrakech',
    text: 'Incredible customer service. They helped me choose the perfect laptop and delivered it next day.',
    rating: 5,
  },
];

/* Section Header Component */
const SectionHeader = ({ label, title, subtitle }: { label: string; title: string; subtitle?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6 }}
    className="text-center space-y-4 mb-16"
  >
    <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-extrabold uppercase tracking-[0.2em]">
      {label}
    </span>
    <h2 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">{title}</h2>
    {subtitle && <p className="text-neutral-500 text-base md:text-lg max-w-2xl mx-auto">{subtitle}</p>}
  </motion.div>
);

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
    <div className="noise-bg bg-[#0a0a0a]">
      {/* ==========================================
          SECTION 1: CINEMATIC HERO
          ========================================== */}
      <section className="relative h-screen flex items-center justify-center text-center overflow-hidden">
        {/* Animated gradient background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/[0.07] via-transparent to-[#0a0a0a] animated-gradient" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.06),transparent_70%)]" />
          {/* Floating orbs */}
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-emerald-500/[0.03] blur-[120px] animate-orb" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-teal-500/[0.03] blur-[100px] animate-orb" style={{ animationDelay: '4s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan-500/[0.02] blur-[150px] animate-orb" style={{ animationDelay: '2s' }} />
        </div>

        {/* Moving light sweep */}
        <div className="absolute inset-0 light-sweep" />

        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/[0.04] border border-white/[0.08] text-neutral-400 text-[11px] font-bold tracking-wider">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Morocco's #1 Premium Tech Store
              </span>
            </motion.div>

            {/* Headline */}
            <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-[7rem] font-extrabold tracking-tight text-white leading-[0.9]">
              Elevate The Future
              <br />
              <span className="gradient-text">
                Of Technology
              </span>
            </h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="text-neutral-400 text-lg md:text-xl max-w-3xl mx-auto font-medium leading-relaxed"
            >
              Discover a curated collection of premium electronics, crafted for performance and designed for the future. Experience innovation like never before.
            </motion.p>

            {/* Dual CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <button
                onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}
                className="group px-10 py-5 bg-gradient-to-r from-emerald-400 to-teal-400 text-black rounded-2xl font-extrabold text-sm tracking-wide hover:from-emerald-300 hover:to-teal-300 transition-all duration-300 shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:scale-[1.03] btn-glow flex items-center gap-3"
              >
                Shop Collection
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}
                className="group px-10 py-5 bg-white/[0.04] border border-white/[0.08] text-white rounded-2xl font-bold text-sm tracking-wide hover:bg-white/[0.08] hover:border-white/[0.12] transition-all duration-300 flex items-center gap-3"
              >
                Learn More
                <ChevronDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
              </button>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Stats Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="absolute bottom-12 left-0 right-0 hidden md:flex items-center justify-center gap-12"
        >
          {[
            { icon: TrendingUp, text: 'Fast Shipping Nationwide' },
            { icon: ShieldCheck, text: 'Certified Premium Products' },
            { icon: Sparkles, text: '24/7 Concierge Support' },
          ].map((stat, i) => (
            <div key={i} className="flex items-center gap-2.5 text-neutral-600 text-[10px] font-bold uppercase tracking-[0.15em]">
              <stat.icon className="w-4 h-4 text-emerald-500/40" />
              {stat.text}
            </div>
          ))}
        </motion.div>
      </section>

      {/* ==========================================
          SECTION 2: FEATURED PRODUCTS
          ========================================== */}
      <section id="shop" className="py-28 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            label="Discovery"
            title="Active Collection"
            subtitle="Authentic hardware. Authorized distribution. Premium selection."
          />

          {/* Filter Ecosystem */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between glass rounded-3xl p-5">
              <div className="relative flex-1 w-full max-w-xl group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-600 group-focus-within:text-emerald-400 transition-colors" />
                <input
                  type="text"
                  placeholder="Find your next upgrade..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/[0.06] rounded-2xl pl-14 pr-6 py-4 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-emerald-500/40 transition-all duration-300"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-white transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      "px-5 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.15em] transition-all duration-300 shrink-0",
                      selectedCategory === cat
                        ? "bg-white text-black shadow-lg"
                        : "bg-white/[0.03] border border-white/[0.06] text-neutral-500 hover:text-white hover:bg-white/[0.06]"
                    )}
                  >
                    {cat}
                  </button>
                ))}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={cn(
                    "p-3.5 rounded-xl transition-all duration-300",
                    showFilters
                      ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                      : "bg-white/[0.03] border border-white/[0.06] text-neutral-500 hover:text-white"
                  )}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="glass rounded-3xl p-8 mt-4 grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-neutral-500 mb-4">Sort By</p>
                      <div className="grid grid-cols-2 gap-2">
                        {(['newest', 'price_low', 'price_high', 'rating', 'best_seller'] as const).map(opt => (
                          <button
                            key={opt}
                            onClick={() => setSortBy(opt)}
                            className={cn(
                              "px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest text-left transition-all duration-300",
                              sortBy === opt
                                ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                                : "bg-white/[0.03] text-neutral-500 border border-white/[0.06] hover:text-white"
                            )}
                          >
                            {opt.replace('_', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-neutral-500 mb-4">Price Range (MAD)</p>
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="number"
                          value={priceRange[0]}
                          onChange={e => setPriceRange([Number(e.target.value), priceRange[1]])}
                          placeholder="Min"
                          className="bg-white/[0.03] border border-white/[0.06] rounded-xl px-6 py-4 text-sm text-white focus:border-emerald-500/40 outline-none transition-colors"
                        />
                        <input
                          type="number"
                          value={priceRange[1]}
                          onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])}
                          placeholder="Max"
                          className="bg-white/[0.03] border border-white/[0.06] rounded-xl px-6 py-4 text-sm text-white focus:border-emerald-500/40 outline-none transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Product Grid */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-40 gap-6">
              <div className="relative">
                <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
                <div className="absolute inset-0 w-12 h-12 rounded-full bg-emerald-500/10 animate-ping" />
              </div>
              <p className="text-neutral-500 font-bold uppercase text-xs tracking-[0.2em] animate-pulse">Loading Collection</p>
            </div>
          ) : products.length === 0 ? (
            <div className="py-40 text-center glass rounded-3xl">
              <X className="w-16 h-16 text-neutral-800 mx-auto mb-4" />
              <h3 className="text-white font-extrabold text-2xl tracking-tight">No Products Found</h3>
              <p className="text-neutral-500 text-sm mt-2">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: index * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==========================================
          SECTION 3: WHY CHOOSE US
          ========================================== */}
      <section id="about" className="py-28 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            label="Why ExoShop"
            title="Built For Excellence"
            subtitle="We don't just sell tech — we curate the future."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="glass-card rounded-3xl p-8 space-y-5 transition-all duration-300 hover:shadow-[0_0_60px_rgba(16,185,129,0.06)]"
              >
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                  <feature.icon className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="text-lg font-extrabold text-white tracking-tight">{feature.title}</h3>
                <p className="text-neutral-500 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================
          SECTION 4: TESTIMONIALS
          ========================================== */}
      <section className="py-28 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            label="Testimonials"
            title="Trusted By Thousands"
            subtitle="Hear from our community of tech enthusiasts across Morocco."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.5 }}
                className="glass-card rounded-3xl p-8 space-y-6 relative overflow-hidden"
              >
                {/* Quote mark */}
                <div className="absolute top-6 right-6 text-emerald-500/10">
                  <Quote className="w-12 h-12" />
                </div>

                {/* Stars */}
                <div className="flex gap-1">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                  ))}
                </div>

                {/* Text */}
                <p className="text-neutral-300 text-sm leading-relaxed relative z-10">
                  "{testimonial.text}"
                </p>

                {/* Author */}
                <div className="flex items-center gap-3 pt-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <span className="text-emerald-400 font-extrabold text-sm">
                      {testimonial.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="text-white text-sm font-bold">{testimonial.name}</p>
                    <p className="text-neutral-600 text-[11px] font-bold tracking-wider">{testimonial.location}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================
          SECTION 5: CTA BANNER
          ========================================== */}
      <section className="py-28 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-teal-500/10 to-cyan-500/20 animated-gradient" />
            <div className="absolute inset-0 bg-[#0a0a0a]/80" />

            {/* Glow orbs */}
            <div className="absolute -top-20 -left-20 w-60 h-60 rounded-full bg-emerald-500/20 blur-[80px]" />
            <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full bg-teal-500/20 blur-[80px]" />

            {/* Content */}
            <div className="relative z-10 py-20 px-8 md:px-16 text-center space-y-8">
              <h2 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                Ready to Upgrade Your Setup?
              </h2>
              <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
                Join thousands of tech enthusiasts who trust ExoShop for their premium electronics needs.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}
                  className="group px-10 py-5 bg-white text-black rounded-2xl font-extrabold text-sm tracking-wide hover:bg-emerald-400 transition-all duration-300 shadow-2xl shadow-white/10 hover:shadow-emerald-500/20 hover:scale-[1.03] flex items-center gap-3"
                >
                  Browse Products
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <a
                  href="https://wa.me/212600000000"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-10 py-5 bg-white/[0.06] border border-white/[0.1] text-white rounded-2xl font-bold text-sm tracking-wide hover:bg-white/[0.1] transition-all duration-300"
                >
                  Contact Us
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
