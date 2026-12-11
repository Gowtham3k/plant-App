import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { TransitionLink } from '../../context/PageTransitionContext';

gsap.registerPlugin(ScrollTrigger);

class StoryWebGLGuard extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback || null;
    return this.props.children;
  }
}

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·+🌿';

/**
 * Scramble-Decode Display Heading triggered cleanly on viewport entrance.
 */
export function ScrambleDecodeHeading({ text, as = 'h2', className = '' }) {
  const { reducedMotion } = useStore();
  const [rendered, setRendered] = useState(text);
  const hostRef = useRef(null);
  const doneRef = useRef(false);

  useEffect(() => {
    setRendered(text);
    doneRef.current = false;
  }, [text]);

  useEffect(() => {
    if (reducedMotion || !hostRef.current || doneRef.current) return;
    let rafTimer;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || doneRef.current) return;
        doneRef.current = true;
        let frame = 0;
        const totalFrames = 18;
        rafTimer = setInterval(() => {
          frame += 1;
          const lockCount = Math.floor((frame / totalFrames) * text.length);
          const next = text
            .split('')
            .map((ch, idx) => {
              if (ch === ' ' || ch === '.' || idx < lockCount) return ch;
              return SCRAMBLE_GLYPHS[Math.floor(Math.random() * (SCRAMBLE_GLYPHS.length - 1))];
            })
            .join('');
          setRendered(next);
          if (frame >= totalFrames) {
            setRendered(text);
            clearInterval(rafTimer);
          }
        }, 32);
      },
      { threshold: 0.35 }
    );
    observer.observe(hostRef.current);
    return () => {
      observer.disconnect();
      clearInterval(rafTimer);
    };
  }, [text, reducedMotion]);

  const Tag = as;
  return (
    <Tag ref={hostRef} className={className} aria-label={text}>
      {rendered}
    </Tag>
  );
}

/**
 * Chapter 01 — 3D Glowing Botanical Root Fibers & Spore Field
 */
function RootFibersScene() {
  const groupRef = useRef();
  const pointerRef = useRef({ x: 0, y: 0 });

  const { sporePositions, tubeGeometries } = useMemo(() => {
    const count = 110;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = (Math.random() - 0.5) * 9;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 6;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }

    const curves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.6, -2.2, -0.4),
        new THREE.Vector3(-1.1, -0.6, 0.2),
        new THREE.Vector3(-0.2, 0.9, -0.2),
        new THREE.Vector3(0.4, 2.3, 0.3),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.4, -2.3, -0.5),
        new THREE.Vector3(1.0, -0.7, 0.3),
        new THREE.Vector3(0.1, 0.7, 0.1),
        new THREE.Vector3(-0.5, 2.4, -0.3),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.1, -2.5, 0.2),
        new THREE.Vector3(-0.4, -0.4, -0.2),
        new THREE.Vector3(0.6, 1.1, 0.3),
        new THREE.Vector3(0.0, 2.6, 0.0),
      ]),
    ];

    const geos = curves.map((c) => new THREE.TubeGeometry(c, 36, 0.022, 8, false));
    return { sporePositions: arr, tubeGeometries: geos };
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 0.45;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      tubeGeometries.forEach((g) => g.dispose());
    };
  }, [tubeGeometries]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y += (pointerRef.current.x - groupRef.current.rotation.y) * 0.04;
    groupRef.current.rotation.x += (-pointerRef.current.y - groupRef.current.rotation.x) * 0.04;
    groupRef.current.position.y = Math.sin(t * 0.6) * 0.08;
  });

  return (
    <group ref={groupRef}>
      {tubeGeometries.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial
            color={i === 2 ? '#FBBF24' : '#34D399'}
            emissive={i === 2 ? '#D97706' : '#059669'}
            emissiveIntensity={0.85}
            transparent
            opacity={0.75}
          />
        </mesh>
      ))}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={sporePositions.length / 3}
            array={sporePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.055} color="#A7F3D0" transparent opacity={0.85} sizeAttenuation />
      </points>
    </group>
  );
}

export function WebGLFoundationRootsStage({ className = '' }) {
  const { reducedMotion } = useStore();
  if (reducedMotion) return null;

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <StoryWebGLGuard>
        <Canvas camera={{ position: [0, 0, 4.4], fov: 50 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.45} />
          <pointLight position={[2, 2, 3]} intensity={1.8} color="#34D399" />
          <pointLight position={[-2, -2, 2]} intensity={1.2} color="#FBBF24" />
          <RootFibersScene />
        </Canvas>
      </StoryWebGLGuard>
    </div>
  );
}

