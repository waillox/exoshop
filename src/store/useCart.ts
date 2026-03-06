import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '../lib/supabase';

interface CartItem extends Product {
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  rewardPointsUsed: number;
  addItem: (product: Product, quantity: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  usePoints: (points: number) => void;
  getDiscount: () => number;
  subtotal: () => number;
  total: () => number;
  syncAbandonedCart: () => Promise<void>;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      rewardPointsUsed: 0,

      addItem: (product, quantity) => {
        set((state) => {
          const existingItem = state.items.find((item) => item.id === product.id);
          const newItems = existingItem
            ? state.items.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
            : [...state.items, { ...product, quantity }];

          return { items: newItems };
        });
        get().syncAbandonedCart();
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        }));
        get().syncAbandonedCart();
      },

      updateQuantity: (productId, quantity) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === productId ? { ...item, quantity } : item
          ),
        }));
        get().syncAbandonedCart();
      },

      clearCart: () => set({ items: [], rewardPointsUsed: 0 }),

      usePoints: (points) => set({ rewardPointsUsed: points }),

      subtotal: () => {
        return get().items.reduce((acc, item) => {
          // Flash sale price check
          const isFlashSale = item.flash_sale_price && item.flash_sale_end && new Date(item.flash_sale_end) > new Date();
          const basePrice = isFlashSale ? Number(item.flash_sale_price) : item.price;
          return acc + basePrice * item.quantity;
        }, 0);
      },

      getDiscount: () => {
        let discount = 0;
        const items = get().items;

        items.forEach(item => {
          const isFlashSale = item.flash_sale_price && item.flash_sale_end && new Date(item.flash_sale_end) > new Date();
          const p = isFlashSale ? Number(item.flash_sale_price) : item.price;

          // Buy 2 Get 1 Free (BOGO)
          if (item.discount_rules?.some(r => r.type === 'bogo')) {
            const freeQty = Math.floor(item.quantity / 3);
            discount += freeQty * p;
          }

          // Bulk Discount (Qty > 3, e.g., 10% off)
          const bulkRule = item.discount_rules?.find(r => r.type === 'bulk' && item.quantity >= (r.min_qty || 3));
          if (bulkRule) {
            discount += (item.quantity * p) * ((bulkRule.discount || 10) / 100);
          }
        });

        // Add converted points (100 points = 10 MAD)
        discount += (get().rewardPointsUsed / 10);

        return discount;
      },

      total: () => {
        const sub = get().subtotal();
        const disc = get().getDiscount();
        return Math.max(0, sub - disc);
      },

      syncAbandonedCart: async () => {
        const { items, total } = get();
        if (items.length === 0) return;
        let guest_id = localStorage.getItem('guest_id');
        if (!guest_id) {
          guest_id = 'guest_' + Math.random().toString(36).slice(2, 11);
          localStorage.setItem('guest_id', guest_id);
        }
        try {
          await fetch('/api/abandoned-carts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              guest_id,
              items: items.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, image_url: i.image_url })),
              total_amount: total()
            })
          });
        } catch (e) { console.error("Sync Error", e); }
      }
    }),
    { name: 'exoshop-cart' }
  )
);
