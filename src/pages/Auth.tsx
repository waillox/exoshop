import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/useAuth';
import { useI18n } from '../lib/i18n';
import { motion } from 'motion/react';
import { Loader2, Mail, Lock, User, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';

export const Auth = () => {
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, signup } = useAuth();
    const { t } = useI18n();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        let result;
        if (mode === 'login') {
            result = await login(email, password);
        } else {
            result = await signup(email, password, fullName);
        }

        if (result.error) {
            toast.error(result.error);
        } else {
            toast.success(mode === 'login' ? 'Welcome back!' : 'Account created! Check your email.');
            if (mode === 'login') navigate('/');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                <div className="text-center mb-8">
                    <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <ShoppingBag className="w-7 h-7 text-black" />
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tight">
                        {mode === 'login' ? t('auth.login') : t('auth.signup')}
                    </h1>
                    <p className="text-zinc-500 mt-2 text-sm">
                        {mode === 'login' ? 'Welcome back to ExoShop' : 'Create your ExoShop account'}
                    </p>
                </div>

                <div className="bg-zinc-900 border border-white/10 p-8 rounded-3xl">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === 'signup' && (
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">{t('auth.name')}</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                    <input
                                        type="text"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="w-full bg-zinc-800 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                                        required
                                    />
                                </div>
                            </div>
                        )}
                        <div>
                            <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">{t('auth.email')}</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-zinc-800 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">{t('auth.password')}</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-zinc-800 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                                    required
                                    minLength={6}
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-emerald-500 text-black py-4 rounded-2xl font-black hover:bg-emerald-400 transition-all active:scale-95 flex items-center justify-center gap-2 mt-6"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (mode === 'login' ? t('auth.login') : t('auth.signup'))}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                            className="text-zinc-500 text-sm hover:text-emerald-400 transition-colors"
                        >
                            {mode === 'login' ? t('auth.no_account') : t('auth.has_account')}
                            <span className="text-emerald-400 font-bold ml-1">
                                {mode === 'login' ? t('auth.signup') : t('auth.login')}
                            </span>
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
