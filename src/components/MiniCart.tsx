import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../store/useCart';
import { formatPrice } from '../lib/utils';
import { ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export const MiniCart: React.FC = () => {
    const { items, removeItem, total } = useCart();
    const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-4 w-80 sm:w-96 glass rounded-3xl shadow-2xl shadow-black/60 z-50 overflow-hidden"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/[0.04]">
                <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                        <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <span className="text-white font-extrabold text-[11px] tracking-wider uppercase">
                        Bag ({cartCount})
                    </span>
                </div>
            </div>

            {/* Items */}
            {items.length === 0 ? (
                <div className="p-12 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-white/[0.03] flex items-center justify-center mx-auto mb-4">
                        <ShoppingBag className="w-6 h-6 text-neutral-700" />
                    </div>
                    <p className="text-neutral-600 text-[11px] font-bold uppercase tracking-widest">Your bag is empty</p>
                </div>
            ) : (
                <>
                    <div className="max-h-72 overflow-y-auto scrollbar-hide">
                        {items.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: index * 0.05 }}
                                className="flex gap-4 p-5 hover:bg-white/[0.02] transition-colors group border-b border-white/[0.03] last:border-b-0"
                            >
                                <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-900 flex-shrink-0">
                                    <img
                                        src={item.image_url}
                                        alt={item.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                </div>
                                <div className="flex-1 min-w-0 space-y-1">
                                    <p className="text-white text-sm font-bold truncate">{item.name}</p>
                                    <p className="text-neutral-600 text-[10px] font-bold uppercase tracking-widest">Qty: {item.quantity}</p>
                                    <p className="text-emerald-400 text-sm font-extrabold">{formatPrice((item.flash_sale_price || item.price) * item.quantity)}</p>
                                </div>
                                <button
                                    onClick={() => removeItem(item.id)}
                                    className="text-neutral-700 hover:text-red-400 transition-colors p-1 self-start opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </motion.div>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="p-5 border-t border-white/[0.04] space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-neutral-500 text-[10px] font-extrabold uppercase tracking-[0.2em]">Subtotal</span>
                            <span className="text-white font-extrabold text-xl tracking-tight">{formatPrice(total())}</span>
                        </div>
                        <Link
                            to="/cart"
                            className="group flex items-center justify-center gap-2 w-full bg-gradient-to-r from-emerald-400 to-teal-400 text-black text-center py-4 rounded-2xl font-extrabold text-[11px] uppercase tracking-wider hover:from-emerald-300 hover:to-teal-300 transition-all duration-300 active:scale-[0.98] shadow-xl shadow-emerald-500/10"
                        >
                            Open Bag
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                    </div>
                </>
            )}
        </motion.div>
    );
};
