import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lottie from 'lottie-react';
import { useStore } from '../../context/StoreContext';
import { usePageTransition } from '../../context/PageTransitionContext';
import botanicalLottie from '../../assets/botanical-lottie.json';

gsap.registerPlugin(ScrollTrigger);

/**
 * 10. Letter-by-letter text reveal triggered on scroll.
 */
export function SplitTextReveal({ text, className = '', as = 'h2' }) {
  const { reducedMotion } = useStore();
  const containerRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.split-char',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.022,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [text, reducedMotion]);

  const Tag = as;
  return (
    <Tag ref={containerRef} className={className} aria-label={text}>
      {String(text)
        .split('')
        .map((ch, i) => (
          <span key={i} className="split-char inline-block whitespace-pre">
            {ch}
          </span>
        ))}
    </Tag>
  );
}

/**
 * 11. Images revealing with circular or leaf-shaped clip-path masks on scroll.
 */
export function MaskedBotanicalImage({ src, alt, mask = 'leaf', className = '' }) {
  const { reducedMotion } = useStore();
  const wrapRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !wrapRef.current) return;
    const startClip =
      mask === 'circle'
        ? 'circle(0% at 50% 50%)'
        : 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)';
    const endClip =
      mask === 'circle'
        ? 'circle(75% at 50% 50%)'
        : 'polygon(0% 18%, 82% 0%, 100% 82%, 18% 100%)';

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrapRef.current,
        { clipPath: startClip, scale: 1.08 },
        {
          clipPath: endClip,
          scale: 1,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top 85%',
            once: true,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, [mask, reducedMotion]);

  return (
    <div
      ref={wrapRef}
      style={
        reducedMotion
          ? undefined
          : {
              borderRadius: mask === 'circle' ? '9999px' : '48px 8px 48px 8px',
            }
      }
      className={`overflow-hidden ${className}`}
    >
      <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
    </div>
  );
}

/**
 * 15. Animated statistics counter triggered by GSAP ScrollTrigger.
 */
export function ScrollStatCounter({ value, suffix = '', decimals = 0, label }) {
  const { reducedMotion } = useStore();
  const ref = useRef(null);
  const [display, setDisplay] = useState(reducedMotion ? value : 0);

  useEffect(() => {
    if (reducedMotion || !ref.current) {
      setDisplay(value);
      return;
    }

    const obj = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        val: value,
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: ref.current,
          start: 'top 90%',
          once: true,
        },
        onUpdate: () => {
          setDisplay(decimals > 0 ? obj.val.toFixed(decimals) : Math.round(obj.val));
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [value, decimals, reducedMotion]);

  return (
    <div ref={ref} className="rounded-3xl border border-emerald-100 bg-white/90 p-5 text-center shadow-sm">
      <div className="font-display text-3xl font-extrabold text-forest">
        {display}
        {suffix}
      </div>
      <div className="mt-1 text-xs font-semibold text-slate-600">{label}</div>
    </div>
  );
}

/**
 * 7. Water droplets rolling along leaf veins on scroll.
 */
export function WaterDropletsOnLeaf() {
  const { reducedMotion } = useStore();
  const boxRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !boxRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to('.rolling-drop', {
        x: 110,
        y: 52,
        scale: 0.7,
        opacity: 0.25,
        stagger: 0.35,
        repeat: -1,
        duration: 2.2,
        ease: 'power1.in',
      });
    }, boxRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={boxRef}
      className="relative flex items-center justify-center rounded-3xl border border-emerald-100 bg-gradient-to-br from-mint/70 to-white p-6 shadow-sm overflow-hidden"
    >
      <svg width="240" height="140" viewBox="0 0 240 140" fill="none">
        <path
          d="M25 25C85 15 170 42 215 110C140 120 65 95 25 25Z"
          fill="#2E7D32"
        />
        <path
          d="M28 28C85 52 150 75 212 108"
          stroke="#A5D6A7"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle className="rolling-drop" cx="55" cy="40" r="6" fill="#4FC3F7" />
        <circle className="rolling-drop" cx="85" cy="54" r="4.5" fill="#81D4FA" />
      </svg>
      <div className="ml-4 hidden sm:block">
        <p className="text-xs font-bold uppercase tracking-wider text-leaf">Hydration Physics</p>
        <p className="mt-1 font-display text-lg font-bold text-forest">
          Fresh Morning Dew Delivery
        </p>
        <p className="mt-1 text-xs text-slate-600">
          Every specimen ships with moisture-lock root wraps.
        </p>
      </div>
    </div>
  );
}

/**
 * 2, 5, 12. Pinned GSAP ScrollTrigger section with botanical camera zoom & falling tree leaves.
 */
