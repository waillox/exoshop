import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '../lib/supabase';

interface RecentlyViewedStore {
    products: Product[];
    addProduct: (product: Product) => void;
}

export const useRecentlyViewed = create<RecentlyViewedStore>()(
    persist(
        (set, get) => ({
            products: [],
            addProduct: (product) => {
                set((state) => {
                    const filtered = state.products.filter(p => p.id !== product.id);
                    return { products: [product, ...filtered].slice(0, 5) };
                });
            },
        }),
        { name: 'exoshop-recently-viewed' }
    )
);
