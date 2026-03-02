-- Final Schema Upgrade (v3)
-- Ensures all growth features have necessary columns

-- 1. Profiles: Reward Points
DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='reward_points') THEN
    ALTER TABLE profiles ADD COLUMN reward_points INT DEFAULT 0;
  END IF;
END $$;

-- 2. Products: Flash Sales & Discount Rules
DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='flash_sale_price') THEN
    ALTER TABLE products ADD COLUMN flash_sale_price DECIMAL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='flash_sale_end') THEN
    ALTER TABLE products ADD COLUMN flash_sale_end TIMESTAMPTZ;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='discount_rules') THEN
    ALTER TABLE products ADD COLUMN discount_rules JSONB DEFAULT '[]';
  END IF;
END $$;

-- 3. Back in Stock Requests Table
CREATE TABLE IF NOT EXISTS back_in_stock_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  email TEXT NOT NULL,
  is_notified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Analytics Events (Conversion Tracking)
CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type TEXT NOT NULL, -- 'view', 'add_to_cart', 'checkout_start', 'checkout_complete'
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id),
  guest_id TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE back_in_stock_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert back in stock requests
CREATE POLICY "Anyone can request stock notify" ON back_in_stock_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can view their own requests" ON back_in_stock_requests FOR SELECT USING (auth.uid() = user_id);

-- Allow anyone to insert events
CREATE POLICY "Anyone can insert events" ON analytics_events FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view all events" ON analytics_events FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND id::text = 'YOUR_ADMIN_UUID_HERE') 
  -- Note: Better to handle admin check via a function or specific column
);
