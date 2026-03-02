import React from 'react';
import { Heart } from 'lucide-react';
import { useWishlist } from '../store/useWishlist';
import { motion } from 'motion/react';

interface WishlistButtonProps {
    productId: string;
    size?: 'sm' | 'md';
}

export const WishlistButton: React.FC<WishlistButtonProps> = ({ productId, size = 'md' }) => {
    const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
    const isWished = isInWishlist(productId);
    const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (isWished) {
            removeFromWishlist(productId);
        } else {
            addToWishlist(productId);
        }
    };

    return (
        <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={handleClick}
            className={`p-2 rounded-full transition-all ${isWished ? 'bg-red-500/20 text-red-500' : 'bg-white/5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10'}`}
        >
            <Heart className={`${iconSize} ${isWished ? 'fill-current' : ''}`} />
        </motion.button>
    );
};
