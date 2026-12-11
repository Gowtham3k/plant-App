import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { ArrowUp, Leaf } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function ScrollProgressAndTop() {
  const { reducedMotion } = useStore();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 24 });
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      setShowTop(v > 0.16);
    });
    return () => unsub();
  }, [scrollYProgress]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <>
      {/* Continuous Page Scroll Progress Line */}
      <motion.div
        style={{ scaleX, transformOrigin: 'left' }}
        className="pointer-events-none fixed left-0 top-0 z-50 h-[3px] w-full bg-gradient-to-r from-leaf via-emerald-400 to-softMint"
      />

      {/* Animated Back-to-Top Leaf Button */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 24, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.8 }}
            whileHover={{ scale: 1.1, y: -3 }}
            whileTap={{ scale: 0.92 }}
            onClick={scrollToTop}
            aria-label="Back to top"
            className="fixed bottom-6 left-6 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-softMint bg-forest text-white shadow-xl hover:bg-leaf transition-colors"
          >
            <ArrowUp className="h-5 w-5" />
            <Leaf className="absolute -right-1 -top-1 h-4 w-4 text-softMint fill-mint" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
