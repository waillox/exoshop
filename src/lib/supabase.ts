import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials missing. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
  best_seller: boolean;
  rating: number;
  category: string;
  review_count: number;
  avg_rating: number;
  flash_sale_price?: number;
  flash_sale_end?: string;
  discount_rules: Array<{
    type: 'bulk' | 'bogo' | 'bundle';
    min_qty?: number;
    discount?: number;
    buy?: number;
    get?: number;
  }>;
  created_at: string;
};

export type Order = {
  id: string;
  user_id?: string;
  full_name: string;
  phone_number: string;
  city: string;
  address: string;
  notes?: string;
  total_amount: number;
  coupon_code?: string;
  discount_amount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_time: number;
  product?: Product;
};

export type Coupon = {
  id: string;
  code: string;
  discount_percent: number;
  expiry_date: string;
  is_active: boolean;
  created_at: string;
};

export type Profile = {
  id: string;
  full_name: string;
  phone_number: string;
  city: string;
  address: string;
  reward_points: number;
  created_at: string;
  updated_at: string;
};

export type WishlistItem = {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
  product?: Product;
};

export type Review = {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
  profiles?: { full_name: string };
};

export type AbandonedCart = {
  id: string;
  user_id?: string;
  guest_id?: string;
  items: Array<{ id: string; name: string; price: number; quantity: number; image_url: string }>;
  total_amount: number;
  is_recovered: boolean;
  created_at: string;
  updated_at: string;
};

export type BackInStockRequest = {
  id: string;
  product_id: string;
  user_id?: string;
  email: string;
  is_notified: boolean;
  created_at: string;
};

export type AnalyticsEvent = {
  id: string;
  event_type: 'view' | 'add_to_cart' | 'search' | 'checkout_start';
  product_id?: string;
  user_id?: string;
  guest_id?: string;
  metadata?: any;
  created_at: string;
};

export type PointsTransaction = {
  id: string;
  user_id: string;
  order_id?: string;
  points: number;
  type: 'earn' | 'redeem';
  description?: string;
  created_at: string;
};
