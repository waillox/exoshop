-- ================================================================
-- ExoShop V4 Migration — Points & Rewards System
-- Run this in Supabase SQL Editor
-- ================================================================

-- ============================================
-- 1. POINTS TRANSACTIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.points_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  points INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('earn', 'redeem')),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_points_user ON public.points_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_points_order ON public.points_transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_points_created ON public.points_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_points_type ON public.points_transactions(type);

-- ============================================
-- 2. RLS POLICIES
-- ============================================

ALTER TABLE public.points_transactions ENABLE ROW LEVEL SECURITY;

-- Users can read their own transactions
DROP POLICY IF EXISTS "Users can view own points transactions" ON public.points_transactions;
CREATE POLICY "Users can view own points transactions"
  ON public.points_transactions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Admin (authenticated) can read all transactions
DROP POLICY IF EXISTS "Admin can read all points transactions" ON public.points_transactions;
CREATE POLICY "Admin can read all points transactions"
  ON public.points_transactions
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Only service role (server) can insert — no direct frontend inserts
-- Service role bypasses RLS, so no INSERT policy needed for server
-- This means the frontend client (anon key) CANNOT insert directly

-- ============================================
-- 3. SAFE AWARD POINTS RPC FUNCTION
--    Awards points only on confirmed, prevents duplicates
-- ============================================

CREATE OR REPLACE FUNCTION public.award_points_for_order(
  p_user_id UUID,
  p_order_id UUID,
  p_order_total DECIMAL
)
RETURNS INTEGER AS $$
DECLARE
  v_points INTEGER;
  v_existing INTEGER;
BEGIN
  -- Check if points were already awarded for this order
  SELECT COUNT(*) INTO v_existing
  FROM public.points_transactions
  WHERE order_id = p_order_id AND type = 'earn';

  IF v_existing > 0 THEN
    RETURN 0; -- Already awarded, skip
  END IF;

  -- Calculate: 1 point per 10 MAD spent
  v_points := FLOOR(p_order_total / 10);

  IF v_points <= 0 THEN
    RETURN 0;
  END IF;

  -- Insert transaction record
  INSERT INTO public.points_transactions (user_id, order_id, points, type, description)
  VALUES (p_user_id, p_order_id, v_points, 'earn', 'Points earned from order #' || LEFT(p_order_id::TEXT, 8));

  -- Update profile balance
  UPDATE public.profiles
  SET reward_points = COALESCE(reward_points, 0) + v_points
  WHERE id = p_user_id;

  RETURN v_points;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 4. SAFE REDEEM POINTS RPC FUNCTION
--    Deducts points with balance validation
-- ============================================

CREATE OR REPLACE FUNCTION public.redeem_points_for_order(
  p_user_id UUID,
  p_order_id UUID,
  p_points INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
  v_current_balance INTEGER;
BEGIN
  -- Get current balance with row lock to prevent race conditions
  SELECT reward_points INTO v_current_balance
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  -- Validate sufficient balance
  IF v_current_balance IS NULL OR v_current_balance < p_points THEN
    RETURN FALSE;
  END IF;

  -- Prevent negative redemption
  IF p_points <= 0 THEN
    RETURN FALSE;
  END IF;

  -- Insert redemption transaction
  INSERT INTO public.points_transactions (user_id, order_id, points, type, description)
  VALUES (p_user_id, p_order_id, p_points, 'redeem', 'Points redeemed on order #' || LEFT(p_order_id::TEXT, 8));

  -- Deduct from balance
  UPDATE public.profiles
  SET reward_points = reward_points - p_points
  WHERE id = p_user_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 5. UPDATE THE ORDER TRIGGER
--    Now fires on "confirmed" instead of "delivered"
-- ============================================

-- Drop old trigger
DROP TRIGGER IF EXISTS on_order_delivered ON public.orders;

-- Replace with new trigger function
CREATE OR REPLACE FUNCTION public.award_order_points()
RETURNS TRIGGER AS $$
DECLARE
  v_points INTEGER;
BEGIN
  -- Award points when status changes TO "confirmed" (not from confirmed)
  IF NEW.status = 'confirmed' AND OLD.status != 'confirmed' AND NEW.user_id IS NOT NULL THEN
    SELECT public.award_points_for_order(NEW.user_id, NEW.id, NEW.total_amount) INTO v_points;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create new trigger
CREATE TRIGGER on_order_confirmed
  AFTER UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.award_order_points();

-- ============================================
-- 6. ENSURE reward_points COLUMN EXISTS
-- ============================================

DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='reward_points') THEN
    ALTER TABLE profiles ADD COLUMN reward_points INT DEFAULT 0;
  END IF;
END $$;

-- Ensure no negative reward_points
ALTER TABLE public.profiles ADD CONSTRAINT chk_reward_points_non_negative CHECK (reward_points >= 0);
