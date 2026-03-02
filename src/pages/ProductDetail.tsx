import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase, Product, Review } from '../lib/supabase';
import { formatPrice, getWhatsAppUrl } from '../lib/utils';
import { useCart } from '../store/useCart';
import { useAuth } from '../store/useAuth';
import { useRecentlyViewed } from '../store/useRecentlyViewed';
import { useI18n } from '../lib/i18n';
import { trackEvent } from '../lib/analytics';
import { WishlistButton } from '../components/WishlistButton';
import { CountdownTimer } from '../components/CountdownTimer';
import { BackInStockForm } from '../components/BackInStockForm';
import { Recommendations } from '../components/Recommendations';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  Loader2, ShoppingCart, MessageCircle, Truck, ShieldCheck, ArrowLeft,
  Minus, Plus, Package, Star, Flame, AlertTriangle, Send, User, Sparkles
} from 'lucide-react';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '+212600000000';

const StarRating = ({ rating, size = 'md' }: { rating: number; size?: 'sm' | 'md' }) => {
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={`${iconSize} ${star <= Math.round(rating) ? 'text-emerald-500 fill-emerald-500' : 'text-zinc-500'}`} />
      ))}
      <span className="text-zinc-500 text-sm ml-2 font-black uppercase tracking-tighter">
        {rating > 0 ? rating.toFixed(1) : 'New'} / 5.0
      </span>
    </div>
  );
};

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCart((state) => state.addItem);
  const { user } = useAuth();
  const { t } = useI18n();
  const { addProduct: addToRecentlyViewed } = useRecentlyViewed();

  useEffect(() => {
    async function fetchProduct() {
      if (!id) return;
      const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
      if (error) navigate('/');
      else {
        setProduct(data);
        addToRecentlyViewed(data);
        trackEvent('view', data.id, { category: data.category, price: data.price });
      }
      setLoading(false);
    }
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (product && product.stock > 0) {
      addItem(product, quantity);
      trackEvent('add_to_cart', product.id, { quantity, price: product.price });
      toast.success(`${product.name} added to cart!`);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-40 gap-6">
      <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
      <p className="text-zinc-500 font-black uppercase text-xs tracking-[0.3em] animate-pulse">Fetching Premium Data</p>
    </div>
  );

  if (!product) return null;

  const isFlashSale = product.flash_sale_price && product.flash_sale_end && new Date(product.flash_sale_end) > new Date();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 space-y-12">
      <Link to="/" className="inline-flex items-center gap-2 text-zinc-500 hover:text-[var(--foreground)] transition-colors group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Back to Collection</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        {/* Left: Product Media */}
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative aspect-square overflow-hidden rounded-[48px] bg-[var(--card)] border border-[var(--border)] group shadow-2xl">
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-105" />
            <div className="absolute top-8 right-8"><WishlistButton productId={product.id} /></div>
            {product.stock > 0 && product.stock < 5 && (
              <div className="absolute bottom-8 left-8 bg-red-500/90 text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 backdrop-blur-md">
                <AlertTriangle className="w-4 h-4" /> Limited Edition / Rare Stock
              </div>
            )}
            {isFlashSale && (
              <div className="absolute top-8 left-8 bg-emerald-500 text-black px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-xl shadow-emerald-500/30">
                <Flame className="w-4 h-4" /> Exclusive Offer
              </div>
            )}
          </motion.div>
        </div>

        {/* Right: Product Summary */}
        <div className="space-y-10">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="bg-emerald-500/10 text-emerald-500 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">{product.category}</span>
              <StarRating rating={product.avg_rating || 0} size="md" />
            </div>
            <h1 className="text-6xl font-black text-[var(--foreground)] tracking-tighter mb-6 leading-[1.1]">{product.name}</h1>
            <p className="text-zinc-500 text-xl leading-relaxed font-medium max-w-xl">{product.description}</p>
          </div>

          <div className="bg-[var(--card)] border border-[var(--border)] rounded-[48px] p-10 space-y-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full -translate-y-32 translate-x-32" />

            <div className="flex items-baseline gap-4 relative z-10">
              <span className="text-6xl font-black text-[var(--foreground)]">{formatPrice(isFlashSale ? product.flash_sale_price! : product.price)}</span>
              {isFlashSale && <span className="text-2xl text-zinc-500 line-through font-bold">{formatPrice(product.price)}</span>}
            </div>

            {isFlashSale && product.flash_sale_end && (
              <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-3xl relative z-10">
                <p className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] mb-3">Time Remaining</p>
                <CountdownTimer expiryDate={product.flash_sale_end} />
              </div>
            )}

            {product.stock > 0 ? (
              <div className="space-y-8 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-[var(--background)] border border-[var(--border)] rounded-3xl p-1.5 shrink-0">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-4 text-zinc-500 hover:text-[var(--foreground)] transition-colors"><Minus className="w-5 h-5" /></button>
                    <span className="w-14 text-center font-black text-[var(--foreground)] text-xl">{quantity}</span>
                    <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="p-4 text-zinc-500 hover:text-[var(--foreground)] transition-colors"><Plus className="w-5 h-5" /></button>
                  </div>
                  <button onClick={handleAddToCart} className="flex-1 bg-[var(--foreground)] text-[var(--background)] h-20 rounded-3xl font-black flex items-center justify-center gap-3 hover:bg-emerald-500 hover:text-black hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-emerald-500/5 group text-lg uppercase tracking-widest">
                    <ShoppingCart className="w-6 h-6 group-hover:-rotate-12 transition-transform" /> {t('product.add_to_cart')}
                  </button>
                </div>
                <a href={getWhatsAppUrl(WHATSAPP_NUMBER, `Hi, I am interested in ${product.name}`)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 w-full py-5 text-emerald-500 text-[11px] font-black uppercase tracking-[0.3em] hover:bg-emerald-500/5 rounded-3xl border border-emerald-500/10 transition-all">
                  <MessageCircle className="w-5 h-5" /> Chat with Concierge
                </a>
              </div>
            ) : (
              <div className="space-y-6 relative z-10">
                <div className="bg-red-500/10 text-red-500 p-6 rounded-3xl text-center font-black uppercase text-[10px] tracking-[0.3em] border border-red-500/10 flex items-center justify-center gap-3">
                  <Package className="w-5 h-5" /> Out of Stock Reservation
                </div>
                <BackInStockForm productId={product.id} />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-[var(--card)] border border-[var(--border)] p-6 rounded-3xl flex items-center gap-4 group hover:border-emerald-500/30 transition-all">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform"><Truck className="w-6 h-6 text-emerald-500" /></div>
              <div>
                <p className="text-[var(--foreground)] font-black text-xs uppercase tracking-widest">Global Shipping</p>
                <p className="text-zinc-500 text-[10px] font-bold">2-4 Business Days</p>
              </div>
            </div>
            <div className="bg-[var(--card)] border border-[var(--border)] p-6 rounded-3xl flex items-center gap-4 group hover:border-emerald-500/30 transition-all">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform"><ShieldCheck className="w-6 h-6 text-emerald-500" /></div>
              <div>
                <p className="text-[var(--foreground)] font-black text-xs uppercase tracking-widest">Luxury Care</p>
                <p className="text-zinc-500 text-[10px] font-bold">Original & Certified</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-24 border-t border-[var(--border)]">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl font-black text-[var(--foreground)] tracking-tight uppercase tracking-[0.1em]">Complete The Look</h2>
            <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest mt-2">Curated selections for you</p>
          </div>
          <Link to="/" className="text-[10px] font-black uppercase text-emerald-500 border-b border-emerald-500/20 pb-1 hover:border-emerald-500 transition-all">View All</Link>
        </div>
        <Recommendations currentProductId={product.id} category={product.category} />
      </div>
    </div>
  );
};
