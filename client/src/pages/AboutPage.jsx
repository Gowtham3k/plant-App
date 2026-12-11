import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sprout, Leaf, HeartHandshake, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TransitionLink } from '../context/PageTransitionContext';
import {
  SplitTextReveal,
  MaskedBotanicalImage,
  ScrollStatCounter,
} from '../components/animations/CinematicScrollModules';
import {
  VolumetricGodRays,
  SunReachingText,
  SelfDrawingVineDivider,
} from '../components/animations/BotanicalPhase2Effects';
import { FloatingLeavesLayer } from '../components/animations/BotanicalOverlayAnimations';

gsap.registerPlugin(ScrollTrigger);

const TIMELINE = [
  {
    year: '2019',
    title: 'First Rooftop Greenhouse',
    desc: 'Started cultivating heirloom indoor foliage and organic soil blends with zero synthetic pesticides.',
  },
  {
    year: '2021',
    title: 'Plastic-Free Eco Packaging',
    desc: 'Pioneered breathable coco-husk root wraps and recycled pulp sleeves for zero-shock plant delivery.',
  },
  {
    year: '2024',
    title: 'Horticulturist Acclimatization Lab',
    desc: 'Every specimen undergoes a 21-day light & humidity transition so it thrives immediately in your home.',
  },
  {
    year: '2026',
    title: 'GreenBuddy Digital Garden',
    desc: 'Launched our immersive botanical shopping world connecting 12,400+ plant lovers with living nature.',
  },
];

export default function AboutPage() {
  const { reducedMotion } = useStore();
  const timelineRef = useRef(null);
  const parallaxRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: parallaxRef,
    offset: ['start end', 'end start'],
  });
  const imgParallaxY = useTransform(scrollYProgress, [0, 1], [40, -50]);

  useEffect(() => {
    if (reducedMotion || !timelineRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-milestone',
        { x: -36, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          stagger: 0.16,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: timelineRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, timelineRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div className="relative overflow-hidden">
      <FloatingLeavesLayer count={4} />

      <section className="relative h-[58vh] min-h-[380px] w-full overflow-hidden bg-deepForest">
        <video
          autoPlay={!reducedMotion}
          muted
          loop
          playsInline
          poster="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1400&q=80"
          className="h-full w-full object-cover opacity-55"
        >
          <source
            src="https://assets.mixkit.co/videos/preview/mixkit-sunlight-through-the-green-leaves-of-a-tree-4219-large.mp4"
            type="video/mp4"
          />
        </video>
        <div className="absolute inset-0 bg-gradient-to-t from-deepForest via-deepForest/55 to-transparent" />
        <VolumetricGodRays />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-white">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs font-bold text-mint backdrop-blur">
            <Sprout className="h-4 w-4" />
            Our Botanical Nursery
          </span>
          <SunReachingText>
            <SplitTextReveal
              as="h1"
              text="Grown With Patience & Sunlight"
              className="mt-4 font-display text-4xl font-extrabold sm:text-5xl"
            />
          </SunReachingText>
          <p className="mt-3 max-w-xl text-sm text-emerald-100/90">
            At GreenBuddy, every leaf is nurtured in living compost before it arrives at your doorstep.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ScrollStatCounter value={12400} suffix="+" label="Happy Plant Homes" />
          <ScrollStatCounter value={99.2} decimals={1} suffix="%" label="Healthy Root Arrival" />
          <ScrollStatCounter value={12} label="Botanical Collections" />
          <ScrollStatCounter value={100} suffix="%" label="Plastic-Free Sleeves" />
        </div>
      </section>

      <section ref={parallaxRef} className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-leaf">
              <HeartHandshake className="h-4 w-4" />
              Sustainable Craft
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-forest">
              From Our Glasshouse to Your Living Room
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Our horticulturists inspect root density, soil microbiome health, and leaf vibrancy on every single plant before dispatch.
            </p>
            <TransitionLink
              to="/contact"
              transition="aboutToContact"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-xs font-bold text-white hover:bg-leaf"
            >
              Visit or Contact Our Nursery
              <ArrowRight className="h-4 w-4" />
            </TransitionLink>
          </div>

          <motion.div
            style={reducedMotion ? undefined : { y: imgParallaxY }}
            className="grid grid-cols-2 gap-4"
          >
            <MaskedBotanicalImage
              src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=700&q=80"
              alt="Nursery care"
              mask="leaf"
              className="h-56 shadow-lg"
            />
            <MaskedBotanicalImage
              src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=700&q=80"
              alt="Lush leaves"
              mask="circle"
              className="h-56 shadow-lg mt-8"
            />
          </motion.div>
        </div>
      </section>

      <SelfDrawingVineDivider />

      <section ref={timelineRef} className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <h2 className="mb-8 text-center font-display text-3xl font-extrabold text-forest">
          Nursery Journey Timeline
        </h2>
        <div className="space-y-4">
          {TIMELINE.map((item) => (
            <div
              key={item.year}
              className="about-milestone night-surface flex items-start gap-4 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest font-display text-sm font-bold text-mint">
                {item.year}
              </div>
              <div>
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-forest">
                  <Leaf className="h-4 w-4 text-leaf" />
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
