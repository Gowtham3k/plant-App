import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Leaf, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { TransitionLink } from '../context/PageTransitionContext';
import ProductCard from '../components/shop/ProductCard';
import {
  ScrollAtmosphereController,
  ScrollBloomStorySection,
} from '../components/animations/ScrollGardenChoreography';
import {
  SplitTextReveal,
  PinnedBotanicalZoomSection,
  HorizontalPlantShowcase,
  ScrollStatCounter,
} from '../components/animations/CinematicScrollModules';
import {
  FrostedCondensationGlass,
  VolumetricGodRays,
  SunReachingText,
  SelfDrawingVineDivider,
  LiveNurseryDispatchRibbon,
} from '../components/animations/BotanicalPhase2Effects';
import {
  ScrollScrubbedSeedToPlantStage,
  NurseryQualityMatrixSection,
  VerticalChapterHUD,
  ClosingSanctuaryReveal,
} from '../components/animations/AwwwardsWebGLStory';

gsap.registerPlugin(ScrollTrigger);

export default function ShopHomePage() {
  const { reducedMotion } = useStore();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [totalProducts, setTotalProducts] = useState(16);

  const heroRef = useRef(null);
  const categoryGridRef = useRef(null);
  const featuredGridRef = useRef(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroImgY = useTransform(heroScroll, [0, 1], [0, -65]);
  const heroImgScale = useTransform(heroScroll, [0, 1], [1, 1.09]);
  const heroTextY = useTransform(heroScroll, [0, 1], [0, 40]);

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get('/products', { params: { featured: 'true', limit: 8 } }),
    ])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.data.data || []);
        setFeatured(prodRes.data.data || []);
        if (prodRes.data.pagination?.total) {
          setTotalProducts(prodRes.data.pagination.total);
        }
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    if (reducedMotion || categories.length === 0 || !categoryGridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.category-wave-card',
        { y: 48, opacity: 0, rotateX: 8 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.7,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: categoryGridRef.current,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, categoryGridRef);

    return () => ctx.revert();
  }, [categories, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || featured.length === 0 || !featuredGridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        featuredGridRef.current,
        { y: 36, opacity: 0.45 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: featuredGridRef.current,
            start: 'top 85%',
            scrub: 0.5,
          },
        }
      );
    }, featuredGridRef);

    return () => ctx.revert();
  }, [featured, reducedMotion]);

  return (
    <div className="relative overflow-x-clip">
      <ScrollAtmosphereController />
      <VerticalChapterHUD />

      {/* Chapter 1: Greenhouse Glass Hero with Realistic Sunlight, Condensation Wipe & God-Rays */}
      <section id="chapter-hero" ref={heroRef} className="relative mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 lg:px-8">
        <div className="greenhouse-glass night-surface relative overflow-hidden rounded-[36px] border border-emerald-200/80 p-7 sm:p-12 shadow-xl">
          <VolumetricGodRays className="z-0" />
          {!reducedMotion && (
            <video
              autoPlay
              muted
              loop
              playsInline
              poster="https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=1200&q=80"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.1]"
            >
              <source
                src="https://assets.mixkit.co/videos/preview/mixkit-sunlight-through-the-green-leaves-of-a-tree-4219-large.mp4"
                type="video/mp4"
              />
            </video>
          )}

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-2">
            <motion.div style={reducedMotion ? undefined : { y: heroTextY }}>
              <span className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-1.5 text-xs font-bold text-forest">
                <Sparkles className="h-3.5 w-3.5 text-leaf" />
                Welcome to GreenBuddy Botanical Conservatory
              </span>

              <SunReachingText>
                <SplitTextReveal
                  as="h1"
                  text="Bring Nature Into Your Home."
                  className="mt-5 font-display text-4xl font-extrabold leading-tight text-forest sm:text-5xl lg:text-6xl"
                />
              </SunReachingText>

              <p className="mt-4 max-w-lg text-base text-slate-600 sm:text-lg">
                Walk through our living greenhouse shelves, inspect sunlight &amp; watering rhythms, and adopt thriving plants.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <TransitionLink
                  to="/plants"
                  transition="shopToCategory"
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-leaf"
                >
                  Walk Into the Nursery
                  <ArrowRight className="h-4 w-4" />
                </TransitionLink>
                <a
                  href="#categories"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-7 py-3.5 text-sm font-bold text-forest transition hover:bg-mint"
                >
                  Explore 12 Shelves
                </a>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-emerald-200/70 pt-6 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-leaf shrink-0" />
                  <span>Free Delivery ₹999+</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-leaf shrink-0" />
                  <span>Healthy Root Guarantee</span>
                </div>
                <div className="flex items-center gap-2">
                  <Leaf className="h-4 w-4 text-leaf shrink-0" />
                  <span>Eco-Safe Packaging</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              style={reducedMotion ? undefined : { y: heroImgY, scale: heroImgScale }}
              className="relative"
            >
              <div className="relative overflow-hidden rounded-[28px] shadow-2xl ring-4 ring-white">
                <FrostedCondensationGlass />
                <img
                  src="https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=1000&q=85"
                  alt="GreenBuddy Living Plant Showcase"
                  className="h-[380px] w-full object-cover sm:h-[440px]"
                />
              </div>
              <div className="wooden-nursery-shelf mx-4 h-3 rounded-b-xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Live Nursery Dispatch Ribbon (Interactive Marquee) */}
      <LiveNurseryDispatchRibbon />

      {/* Chapter 2: Awwwards WebGL Scroll-Scrubbed Seed -> Pot -> Sprout -> Foliage Stage */}
      <ScrollScrubbedSeedToPlantStage />

      {/* Scroll-Morphing Water Droplets -> Leaves -> Bloom */}
      <ScrollBloomStorySection />

      <SelfDrawingVineDivider />

      {/* Chapter 3: Botanical Data-Matrix Screening Protocol + Live Metrics */}
      <NurseryQualityMatrixSection
        productCount={totalProducts}
        categoryCount={categories.length || 12}
      />

      {/* Chapter 4: Botanical Nursery Counters */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ScrollStatCounter value={12400} suffix="+" label="Happy Plant Homes" />
          <ScrollStatCounter value={99.4} decimals={1} suffix="%" label="Root Survival Rate" />
          <ScrollStatCounter value={12} label="Nursery Collections" />
          <ScrollStatCounter value={21} suffix=" Days" label="Greenhouse Acclimatization" />
        </div>
      </section>

      {/* Chapter 4: Pinned Botanical Camera Zoom + Masked Images */}
      <PinnedBotanicalZoomSection />

      {/* Chapter 5: Horizontal Plant Collection Showcase */}
      <HorizontalPlantShowcase products={featured} />

      <SelfDrawingVineDivider />

      {/* Chapter 6: 12 Plant Categories on Wooden Nursery Shelves */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-leaf">
              Nursery Collections
            </p>
            <SplitTextReveal
              as="h2"
              text="Explore Plant Categories"
              className="mt-1 font-display text-3xl font-extrabold text-forest"
            />
          </div>
          <TransitionLink
            to="/plants"
            transition="shopToCategory"
            className="text-sm font-bold text-leaf hover:underline"
          >
            View All Plants →
          </TransitionLink>
        </div>

        <div ref={categoryGridRef} className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat._id}
              whileHover={{ y: -6 }}
              className="category-wave-card group relative overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm transition-all hover:shadow-[0_12px_30px_rgba(46,125,50,0.18)]"
            >
              {/* Swinging Wooden Nursery Tag */}
              <div
                aria-hidden
                className="pointer-events-none absolute right-3 top-0 z-20 origin-top transition-transform duration-500 group-hover:rotate-[-9deg]"
              >
                <div className="mx-auto h-3 w-0.5 bg-amber-900/60" />
                <div className="flex items-center gap-1 rounded-b-lg border border-amber-800/30 bg-[#E6C79C] px-2 py-1 text-[10px] font-extrabold tracking-wider text-amber-950 shadow">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-900/50" />
                  #{String(idx + 1).padStart(2, '0')}
                </div>
              </div>

              <TransitionLink
                to={`/plants?category=${encodeURIComponent(cat.name)}`}
                transition="shopToCategory"
                className="block"
              >
                <div className="relative h-44 overflow-hidden bg-mint/40">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {/* Diagonal Glass Specular Sheen */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest/75 via-transparent to-transparent" />
                  <h3 className="absolute bottom-3 left-4 right-4 font-display text-lg font-bold text-white">
                    {cat.name}
                  </h3>
                </div>
                <div className="p-4">
                  <p className="line-clamp-2 text-xs text-slate-600 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </TransitionLink>
            </motion.div>
          ))}
        </div>
        <div className="wooden-nursery-shelf mt-4 h-3.5 w-full rounded-full" />
      </section>

      {/* Chapter 7: Featured Nursery Shelf Specimens */}
      <section ref={featuredGridRef} className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-leaf">
              Customer Favorites
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-forest">
              Featured Living Specimens
            </h2>
          </div>
          <TransitionLink
            to="/plants"
            transition="shopToCategory"
            className="text-sm font-bold text-leaf hover:underline"
          >
            Shop Full Catalog →
          </TransitionLink>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((plant, idx) => (
            <ProductCard key={plant._id} product={plant} index={idx} />
          ))}
        </div>
        <div className="wooden-nursery-shelf mt-4 h-4 w-full rounded-full" />
      </section>

      {/* Chapter 6: Closing Dark Studio Sanctuary Reveal */}
      <ClosingSanctuaryReveal />
    </div>
  );
}
