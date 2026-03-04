import React, { useState, useEffect } from 'react';
import { useCart } from '../store/useCart';
import { useAuth } from '../store/useAuth';
import { useI18n } from '../lib/i18n';
import { formatPrice } from '../lib/utils';
import { trackEvent } from '../lib/analytics';
import { Trash2, ShoppingBag, ArrowRight, Loader2, CheckCircle2, Minus, Plus, ShieldCheck, Tag, X, User, Sparkles, Flame, Gift, Coins } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';

const checkoutSchema = z.object({
  fullName: z.string().min(3, 'Full name is required'),
  phoneNumber: z.string().min(10, 'Valid Moroccan phone number is required'),
  city: z.string().min(2, 'City is required'),
  address: z.string().min(5, 'Detailed address is required'),
  notes: z.string().optional(),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export const Cart = () => {
  const { items, removeItem, updateQuantity, subtotal, total, clearCart, getDiscount, usePoints, rewardPointsUsed } = useCart();
  const { user, profile, fetchProfile } = useAuth();
  const { t } = useI18n();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [pointsToUse, setPointsToUse] = useState(0);
  const [pointsValidating, setPointsValidating] = useState(false);
  const [pointsPreview, setPointsPreview] = useState<{ discountAmount: number; adjustedTotal: number; pointsToApply: number } | null>(null);
  const [earnedPoints, setEarnedPoints] = useState(0);

  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: profile?.full_name || '',
      phoneNumber: profile?.phone_number || '',
      city: profile?.city || '',
      address: profile?.address || '',
    }
  });

  useEffect(() => {
    if (isCheckingOut) trackEvent('checkout_start', undefined, { items: items.length, amount: total() });
  }, [isCheckingOut, items.length, total]);

  const discountAmount = getDiscount();
  const finalTotal = total();
  const potentialEarnPoints = Math.floor(finalTotal / 10);

  const handleApplyPoints = async () => {
    if (!user) {
      toast.error('Please sign in to use points');
      return;
    }

    if (pointsToUse <= 0) {
      toast.error('Enter a valid points amount');
      return;
    }

    setPointsValidating(true);
    try {
      const response = await fetch('/api/points/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          points: pointsToUse,
          subtotal: subtotal(),
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to validate points');
      }

      const data = await response.json();

      if (data.valid) {
        setPointsToUse(data.pointsToApply);
        usePoints(data.pointsToApply);
        setPointsPreview({
          discountAmount: data.discountAmount,
          adjustedTotal: data.adjustedTotal,
          pointsToApply: data.pointsToApply,
        });
        toast.success(`${data.pointsToApply} points applied! (-${formatPrice(data.discountAmount)})`);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to apply points');
    } finally {
      setPointsValidating(false);
    }
  };

  const handleRemovePoints = () => {
    setPointsToUse(0);
    usePoints(0);
    setPointsPreview(null);
    toast.success('Points removed');
  };

  const handleMaxPoints = () => {
    const maxPoints = Math.min(profile?.reward_points || 0, Math.floor(subtotal() * 10));
    setPointsToUse(maxPoints);
  };

  const onSubmit = async (data: CheckoutForm) => {
    setIsSubmitting(true);
    try {
      const orderData = {
        user_id: user?.id || null,
        full_name: data.fullName,
        phone_number: data.phoneNumber,
        city: data.city,
        address: data.address,
        notes: data.notes,
        total_amount: finalTotal,
        discount_amount: discountAmount,
        status: 'pending'
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderData,
          items: items.map(item => ({ id: item.id, quantity: item.quantity, price: item.price })),
          pointsUsed: rewardPointsUsed
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to place order');
      }

      const orderResult = await response.json();
      setOrderSuccess(orderResult.id);
      setEarnedPoints(Math.floor(finalTotal / 10));
      clearCart();
      trackEvent('checkout_complete', orderResult.id, { amount: finalTotal });

      if (user) fetchProfile();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderSuccess) return (
    <div className="max-w-xl mx-auto py-32 text-center space-y-8 bg-black">
      <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20"><CheckCircle2 className="w-12 h-12 text-emerald-500" /></div>
      <h2 className="text-4xl font-bold text-white tracking-tight">Order Placed!</h2>
      <p className="text-neutral-500 font-medium leading-relaxed">Thank you for your order. We've sent a confirmation message. Order ID: #{orderSuccess.slice(0, 8)}</p>
      {earnedPoints > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 space-y-2 inline-block"
        >
          <div className="flex items-center justify-center gap-2 text-emerald-500">
            <Sparkles className="w-5 h-5" />
            <span className="text-lg font-black">You'll earn {earnedPoints} points!</span>
          </div>
          <p className="text-neutral-500 text-xs">Points are credited when your order is confirmed. ≈ {formatPrice(earnedPoints / 10)} value</p>
        </motion.div>
      )}
      <div className="pt-4">
        <Link to="/" className="inline-block bg-white text-black px-10 py-4 rounded-2xl font-bold hover:bg-emerald-500 transition-all shadow-xl">Back to Storefront</Link>
      </div>
    </div>
  );

  if (items.length === 0) return (
    <div className="py-40 text-center space-y-8 bg-black">
      <div className="w-20 h-20 bg-neutral-900 rounded-full flex items-center justify-center mx-auto border border-neutral-800 shadow-2xl transition-transform hover:scale-110"><ShoppingBag className="w-10 h-10 text-neutral-600" /></div>
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white tracking-tight italic">Your Bag is Empty</h2>
        <p className="text-neutral-500 text-sm max-w-xs mx-auto">Your next premium upgrade is just a click away.</p>
      </div>
      <Link to="/" className="inline-block bg-emerald-500 text-black px-12 py-5 rounded-2xl font-black hover:scale-105 transition-all shadow-xl shadow-emerald-500/10">Start Discovery</Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12 bg-black">
      <div className="flex items-end justify-between border-b border-neutral-900 pb-8">
        <div>
          <span className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.3em] mb-2 block">Checkout Journey</span>
          <h1 className="text-5xl font-bold text-white tracking-tight">Shopping Bag</h1>
          <p className="text-neutral-500 text-sm mt-1 font-medium">{items.length} premium hardware units selected</p>
        </div>
        <button onClick={clearCart} className="text-[10px] font-black uppercase text-neutral-600 hover:text-red-500 transition-colors py-2">Clear Inventory</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        <div className="lg:col-span-2 space-y-8">
          <AnimatePresence mode="wait">
            {!isCheckingOut ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                {items.map((item) => (
                  <motion.div key={item.id} layout className="flex gap-4 sm:gap-8 bg-neutral-900 border border-neutral-800 rounded-[32px] p-6 sm:p-8 group relative overflow-hidden hover:border-emerald-500/20 transition-all">
                    {item.flash_sale_price && (
                      <div className="absolute top-0 right-0 bg-emerald-500 text-black px-4 py-1 rounded-bl-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-xl">
                        <Flame className="w-3.5 h-3.5" /> High Offer
                      </div>
                    )}
                    <div className="w-24 h-24 sm:w-40 sm:h-40 bg-black rounded-2xl overflow-hidden shrink-0 border border-neutral-800">
                      <img src={item.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-2">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <h3 className="text-white font-bold truncate text-lg sm:text-2xl tracking-tighter">{item.name}</h3>
                          <p className="text-neutral-500 text-xs font-black uppercase tracking-widest">{item.category}</p>
                        </div>
                        <button onClick={() => removeItem(item.id)} className="p-2 text-neutral-600 hover:text-red-500 hover:bg-neutral-800 rounded-xl transition-all"><Trash2 className="w-5 h-5" /></button>
                      </div>
                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center bg-black rounded-2xl p-1.5 border border-neutral-800">
                          <button onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))} className="p-2 px-4 text-neutral-500 hover:text-white transition-colors"><Minus className="w-4 h-4" /></button>
                          <span className="w-12 text-center text-sm font-black text-white">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2 px-4 text-neutral-500 hover:text-white transition-colors"><Plus className="w-4 h-4" /></button>
                        </div>
                        <div className="text-right">
                          <p className="text-white font-bold text-2xl tracking-tight">{formatPrice((item.flash_sale_price || item.price) * item.quantity)}</p>
                          {item.flash_sale_price && <p className="text-neutral-600 text-xs font-bold line-through mt-0.5">{formatPrice(item.price * item.quantity)}</p>}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="bg-neutral-900 border border-neutral-800 rounded-[48px] p-8 sm:p-16 space-y-12 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full -translate-y-32 translate-x-32" />
                <div className="flex items-end justify-between border-b border-neutral-800 pb-8 relative z-10">
                  <div className="space-y-1">
                    <h2 className="text-3xl font-bold text-white tracking-tight uppercase">Identity & Logistics</h2>
                    <p className="text-neutral-500 text-sm">Secure distribution to your doorstep</p>
                  </div>
                  <button onClick={() => setIsCheckingOut(false)} className="text-[10px] font-black uppercase text-emerald-500 hover:border-b border-emerald-500 transition-all pb-1">Modify Units</button>
                </div>
                <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-10 relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 ml-4">Full Name</label>
                      <input {...register('fullName')} className="w-full bg-black border border-neutral-800 rounded-[24px] px-8 py-5 text-sm text-white focus:border-emerald-500 transition-all outline-none font-bold" placeholder="Legal Identity" />
                      {errors.fullName && <p className="text-red-500 text-[10px] font-black ml-4 uppercase">{errors.fullName.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 ml-4">Phone Channel</label>
                      <input {...register('phoneNumber')} className="w-full bg-black border border-neutral-800 rounded-[24px] px-8 py-5 text-sm text-white focus:border-emerald-500 outline-none font-bold" placeholder="+212 ..." />
                      {errors.phoneNumber && <p className="text-red-500 text-[10px] font-black ml-4 uppercase">{errors.phoneNumber.message}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 ml-4">Deployment City</label>
                      <input {...register('city')} className="w-full bg-black border border-neutral-800 rounded-[24px] px-8 py-5 text-sm text-white focus:border-emerald-500 outline-none font-bold" placeholder="Casablanca" />
                      {errors.city && <p className="text-red-500 text-[10px] font-black ml-4 uppercase">{errors.city.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 ml-4">Detailed Coordinates</label>
                      <input {...register('address')} className="w-full bg-black border border-neutral-800 rounded-[24px] px-8 py-5 text-sm text-white focus:border-emerald-500 outline-none font-bold" placeholder="Street, Apt, Floor..." />
                      {errors.address && <p className="text-red-500 text-[10px] font-black ml-4 uppercase">{errors.address.message}</p>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 ml-4">Strategic Notes</label>
                    <textarea {...register('notes')} className="w-full bg-black border border-neutral-800 rounded-[24px] px-8 py-5 text-sm text-white focus:border-emerald-500 outline-none min-h-[150px] font-bold resize-none" placeholder="Deployment instructions..." />
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-[48px] p-10 space-y-10 sticky top-32 shadow-3xl shadow-emerald-500/5">
            <h2 className="text-2xl font-bold text-white tracking-tighter uppercase">Fiscal Overview</h2>
            <div className="space-y-5">
              <div className="flex justify-between text-neutral-500 text-sm font-bold"><span>Subtotal (Net)</span><span className="text-white">{formatPrice(subtotal())}</span></div>
              {discountAmount > 0 && <div className="flex justify-between text-emerald-500 text-sm font-bold"><span>Promotion</span><span>-{formatPrice(discountAmount)}</span></div>}
              {rewardPointsUsed > 0 && <div className="flex justify-between text-emerald-400 text-sm font-bold"><span>Loyalty Offset ({rewardPointsUsed} PTS)</span><span>-{formatPrice(rewardPointsUsed / 10)}</span></div>}
              <div className="flex justify-between text-neutral-500 text-sm font-bold"><span>Secure Logistics</span><span className="text-emerald-500 font-black uppercase text-[10px]">Complimentary</span></div>
              <div className="pt-8 border-t border-neutral-800 flex justify-between items-end"><span className="text-white font-black uppercase text-[10px] tracking-widest mb-2">Total Due</span><span className="text-5xl font-bold text-white tracking-tighter">{formatPrice(finalTotal)}</span></div>
            </div>

            {/* Points Earnings Preview */}
            {potentialEarnPoints > 0 && !isCheckingOut && (
              <div className="flex items-center gap-2 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl px-4 py-3">
                <Gift className="w-4 h-4 text-emerald-500 shrink-0" />
                <p className="text-emerald-500 text-[11px] font-bold">You'll earn <span className="font-black">{potentialEarnPoints} points</span> on this order!</p>
              </div>
            )}

            {/* Points Redemption Section */}
            {user && !isCheckingOut && (
              <div className="pt-8 border-t border-neutral-800 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-emerald-500" />
                    <span className="text-[10px] font-black uppercase text-neutral-500 tracking-widest">Use Reward Points</span>
                  </div>
                  <span className="text-emerald-500 text-[11px] font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />{profile?.reward_points || 0} Available
                  </span>
                </div>

                {(profile?.reward_points || 0) > 0 ? (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type="number"
                          value={pointsToUse}
                          onChange={e => {
                            setPointsToUse(Number(e.target.value));
                            setPointsPreview(null);
                          }}
                          className="w-full bg-black border border-neutral-800 rounded-2xl px-6 py-4 text-sm text-white focus:border-emerald-500 outline-none font-bold pr-16"
                          placeholder="Points..."
                          min={0}
                          max={profile?.reward_points || 0}
                        />
                        <button
                          onClick={handleMaxPoints}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-2.5 py-1.5 rounded-xl hover:bg-emerald-500/20 transition-colors"
                        >
                          MAX
                        </button>
                      </div>
                      {rewardPointsUsed > 0 ? (
                        <button
                          onClick={handleRemovePoints}
                          className="bg-neutral-800 text-neutral-400 px-4 py-4 rounded-2xl text-[10px] font-black uppercase hover:bg-red-500/10 hover:text-red-400 transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={handleApplyPoints}
                          disabled={pointsValidating || pointsToUse <= 0}
                          className="bg-emerald-500 text-black px-6 py-4 rounded-2xl text-[10px] font-black uppercase hover:bg-emerald-400 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {pointsValidating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                        </button>
                      )}
                    </div>

                    {/* Discount preview */}
                    {pointsToUse > 0 && !rewardPointsUsed && (
                      <p className="text-neutral-500 text-[11px] font-bold px-1">
                        {pointsToUse} pts = <span className="text-emerald-500">{formatPrice(pointsToUse / 10)} discount</span>
                      </p>
                    )}

                    {rewardPointsUsed > 0 && (
                      <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl px-4 py-2.5">
                        <p className="text-emerald-500 text-[11px] font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {rewardPointsUsed} points applied → {formatPrice(rewardPointsUsed / 10)} off
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-neutral-600 text-xs font-bold">No points available. Earn points by placing orders!</p>
                )}
              </div>
            )}

            {!isCheckingOut ? (
              <button onClick={() => setIsCheckingOut(true)} className="w-full bg-white text-black py-7 rounded-[32px] font-bold text-lg flex items-center justify-center gap-4 hover:bg-emerald-500 hover:scale-[1.02] active:scale-95 transition-all shadow-2xl">
                Proceed to Checkout <ArrowRight className="w-6 h-6" />
              </button>
            ) : (
              <button disabled={isSubmitting} form="checkout-form" className="w-full bg-emerald-500 text-black py-7 rounded-[32px] font-bold text-lg flex items-center justify-center gap-4 hover:bg-emerald-400 hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-emerald-500/20 disabled:opacity-50">
                {isSubmitting ? <><Loader2 className="w-6 h-6 animate-spin" /> Finalizing...</> : <><CheckCircle2 className="w-6 h-6" /> Confirm Deployment</>}
              </button>
            )}

            <div className="flex items-center justify-center gap-4 pt-4 opacity-40 grayscale">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-500">Verified Secure Terminal • COD Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