/**
 * Chapter 02 — Continuous Scroll-Scrubbed 3D Seed -> Pot -> Sprout -> Foliage Stage
 */
function ScrubbedSeedPlantScene({ progressRef }) {
  const rootRef = useRef();
  const seedsRef = useRef();
  const stemRef = useRef();
  const crownRef = useRef();

  const sporePositions = useMemo(() => {
    const arr = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i += 1) {
      arr[i * 3] = (Math.random() - 0.5) * 4.2;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 3.6;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const p = progressRef.current; // 0 -> 1
    const t = clock.getElapsedTime();

    if (rootRef.current) {
      rootRef.current.rotation.y = t * 0.25 + p * Math.PI * 1.3;
    }
    if (seedsRef.current) {
      const seedFade = Math.max(0, 1 - Math.max(0, p - 0.25) * 3);
      seedsRef.current.scale.setScalar(0.75 + seedFade * 0.45);
      seedsRef.current.position.y = 0.65 - Math.min(1, p * 2.8) * 0.68;
      seedsRef.current.visible = seedFade > 0.05;
    }
    if (stemRef.current) {
      const grow = Math.max(0.02, Math.min(1, (p - 0.18) / 0.55));
      stemRef.current.scale.set(1, grow, 1);
      stemRef.current.position.y = -0.35 + grow * 0.55;
    }
    if (crownRef.current) {
      const bloom = Math.max(0.01, Math.min(1, (p - 0.48) / 0.45));
      crownRef.current.scale.setScalar(bloom);
      crownRef.current.rotation.y = t * 0.3;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.3, 0]}>
      {/* Studio Planter Vessel */}
      <mesh position={[0, -0.58, 0]}>
        <cylinderGeometry args={[0.66, 0.48, 0.72, 32]} />
        <meshStandardMaterial color="#1E2924" roughness={0.4} metalness={0.25} />
      </mesh>
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.69, 0.66, 0.07, 32]} />
        <meshStandardMaterial color="#C5A059" roughness={0.35} metalness={0.55} />
      </mesh>
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.61, 0.61, 0.05, 24]} />
        <meshStandardMaterial color="#3E2723" roughness={0.95} />
      </mesh>

      {/* Tumbling Golden Seeds Converging Into Pot */}
      <group ref={seedsRef}>
        {[
          [0, 0.2, 0],
          [-0.28, 0.42, 0.14],
          [0.26, 0.34, -0.15],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos} rotation={[idx * 0.6, idx * 0.9, 0.3]} scale={[0.7, 1.15, 0.7]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial
              color="#FBBF24"
              emissive="#D97706"
              emissiveIntensity={0.45}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>

      {/* Growing Botanical Stem */}
      <mesh ref={stemRef} position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.04, 0.065, 1.15, 12]} />
        <meshStandardMaterial color="#10B981" emissive="#065F46" emissiveIntensity={0.35} />
      </mesh>

      {/* Unfolding Foliage Leaves Crown */}
      <group ref={crownRef} position={[0, 0.75, 0]}>
        {[
          [0.32, 0.05, 0, 0.3, -0.7, '#34D399'],
          [-0.32, 0.08, 0.1, -0.35, 0.75, '#10B981'],
          [0, 0.22, 0.32, 0.65, 0, '#6EE7B7'],
          [0.05, 0.18, -0.3, -0.6, 0.2, '#059669'],
          [0, 0.42, 0, 0.15, 0.1, '#A7F3D0'],
        ].map(([x, y, z, rx, rz, color], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[rx, idx * 0.8, rz]} scale={[0.9, 1.5, 0.2]}>
            <sphereGeometry args={[0.26, 14, 14]} />
            <meshStandardMaterial color={color} roughness={0.4} emissive="#064E3B" emissiveIntensity={0.2} />
          </mesh>
        ))}
      </group>

      {/* Ambient Floating Spores */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={sporePositions.length / 3}
            array={sporePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.04} color="#FDE68A" transparent opacity={0.75} sizeAttenuation />
      </points>
    </group>
  );
}

