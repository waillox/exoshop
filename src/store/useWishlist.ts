import { create } from 'zustand';
import { supabase, WishlistItem, Product } from '../lib/supabase';
import toast from 'react-hot-toast';

interface WishlistStore {
    items: WishlistItem[];
    loading: boolean;
    fetchWishlist: () => Promise<void>;
    addToWishlist: (productId: string) => Promise<void>;
    removeFromWishlist: (productId: string) => Promise<void>;
    isInWishlist: (productId: string) => boolean;
}

export const useWishlist = create<WishlistStore>()((set, get) => ({
    items: [],
    loading: false,

    fetchWishlist: async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        set({ loading: true });
        const { data, error } = await supabase
            .from('wishlists')
            .select('*, product:products(*)')
            .eq('user_id', session.user.id)
            .order('created_at', { ascending: false });

        if (!error && data) {
            set({ items: data });
        }
        set({ loading: false });
    },

    addToWishlist: async (productId) => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            toast.error('Please login to add to wishlist');
            return;
        }

        const { error } = await supabase
            .from('wishlists')
            .insert([{ user_id: session.user.id, product_id: productId }]);

        if (error) {
            if (error.code === '23505') {
                toast('Already in your wishlist', { icon: '❤️' });
            } else {
                toast.error('Failed to add to wishlist');
            }
        } else {
            toast.success('Added to wishlist!');
            get().fetchWishlist();
        }
    },

    removeFromWishlist: async (productId) => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { error } = await supabase
            .from('wishlists')
            .delete()
            .eq('user_id', session.user.id)
            .eq('product_id', productId);

        if (!error) {
            toast.success('Removed from wishlist');
            get().fetchWishlist();
        }
    },

    isInWishlist: (productId) => {
        return get().items.some(item => item.product_id === productId);
    },
}));
