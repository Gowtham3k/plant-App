import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Loader2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { usePageTransition } from '../../context/PageTransitionContext';

export default function WishlistButton({ productId, className = '' }) {
  const { toggleWishlist, isWishlisted, showToast, reducedMotion } = useStore();
  const { navigateWithTransition } = usePageTransition();

  const [loading, setLoading] = useState(false);
  const [petalPhase, setPetalPhase] = useState('idle'); // 'idle' | 'opening' | 'closing'

  const saved = isWishlisted(productId);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;

    setLoading(true);
    try {
      const res = await toggleWishlist(productId);
      if (res?.requiresAuth) {
        navigateWithTransition('/auth', 'toWishlist');
        return;
      }

      if (!reducedMotion) {
        if (res?.action === 'added') {
          setPetalPhase('opening');
          setTimeout(() => setPetalPhase('idle'), 750);
        } else if (res?.action === 'removed') {
          setPetalPhase('closing');
          setTimeout(() => setPetalPhase('idle'), 550);
        }
      }
    } catch (err) {
      showToast(err.message || 'Could not update wishlist.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.button
      type="button"
      disabled={loading}
      onClick={handleClick}
      whileTap={reducedMotion ? undefined : { scale: 1.25 }}
      aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`relative flex items-center justify-center rounded-full bg-white/90 text-forest shadow backdrop-blur transition hover:scale-105 disabled:opacity-70 ${className}`}
    >
      {/* Opening / Closing Botanical Petals & Glowing Particles */}
      <AnimatePresence>
        {petalPhase === 'opening' && (
          <motion.svg
            key="open-petals"
            width="54"
            height="54"
            viewBox="0 0 54 54"
            initial={{ scale: 0.25, opacity: 1, rotate: -30 }}
            animate={{ scale: 1.3, opacity: 0, rotate: 25 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="pointer-events-none absolute"
          >
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <ellipse
                key={a}
                cx="27"
                cy="9"
                rx="4.5"
                ry="8"
                fill="#F48FB1"
                transform={`rotate(${a} 27 27)`}
              />
            ))}
            <circle cx="10" cy="14" r="2.2" fill="#FFD54F" />
            <circle cx="44" cy="14" r="2.2" fill="#A5D6A7" />
            <circle cx="27" cy="48" r="2" fill="#FFD54F" />
          </motion.svg>
        )}

        {petalPhase === 'closing' && (
          <motion.svg
            key="close-petals"
            width="44"
            height="44"
            viewBox="0 0 44 44"
            initial={{ scale: 1.15, opacity: 0.85 }}
            animate={{ scale: 0.2, opacity: 0, rotate: -35 }}
            transition={{ duration: 0.5, ease: 'easeIn' }}
            className="pointer-events-none absolute"
          >
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse
                key={a}
                cx="22"
                cy="9"
                rx="4"
                ry="7"
                fill="#E0E0E0"
                transform={`rotate(${a} 22 22)`}
              />
            ))}
          </motion.svg>
        )}
      </AnimatePresence>

      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin text-leaf" />
      ) : (
        <Heart className={`h-4 w-4 transition-colors ${saved ? 'fill-rose-500 text-rose-500' : 'text-forest'}`} />
      )}
    </motion.button>
  );
}