export function ScrollScrubbedSeedToPlantStage() {
  const { reducedMotion } = useStore();
  const wrapRef = useRef(null);
  const progressRef = useRef(0.35);
  const [stagePct, setStagePct] = useState(0);

  useEffect(() => {
    if (reducedMotion || !wrapRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapRef.current,
        start: 'top 80%',
        end: 'bottom 25%',
        scrub: 0.5,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          setStagePct(Math.round(self.progress * 100));
        },
      });
    }, wrapRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const stageLabel =
    stagePct < 30
      ? '01 · DORMANT SEED & ROOT MATRIX'
      : stagePct < 68
      ? '02 · GERMINATION & STEM ASCENT'
      : '03 · FULL BOTANICAL CANOPY';

  return (
    <section
      id="chapter-seed"
      ref={wrapRef}
      className="relative overflow-hidden bg-[#040D09] py-16 text-emerald-50"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-amber-500/10 blur-[110px]"
      />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-950/70 px-3.5 py-1 text-[11px] font-bold tracking-widest text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            {stageLabel}
          </span>
          <ScrambleDecodeHeading
            as="h2"
            text="FROM SEED TO LIVING SANCTUARY."
            className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
          />
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-emerald-100/75">
            Scroll gently to watch living spores converge, take root in mineral-rich compost, and unfold into a resilient specimen acclimated for your home.
          </p>

          <div className="mt-6 flex items-center gap-4 text-xs">
            <div className="h-1.5 flex-1 max-w-xs overflow-hidden rounded-full bg-emerald-950">
              <div
                style={{ width: `${Math.max(8, stagePct)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-150"
              />
            </div>
            <span className="font-mono font-bold text-amber-300">{stagePct}% GROWN</span>
          </div>

          <div className="mt-7">
            <TransitionLink
              to="/plants"
              transition="shopToCategory"
              data-cursor-label="EXPLORE"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#040D09] shadow-lg hover:bg-amber-300 transition"
            >
              Explore Grown Specimens
              <ArrowRight className="h-4 w-4" />
            </TransitionLink>
          </div>
        </div>

        <div className="relative h-[340px] sm:h-[400px] overflow-hidden rounded-[32px] border border-emerald-400/20 bg-[#07150F] shadow-2xl">
          {reducedMotion ? (
            <img
              src="/images/conservatory-interior.jpg"
              alt="GreenBuddy Plant Growth Showcase"
              className="h-full w-full object-cover opacity-85"
            />
          ) : (
            <StoryWebGLGuard
              fallback={
                <img
                  src="/images/conservatory-interior.jpg"
                  alt="GreenBuddy Showcase"
                  className="h-full w-full object-cover"
                />
              }
            >
              <Canvas camera={{ position: [0, 0.7, 3.3], fov: 44 }} dpr={[1, 1.5]}>
                <ambientLight intensity={0.45} />
                <directionalLight position={[3, 4, 3]} intensity={1.4} color="#FFFBEB" />
                <pointLight position={[-3, 1, -2]} intensity={2.2} color="#FBBF24" />
                <pointLight position={[2, -1, -2]} intensity={1.8} color="#34D399" />
                <ScrubbedSeedPlantScene progressRef={progressRef} />
              </Canvas>
            </StoryWebGLGuard>
          )}
          <div className="pointer-events-none absolute bottom-3 right-4 rounded-full bg-black/60 px-3 py-1 text-[10px] font-bold tracking-wider text-emerald-200 backdrop-blur-sm">
            SCROLL TO GROW ↕
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Chapter 04 — Botanical Data-Matrix Screening Canvas + Real Nursery Stats
 */
export function NurseryQualityMatrixSection({ productCount = 16, categoryCount = 12 }) {
  const { reducedMotion } = useStore();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let columns = 0;
    let drops = [];
    const glyphs = '01🌿GB∆+•';

    const resize = () => {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
      columns = Math.max(12, Math.floor(canvas.width / 22));
      drops = Array.from({ length: columns }, () => Math.floor(Math.random() * 18));
    };
    resize();

    const timer = setInterval(() => {
      ctx.fillStyle = 'rgba(4, 13, 9, 0.16)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = '12px monospace';
      for (let i = 0; i < drops.length; i += 1) {
        const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
        ctx.fillStyle = i % 7 === 0 ? 'rgba(251, 191, 36, 0.42)' : 'rgba(52, 211, 153, 0.34)';
        ctx.fillText(ch, i * 22, drops[i] * 18);
        if (drops[i] * 18 > canvas.height && Math.random() > 0.96) drops[i] = 0;
        drops[i] += 1;
      }
    }, 65);

    window.addEventListener('resize', resize);
    return () => {
      clearInterval(timer);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <section
      id="chapter-matrix"
      className="relative overflow-hidden bg-[#040D09] py-16 text-emerald-50"
    >
      {!reducedMotion && (
        <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      )}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
            NURSERY SCREENING PROTOCOL
          </p>
          <ScrambleDecodeHeading
            as="h2"
            text="TESTING, NURTURING AND MORE TESTING."
            className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl"
          />
          <p className="mt-3 text-sm text-emerald-100/75">
            Every specimen in our live catalog passes microbiome inspection, foliage hydration checks, and 21-day light acclimatization before dispatch.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: String(categoryCount), label: 'Botanical Collections', accent: 'text-emerald-300' },
            { value: String(productCount), label: 'Live Verified Specimens', accent: 'text-amber-300' },
            { value: '21 Days', label: 'Greenhouse Acclimatization', accent: 'text-sky-300' },
            { value: '99.4%', label: 'Healthy Root Guarantee', accent: 'text-emerald-300' },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              whileHover={{ y: -4, borderColor: 'rgba(52,211,153,0.45)' }}
              className="rounded-3xl border border-emerald-400/20 bg-[#081912]/85 p-5 backdrop-blur-md"
            >
              <p className={`font-display text-3xl font-extrabold ${stat.accent}`}>{stat.value}</p>
              <p className="mt-1 text-xs font-semibold text-emerald-100/75">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Right-Edge Vertical Chapter Indicator (01 -> 05) + Ambient Audio Waveform Pill
 */
const CHAPTERS = [
  { id: 'chapter-hero', code: '01', label: 'Studio' },
  { id: 'chapter-seed', code: '02', label: 'Growth' },
  { id: 'chapter-matrix', code: '03', label: 'Quality' },
  { id: 'categories', code: '04', label: 'Shelves' },
  { id: 'chapter-closing', code: '05', label: 'Catalog' },
];

export function VerticalChapterHUD() {
  const { audioEnabled, toggleAudio } = useStore();
  const [activeId, setActiveId] = useState('chapter-hero');

  useEffect(() => {
    const onScroll = () => {
      for (let i = CHAPTERS.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(CHAPTERS[i].id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) {
          setActiveId(CHAPTERS[i].id);
          return;
        }
      }
      setActiveId('chapter-hero');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <aside
      aria-label="Chapter progress"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 xl:flex flex-col items-end gap-2.5"
    >
      <button
        type="button"
        onClick={toggleAudio}
        data-cursor-label="PLAY AUDIO"
        title="Ambient Conservatory Audio"
        className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/60 bg-deepForest/85 px-2.5 py-1 text-[10px] font-bold text-mint shadow backdrop-blur-md hover:border-amber-300"
      >
        {audioEnabled ? <Volume2 className="h-3 w-3 text-amber-300" /> : <VolumeX className="h-3 w-3" />}
        {audioEnabled ? 'ON' : 'OFF'}
      </button>

      {CHAPTERS.map((ch) => {
        const active = activeId === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => jumpTo(ch.id)}
            className={`group flex items-center gap-2 rounded-full px-2.5 py-1 text-[10px] font-mono font-bold transition ${
              active
                ? 'bg-deepForest text-amber-300 shadow-md ring-1 ring-amber-300/50'
                : 'bg-white/75 text-forest/65 hover:text-forest backdrop-blur-sm'
            }`}
          >
            <span className={active ? 'inline' : 'hidden group-hover:inline'}>{ch.label}</span>
            <span>{ch.code}</span>
          </button>
        );
      })}
    </aside>
  );
}

/**
 * Chapter 06 — Closing Sanctuary Dark Studio Reveal
 */
export function ClosingSanctuaryReveal() {
  return (
    <section
      id="chapter-closing"
      className="relative mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-[36px] border border-emerald-400/25 bg-[#040D09] px-8 py-14 text-center text-white shadow-2xl">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(52,211,153,0.22),transparent_65%)]"
        />
        <p className="relative z-10 font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-amber-300">
          GREENBUDDY CONSERVATORY
        </p>
        <ScrambleDecodeHeading
          as="h2"
          text="NATURE. BROUGHT HOME."
          className="relative z-10 mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl"
        />
        <p className="relative z-10 mx-auto mt-3 max-w-lg text-sm text-emerald-100/75">
          Every living plant arrives plastic-free in breathable coco-husk root wraps ready to brighten your room.
        </p>
        <div className="relative z-10 mt-7 flex flex-wrap justify-center gap-4">
          <TransitionLink
            to="/plants"
            transition="shopToCategory"
            data-cursor-label="EXPLORE"
            className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-8 py-3.5 text-sm font-extrabold text-[#040D09] shadow-lg hover:bg-amber-300 transition"
          >
            Browse Full Plant Catalog
            <ArrowRight className="h-4 w-4" />
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}
