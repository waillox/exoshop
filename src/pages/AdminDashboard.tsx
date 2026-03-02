import React, { useEffect, useState } from 'react';
import { supabase, Product, Order, Coupon, AbandonedCart } from '../lib/supabase';
import { cn, formatPrice } from '../lib/utils';
import {
  LayoutDashboard, Package, ShoppingBag, Plus, Search, Edit, Trash2,
  CheckCircle, Clock, Truck, XCircle, TrendingUp, DollarSign, Loader2,
  AlertTriangle, Tag, Flame, BarChart3, ShoppingCart, Percent, Heart, Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const CATEGORIES = ['General', 'Smartphones', 'Laptops', 'Audio', 'Accessories', 'Gaming'];

type TabKey = 'overview' | 'products' | 'orders' | 'coupons' | 'analytics' | 'abandoned' | 'customers';

interface Analytics {
  totalRevenue: number;
  totalOrders: number;
  deliveredOrders: number;
  conversionRate: number;
  revenueByDay: Record<string, number>;
  ordersByDay: Record<string, number>;
  topProducts: Array<{ id: string; name: string; image_url: string; total_qty: number; revenue: number }>;
  lowStock: Array<{ id: string; name: string; stock: number; image_url: string }>;
  abandonedCarts: AbandonedCart[];
}

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '', description: '', price: 0, image_url: '', stock: 0, best_seller: false, category: 'General', discount_rules: []
  });
  const [uploading, setUploading] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [newCoupon, setNewCoupon] = useState({ code: '', discount_percent: 10, expiry_date: '', is_active: true });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    const [pRes, oRes, cRes] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('coupons').select('*').order('created_at', { ascending: false })
    ]);
    if (pRes.data) setProducts(pRes.data);
    if (oRes.data) setOrders(oRes.data);
    if (cRes.data) setCoupons(cRes.data);

    try {
      const [analyticsRes, customersRes] = await Promise.all([
        fetch('/api/analytics'),
        fetch('/api/admin/customers')
      ]);
      if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
      if (customersRes.ok) setCustomers(await customersRes.json());
    } catch (e) {
      console.error('Data error:', e);
    }
    setLoading(false);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, file);
    if (uploadError) toast.error(uploadError.message);
    else {
      const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
      setNewProduct({ ...newProduct, image_url: data.publicUrl });
    }
    setUploading(false);
  }

  async function handleSaveProduct() {
    if (!newProduct.name || newProduct.price <= 0) { toast.error('Name and price required'); return; }
    const productData = { ...newProduct, price: Number(newProduct.price), stock: Number(newProduct.stock) };

    if (editingProduct) {
      const { error } = await supabase.from('products').update(productData).eq('id', editingProduct.id);
      if (error) toast.error(error.message);
      else { toast.success('Product updated'); cancelEdit(); fetchData(); }
    } else {
      const { error } = await supabase.from('products').insert([productData]);
      if (error) toast.error(error.message);
      else { toast.success('Product created'); setShowAddForm(false); fetchData(); }
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm('Delete this product?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) toast.error(error.message);
    else { toast.success('Product deleted'); fetchData(); }
  }

  function startEdit(product: Product) {
    setEditingProduct(product);
    setNewProduct({ ...product, price: Number(product.price), stock: Number(product.stock) } as any);
    setShowAddForm(true);
  }

  function cancelEdit() {
    setEditingProduct(null);
    setNewProduct({ name: '', description: '', price: 0, image_url: '', stock: 0, best_seller: false, category: 'General', discount_rules: [] });
    setShowAddForm(false);
  }

  async function handleStatusChange(orderId: string, newStatus: string) {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error('Status update failed');
      toast.success(`Order set to ${newStatus}`);
      fetchData();
    } catch (error: any) { toast.error(error.message); }
  }

  async function handleSaveCoupon() {
    if (!newCoupon.code || !newCoupon.expiry_date) { toast.error('All fields required'); return; }
    const { error } = await supabase.from('coupons').insert([{ ...newCoupon, code: newCoupon.code.toUpperCase() }]);
    if (error) toast.error(error.message);
    else { toast.success('Coupon created'); setShowCouponForm(false); fetchData(); }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-emerald-500 animate-spin" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Admin Terminal</h1>
          <p className="text-zinc-500 text-sm">Managing ExoShop Morocco Environment</p>
        </div>
        <div className="flex gap-2 bg-zinc-900 p-1 rounded-xl border border-white/5 overflow-x-auto">
          {(['overview', 'products', 'orders', 'coupons', 'analytics', 'abandoned', 'customers'] as TabKey[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                activeTab === tab ? "bg-white text-black shadow-lg" : "text-zinc-500 hover:text-white"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center"><DollarSign className="w-5 h-5 text-emerald-500" /></div>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Total Revenue</p>
            </div>
            <p className="text-2xl font-black text-white">{formatPrice(analytics?.totalRevenue || 0)}</p>
          </div>
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center"><ShoppingBag className="w-5 h-5 text-blue-500" /></div>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Total Orders</p>
            </div>
            <p className="text-2xl font-black text-white">{analytics?.totalOrders || 0}</p>
          </div>
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center"><TrendingUp className="w-5 h-5 text-purple-500" /></div>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Conv. Rate</p>
            </div>
            <p className="text-2xl font-black text-white">{analytics?.conversionRate || 0}%</p>
          </div>
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-red-500" /></div>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Low Stock</p>
            </div>
            <p className="text-2xl font-black text-white">{analytics?.lowStock.length || 0}</p>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
              <input
                type="text"
                placeholder="Find inventory..."
                value={productSearch}
                onChange={e => setProductSearch(e.target.value)}
                className="w-full bg-zinc-900 border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button onClick={() => setShowAddForm(true)} className="bg-emerald-500 text-black px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-emerald-400 active:scale-95 transition-all">
              <Plus className="w-5 h-5" /> New Product
            </button>
          </div>

          <div className="bg-zinc-900 border border-white/10 rounded-[40px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-black/50 border-b border-white/5">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Product</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Category</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Price</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Stock</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase())).map(product => (
                    <tr key={product.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <img src={product.image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                          <div><p className="text-white font-bold group-hover:text-emerald-500 transition-colors">{product.name}</p><p className="text-zinc-500 text-xs">ID: {product.id.slice(0, 8)}</p></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-400 font-bold">{product.category}</td>
                      <td className="px-6 py-4 text-sm text-emerald-500 font-black">{formatPrice(product.price)}</td>
                      <td className="px-6 py-4">
                        <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest", product.stock < 5 ? "bg-red-500/10 text-red-500 border border-red-500/10" : "bg-zinc-800 text-zinc-400")}>
                          {product.stock} Units
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => startEdit(product)} className="p-2 text-zinc-500 hover:text-white transition-colors bg-white/5 rounded-xl"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteProduct(product.id)} className="p-2 text-zinc-500 hover:text-red-500 transition-colors bg-white/5 rounded-xl"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-zinc-900 border border-white/10 rounded-[40px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-black/50 border-b border-white/5">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Reference</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Customer</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Amount</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-xs font-black text-zinc-400 uppercase tracking-widest">#{order.id.slice(0, 8)}</td>
                    <td className="px-6 py-4"><p className="text-white font-bold">{order.full_name}</p><p className="text-zinc-500 text-xs">{order.city}</p></td>
                    <td className="px-6 py-4 text-sm text-white font-black">{formatPrice(order.total_amount)}</td>
                    <td className="px-6 py-4">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className={cn(
                          "bg-black border border-white/10 rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-widest focus:outline-none",
                          order.status === 'delivered' ? "text-emerald-500" : order.status === 'pending' ? "text-yellow-500" : "text-white"
                        )}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'coupons' && (
        <div className="space-y-6">
          <button onClick={() => setShowCouponForm(true)} className="bg-white text-black px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-emerald-500 transition-all active:scale-95">
            <Plus className="w-5 h-5" /> Generate Coupon
          </button>
          <div className="bg-zinc-900 border border-white/10 rounded-[40px] overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-black/50 border-b border-white/5">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Code</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Discount</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Expiry</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {coupons.map(coupon => (
                  <tr key={coupon.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-emerald-500 font-bold tracking-widest">{coupon.code}</td>
                    <td className="px-6 py-4 text-white font-black">{coupon.discount_percent}% Off</td>
                    <td className="px-6 py-4 text-xs text-zinc-400">{format(new Date(coupon.expiry_date), 'MMM dd, yyyy')}</td>
                    <td className="px-6 py-4">
                      <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest", coupon.is_active ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500")}>
                        {coupon.is_active ? 'Active' : 'Expired'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && analytics && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-zinc-900 border border-white/10 rounded-[40px] p-8">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Flame className="w-5 h-5 text-orange-500" /> Best Sellers</h3>
              <div className="space-y-4">
                {analytics.topProducts.map((p, idx) => (
                  <div key={p.id} className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5 hover:border-emerald-500/20 transition-all">
                    <span className="text-zinc-600 font-black italic">#0{idx + 1}</span>
                    <img src={p.image_url} className="w-12 h-12 rounded-xl object-cover" />
                    <div className="flex-1 min-w-0"><p className="text-white font-bold truncate">{p.name}</p><p className="text-zinc-500 text-xs">{p.total_qty} units sold</p></div>
                    <p className="text-emerald-500 font-black">{formatPrice(p.revenue)}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-zinc-900 border border-white/10 rounded-[40px] p-8">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-500" /> Critical Stock Levels</h3>
              <div className="space-y-4">
                {analytics.lowStock.map(p => (
                  <div key={p.id} className="flex items-center gap-4 bg-red-500/5 p-4 rounded-2xl border border-red-500/10">
                    <img src={p.image_url} className="w-12 h-12 rounded-xl object-cover" />
                    <div className="flex-1 min-w-0"><p className="text-white font-bold truncate">{p.name}</p><p className="text-red-500 text-xs">Only {p.stock} units remaining</p></div>
                    <button onClick={() => startEdit(products.find(prod => prod.id === p.id)!)} className="bg-white text-black px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 transition-all">Refill</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'abandoned' && (
        <div className="bg-zinc-900 border border-white/10 rounded-[40px] overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-black/50 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Cart Info</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Saved Amount</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Last Activity</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(analytics?.abandonedCarts || []).map(cart => (
                <tr key={cart.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4"><p className="text-white font-bold">{cart.items.length} Items</p><p className="text-zinc-500 text-xs">Unregistered User</p></td>
                  <td className="px-6 py-4 text-emerald-500 font-black">{formatPrice(cart.total_amount)}</td>
                  <td className="px-6 py-4 text-xs text-zinc-400">{format(new Date(cart.updated_at), 'MMM dd, HH:mm')}</td>
                  <td className="px-6 py-4">
                    <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-500 hover:text-white transition-colors"><Mail className="w-3.5 h-3.5" /> Recover Email</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="bg-zinc-900 border border-white/10 rounded-[40px] overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-black/50 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Customer</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Spent</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Orders</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Segment</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Last Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {customers.map(c => (
                <tr key={c.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4"><p className="text-white font-bold">{c.full_name}</p><p className="text-zinc-500 text-xs">{c.id.slice(0, 8)}</p></td>
                  <td className="px-6 py-4 text-emerald-500 font-black">{formatPrice(c.totalSpent)}</td>
                  <td className="px-6 py-4 text-sm text-white font-bold">{c.orderCount}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                      c.segment === 'VIP' ? "bg-amber-500/10 text-amber-500 border-amber-500/10" :
                        c.segment === 'Inactive' ? "bg-red-500/10 text-red-500 border-red-500/10" :
                          c.segment === 'High Spender' ? "bg-purple-500/10 text-purple-500 border-purple-500/10" :
                            "bg-zinc-800 text-zinc-400 border-zinc-700"
                    )}>
                      {c.segment}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-zinc-500">{c.lastOrderDate ? format(new Date(c.lastOrderDate), 'MMM dd, yyyy') : 'Never'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Simplified overlay for forms */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-zinc-900 border border-white/10 rounded-[40px] p-10 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
              <h2 className="text-3xl font-black text-white tracking-tight">{editingProduct ? 'Update Infrastructure' : 'New Product Entry'}</h2>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase">Product Name</label><input value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase">Price (MAD)</label><input type="number" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: Number(e.target.value) })} className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm" /></div>
              </div>
              <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase">Description</label><textarea value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm h-32 resize-none" /></div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase">Stock Quantities</label><input type="number" value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: Number(e.target.value) })} className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase">Category</label><select value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })} className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm">{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
              </div>
              <div className="flex gap-4">
                <button onClick={handleSaveProduct} className="flex-1 bg-white text-black py-4 rounded-3xl font-black hover:bg-emerald-500 transition-all">Save Changes</button>
                <button onClick={cancelEdit} className="px-8 bg-zinc-800 text-white rounded-3xl font-black hover:bg-zinc-700 transition-all">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}

        {showCouponForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-zinc-900 border border-white/10 rounded-[40px] p-10 max-w-md w-full space-y-6 shadow-2xl">
              <h2 className="text-3xl font-black text-white tracking-tight">Generate Coupon</h2>
              <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Coupon Code</label><input placeholder="RAMADAN20" value={newCoupon.code} onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value })} className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 text-white font-black" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Discount %</label><input type="number" value={newCoupon.discount_percent} onChange={e => setNewCoupon({ ...newCoupon, discount_percent: Number(e.target.value) })} className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 text-white font-black" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Expiry Date</label><input type="date" value={newCoupon.expiry_date} onChange={e => setNewCoupon({ ...newCoupon, expiry_date: e.target.value })} className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold" /></div>
              </div>
              <div className="flex gap-4">
                <button onClick={handleSaveCoupon} className="flex-1 bg-white text-black py-4 rounded-3xl font-black hover:bg-emerald-500 transition-all">Enable Coupon</button>
                <button onClick={() => setShowCouponForm(false)} className="px-8 bg-zinc-800 text-white rounded-3xl font-black hover:bg-zinc-700 transition-all">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
