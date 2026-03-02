import React, { useState } from 'react';
import { Mail, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../store/useAuth';
import toast from 'react-hot-toast';

export const BackInStockForm = ({ productId }: { productId: string }) => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const { user } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const { error } = await supabase.from('back_in_stock_requests').insert([{
            product_id: productId,
            user_id: user?.id || null,
            email: email.trim(),
        }]);

        if (error) {
            if (error.code === '23505') toast('Already subscribed!', { icon: '🔔' });
            else toast.error('Something went wrong');
        } else {
            setSuccess(true);
            toast.success('We will notify you!');
        }
        setLoading(false);
    };

    if (success) return (
        <div className="flex items-center gap-2 text-emerald-500 font-bold text-sm bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5" /> Subscribed successfully!
        </div>
    );

    return (
        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
            <h3 className="text-white font-bold mb-2 flex items-center gap-2">Notify Me</h3>
            <p className="text-zinc-500 text-xs mb-4">Stock is currently 0. Be the first to know when it's back!</p>
            <form onSubmit={handleSubmit} className="flex gap-2">
                <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Your email"
                        className="w-full bg-zinc-800 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                        required
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-emerald-500 text-black px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-400 transition-colors disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
            </form>
        </div>
    );
};
