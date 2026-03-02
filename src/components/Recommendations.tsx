import React, { useEffect, useState } from 'react';
import { supabase, Product } from '../lib/supabase';
import { ProductCard } from './ProductCard';
import { Sparkles, Loader2 } from 'lucide-react';

interface RecommendationsProps {
    category?: string;
    excludeId?: string;
    type: 'related' | 'trending';
}

export const Recommendations: React.FC<RecommendationsProps> = ({ category, excludeId, type }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchRecommendations() {
            setLoading(true);
            let query = supabase.from('products').select('*');

            if (type === 'related' && category) {
                query = query.eq('category', category).neq('id', excludeId || '').limit(4);
            } else {
                // Trending based on sales (best_seller) or highest reviews
                query = query.order('best_seller', { ascending: false }).order('avg_rating', { ascending: false }).limit(4);
            }

            const { data } = await query;
            if (data) setProducts(data);
            setLoading(false);
        }
        fetchRecommendations();
    }, [category, excludeId, type]);

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-emerald-500" /></div>;
    if (products.length === 0) return null;

    return (
        <section className="mt-20">
            <h2 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-amber-400" />
                {type === 'related' ? 'Related Products' : 'Trending Now'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
        </section>
    );
};
