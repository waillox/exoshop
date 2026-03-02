import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
    endTime: string;
    onExpire?: () => void;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ endTime, onExpire }) => {
    const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number } | null>(null);

    useEffect(() => {
        const timer = setInterval(() => {
            const difference = new Date(endTime).getTime() - new Date().getTime();
            if (difference <= 0) {
                clearInterval(timer);
                setTimeLeft(null);
                if (onExpire) onExpire();
                return;
            }
            setTimeLeft({
                hours: Math.floor((difference / (1000 * 60 * 60))),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [endTime, onExpire]);

    if (!timeLeft) return null;

    return (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-red-500 animate-pulse" />
            <span className="text-[11px] font-black text-red-500 uppercase tracking-wider">Ends in:</span>
            <div className="flex gap-1 text-xs font-mono font-black text-red-500">
                <span className="bg-red-500/10 px-1 rounded">{timeLeft.hours.toString().padStart(2, '0')}</span>
                <span>:</span>
                <span className="bg-red-500/10 px-1 rounded">{timeLeft.minutes.toString().padStart(2, '0')}</span>
                <span>:</span>
                <span className="bg-red-500/10 px-1 rounded">{timeLeft.seconds.toString().padStart(2, '0')}</span>
            </div>
        </div>
    );
};
