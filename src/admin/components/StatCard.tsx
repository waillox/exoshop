import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn, formatPrice } from '../../lib/utils';

interface StatCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    color: 'emerald' | 'blue' | 'purple' | 'amber';
    delay?: number;
}

const colorMap = {
    emerald: {
        bg: 'bg-emerald-500/10',
        icon: 'text-emerald-500',
        border: 'border-emerald-500/10',
        glow: 'shadow-emerald-500/10'
    },
    blue: {
        bg: 'bg-blue-500/10',
        icon: 'text-blue-500',
        border: 'border-blue-500/10',
        glow: 'shadow-blue-500/10'
    },
    purple: {
        bg: 'bg-purple-500/10',
        icon: 'text-purple-500',
        border: 'border-purple-500/10',
        glow: 'shadow-purple-500/10'
    },
    amber: {
        bg: 'bg-amber-500/10',
        icon: 'text-amber-500',
        border: 'border-amber-500/10',
        glow: 'shadow-amber-500/10'
    }
};

export const StatCard = ({ label, value, icon: Icon, trend, color, delay = 0 }: StatCardProps) => {
    const styles = colorMap[color];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.5 }}
            className={cn(
                "glass-card p-6 rounded-[32px] border border-white/5 relative group overflow-hidden",
                "hover:border-white/10 transition-all duration-300"
            )}
        >
            {/* Background decoration */}
            <div className={cn(
                "absolute -right-4 -bottom-4 w-24 h-24 rounded-full blur-[40px] opacity-0 group-hover:opacity-20 transition-opacity duration-500",
                styles.bg
            )} />

            <div className="flex items-center justify-between mb-4">
                <div className={cn("p-3 rounded-2xl", styles.bg)}>
                    <Icon className={cn("w-5 h-5", styles.icon)} />
                </div>
                {trend && (
                    <div className={cn(
                        "flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase",
                        trend.isPositive ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                    )}>
                        {trend.isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {trend.value}%
                    </div>
                )}
            </div>

            <div>
                <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em] mb-1">{label}</p>
                <h3 className="text-3xl font-black text-white tracking-tight">{value}</h3>
            </div>
        </motion.div>
    );
};
