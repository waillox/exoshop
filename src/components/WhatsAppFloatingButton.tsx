import React from 'react';
import { MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '+212600000000';

export const WhatsAppFloatingButton = () => {
    const handleClick = () => {
        const message = "Hello ExoShop! I'm interested in your products. Can I get more details?";
        const url = `https://wa.me/${WHATSAPP_NUMBER.replace('+', '')}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    };

    return (
        <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.5, type: 'spring', stiffness: 200 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleClick}
            className="fixed bottom-8 right-8 z-[60] w-14 h-14 bg-gradient-to-br from-emerald-400 to-teal-500 text-black rounded-2xl shadow-2xl shadow-emerald-500/30 flex items-center justify-center hover:shadow-emerald-500/40 transition-shadow duration-300 animate-pulse-glow"
        >
            <MessageCircle className="w-6 h-6" />
            <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-400 border-2 border-[#0a0a0a]"></span>
            </span>
        </motion.button>
    );
};
