import express from "express";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(express.json());

const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE || ""
);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Validate coupon
app.post("/api/coupons/validate", async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: "Coupon code is required" });

  try {
    const { data: coupon, error } = await supabaseAdmin
      .from("coupons")
      .select("*")
      .eq("code", code.toUpperCase().trim())
      .eq("is_active", true)
      .single();

    if (error || !coupon) return res.status(404).json({ error: "Invalid coupon code" });
    if (new Date(coupon.expiry_date) < new Date()) return res.status(400).json({ error: "This coupon has expired" });

    res.json({ valid: true, discount_percent: coupon.discount_percent, code: coupon.code });
  } catch (error: any) {
    console.error("Coupon validation error:", error);
    res.status(500).json({ error: "Failed to validate coupon" });
  }
});

// Create order with stock update & growth logic validation
app.post("/api/orders", async (req, res) => {
  const { orderData, items, pointsUsed = 0 } = req.body;

  try {
    let calculatedSubtotal = 0;
    let totalDiscount = 0;

    // Verify stock and calculate price server-side
    for (const item of items) {
      const { data: product, error } = await supabaseAdmin
        .from("products")
        .select("*")
        .eq("id", item.id)
        .single();
      if (error) throw error;

      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for "${product.name}".` });
      }

      // 1. Base Price (Flash Sale aware)
      const isFlashSale = product.flash_sale_price && product.flash_sale_end && new Date(product.flash_sale_end) > new Date();
      const currentPrice = isFlashSale ? Number(product.flash_sale_price) : Number(product.price);
      calculatedSubtotal += currentPrice * item.quantity;

      // Store the server-verified price into the item object for accurate insertion into order_items
      item.verifiedPrice = currentPrice;

      // 2. Dynamic Discount Rules
      const rules = product.discount_rules || [];

      // BOGO
      if (rules.some((r: any) => r.type === 'bogo')) {
        const freeQty = Math.floor(item.quantity / 3);
        totalDiscount += freeQty * currentPrice;
      }

      // Bulk
      const bulkRule = rules.find((r: any) => r.type === 'bulk' && item.quantity >= (r.min_qty || 3));
      if (bulkRule) {
        totalDiscount += (item.quantity * currentPrice) * ((bulkRule.discount || 10) / 100);
      }
    }

    // 3. Points Conversion (10 points = 1 MAD)
    if (pointsUsed > 0 && orderData.user_id) {
      const { data: profile } = await supabaseAdmin.from("profiles").select("reward_points").eq("id", orderData.user_id).single();
      if (!profile || profile.reward_points < pointsUsed) return res.status(400).json({ error: "Insufficient reward points" });
      totalDiscount += (pointsUsed / 10);
    }

    const serverTotal = Math.max(0, calculatedSubtotal - totalDiscount);

    // Safety check: compare with client total (allow small rounding diff)
    if (Math.abs(serverTotal - orderData.total_amount) > 1) {
      console.warn(`Price mismatch: Server ${serverTotal} vs Client ${orderData.total_amount}`);
      orderData.total_amount = serverTotal; // Force server truth
    }

    // Create Order
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert([{ ...orderData, total_amount: serverTotal, discount_amount: totalDiscount }])
      .select()
      .single();
    if (orderError) throw orderError;

    // Deduct points from profile + record redemption transaction
    if (pointsUsed > 0 && orderData.user_id) {
      const { data: redeemResult } = await supabaseAdmin.rpc('redeem_points_for_order', {
        p_user_id: orderData.user_id,
        p_order_id: order.id,
        p_points: pointsUsed
      });
      if (!redeemResult) {
        // Fallback: use old method if new RPC not yet deployed
        await supabaseAdmin.rpc('deduct_reward_points', { user_id: orderData.user_id, points: pointsUsed });
      }
    }

    // Create Items + Update Stock
    for (const item of items) {
      const { error: itemError } = await supabaseAdmin
        .from("order_items")
        .insert([{
          order_id: order.id,
          product_id: item.id,
          quantity: item.quantity,
          price_at_time: item.verifiedPrice || item.price
        }]);
      if (itemError) throw itemError;

      // Update Stock
      await supabaseAdmin.rpc('decrement_stock', { row_id: item.id, qty: item.quantity });
    }

    // Mark any abandoned cart as recovered
    if (orderData.user_id) {
      await supabaseAdmin
        .from("abandoned_carts")
        .update({ is_recovered: true })
        .eq("user_id", orderData.user_id)
        .eq("is_recovered", false);
    }

    res.status(201).json(order);
  } catch (error: any) {
    console.error("Order creation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Update order status with notification logic
app.patch("/api/orders/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(status)) return res.status(400).json({ error: "Invalid status" });

  try {
    const { data: currentOrder, error: fetchError } = await supabaseAdmin
      .from("orders")
      .select("status, user_id")
      .eq("id", id)
      .single();
    if (fetchError) throw fetchError;

    // Restore stock on cancellation and notify if needed
    if (status === "cancelled" && currentOrder.status !== "cancelled") {
      const { data: orderItems } = await supabaseAdmin.from("order_items").select("product_id, quantity").eq("order_id", id);
      for (const item of orderItems || []) {
        await supabaseAdmin.rpc('increment_stock', { row_id: item.product_id, qty: item.quantity });

        // Check back in stock requests
        const { data: requests } = await supabaseAdmin
          .from("back_in_stock_requests")
          .select("*")
          .eq("product_id", item.product_id)
          .eq("is_notified", false);

        if (requests && requests.length > 0) {
          console.log(`Triggering back-in-stock notifications for product ${item.product_id}`);
          // In a real app, send emails here. For now, mark as notified.
          await supabaseAdmin.from("back_in_stock_requests").update({ is_notified: true }).eq("product_id", item.product_id);
        }
      }
    }

    const { data: updatedOrder, error: updateError } = await supabaseAdmin
      .from("orders")
      .update({ status })
      .eq("id", id)
      .select()
      .single();
    if (updateError) throw updateError;

    // Award points when order is confirmed (duplicate-safe via RPC)
    if (status === "confirmed" && currentOrder.status !== "confirmed" && currentOrder.user_id) {
      try {
        const { data: pointsAwarded } = await supabaseAdmin.rpc('award_points_for_order', {
          p_user_id: currentOrder.user_id,
          p_order_id: id,
          p_order_total: updatedOrder.total_amount
        });
        if (pointsAwarded && pointsAwarded > 0) {
          console.log(`Awarded ${pointsAwarded} points to user ${currentOrder.user_id} for order ${id}`);
        }
      } catch (pointsError) {
        // Non-blocking: log but don't fail the status update
        console.error("Points award error (non-blocking):", pointsError);
      }
    }

    res.json(updatedOrder);
  } catch (error: any) {
    console.error("Status update error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Customer Segmentation API
app.get("/api/admin/customers", async (req, res) => {
  try {
    const { data: profiles } = await supabaseAdmin.from("profiles").select("*, orders(total_amount, created_at)");

    const customers = (profiles || []).map(p => {
      const orders = (p as any).orders || [];
      const totalSpent = orders.reduce((acc: number, o: any) => acc + Number(o.total_amount), 0);
      const lastOrder = orders.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
      const inactiveDays = lastOrder ? Math.floor((new Date().getTime() - new Date(lastOrder.created_at).getTime()) / (1000 * 3600 * 24)) : 999;

      let segment = 'Standard';
      if (totalSpent > 5000) segment = 'VIP';
      else if (inactiveDays > 30) segment = 'Inactive';
      else if (totalSpent > 1000) segment = 'High Spender';

      return {
        ...p,
        totalSpent,
        orderCount: orders.length,
        segment,
        lastOrderDate: lastOrder?.created_at
      };
    });

    res.json(customers);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// Points & Rewards APIs
// ============================================

// Validate and preview points application (server-side validation)
app.post("/api/points/apply", async (req, res) => {
  const { user_id, points, subtotal } = req.body;

  if (!user_id || points === undefined || !subtotal) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    // Fetch current balance
    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("reward_points")
      .eq("id", user_id)
      .single();

    if (error || !profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    const availablePoints = profile.reward_points || 0;
    const maxRedeemable = Math.min(availablePoints, Math.floor(subtotal * 10)); // Can't discount more than subtotal
    const validPoints = Math.min(Math.max(0, points), maxRedeemable);
    const discountAmount = validPoints / 10; // 10 points = 1 MAD
    const adjustedTotal = Math.max(0, subtotal - discountAmount);

    res.json({
      valid: true,
      availablePoints,
      pointsToApply: validPoints,
      discountAmount,
      adjustedTotal,
    });
  } catch (error: any) {
    console.error("Points apply error:", error);
    res.status(500).json({ error: "Failed to validate points" });
  }
});

// Get points transaction history for a user
app.get("/api/points/history/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const { data, error } = await supabaseAdmin
      .from("points_transactions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw error;

    // Also get current balance
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("reward_points")
      .eq("id", userId)
      .single();

    res.json({
      transactions: data || [],
      currentBalance: profile?.reward_points || 0,
    });
  } catch (error: any) {
    console.error("Points history error:", error);
    res.status(500).json({ error: "Failed to fetch points history" });
  }
});

// ============================================
// Analytics API
// ============================================
app.get("/api/analytics", async (req, res) => {
  try {
    // Orders for charts
    const { data: orders } = await supabaseAdmin
      .from("orders")
      .select("id, total_amount, status, created_at")
      .order("created_at", { ascending: false });

    // Top selling products
    const { data: orderItems } = await supabaseAdmin
      .from("order_items")
      .select("product_id, quantity, product:products(name, image_url, price)");

    // Aggregate top products
    const productSales: Record<string, { name: string; image_url: string; price: number; total_qty: number; revenue: number }> = {};
    for (const item of orderItems || []) {
      const pid = item.product_id;
      if (!productSales[pid]) {
        const p = item.product as any;
        productSales[pid] = { name: p?.name || 'Unknown', image_url: p?.image_url || '', price: p?.price || 0, total_qty: 0, revenue: 0 };
      }
      productSales[pid].total_qty += item.quantity;
      productSales[pid].revenue += item.quantity * (item.product as any)?.price || 0;
    }

    const topProducts = Object.entries(productSales)
      .sort((a, b) => b[1].total_qty - a[1].total_qty)
      .slice(0, 10)
      .map(([id, data]) => ({ id, ...data }));

    // Revenue per day (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const revenueByDay: Record<string, number> = {};
    const ordersByDay: Record<string, number> = {};

    for (const order of orders || []) {
      if (order.status === "cancelled") continue;
      const date = new Date(order.created_at).toISOString().split("T")[0];
      revenueByDay[date] = (revenueByDay[date] || 0) + Number(order.total_amount);
      ordersByDay[date] = (ordersByDay[date] || 0) + 1;
    }

    // Total stats
    const totalRevenue = (orders || []).filter(o => o.status !== "cancelled").reduce((a, o) => a + Number(o.total_amount), 0);
    const totalOrders = (orders || []).length;
    const deliveredOrders = (orders || []).filter(o => o.status === "delivered").length;
    const conversionRate = totalOrders > 0 ? Math.round((deliveredOrders / totalOrders) * 100) : 0;

    // Low stock
    const { data: lowStock } = await supabaseAdmin
      .from("products")
      .select("id, name, stock, image_url")
      .lt("stock", 5)
      .gt("stock", 0)
      .order("stock", { ascending: true });

    // Abandoned carts
    const { data: abandonedCarts } = await supabaseAdmin
      .from("abandoned_carts")
      .select("*")
      .eq("is_recovered", false)
      .order("created_at", { ascending: false })
      .limit(20);

    res.json({
      totalRevenue,
      totalOrders,
      deliveredOrders,
      conversionRate,
      revenueByDay,
      ordersByDay,
      topProducts,
      lowStock: lowStock || [],
      abandonedCarts: abandonedCarts || [],
    });
  } catch (error: any) {
    console.error("Analytics error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Save/update abandoned cart
app.post("/api/abandoned-carts", async (req, res) => {
  const { user_id, guest_id, items, total_amount } = req.body;

  try {
    // Check if cart already exists
    let query = supabaseAdmin.from("abandoned_carts").select("id");
    if (user_id) query = query.eq("user_id", user_id);
    else if (guest_id) query = query.eq("guest_id", guest_id);

    query = query.eq("is_recovered", false);
    const { data: existing } = await query.limit(1);

    if (existing && existing.length > 0) {
      // Update existing
      await supabaseAdmin
        .from("abandoned_carts")
        .update({ items, total_amount, updated_at: new Date().toISOString() })
        .eq("id", existing[0].id);
    } else {
      // Create new
      await supabaseAdmin
        .from("abandoned_carts")
        .insert([{ user_id, guest_id, items, total_amount }]);
    }

    res.json({ success: true });
  } catch (error: any) {
    console.error("Abandoned cart error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Sitemap
app.get("/sitemap.xml", async (req, res) => {
  try {
    const { data: products } = await supabaseAdmin
      .from("products")
      .select("id, created_at")
      .order("created_at", { ascending: false });

    const baseUrl = process.env.SITE_URL || "https://exoshop.ma";
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    xml += `  <url><loc>${baseUrl}/</loc><priority>1.0</priority></url>\n`;
    xml += `  <url><loc>${baseUrl}/cart</loc><priority>0.5</priority></url>\n`;
    for (const product of products || []) {
      xml += `  <url><loc>${baseUrl}/product/${product.id}</loc><lastmod>${new Date(product.created_at).toISOString().split("T")[0]}</lastmod><priority>0.8</priority></url>\n`;
    }
    xml += `</urlset>`;
    res.header("Content-Type", "application/xml");
    res.send(xml);
  } catch (error) {
    console.error("Sitemap error:", error);
    res.status(500).send("Error generating sitemap");
  }
});

// Vite middleware
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupVite();
