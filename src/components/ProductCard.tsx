import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Flame, Sparkles } from 'lucide-react';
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
    <div className="flex items-center gap-1">
      <Star className="w-3 h-3 text-emerald-500 fill-emerald-500" />
      <span className="text-neutral-500 text-[10px] font-bold uppercase tracking-widest">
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
      className="group relative bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden hover:border-emerald-500/30 transition-all duration-500 hover:shadow-[0_0_30px_rgba(16,185,129,0.1)]"
    >
      <Link to={`/product/${product.id}`} className="block relative aspect-square overflow-hidden p-3">
        <div className="w-full h-full rounded-xl overflow-hidden relative">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
          {/* Dark Overlay on Hover */}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>

        {/* Badges */}
        <div className="absolute top-6 left-6 flex flex-col gap-2 z-10 text-[9px] font-black uppercase tracking-widest">
          {product.best_seller && (
            <span className="bg-white text-black px-2 py-1 rounded-md flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-500" /> Elite
            </span>
          )}
          {isFlashSale && (
            <span className="bg-emerald-500 text-black px-2 py-1 rounded-md flex items-center gap-1">
              <Flame className="w-3 h-3" /> Sale
            </span>
          )}
        </div>

        {/* Quick Add / Wishlist Overlay */}
        <div className="absolute top-6 right-6 z-10 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
          <WishlistButton productId={product.id} size="sm" />
        </div>
      </Link>

      <div className="px-6 pb-6 pt-2 space-y-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">{product.category}</span>
            <StarRating rating={product.avg_rating || product.rating || 0} />
          </div>
          <Link to={`/product/${product.id}`}>
            <h3 className="text-lg font-bold text-white group-hover:text-emerald-500 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex flex-col">
            <span className="text-xl font-bold text-white tracking-tight">{formatPrice(displayPrice || 0)}</span>
            {isFlashSale && <span className="text-[10px] text-neutral-600 line-through font-bold">{formatPrice(product.price)}</span>}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="w-10 h-10 bg-white text-black rounded-lg flex items-center justify-center hover:bg-emerald-500 transition-colors active:scale-90 disabled:opacity-10"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>

      {product.stock <= 0 && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none">
          <span className="text-neutral-500 font-bold uppercase text-[10px] tracking-[0.4em]">Vault Empty</span>
        </div>
      )}
    </motion.div>
  );
});

ProductCard.displayName = 'ProductCard';