export function PinnedBotanicalZoomSection() {
  const { reducedMotion } = useStore();
  const pinWrapRef = useRef(null);
  const zoomFrameRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !pinWrapRef.current || !zoomFrameRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinWrapRef.current,
          start: 'top 80%',
          end: 'bottom 25%',
          scrub: 0.6,
        },
      });

      tl.fromTo(
        zoomFrameRef.current,
        { scale: 0.94, filter: 'brightness(0.95)' },
        { scale: 1.02, filter: 'brightness(1.04)', ease: 'none' }
      );
    }, pinWrapRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={pinWrapRef} className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div
        ref={zoomFrameRef}
        className="relative overflow-hidden rounded-[36px] border border-emerald-200 bg-deepForest text-white shadow-2xl"
      >
        {/* Falling Tree Leaves Layer */}
        {!reducedMotion && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {[15, 35, 55, 75, 88].map((leftPct, i) => (
              <svg
                key={i}
                width="20"
                height="20"
                viewBox="0 0 24 24"
                style={{ left: `${leftPct}%` }}
                className="canopy-falling-leaf absolute top-0"
              >
                <path
                  d="M19 3C11 3 5 9 5 17c0 1.2.2 2.3.5 3.3 1 .3 2.1.5 3.3.5 8 0 12.2-6 12.2-14 0-1.4-.3-2.7-2-3.8z"
                  fill="#A5D6A7"
                />
              </svg>
            ))}
          </div>
        )}

        <div className="grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-2">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-mint">
              <Lottie
                animationData={botanicalLottie}
                loop={!reducedMotion}
                style={{ width: 24, height: 24 }}
              />
              Botanical Camera Zoom
            </div>
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
              Step Deeper Into Living Canopy Light
            </h2>
            <p className="mt-3 text-sm text-emerald-100/85 leading-relaxed">
              From sunlit window corners to lush terrace corners, every GreenBuddy plant is acclimatized over 21 days so it adapts gracefully to your home.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <MaskedBotanicalImage
              src="https://images.unsplash.com/photo-1597055181300-e3633a917c9c?auto=format&fit=crop&w=700&q=80"
              alt="Indoor foliage"
              mask="leaf"
              className="h-48 shadow-lg"
            />
            <MaskedBotanicalImage
              src="https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=80"
              alt="Blooming rose"
              mask="circle"
              className="h-48 shadow-lg"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * 9. Horizontal plant collection showcase driven by GSAP ScrollTrigger.
 */
export function HorizontalPlantShowcase({ products = [] }) {
  const { reducedMotion } = useStore();
  const { navigateWithTransition } = usePageTransition();
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const [focusIdx, setFocusIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion || products.length === 0 || !wrapRef.current || !trackRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(trackRef.current, {
        xPercent: -24,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top 80%',
          end: 'bottom 20%',
          scrub: 0.7,
          onUpdate: (self) => {
            const idx = Math.min(
              products.length - 1,
              Math.max(0, Math.round(self.progress * (products.length - 1)))
            );
            setFocusIdx(idx);
          },
        },
      });
    }, wrapRef);

    return () => ctx.revert();
  }, [products, reducedMotion]);

  if (products.length === 0) return null;

  return (
    <section ref={wrapRef} className="overflow-hidden py-10">
      <div className="mx-auto mb-5 max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-widest text-leaf">
          Scroll-Driven Gallery
        </p>
        <h2 className="font-display text-2xl font-extrabold text-forest sm:text-3xl">
          Horizontal Greenhouse Promenade
        </h2>
      </div>

      <div ref={trackRef} className="flex items-center gap-5 px-4 sm:px-8 py-3 w-max">
        {products.map((p, idx) => {
          const isFocused = reducedMotion || Math.abs(idx - focusIdx) <= 1;
          return (
            <motion.button
              key={p._id}
              type="button"
              onMouseEnter={() => setFocusIdx(idx)}
              animate={
                reducedMotion
                  ? undefined
                  : {
                      scale: idx === focusIdx ? 1.06 : isFocused ? 0.99 : 0.93,
                      opacity: isFocused ? 1 : 0.76,
                    }
              }
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
              whileHover={{ y: -6, scale: 1.04 }}
              onClick={() =>
                navigateWithTransition(`/plants/${p._id}`, 'productExpand', {
                  productImage: p.images?.[0] || '',
                })
              }
              className="w-64 shrink-0 overflow-hidden rounded-3xl border border-emerald-100 bg-white text-left shadow-sm hover:shadow-xl transition"
            >
              <img
                src={p.images?.[0]}
                alt={p.name}
                loading="lazy"
                className="h-44 w-full object-cover"
              />
              <div className="p-4">
                <p className="text-[11px] font-bold text-leaf">{p.category}</p>
                <p className="mt-1 truncate font-display text-sm font-bold text-forest">{p.name}</p>
                <p className="mt-1 text-sm font-extrabold text-forest">₹{p.price}</p>
              </div>
            </motion.button>
          );
        })}
      </div>
      <div className="wooden-nursery-shelf mx-auto mt-3 h-3 max-w-7xl rounded-full px-4 sm:px-6 lg:px-8" />
    </section>
  );
}
