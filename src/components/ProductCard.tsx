import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Flame, Sparkles, ArrowUpRight } from 'lucide-react';
import { Product } from '../lib/supabase';
import { formatPrice } from '../lib/utils';
import { useCart } from '../store/useCart';
import { WishlistButton } from './WishlistButton';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
}

const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex items-center gap-1.5">
      <Star className="w-3 h-3 text-emerald-400 fill-emerald-400" />
      <span className="text-neutral-500 text-[10px] font-bold tracking-wider">
        {rating > 0 ? rating.toFixed(1) : 'New'}
      </span>
    </div>
  );
};

export const ProductCard: React.FC<ProductCardProps> = React.memo(({ product }) => {
  const addItem = useCart((state) => state.addItem);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    addItem(product, 1);
    toast.success(`${product.name} added to cart!`);
  };

  const isFlashSale = product.flash_sale_price && product.flash_sale_end && new Date(product.flash_sale_end) > new Date();
  const displayPrice = isFlashSale ? product.flash_sale_price : product.price;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="group relative glass-card rounded-3xl overflow-hidden transition-all duration-500 hover:shadow-[0_0_60px_rgba(16,185,129,0.08)]"
    >
      {/* Image Section */}
      <Link to={`/product/${product.id}`} className="block relative aspect-[4/5] overflow-hidden p-3">
        <div className="w-full h-full rounded-2xl overflow-hidden relative bg-neutral-900">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
            loading="lazy"
          />
          {/* Gradient overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>

        {/* Badges */}
        <div className="absolute top-6 left-6 flex flex-col gap-2 z-10">
          {product.best_seller && (
            <span className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-black text-[9px] font-extrabold uppercase tracking-widest shadow-lg">
              <Sparkles className="w-3 h-3 text-emerald-500" /> Elite
            </span>
          )}
          {isFlashSale && (
            <span className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500 text-black text-[9px] font-extrabold uppercase tracking-widest shadow-lg shadow-emerald-500/30">
              <Flame className="w-3 h-3" /> Sale
            </span>
          )}
        </div>

        {/* Wishlist + Quick View on Hover */}
        <div className="absolute top-6 right-6 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
          <WishlistButton productId={product.id} size="sm" />
        </div>

        {/* Quick view arrow */}
        <div className="absolute bottom-6 right-6 z-10 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500 delay-75">
          <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
      </Link>

      {/* Info Section */}
      <div className="px-5 pb-5 pt-1 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.15em]">{product.category}</span>
            <StarRating rating={product.avg_rating || product.rating || 0} />
          </div>
          <Link to={`/product/${product.id}`}>
            <h3 className="text-[15px] font-bold text-white group-hover:text-emerald-400 transition-colors duration-300 line-clamp-1 tracking-tight">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex flex-col">
            <span className="text-xl font-extrabold text-white tracking-tight">{formatPrice(displayPrice || 0)}</span>
            {isFlashSale && (
              <span className="text-[10px] text-neutral-600 line-through font-bold">{formatPrice(product.price)}</span>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/[0.08] text-white flex items-center justify-center hover:bg-emerald-500 hover:border-emerald-500 hover:text-black transition-all duration-300 disabled:opacity-10 disabled:cursor-not-allowed shadow-lg shadow-black/20"
          >
            <ShoppingCart className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Out of Stock Overlay */}
      {product.stock <= 0 && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-20 pointer-events-none rounded-3xl">
          <span className="text-neutral-500 font-extrabold uppercase text-[10px] tracking-[0.4em]">Sold Out</span>
        </div>
      )}
    </motion.div>
  );
});

ProductCard.displayName = 'ProductCard';
