import React from 'react';
import { cn } from '../../../lib/utils';
import { motion } from 'motion/react';

// --- Card ---
export const Card = ({ children, className, delay = 0, ...props }: { children: React.ReactNode, className?: string, delay?: number, [key: string]: any }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.5 }}
        className={cn("bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden shadow-xl", className)}
        {...props}
    >
        {children}
    </motion.div>
);

export const CardHeader = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <div className={cn("px-6 py-5 border-b border-white/5", className)}>{children}</div>
);

export const CardTitle = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <h3 className={cn("text-sm font-black uppercase tracking-[0.2em] text-zinc-400 font-sans", className)}>{children}</h3>
);

export const CardContent = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <div className={cn("p-6", className)}>{children}</div>
);

// --- Badge ---
export const Badge = ({ children, variant = 'default', className }: {
    children: React.ReactNode,
    variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'purple',
    className?: string
}) => {
    const variants = {
        default: "bg-zinc-800 text-zinc-300 border-zinc-700",
        success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        error: "bg-red-500/10 text-red-400 border-red-500/20",
        info: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    };
    return (
        <span className={cn(
            "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
            variants[variant],
            className
        )}>
            {children}
        </span>
    );
};

// --- Button ---
export const Button = ({
    children,
    className,
    variant = 'primary',
    size = 'md',
    loading = false,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost',
    size?: 'sm' | 'md' | 'lg',
    loading?: boolean
}) => {
    const variants = {
        primary: "bg-emerald-500 text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20",
        secondary: "bg-white text-black hover:bg-zinc-200",
        outline: "bg-transparent border border-white/10 text-zinc-100 hover:bg-white/5",
        danger: "bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20",
        ghost: "bg-transparent text-zinc-400 hover:text-white hover:bg-white/5",
    };
    const sizes = {
        sm: "px-3 py-1.5 text-[10px]",
        md: "px-5 py-2.5 text-xs",
        lg: "px-8 py-3.5 text-sm",
    };

    return (
        <button
            className={cn(
                "inline-flex items-center justify-center rounded-xl font-black uppercase tracking-widest transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
                variants[variant],
                sizes[size],
                className
            )}
            disabled={loading}
            {...props}
        >
            {loading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
            ) : null}
            {children}
        </button>
    );
};

// --- Input ---
export const Input = ({ label, error, className, ...props }: any) => (
    <div className="space-y-1.5 w-full">
        {label && <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">{label}</label>}
        <input
            className={cn(
                "w-full bg-[#0d0d0d] border border-white/5 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-700 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/10 transition-all",
                error && "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/10",
                className
            )}
            {...props}
        />
        {error && <p className="text-[10px] font-bold text-red-500 mt-1 ml-1">{error}</p>}
    </div>
);
