import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

const LEAF_ITEMS = [
  { id: 1, left: '8%', size: 22, delay: 0, dur: 11, color: '#2E7D32' },
  { id: 2, left: '22%', size: 16, delay: 1.5, dur: 13, color: '#4CAF50' },
  { id: 3, left: '42%', size: 20, delay: 0.8, dur: 12, color: '#81C784' },
  { id: 4, left: '64%', size: 18, delay: 2.2, dur: 14, color: '#1B4332' },
  { id: 5, left: '82%', size: 24, delay: 0.4, dur: 10.5, color: '#66BB6A' },
  { id: 6, left: '92%', size: 15, delay: 3.1, dur: 15, color: '#2E7D32' },
];

export function FloatingLeavesLayer({ count = 6, intense = false }) {
  const { reducedMotion } = useStore();
  if (reducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-10">
      {LEAF_ITEMS.slice(0, count).map((leaf) => (
        <motion.svg
          key={leaf.id}
          width={leaf.size}
          height={leaf.size}
          viewBox="0 0 24 24"
          className="absolute -top-10"
          style={{ left: leaf.left }}
          initial={{ y: -30, x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: ['0vh', '105vh'],
            x: [0, 28, -22, 16, 0],
            rotate: [0, 140, 260, 360],
            opacity: intense ? [0, 0.75, 0.75, 0] : [0, 0.24, 0.22, 0],
          }}
          transition={{
            duration: intense ? 2.4 : leaf.dur,
            delay: intense ? leaf.id * 0.08 : leaf.delay,
            repeat: intense ? 0 : Infinity,
            ease: 'linear',
          }}
        >
          <path
            d="M19 3C11 3 5 9 5 17c0 1.2.2 2.3.5 3.3 1 .3 2.1.5 3.3.5 8 0 12.2-6 12.2-14 0-1.4-.3-2.7-2-3.8z"
            fill={leaf.color}
          />
          <path d="M6 19L16 8" stroke="#E8F5E9" strokeWidth="1.2" strokeLinecap="round" />
        </motion.svg>
      ))}
    </div>
  );
}

export function ButterfliesLayer({ parting = false }) {
  const { reducedMotion } = useStore();
  if (reducedMotion) return null;

  const butterflies = [
    { id: 1, top: '26%', left: '18%', color: '#F48FB1', dur: 6.5 },
    { id: 2, top: '36%', left: '72%', color: '#FFD54F', dur: 7.2 },
    { id: 3, top: '52%', left: '28%', color: '#81D4FA', dur: 8.1 },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-20">
      {butterflies.map((b) => (
        <motion.div
          key={b.id}
          className="absolute"
          style={{ top: b.top, left: b.left }}
          animate={
            parting
              ? {
                  scale: [1, 2.2, 0],
                  x: b.id % 2 === 0 ? 320 : -320,
                  y: -180,
                  opacity: [1, 1, 0],
                }
              : {
                  x: [0, 48, -32, 24, 0],
                  y: [0, -34, 18, -24, 0],
                }
          }
          transition={
            parting
              ? { duration: 1.3, ease: 'easeInOut' }
              : { duration: b.dur, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <motion.svg
            width="28"
            height="24"
            viewBox="0 0 28 24"
            animate={{ scaleX: [1, 0.55, 1] }}
            transition={{ duration: 0.35, repeat: Infinity }}
          >
            <ellipse cx="8" cy="9" rx="7" ry="6" fill={b.color} opacity="0.9" />
            <ellipse cx="20" cy="9" rx="7" ry="6" fill={b.color} opacity="0.9" />
            <ellipse cx="9" cy="16" rx="5" ry="4" fill={b.color} opacity="0.75" />
            <ellipse cx="19" cy="16" rx="5" ry="4" fill={b.color} opacity="0.75" />
            <rect x="13" y="5" width="2" height="14" rx="1" fill="#263238" />
          </motion.svg>
        </motion.div>
      ))}
    </div>
  );
}

export function SunlightRaysOverlay() {
  const { reducedMotion } = useStore();
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed -top-24 right-0 w-[520px] h-[520px] rounded-full z-0"
      style={{
        background:
          'radial-gradient(circle, rgba(255,243,196,0.45) 0%, rgba(223,243,227,0.12) 55%, rgba(255,255,255,0) 75%)',
      }}
      animate={reducedMotion ? undefined : { scale: [1, 1.08, 1], opacity: [0.7, 0.95, 0.7] }}
      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

export function PlantGrowCelebration() {
  return (
    <div className="flex flex-col items-center justify-center py-4">
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <ellipse cx="80" cy="138" rx="48" ry="11" fill="#6D4C41" />
        <motion.path
          d="M80 134V54"
          stroke="#1B4332"
          strokeWidth="5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
        <motion.path
          d="M80 104C54 104 38 88 38 66C60 66 76 80 80 104Z"
          fill="#2E7D32"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.6, type: 'spring', stiffness: 160 }}
        />
        <motion.path
          d="M80 94C106 94 122 78 122 56C100 56 84 70 80 94Z"
          fill="#4CAF50"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.85, type: 'spring', stiffness: 160 }}
        />
        <motion.circle
          cx="80"
          cy="44"
          r="14"
          fill="#F48FB1"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.15, type: 'spring', stiffness: 180 }}
        />
        <motion.circle
          cx="80"
          cy="44"
          r="6"
          fill="#FFD54F"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.3, type: 'spring' }}
        />
      </svg>
    </div>
  );
}
