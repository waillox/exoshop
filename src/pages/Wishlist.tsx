import React, { useEffect } from 'react';
import { useWishlist } from '../store/useWishlist';
import { useAuth } from '../store/useAuth';
import { useI18n } from '../lib/i18n';
import { ProductCard } from '../components/ProductCard';
import { Link } from 'react-router-dom';
import { Heart, Loader2, ArrowRight } from 'lucide-react';

export const Wishlist = () => {
    const { items, loading, fetchWishlist } = useWishlist();
    const { user } = useAuth();
    const { t } = useI18n();

    useEffect(() => {
        if (user) fetchWishlist();
    }, [user]);

    if (!user) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-20 text-center">
                <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Heart className="w-10 h-10 text-zinc-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-4">{t('nav.wishlist')}</h2>
                <p className="text-zinc-500 mb-8">Please login to view your wishlist.</p>
                <Link
                    to="/auth"
                    className="inline-flex items-center gap-2 bg-emerald-500 text-black px-8 py-4 rounded-2xl font-bold hover:bg-emerald-400 transition-colors"
                >
                    {t('auth.login')}
                    <ArrowRight className="w-5 h-5" />
                </Link>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
            <h1 className="text-3xl font-black text-white mb-10 tracking-tight flex items-center gap-3">
                <Heart className="w-8 h-8 text-red-500" />
                {t('nav.wishlist')}
                {items.length > 0 && <span className="text-zinc-500 text-lg">({items.length})</span>}
            </h1>

            {items.length === 0 ? (
                <div className="text-center py-20 bg-zinc-900/20 rounded-[40px] border border-dashed border-white/10">
                    <Heart className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">Your wishlist is empty</h3>
                    <p className="text-zinc-500">Browse products and click the heart icon to add them here.</p>
                    <Link to="/" className="mt-6 inline-block text-emerald-500 font-bold hover:underline">
                        Browse Products
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {items.map((item) => item.product && (
                        <ProductCard key={item.id} product={item.product} />
                    ))}
                </div>
            )}
        </div>
    );
};
