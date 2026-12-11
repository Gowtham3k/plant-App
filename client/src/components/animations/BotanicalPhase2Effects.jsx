import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Sprout, Sparkles, Leaf } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const WALL_TONES = {
  cream: {
    id: 'cream',
    label: 'Warm Cream',
    swatch: '#FAFDF7',
    cardBg: 'bg-white',
    photoFrame: 'bg-mint/30',
  },
  sage: {
    id: 'sage',
    label: 'Sage Plaster',
    swatch: '#DCE7DD',
    cardBg: 'bg-[#EEF4EE]',
    photoFrame: 'bg-[#DCE7DD]',
  },
  terracotta: {
    id: 'terracotta',
    label: 'Terracotta Wall',
    swatch: '#E5BFB0',
    cardBg: 'bg-[#F8EAE4]',
    photoFrame: 'bg-[#EED5CA]',
  },
  walnut: {
    id: 'walnut',
    label: 'Walnut Dark',
    swatch: '#463730',
    cardBg: 'bg-[#F3EEEB]',
    photoFrame: 'bg-[#463730]',
  },
};

/**
 * #1 Frosted Condensation Wipe-Away Glass
 * Attaches passive pointer/touch wiping to its parent frame without blocking clicks.
 */
export function FrostedCondensationGlass() {
  const { reducedMotion } = useStore();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
      ctx.globalCompositeOperation = 'source-over';
      const fog = ctx.createRadialGradient(
        canvas.width * 0.5,
        canvas.height * 0.5,
        Math.min(canvas.width, canvas.height) * 0.14,
        canvas.width * 0.5,
        canvas.height * 0.5,
        Math.max(canvas.width, canvas.height) * 0.72
      );
      fog.addColorStop(0, 'rgba(232, 245, 236, 0.04)');
      fog.addColorStop(1, 'rgba(223, 243, 227, 0.30)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    resize();

    const wipeAt = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const grad = ctx.createRadialGradient(x, y, 8, x, y, 76);
      grad.addColorStop(0, 'rgba(0,0,0,0.92)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const onMouseMove = (e) => wipeAt(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches?.[0]) wipeAt(e.touches[0].clientX, e.touches[0].clientY);
    };

    parent.addEventListener('mousemove', onMouseMove, { passive: true });
    parent.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', resize);

    return () => {
      parent.removeEventListener('mousemove', onMouseMove);
      parent.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 h-full w-full rounded-[28px]"
    />
  );
}

/**
 * #6 Volumetric Greenhouse God-Rays
 */
export function VolumetricGodRays({ className = '' }) {
  const { reducedMotion } = useStore();
  const { scrollYProgress } = useScroll();
  const rayX = useTransform(scrollYProgress, [0, 1], ['-6%', '12%']);
  const rayOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.55, 0.35, 0.5]);

  if (reducedMotion) return null;

  return (
    <motion.div
      aria-hidden
      style={{ x: rayX, opacity: rayOpacity }}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        style={{
          background:
            'linear-gradient(118deg, transparent 15%, rgba(254, 243, 199, 0.34) 26%, transparent 36%, rgba(254, 249, 195, 0.24) 48%, transparent 60%, rgba(255, 251, 235, 0.22) 72%, transparent 84%)',
        }}
        className="h-full w-full"
      />
    </motion.div>
  );
}

/**
 * #9 Sun-Reaching Variable Typography
 */
export function SunReachingText({ children, className = '' }) {
  const { reducedMotion } = useStore();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 0.6, 1], [14, 0, -10]);
  const tracking = useTransform(scrollYProgress, [0, 0.5, 1], ['-0.02em', '0em', '0.025em']);

  return (
    <motion.div
      ref={ref}
      style={reducedMotion ? undefined : { y, letterSpacing: tracking }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * #10 Self-Drawing Botanical Vine Dividers
 */
export function SelfDrawingVineDivider({ className = '' }) {
  const { reducedMotion } = useStore();

  return (
    <div className={`mx-auto my-4 flex max-w-5xl items-center justify-center px-6 ${className}`}>
      <svg viewBox="0 0 800 44" fill="none" className="h-9 w-full overflow-visible">
        <motion.path
          d="M 10 22 Q 140 6, 260 22 T 520 22 T 790 22"
          stroke="#4CAF50"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
          initial={reducedMotion ? undefined : { pathLength: 0, opacity: 0.2 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.25, ease: 'easeInOut' }}
        />
        {[
          { cx: 190, cy: 17, delay: 0.3 },
          { cx: 400, cy: 24, delay: 0.55 },
          { cx: 615, cy: 18, delay: 0.8 },
        ].map((bud, idx) => (
          <motion.g
            key={idx}
            initial={reducedMotion ? undefined : { scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: bud.delay }}
            style={{ transformOrigin: `${bud.cx}px ${bud.cy}px` }}
          >
            <path
              d={`M ${bud.cx} ${bud.cy} C ${bud.cx + 10} ${bud.cy - 14}, ${bud.cx + 22} ${bud.cy - 10}, ${bud.cx + 16} ${bud.cy + 2} Z`}
              fill="#2E7D32"
              fillOpacity="0.72"
            />
            <circle cx={bud.cx} cy={bud.cy} r="3" fill="#A5D6A7" />
          </motion.g>
        ))}
      </svg>
    </div>
  );
}

/**
 * #11 Live Nursery Dispatch Ribbon (Interactive Marquee)
 */
const DISPATCH_UPDATES = [
  { icon: Sprout, text: 'Fresh Greenhouse Batch Potted at 6:00 AM' },
  { icon: Leaf, text: 'Plastic-Free Coco-Husk & Kraft Sleeves' },
  { icon: Sparkles, text: '100% Live Arrival Root Guarantee' },
  { icon: Sprout, text: '21-Day Light & Humidity Acclimatization' },
  { icon: Leaf, text: 'Free Eco-Courier Delivery Over ₹999' },
];

export function LiveNurseryDispatchRibbon() {
  return (
    <div className="night-surface overflow-hidden border-y border-emerald-200/70 bg-mint/45 py-2.5 text-xs font-semibold text-forest backdrop-blur-sm">
      <div className="marquee-vine-track">
        {[...DISPATCH_UPDATES, ...DISPATCH_UPDATES].map((item, idx) => {
          const Icon = item.icon;
          return (
            <span key={idx} className="mx-6 inline-flex items-center gap-2 whitespace-nowrap">
              <Icon className="h-3.5 w-3.5 text-leaf" />
              <span>{item.text}</span>
              <span className="ml-6 text-emerald-400">•</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
