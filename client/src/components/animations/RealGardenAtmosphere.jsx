import React from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';

const POLLEN_MOTES = [
  { id: 1, left: '14%', top: '22%', size: 4, dur: 11, delay: 0 },
  { id: 2, left: '31%', top: '58%', size: 3, dur: 14, delay: 1.8 },
  { id: 3, left: '52%', top: '34%', size: 5, dur: 12, delay: 0.7 },
  { id: 4, left: '68%', top: '70%', size: 3.5, dur: 15, delay: 2.5 },
  { id: 5, left: '84%', top: '28%', size: 4, dur: 13, delay: 1.1 },
  { id: 6, left: '44%', top: '78%', size: 3, dur: 16, delay: 3.2 },
];

const GLASS_DROPLETS = [
  { id: 1, left: '10%', delay: 0.1, dur: 2.6 },
  { id: 2, left: '24%', delay: 0.4, dur: 2.9 },
  { id: 3, left: '48%', delay: 0.2, dur: 2.4 },
  { id: 4, left: '72%', delay: 0.5, dur: 3.0 },
  { id: 5, left: '88%', delay: 0.15, dur: 2.5 },
];

const MOOD_STYLES = {
  dawn: {
    veil: 'linear-gradient(180deg, rgba(242,248,246,0.84) 0%, rgba(232,244,242,0.78) 50%, rgba(244,239,236,0.86) 100%)',
    ray: 'linear-gradient(180deg, rgba(255,228,225,0.55) 0%, rgba(223,243,227,0.22) 65%, transparent 100%)',
    imgOpacity: 0.24,
  },
  noon: {
    veil: 'linear-gradient(180deg, rgba(250,253,247,0.82) 0%, rgba(244,249,242,0.78) 50%, rgba(244,239,230,0.86) 100%)',
    ray: 'linear-gradient(180deg, rgba(255,246,196,0.65) 0%, rgba(223,243,227,0.18) 65%, transparent 100%)',
    imgOpacity: 0.24,
  },
  golden: {
    veil: 'linear-gradient(180deg, rgba(253,246,232,0.80) 0%, rgba(249,240,224,0.76) 50%, rgba(240,228,208,0.84) 100%)',
    ray: 'linear-gradient(180deg, rgba(255,213,128,0.72) 0%, rgba(255,235,175,0.22) 65%, transparent 100%)',
    imgOpacity: 0.27,
  },
  moonlight: {
    veil: 'linear-gradient(180deg, rgba(16,42,33,0.78) 0%, rgba(23,56,43,0.72) 50%, rgba(13,34,26,0.84) 100%)',
    ray: 'linear-gradient(180deg, rgba(186,230,253,0.35) 0%, rgba(165,214,167,0.12) 65%, transparent 100%)',
    imgOpacity: 0.28,
  },
};

export default function RealGardenAtmosphere() {
  const { reducedMotion, gardenMood, mistActive } = useStore();
  const location = useLocation();
  const { scrollYProgress } = useScroll();

  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.14]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '-4%']);
  const rayRotate = useTransform(scrollYProgress, [0, 1], [-8, 12]);

  const bgImage = location.pathname.startsWith('/plants')
    ? '/images/conservatory-interior.jpg'
    : location.pathname === '/about' || location.pathname === '/contact'
    ? '/images/garden-entrance.jpg'
    : '/images/garden-pathway.jpg';

  const mood = MOOD_STYLES[gardenMood] || MOOD_STYLES.noon;

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-30 overflow-hidden">
        <motion.img
          key={bgImage}
          src={bgImage}
          alt=""
          style={reducedMotion ? undefined : { scale: bgScale, y: bgY }}
          initial={{ opacity: 0 }}
          animate={{ opacity: mood.imgOpacity }}
          transition={{ duration: 0.9 }}
          className="h-full w-full object-cover"
        />

        <div className="absolute inset-0 transition-all duration-700" style={{ background: mood.veil }} />

        {!reducedMotion && (
          <>
            <motion.div
              style={{ rotate: rayRotate }}
              animate={{ opacity: [0.32, 0.55, 0.32], x: [-15, 20, -15] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-40 right-[8%] h-[680px] w-[320px] rounded-full blur-3xl"
            >
              <div className="h-full w-full" style={{ background: mood.ray }} />
            </motion.div>

            {/* Sunlit Pollen or Moonlight Fireflies */}
            {POLLEN_MOTES.map((mote) => (
              <motion.div
                key={mote.id}
                style={{
                  left: mote.left,
                  top: mote.top,
                  width: gardenMood === 'moonlight' ? mote.size + 2.5 : mote.size,
                  height: gardenMood === 'moonlight' ? mote.size + 2.5 : mote.size,
                }}
                animate={{
                  y: [0, -28, 10, 0],
                  x: [0, 14, -10, 0],
                  opacity:
                    gardenMood === 'moonlight'
                      ? [0.15, 0.95, 0.1, 0.85]
                      : [0.15, 0.75, 0.25, 0.15],
                }}
                transition={{
                  duration: gardenMood === 'moonlight' ? mote.dur * 0.65 : mote.dur,
                  delay: mote.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className={`absolute rounded-full blur-[0.5px] ${
                  gardenMood === 'moonlight'
                    ? 'bg-lime-300 shadow-[0_0_14px_rgba(190,242,100,0.95)]'
                    : 'bg-amber-200 shadow-[0_0_8px_rgba(255,235,150,0.8)]'
                }`}
              />
            ))}
          </>
        )}
      </div>

      {/* Interactive Greenhouse Mist & Sliding Condensation Droplets */}
      <AnimatePresence>
        {mistActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-mint/20 to-white/25 backdrop-blur-[2px]" />
            {GLASS_DROPLETS.map((d) => (
              <motion.div
                key={d.id}
                style={{ left: d.left }}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: '100vh', opacity: [0, 0.85, 0.85, 0] }}
                transition={{ duration: d.dur, delay: d.delay, ease: 'easeIn' }}
                className="absolute top-0 h-5 w-2.5 rounded-full bg-gradient-to-b from-white/90 to-sky-200/75 shadow-sm"
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
