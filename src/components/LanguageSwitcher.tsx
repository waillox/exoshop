import React from 'react';
import { useI18n, Locale } from '../lib/i18n';
import { Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const LANGS: { code: Locale; label: string; flag: string }[] = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'ar', label: 'العربية', flag: '🇲🇦' },
];

export const LanguageSwitcher = () => {
    const [open, setOpen] = React.useState(false);
    const { locale, setLocale } = useI18n();

    return (
        <div className="relative">
            <button
                onClick={() => setOpen(!open)}
                className="p-2 text-zinc-400 hover:text-emerald-400 transition-colors flex items-center gap-1"
            >
                <Globe className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase">{locale}</span>
            </button>
            <AnimatePresence>
                {open && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-40"
                            onClick={() => setOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, y: -5, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -5, scale: 0.95 }}
                            className="absolute right-0 top-full mt-2 bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden min-w-[140px]"
                        >
                            {LANGS.map((lang) => (
                                <button
                                    key={lang.code}
                                    onClick={() => { setLocale(lang.code); setOpen(false); }}
                                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium transition-colors ${locale === lang.code ? 'bg-emerald-500/10 text-emerald-400' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                                >
                                    <span className="text-base">{lang.flag}</span>
                                    {lang.label}
                                </button>
                            ))}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
