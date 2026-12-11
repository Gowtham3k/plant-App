import React, { useEffect, useState } from 'react';
import { motion, useSpring } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

export default function LeafCursor() {
  const { reducedMotion } = useStore();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorLabel, setCursorLabel] = useState('');

  const cursorX = useSpring(-100, { stiffness: 520, damping: 36 });
  const cursorY = useSpring(-100, { stiffness: 520, damping: 36 });

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const finePointer = window.matchMedia?.('(pointer: fine)').matches;
    if (!finePointer) return;
    setEnabled(true);

    const onMove = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);
      const tagged = e.target?.closest?.('[data-cursor-label]');
      setCursorLabel(tagged ? tagged.getAttribute('data-cursor-label') || '' : '');
    };
    const onLeave = () => {
      setVisible(false);
      setCursorLabel('');
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion, cursorX, cursorY]);

  if (!enabled || !visible) return null;

  const expanded = Boolean(cursorLabel);

  return (
    <motion.div
      aria-hidden
      style={{ x: cursorX, y: cursorY }}
      animate={{
        width: expanded ? 72 : 24,
        height: expanded ? 72 : 24,
      }}
      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
      className={`pointer-events-none fixed left-0 top-0 z-[120] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-[2px] ${
        expanded
          ? 'border-amber-300/80 bg-[#040D09]/70 text-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.3)]'
          : 'border-leaf/60 bg-softMint/20'
      }`}
    >
      {expanded && (
        <span className="px-1 text-center font-mono text-[9px] font-extrabold tracking-widest">
          {cursorLabel}
        </span>
      )}
    </motion.div>
  );
}
