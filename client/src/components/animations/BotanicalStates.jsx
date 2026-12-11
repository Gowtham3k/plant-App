import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

/**
 * 1. Cart Loading: A small plant grows from a seed.
 */
export function CartLoadingState({ label = 'Preparing your nursery basket...' }) {
  const { reducedMotion } = useStore();
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <svg width="110" height="110" viewBox="0 0 110 110" fill="none">
        <ellipse cx="55" cy="92" rx="34" ry="8" fill="#6D4C41" />
        <ellipse cx="55" cy="87" rx="7" ry="4.5" fill="#D7CCC8" />
        <motion.path
          d="M55 86V42"
          stroke="#1B4332"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={reducedMotion ? { pathLength: 1 } : { pathLength: [0, 1, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
        />
        <motion.path
          d="M55 62C37 62 28 50 30 38C44 38 53 48 55 62Z"
          fill="#2E7D32"
          initial={{ scale: 0 }}
          animate={reducedMotion ? { scale: 1 } : { scale: [0, 1, 1] }}
          transition={{ duration: 1.6, delay: 0.3, repeat: Infinity }}
          style={{ transformOrigin: '55px 62px' }}
        />
        <motion.path
          d="M55 54C73 54 82 42 80 30C66 30 57 40 55 54Z"
          fill="#4CAF50"
          initial={{ scale: 0 }}
          animate={reducedMotion ? { scale: 1 } : { scale: [0, 1, 1] }}
          transition={{ duration: 1.6, delay: 0.45, repeat: Infinity }}
          style={{ transformOrigin: '55px 54px' }}
        />
      </svg>
      <p className="mt-2 text-sm font-semibold text-forest">{label}</p>
    </div>
  );
}

/**
 * 2. Wishlist Empty: A flower bud slowly blooms.
 */
export function WishlistEmptyState({ action }) {
  const { reducedMotion } = useStore();
  return (
    <div className="mt-8 rounded-3xl border border-emerald-100 bg-white/90 p-12 text-center shadow-sm">
      <div className="mx-auto flex h-32 w-32 items-center justify-center">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
          <path d="M60 105V62" stroke="#1B4332" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 88C46 88 38 78 40 68C50 68 58 76 60 88Z" fill="#2E7D32" />
          <motion.g
            animate={reducedMotion ? undefined : { scale: [0.55, 1, 0.92, 1], rotate: [-4, 4, -4] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 54px' }}
          >
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <ellipse
                key={a}
                cx="60"
                cy="34"
                rx="9"
                ry="16"
                fill="#F48FB1"
                opacity="0.88"
                transform={`rotate(${a} 60 54)`}
              />
            ))}
            <circle cx="60" cy="54" r="9" fill="#FFD54F" />
          </motion.g>
        </svg>
      </div>
      <h2 className="font-display text-2xl font-bold text-forest">Your Wishlist Awaits Its First Bloom</h2>
      <p className="mt-2 text-sm text-slate-500">
        Tap the botanical heart on any plant to save it to your private collection.
      </p>
      {action}
    </div>
  );
}

/**
 * 3. Search Empty: A butterfly flies into a small garden illustration.
 */
export function SearchEmptyState({ action }) {
  const { reducedMotion } = useStore();
  return (
    <div className="rounded-3xl border border-emerald-100 bg-white/95 p-12 text-center shadow-sm">
      <div className="relative mx-auto flex h-36 w-56 items-center justify-center overflow-hidden">
        <svg width="180" height="120" viewBox="0 0 180 120" fill="none">
          <ellipse cx="90" cy="106" rx="70" ry="10" fill="#A5D6A7" opacity="0.55" />
          <path d="M55 104V72" stroke="#1B4332" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M55 86C42 86 34 78 36 68C45 68 53 76 55 86Z" fill="#2E7D32" />
          <path d="M122 104V68" stroke="#1B4332" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="122" cy="64" r="9" fill="#F48FB1" />
          <circle cx="122" cy="64" r="4" fill="#FFD54F" />
        </svg>

        <motion.div
          className="absolute"
          animate={
            reducedMotion
              ? undefined
              : { x: [-85, -10, 26, 5], y: [-28, 6, -16, -6] }
          }
          transition={{ duration: 4.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        >
          <motion.svg
            width="30"
            height="26"
            viewBox="0 0 28 24"
            animate={reducedMotion ? undefined : { scaleX: [1, 0.55, 1] }}
            transition={{ duration: 0.36, repeat: Infinity }}
          >
            <ellipse cx="8" cy="9" rx="7" ry="6" fill="#FFD54F" />
            <ellipse cx="20" cy="9" rx="7" ry="6" fill="#FFD54F" />
            <ellipse cx="9" cy="16" rx="5" ry="4" fill="#FFA726" />
            <ellipse cx="19" cy="16" rx="5" ry="4" fill="#FFA726" />
            <rect x="13" y="5" width="2" height="14" rx="1" fill="#1B4332" />
          </motion.svg>
        </motion.div>
      </div>
      <h2 className="font-display text-2xl font-bold text-forest">No Plants Found in This Corner</h2>
      <p className="mt-2 text-sm text-slate-500">
        Try adjusting your search or exploring another botanical shelf.
      </p>
      {action}
    </div>
  );
}

/**
 * 4. Product Loading: A leaf gently unfolds.
 */
export function ProductLoadingState({ label = 'Unfolding botanical specimens...' }) {
  const { reducedMotion } = useStore();
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <motion.svg
        width="84"
        height="84"
        viewBox="0 0 84 84"
        fill="none"
        animate={reducedMotion ? undefined : { scale: [0.65, 1, 0.85, 1], rotate: [-12, 4, -6] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M66 14C36 14 18 36 18 64C18 68 19 71 21 73C24 75 28 76 32 76C60 76 74 54 74 26C74 20 71 16 66 14Z"
          fill="#2E7D32"
        />
        <path d="M22 70L58 28" stroke="#DFF3E3" strokeWidth="2.5" strokeLinecap="round" />
      </motion.svg>
      <p className="mt-3 text-sm font-semibold text-leaf">{label}</p>
    </div>
  );
}

/**
 * 5. Order Loading: A tiny seed grows into a sprout.
 */
export function OrderLoadingState({ label = 'Checking your nursery shipments...' }) {
  const { reducedMotion } = useStore();
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
        <ellipse cx="48" cy="80" rx="30" ry="7" fill="#6D4C41" />
        <ellipse cx="48" cy="76" rx="6" ry="4" fill="#D7CCC8" />
        <motion.path
          d="M48 76C48 64 46 52 48 40"
          stroke="#2E7D32"
          strokeWidth="3.8"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={reducedMotion ? { pathLength: 1 } : { pathLength: [0, 1] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
        />
        <motion.path
          d="M48 46C38 44 34 36 38 28C45 30 48 38 48 46Z"
          fill="#66BB6A"
          initial={{ scale: 0 }}
          animate={reducedMotion ? { scale: 1 } : { scale: [0, 1] }}
          transition={{ duration: 1.4, delay: 0.4, repeat: Infinity }}
          style={{ transformOrigin: '48px 46px' }}
        />
      </svg>
      <p className="mt-2 text-sm font-semibold text-forest">{label}</p>
    </div>
  );
}
