import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../store/useTheme';
import { motion } from 'motion/react';

export const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    React.useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    return (
        <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={toggleTheme}
            className="p-2 text-zinc-400 hover:text-emerald-400 transition-colors bg-white/5 rounded-xl border border-white/5"
        >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </motion.button>
    );
};
