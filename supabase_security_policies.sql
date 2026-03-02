-- ================================================================
-- ExoShop Backend Security Policies — Admin Only Restrictions
-- Run this in Supabase SQL Editor
-- ================================================================

-- 🛠 Set the admin email constant for easier management
-- Note: Replace 'admin@exoshop.ma' with your actual admin email if different
DO $$ 
BEGIN
  -- 1. Orders Security
  -- Allow users to see their own orders, but only admin can see/manage everything
  ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
  DROP POLICY IF EXISTS "Admin full access to orders" ON public.orders;
  
  CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);
  CREATE POLICY "Admin full access to orders" ON public.orders FOR ALL USING (auth.jwt()->>'email' = 'admin@exoshop.ma');

  -- 2. Products Security
  -- Everyone can view products, but only admin can insert/update/delete
  ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "Anyone can view products" ON public.products;
  DROP POLICY IF EXISTS "Admin can manage products" ON public.products;
  
  CREATE POLICY "Anyone can view products" ON public.products FOR SELECT USING (true);
  CREATE POLICY "Admin can manage products" ON public.products FOR ALL USING (auth.jwt()->>'email' = 'admin@exoshop.ma');

  -- 3. Coupons Security
  -- Only admin can see and manage coupons
  ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "Only admin can manage coupons" ON public.coupons;
  
  CREATE POLICY "Only admin can manage coupons" ON public.coupons FOR ALL USING (auth.jwt()->>'email' = 'admin@exoshop.ma');

  -- 4. Abandoned Carts Security
  -- Only admin can see the list of abandoned carts
  ALTER TABLE public.abandoned_carts ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "Users manage own carts" ON public.abandoned_carts;
  DROP POLICY IF EXISTS "Admin view all carts" ON public.abandoned_carts;
  
  CREATE POLICY "Users manage own carts" ON public.abandoned_carts FOR ALL USING (auth.uid() = user_id);
  CREATE POLICY "Admin view all carts" ON public.abandoned_carts FOR ALL USING (auth.jwt()->>'email' = 'admin@exoshop.ma');

  -- 5. Reviews Moderation
  -- Anyone can see reviews, users can manage their own, admin can moderate
  ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "Anyone can see reviews" ON public.reviews;
  DROP POLICY IF EXISTS "Users can manage own reviews" ON public.reviews;
  DROP POLICY IF EXISTS "Admin can moderate reviews" ON public.reviews;
  
  CREATE POLICY "Anyone can see reviews" ON public.reviews FOR SELECT USING (true);
  CREATE POLICY "Users can manage own reviews" ON public.reviews FOR ALL USING (auth.uid() = user_id);
  CREATE POLICY "Admin can moderate reviews" ON public.reviews FOR ALL USING (auth.jwt()->>'email' = 'admin@exoshop.ma');

  -- 6. Analytics Events Security
  -- Only admin can see raw analytics
  ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "Admin view analytics" ON public.analytics_events;
  
  CREATE POLICY "Admin view analytics" ON public.analytics_events FOR SELECT USING (auth.jwt()->>'email' = 'admin@exoshop.ma');
END $$;
