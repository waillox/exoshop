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
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleClick}
            className="fixed bottom-6 right-6 z-[60] bg-emerald-500 text-black p-4 rounded-full shadow-2xl shadow-emerald-500/40 border-2 border-white/20 hover:bg-emerald-400 transition-colors"
        >
            <MessageCircle className="w-7 h-7" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
            </span>
        </motion.button>
    );
};
