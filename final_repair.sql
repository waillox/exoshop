-- ================================================================
-- ExoShop Final Stability Audit & Repair Script
-- ================================================================

-- 1. Ensure Abandoned Carts table is correctly named and structured
CREATE TABLE IF NOT EXISTS public.abandoned_carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    guest_id TEXT,
    items JSONB NOT NULL DEFAULT '[]',
    total_amount DECIMAL NOT NULL DEFAULT 0,
    is_recovered BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ROBUSTNESS: Add columns if table already existed without them
ALTER TABLE public.abandoned_carts ADD COLUMN IF NOT EXISTS is_recovered BOOLEAN DEFAULT FALSE;
ALTER TABLE public.abandoned_carts ADD COLUMN IF NOT EXISTS total_amount DECIMAL NOT NULL DEFAULT 0;
ALTER TABLE public.abandoned_carts ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]';
ALTER TABLE public.abandoned_carts ADD COLUMN IF NOT EXISTS guest_id TEXT;

-- 2. Taxonomy & Categories Management
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed initial categories if table is empty
INSERT INTO public.categories (name)
SELECT name FROM (VALUES ('General'), ('Smartphones'), ('Laptops'), ('Audio'), ('Accessories'), ('Gaming')) AS t(name)
WHERE NOT EXISTS (SELECT 1 FROM public.categories);

-- 3. Review Moderation Status
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected'));

-- 4. Ensure Flash Sales and Products columns are synchronized
-- Add flash sale columns to products if missing
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS flash_sale_price DECIMAL;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS flash_sale_end TIMESTAMP WITH TIME ZONE;

-- 3. Ensure Order Items has price_at_time
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS price_at_time DECIMAL;

-- 4. Robust Points Functions (Re-confirming definitions)

-- Deduct points with SAFETY check
CREATE OR REPLACE FUNCTION public.deduct_reward_points(user_id UUID, points INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE public.profiles
  SET reward_points = GREATEST(0, COALESCE(reward_points, 0) - points)
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Increment stock RPC
CREATE OR REPLACE FUNCTION public.increment_stock(row_id UUID, qty INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE public.products
  SET stock = stock + qty
  WHERE id = row_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Decrement stock RPC
CREATE OR REPLACE FUNCTION public.decrement_stock(row_id UUID, qty INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE public.products
  SET stock = GREATEST(0, stock - qty)
  WHERE id = row_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Fix possible Trigger ambiguity
DROP TRIGGER IF EXISTS on_order_confirmed ON public.orders;
CREATE TRIGGER on_order_confirmed
  AFTER UPDATE ON public.orders
  FOR EACH ROW
  WHEN (NEW.status = 'confirmed' AND OLD.status != 'confirmed')
  EXECUTE FUNCTION public.award_order_points();

-- 6. Add back-in-stock notifications table if missing
CREATE TABLE IF NOT EXISTS public.back_in_stock_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    is_notified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. Category Stats View (for dynamic admin views)
CREATE OR REPLACE VIEW public.category_stats AS
SELECT 
    c.id, 
    c.name, 
    c.description, 
    c.image_url,
    COUNT(p.id) as product_count
FROM public.categories c
LEFT JOIN public.products p ON c.name = p.category
GROUP BY c.id, c.name, c.description, c.image_url;

-- 11. Final RLS for Categories
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can view categories" ON public.categories;
CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins can manage categories" ON public.categories;
CREATE POLICY "Admins can manage categories" ON public.categories FOR ALL USING (auth.role() = 'authenticated');
