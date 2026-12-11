import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowRight, LogIn, UserPlus, Volume2, VolumeX } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { usePageTransition } from '../context/PageTransitionContext';
import GreenBuddyLogo from '../components/brand/GreenBuddyLogo';
import {
  ScrambleDecodeHeading,
  WebGLFoundationRootsStage,
} from '../components/animations/AwwwardsWebGLStory';

const SUNLIGHT_MOTES = [
  { id: 1, left: '18%', top: '28%', size: 5, dur: 9 },
  { id: 2, left: '38%', top: '64%', size: 4, dur: 12 },
  { id: 3, left: '62%', top: '24%', size: 6, dur: 10 },
  { id: 4, left: '78%', top: '55%', size: 4, dur: 13 },
  { id: 5, left: '49%', top: '42%', size: 5, dur: 11 },
];

export default function GardenOpeningPage() {
  const { reducedMotion, audioEnabled, toggleAudio } = useStore();
  const { navigateWithTransition } = usePageTransition();

  const [entering, setEntering] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [glintPos, setGlintPos] = useState(42);
  const [ctaOffset, setCtaOffset] = useState({ x: 0, y: 0 });

  const entranceImgRef = useRef(null);
  const interiorImgRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const leftFoliageRef = useRef(null);
  const rightFoliageRef = useRef(null);
  const mistRef = useRef(null);
  const cardRef = useRef(null);
  const ctaRef = useRef(null);

  const handleMouseMove = (e) => {
    if (reducedMotion || entering) return;
    if (typeof window !== 'undefined' && !window.matchMedia?.('(pointer: fine)').matches) return;
    const xRatio = e.clientX / window.innerWidth;
    const yRatio = e.clientY / window.innerHeight;
    setParallax({ x: (xRatio - 0.5) * -22, y: (yRatio - 0.5) * -14 });
    setGlintPos(Math.round(15 + xRatio * 70));
  };

  const handleCtaMove = (e) => {
    if (reducedMotion || entering || !ctaRef.current) return;
    const rect = ctaRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
    setCtaOffset({ x: Math.max(-14, Math.min(14, dx)), y: Math.max(-10, Math.min(10, dy)) });
  };

  const enterConservatory = (destination = '/auth?mode=login') => {
    if (entering) return;
    setEntering(true);

    const transitionStyle = destination.startsWith('/auth') ? 'loginToDashboard' : 'homeToShop';

    if (reducedMotion) {
      navigateWithTransition(destination, transitionStyle);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => navigateWithTransition(destination, transitionStyle),
    });

    // 1. Card fades & foreground DSLR foliage sweeps clear outward
    tl.to(cardRef.current, { opacity: 0, y: -16, scale: 0.96, duration: 0.4, ease: 'power2.in' }, 0)
      .to(
        leftFoliageRef.current,
        { x: '-115%', rotate: -14, opacity: 0, duration: 0.95, ease: 'power3.inOut' },
        0.04
      )
      .to(
        rightFoliageRef.current,
        { x: '115%', rotate: 14, opacity: 0, duration: 0.95, ease: 'power3.inOut' },
        0.04
      )
      // 2. Wrought-iron & glass conservatory double doors swing open outward in 3D perspective
      .to(
        leftDoorRef.current,
        { rotateY: 82, x: '-22%', opacity: 0.15, duration: 1.05, ease: 'power3.inOut' },
        0.08
      )
      .to(
        rightDoorRef.current,
        { rotateY: -82, x: '22%', opacity: 0.15, duration: 1.05, ease: 'power3.inOut' },
        0.08
      )
      // 3. Soft morning mist parts and clears
      .to(mistRef.current, { opacity: 0, scale: 1.25, duration: 1.1, ease: 'power2.out' }, 0.15)
      // 4. Camera walks forward through the garden entrance into the sunlit conservatory interior
      .to(
        entranceImgRef.current,
        { scale: 1.42, opacity: 0, duration: 1.2, ease: 'power2.inOut' },
        0.18
      )
      .fromTo(
        interiorImgRef.current,
        { scale: 1.06, opacity: 0 },
        { scale: 1.16, opacity: 1, duration: 1.1, ease: 'power2.out' },
        0.42
      );
  };

  useEffect(() => {
    const onWheel = (e) => {
      if (e.deltaY > 35) enterConservatory('/auth?mode=login');
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  });

  return (
    <div
      onMouseMove={handleMouseMove}
      style={{ perspective: '1400px' }}
      className="relative h-screen w-screen overflow-hidden bg-deepForest text-white"
    >
      {/* Destination Interior Revealed as You Walk Through the Glass Doors */}
      <img
        ref={interiorImgRef}
        src="/images/conservatory-interior.jpg"
        alt="GreenBuddy Nursery Conservatory Interior"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0"
      />

      {/* Photorealistic Botanical Glasshouse Entrance */}
      <motion.img
        ref={entranceImgRef}
        src="/images/garden-entrance.jpg"
        alt="GreenBuddy Botanical Glasshouse Entrance"
        animate={
          reducedMotion || entering
            ? undefined
            : { x: parallax.x, y: parallax.y, scale: 1.06 }
        }
        transition={{ type: 'spring', stiffness: 45, damping: 20 }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-105"
      />

      {/* Subtle Wrought-Iron & Glass Conservatory Double Doors + Morning Condensation Sunbeam Glint */}
      <div className="pointer-events-none absolute inset-0 z-10 flex">
        <div
          ref={leftDoorRef}
          style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
          className="relative h-full w-1/2 overflow-hidden border-r border-white/25 bg-gradient-to-r from-black/35 via-white/5 to-white/10 backdrop-blur-[1px]"
        >
          <div className="m-6 sm:m-10 h-[calc(100%-3rem)] sm:h-[calc(100%-5rem)] rounded-tl-[120px] border border-white/20" />
          <div
            aria-hidden
            style={{
              background: `linear-gradient(112deg, transparent ${glintPos - 14}%, rgba(255,248,220,0.22) ${glintPos}%, rgba(255,255,255,0.3) ${glintPos + 2}%, transparent ${glintPos + 16}%)`,
            }}
            className="absolute inset-0 transition-all duration-150"
          />
        </div>
        <div
          ref={rightDoorRef}
          style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
          className="relative h-full w-1/2 overflow-hidden border-l border-white/25 bg-gradient-to-l from-black/35 via-white/5 to-white/10 backdrop-blur-[1px]"
        >
          <div className="m-6 sm:m-10 h-[calc(100%-3rem)] sm:h-[calc(100%-5rem)] rounded-tr-[120px] border border-white/20" />
          <div
            aria-hidden
            style={{
              background: `linear-gradient(112deg, transparent ${glintPos - 10}%, rgba(255,248,220,0.18) ${glintPos + 4}%, rgba(255,255,255,0.26) ${glintPos + 6}%, transparent ${glintPos + 20}%)`,
            }}
            className="absolute inset-0 transition-all duration-150"
          />
        </div>
      </div>

      {/* DSLR Foreground Rack-Focus Framing Leaves (Softly Blurred) */}
      <motion.div
        ref={leftFoliageRef}
        aria-hidden
        animate={reducedMotion || entering ? undefined : { rotate: [-1.5, 2, -1.5], y: [0, 8, 0] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-10 -left-12 z-[15] hidden sm:block h-80 w-72 blur-[4px] opacity-85"
      >
        <svg viewBox="0 0 260 280" className="h-full w-full fill-emerald-950/85">
          <path d="M12 275 C32 185, 86 112, 198 32 C175 110, 128 185, 42 275 Z" />
          <path d="M4 235 C12 142, 48 64, 134 10 C122 86, 86 164, 24 248 Z" fill="#1b4332" opacity="0.88" />
          <path d="M52 275 C94 218, 166 172, 246 135 C208 205, 142 252, 74 275 Z" fill="#2d6a4f" opacity="0.78" />
        </svg>
      </motion.div>
      <motion.div
        ref={rightFoliageRef}
        aria-hidden
        animate={reducedMotion || entering ? undefined : { rotate: [1.5, -2.2, 1.5], y: [0, -7, 0] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-10 -right-12 z-[15] hidden sm:block h-80 w-72 blur-[4px] opacity-85"
      >
        <svg viewBox="0 0 260 280" className="h-full w-full fill-emerald-950/85">
          <path d="M248 275 C228 185, 174 112, 62 32 C85 110, 132 185, 218 275 Z" />
          <path d="M256 235 C248 142, 212 64, 126 10 C138 86, 174 164, 236 248 Z" fill="#1b4332" opacity="0.88" />
          <path d="M208 275 C166 218, 94 172, 14 135 C52 205, 118 252, 186 275 Z" fill="#2d6a4f" opacity="0.78" />
        </svg>
      </motion.div>

      {/* Optional Ambient Garden Soundscape Toggle */}
      <button
        type="button"
        onClick={toggleAudio}
        className="fixed right-5 top-5 z-30 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-4 py-2 text-xs font-semibold text-mint backdrop-blur-md transition hover:bg-black/65 hover:border-softMint/50"
      >
        {audioEnabled ? <Volume2 className="h-3.5 w-3.5 text-amber-200" /> : <VolumeX className="h-3.5 w-3.5 text-mint/80" />}
        Garden Audio ({audioEnabled ? 'On' : 'Off'})
      </button>

      {/* 3D Living Botanical Root Fibers & Luminous Spores Stage */}
      <WebGLFoundationRootsStage className="z-[5] opacity-75" />

      {/* Warm Morning Sunlight & Soft Garden Mist */}
      <div
        ref={mistRef}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-56 bg-gradient-to-t from-cream/35 via-mint/10 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/65 via-black/20 to-black/35"
      />

      {/* Floating Sunlit Dust Motes */}
      {!reducedMotion &&
        SUNLIGHT_MOTES.map((m) => (
          <motion.div
            key={m.id}
            style={{ left: m.left, top: m.top, width: m.size, height: m.size }}
            animate={{ y: [0, -24, 0], opacity: [0.2, 0.85, 0.2] }}
            transition={{ duration: m.dur, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute z-10 rounded-full bg-amber-100 blur-[0.5px] shadow-[0_0_10px_rgba(255,245,180,0.9)]"
          />
        ))}

      {/* Conservatory Entry Card */}
      <div className="relative z-20 flex h-full flex-col items-center justify-center px-5 text-center">
        <motion.div
          ref={cardRef}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
          className="max-w-xl rounded-[32px] border border-white/30 bg-black/40 p-8 sm:p-11 shadow-2xl backdrop-blur-md"
        >
          <div className="mx-auto mb-4 flex justify-center">
            <GreenBuddyLogo className="h-14 w-14 shadow-xl" />
          </div>

          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-mint/90">
            Botanical Conservatory &amp; Nursery
          </p>

          <ScrambleDecodeHeading
            as="h1"
            text="GreenBuddy"
            className="mt-3 font-display text-5xl font-bold tracking-tight text-white sm:text-6xl"
          />

          <p className="mt-2 font-display text-lg italic text-mint sm:text-xl">
            &ldquo;Bring Nature Home.&rdquo;
          </p>

          <p className="mx-auto mt-4 max-w-md text-sm text-emerald-50/85 leading-relaxed">
            Open the glasshouse doors and walk through our sunlit conservatory to discover living indoor plants, blooming roses, and handcrafted planters.
          </p>

          <motion.button
            ref={ctaRef}
            type="button"
            data-cursor-label="OPEN"
            onMouseMove={handleCtaMove}
            onMouseLeave={() => setCtaOffset({ x: 0, y: 0 })}
            animate={{ x: ctaOffset.x, y: ctaOffset.y }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            whileHover={{ scale: 1.04, boxShadow: '0 0 34px rgba(251, 191, 36, 0.35)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => enterConservatory('/auth?mode=login')}
            className="mt-7 inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-forest px-10 py-4 text-sm font-bold text-white shadow-xl ring-1 ring-amber-200/50 transition hover:bg-leaf"
          >
            <span>{entering ? 'Opening...' : 'Open'}</span>
            <ArrowRight className="h-4 w-4" />
          </motion.button>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-white/15 pt-5 text-xs">
            <button
              type="button"
              onClick={() => navigateWithTransition('/auth?mode=login', 'loginToDashboard')}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 font-semibold text-white hover:bg-white/25 transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              Customer Login
            </button>
            <button
              type="button"
              onClick={() => navigateWithTransition('/auth?mode=register', 'loginToDashboard')}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 font-semibold text-white hover:bg-white/15 transition"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Create Account
            </button>
          </div>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => navigateWithTransition('/privacy-policy', 'homeToShop')}
              className="text-[11px] text-mint/75 underline hover:text-white transition"
            >
              Privacy Policy
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
