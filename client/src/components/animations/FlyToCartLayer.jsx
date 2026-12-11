import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, CheckCircle2, AlertCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ANIMATION_TIMING } from '../../config/animationConfig';

function CurvedFlightPlant({ item }) {
  const [pos, setPos] = useState({ x: item.fromX, y: item.fromY, scale: 1, rotate: 0 });
  const [trail, setTrail] = useState([]);

  useEffect(() => {
    const duration = ANIMATION_TIMING.flyToCartMs;
    const startTime = performance.now();

    // Quadratic Bezier control point arcing gracefully upward
    const ctrlX = (item.fromX + item.toX) / 2 - 70;
    const ctrlY = Math.min(item.fromY, item.toY) - 140;

    let rafId;
    let lastTrailTime = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 2.2);

      const inv = 1 - ease;
      const x = inv * inv * item.fromX + 2 * inv * ease * ctrlX + ease * ease * item.toX;
      const y = inv * inv * item.fromY + 2 * inv * ease * ctrlY + ease * ease * item.toY;

      setPos({
        x,
        y,
        scale: 1 - ease * 0.62,
        rotate: ease * 20,
      });

      if (now - lastTrailTime > 95 && t < 0.9) {
        lastTrailTime = now;
        setTrail((prev) => [
          ...prev.slice(-6),
          { id: `${now}`, x: x + (Math.random() - 0.5) * 16, y: y + (Math.random() - 0.5) * 16 },
        ]);
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [item]);

  return (
    <>
      {trail.map((dot) => (
        <motion.div
          key={dot.id}
          initial={{ opacity: 0.9, scale: 1 }}
          animate={{ opacity: 0, scale: 0.3, y: 18, rotate: 90 }}
          transition={{ duration: 0.45 }}
          style={{ position: 'fixed', left: dot.x, top: dot.y, zIndex: 9998 }}
          className="pointer-events-none -translate-x-1/2 -translate-y-1/2 text-leaf"
        >
          <Leaf className="h-4 w-4 fill-softMint" />
        </motion.div>
      ))}

      <div
        style={{
          position: 'fixed',
          left: pos.x,
          top: pos.y,
          transform: `translate(-50%, -50%) scale(${pos.scale}) rotate(${pos.rotate}deg)`,
          zIndex: 9999,
        }}
        className="pointer-events-none flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-softMint bg-forest shadow-2xl"
      >
        {item.productImage ? (
          <img src={item.productImage} alt="" className="h-full w-full object-cover" />
        ) : (
          <Leaf className="h-6 w-6 text-softMint" />
        )}
      </div>
    </>
  );
}

export default function FlyToCartLayer() {
  const { flyingPlant, toast } = useStore();

  return (
    <>
      {flyingPlant && <CurvedFlightPlant key={flyingPlant.id} item={flyingPlant} />}

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl border px-5 py-3.5 text-sm font-semibold text-white shadow-2xl ${
              toast.type === 'error'
                ? 'border-rose-300 bg-rose-700'
                : 'border-softMint bg-forest'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-5 w-5 text-rose-200" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-softMint" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
