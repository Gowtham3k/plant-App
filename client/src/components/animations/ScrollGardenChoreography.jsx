import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sun, Droplets, Flower2, Sprout } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

gsap.registerPlugin(ScrollTrigger);

/**
 * Dynamic ambient lighting & side vine tracking scroll position cleanly.
 */
export function ScrollAtmosphereController() {
  const { reducedMotion } = useStore();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const bgGradient = useTransform(
    smoothProgress,
    [0, 0.35, 0.7, 1],
    [
      'linear-gradient(180deg, #FAFDF7 0%, #EFF6EF 100%)',
      'linear-gradient(180deg, #EFF6EF 0%, #E7F2E8 100%)',
      'linear-gradient(180deg, #F3F7EE 0%, #F5EFE4 100%)',
      'linear-gradient(180deg, #F5EFE4 0%, #ECF3EB 100%)',
    ]
  );

  const sunX = useTransform(smoothProgress, [0, 1], ['78%', '18%']);
  const sunY = useTransform(smoothProgress, [0, 0.5, 1], ['-10%', '22%', '62%']);
  const vineScaleY = useTransform(smoothProgress, [0, 1], [0.05, 1]);

  const [chapterLabel, setChapterLabel] = useState('Morning Dew');

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      if (v < 0.25) setChapterLabel('Morning Dew');
      else if (v < 0.55) setChapterLabel('Garden Pathway');
      else if (v < 0.82) setChapterLabel('Cedar Shelves');
      else setChapterLabel('Golden Hour');
    });
    return () => unsub();
  }, [scrollYProgress]);

  if (reducedMotion) return null;

  return (
    <>
      <motion.div
        aria-hidden
        style={{ left: sunX, top: sunY }}
        className="pointer-events-none fixed -z-10 h-[440px] w-[440px] -translate-x-1/2 rounded-full opacity-55 blur-3xl"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,235,163,0.55) 0%, rgba(165,214,167,0.18) 55%, transparent 75%)',
          }}
        />
      </motion.div>

      <div className="pointer-events-none fixed left-3 top-24 bottom-12 z-30 hidden xl:flex flex-col items-center">
        <div className="relative h-full w-1 rounded-full bg-emerald-200/60 overflow-hidden">
          <motion.div
            style={{ scaleY: vineScaleY, transformOrigin: 'top' }}
            className="h-full w-full rounded-full bg-gradient-to-b from-forest via-leaf to-amber-500"
          />
        </div>
        <span className="mt-2 rounded-full bg-forest px-2.5 py-1 text-[10px] font-bold text-mint shadow whitespace-nowrap">
          {chapterLabel}
        </span>
      </div>
    </>
  );
}

const GARDEN_CHAPTERS = [
  {
    icon: Sprout,
    title: '1. Morning Glasshouse Entrance',
    desc: 'Step through warm morning light filtering across lush ferns and palms at the nursery threshold.',
    image: '/images/garden-entrance.jpg',
    caption: 'Conservatory Gate · 7:30 AM Morning Light',
  },
  {
    icon: Droplets,
    title: '2. Dew-Kissed Garden Pathway',
    desc: 'Follow stone garden paths lined with blooming roses, jasmine vines, and fresh morning dew.',
    image: '/images/garden-pathway.jpg',
    caption: 'Rose & Jasmine Walk · Natural Dewdrops',
  },
  {
    icon: Flower2,
    title: '3. Cedar Nursery Shelves',
    desc: 'Browse acclimated indoor foliage in handcrafted terracotta and matte ceramic planters.',
    image: '/images/conservatory-interior.jpg',
    caption: 'Main Greenhouse · Acclimated Specimens',
  },
  {
    icon: Sun,
    title: '4. Ready for Your Home',
    desc: 'Every specimen ships with moisture-lock coco-husk wraps so it arrives vibrant and healthy.',
    image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=1000&q=85',
    caption: 'Curated Monstera & Indoor Foliage',
  },
];

/**
 * Photorealistic 4-Chapter Botanical Walkthrough driven by Scroll position.
 */
export function ScrollBloomStorySection() {
  const { reducedMotion } = useStore();
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [activePhase, setActivePhase] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const photoScale = useTransform(scrollYProgress, [0.1, 0.9], [1, 1.1]);

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      if (v < 0.34) setActivePhase(0);
      else if (v < 0.5) setActivePhase(1);
      else if (v < 0.66) setActivePhase(2);
      else setActivePhase(3);
    });
    return () => unsub();
  }, [scrollYProgress]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !stageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        stageRef.current,
        { y: 30, opacity: 0.85 },
        {
          y: 0,
          opacity: 1,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            end: 'top 30%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const activeChapter = GARDEN_CHAPTERS[activePhase];

  return (
    <section ref={sectionRef} className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div
        ref={stageRef}
        className="relative overflow-hidden rounded-[36px] border border-emerald-200/70 bg-forest p-6 sm:p-10 text-white shadow-2xl"
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-mint">
              Virtual Nursery Walkthrough
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
              Walk Through Our Living Conservatory
            </h2>
          </div>
          <span className="rounded-full border border-softMint/40 bg-white/10 px-4 py-1.5 text-xs font-bold text-mint">
            Stop {activePhase + 1} of 4
          </span>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-2">
          {/* Photorealistic Crossfading & Zooming Botanical Scene */}
          <div className="relative h-80 sm:h-96 overflow-hidden rounded-3xl border border-white/15 bg-black shadow-inner">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeChapter.image}
                src={activeChapter.image}
                alt={activeChapter.title}
                style={reducedMotion ? undefined : { scale: photoScale }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55 }}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-mint">
              <span className="font-semibold">{activeChapter.caption}</span>
              <span className="rounded-full bg-black/50 px-3 py-1 text-[11px] backdrop-blur">
                Scroll or tap a stop
              </span>
            </div>
          </div>

          {/* Interactive 4-Stop Garden Tour */}
          <div className="space-y-3">
            {GARDEN_CHAPTERS.map((p, idx) => {
              const Icon = p.icon;
              const isCurrent = activePhase === idx;
              return (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => setActivePhase(idx)}
                  className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-300 ${
                    isCurrent
                      ? 'border-softMint bg-white/15 shadow-lg scale-[1.01]'
                      : 'border-white/10 bg-white/5 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`rounded-xl p-2.5 ${
                      isCurrent ? 'bg-softMint text-forest' : 'bg-white/10 text-mint'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{p.title}</h3>
                    <p className="mt-1 text-xs text-emerald-100/85">{p.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
