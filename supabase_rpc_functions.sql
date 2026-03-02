-- Function to decrement stock safely
CREATE OR REPLACE FUNCTION decrement_stock(row_id UUID, qty INT)
RETURNS void AS $$
BEGIN
  UPDATE products
  SET stock = stock - qty
  WHERE id = row_id;
END;
$$ LANGUAGE plpgsql;

-- Function to increment stock safely
CREATE OR REPLACE FUNCTION increment_stock(row_id UUID, qty INT)
RETURNS void AS $$
BEGIN
  UPDATE products
  SET stock = stock + qty
  WHERE id = row_id;
END;
$$ LANGUAGE plpgsql;

-- Function to deduct reward points
CREATE OR REPLACE FUNCTION deduct_reward_points(user_id UUID, points INT)
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET reward_points = reward_points - points
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger to award points on order delivery
CREATE OR REPLACE FUNCTION award_order_points()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'delivered' AND OLD.status != 'delivered' AND NEW.user_id IS NOT NULL THEN
    UPDATE profiles
    SET reward_points = reward_points + FLOOR(NEW.total_amount / 10)
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_order_delivered
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION award_order_points();
