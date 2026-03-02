import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../store/useCart';
import { formatPrice } from '../lib/utils';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const MiniCart: React.FC = () => {
    const { items, removeItem, total } = useCart();
    const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <div className="absolute right-0 top-full mt-4 w-80 sm:w-96 bg-[var(--card)] backdrop-blur-3xl border border-[var(--border)] rounded-[32px] shadow-2xl z-50 overflow-hidden transform transition-all duration-300">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-emerald-500" />
                    <span className="text-[var(--foreground)] font-black uppercase text-[10px] tracking-widest">Bag Content ({cartCount})</span>
                </div>
            </div>

            {/* Items */}
            {items.length === 0 ? (
                <div className="p-12 text-center">
                    <ShoppingBag className="w-10 h-10 text-zinc-700 mx-auto mb-4" />
                    <p className="text-zinc-500 text-xs font-black uppercase tracking-widest">Collection Idle</p>
                </div>
            ) : (
                <>
                    <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border)]">
                        {items.map((item) => (
                            <div key={item.id} className="flex gap-4 p-6 hover:bg-[var(--foreground)]/5 transition-colors group">
                                <img
                                    src={item.image_url}
                                    alt={item.name}
                                    className="w-16 h-16 rounded-xl object-cover flex-shrink-0 group-hover:scale-105 transition-transform"
                                />
                                <div className="flex-1 min-w-0">
                                    <p className="text-[var(--foreground)] text-sm font-black truncate">{item.name}</p>
                                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Qty: {item.quantity}</p>
                                    <p className="text-emerald-500 text-sm font-black mt-1">{formatPrice((item.flash_sale_price || item.price) * item.quantity)}</p>
                                </div>
                                <button
                                    onClick={() => removeItem(item.id)}
                                    className="text-zinc-400 hover:text-red-500 transition-colors p-1 self-start"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="p-6 bg-[var(--background)]/50 border-t border-[var(--border)] space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Subtotal</span>
                            <span className="text-[var(--foreground)] font-black text-xl">{formatPrice(total())}</span>
                        </div>
                        <Link
                            to="/cart"
                            className="block w-full bg-[var(--foreground)] text-[var(--background)] text-center py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-500 hover:text-black transition-all active:scale-95 shadow-xl shadow-emerald-500/5"
                        >
                            Open Bag Center
                        </Link>
                    </div>
                </>
            )}
        </div>
    );
};
