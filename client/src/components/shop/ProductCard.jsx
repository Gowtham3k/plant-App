import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Star, Eye, Leaf, Sparkles, Droplets, ShieldCheck, Maximize2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { TransitionLink, usePageTransition } from '../../context/PageTransitionContext';
import WishlistButton from '../animations/WishlistButton';
import { WALL_TONES } from '../animations/BotanicalPhase2Effects';

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, showToast, reducedMotion, wallTone, openQuickView } = useStore();
  const { navigateWithTransition } = usePageTransition();
  const [adding, setAdding] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [sheen, setSheen] = useState({ x: 50, y: 50, active: false });
  const [showQuickCare, setShowQuickCare] = useState(false);
  const cardRef = useRef(null);

  const outOfStock = product.stock <= 0;
  const primaryImage = product.images?.[0] || '';
  const activeWall = WALL_TONES[wallTone] || WALL_TONES.cream;
  const isHanging = /hanging|pothos|ivy|string|fern|spider/i.test(
    `${product.category || ''} ${product.name || ''}`
  );
  const isAromatic = /rose|jasmine|lavender|mint|orchid|flower|hibiscus|lily|tulsi/i.test(
    `${product.category || ''} ${product.name || ''}`
  );
  const scentNote = /jasmine|lily|orchid/i.test(product.name || '')
    ? 'Sweet Evening Floral'
    : /mint|tulsi|herb/i.test(product.name || '')
    ? 'Crisp Garden Herb'
    : 'Soft Sunlit Blossom';
  const isPetFriendly =
    product.petSafe ?? !/lily|monstera|philodendron|aloe/i.test(product.name || '');
  const humidityLabel = /fern|calathea|orchid|tropical|monstera/i.test(
    `${product.name} ${product.category}`
  )
    ? 'High (60%+)'
    : /succulent|cactus/i.test(product.category || '')
    ? 'Low (25-40%)'
    : 'Medium (45-60%)';
  const airPurifying = /air|indoor|fern|palm|snake|pothos|lily/i.test(
    `${product.name} ${product.category}`
  )
    ? 'High Botanical Filter'
    : 'Fresh Oxygenator';

  const handleMouseMove = (e) => {
    if (reducedMotion || !cardRef.current) return;
    if (typeof window !== 'undefined' && !window.matchMedia?.('(pointer: fine)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;
    setTilt({ rotateX: -(yRatio - 0.5) * 9, rotateY: (xRatio - 0.5) * 9 });
    setSheen({ x: Math.round(xRatio * 100), y: Math.round(yRatio * 100), active: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setSheen((prev) => ({ ...prev, active: false }));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || adding) return;
    setAdding(true);
    try {
      const res = await addToCart(product._id, 1, e, primaryImage);
      if (res?.requiresAuth) navigateWithTransition('/auth', 'loginToDashboard');
    } catch (err) {
      showToast(err.message || 'Could not add plant to cart.', 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.4, delay: Math.min(index, 6) * 0.05 }}
      animate={
        reducedMotion
          ? undefined
          : {
              rotateX: tilt.rotateX,
              rotateY: tilt.rotateY,
              rotate: isHanging && sheen.active ? [-2.2, 2.6, -1.2, 0] : 0,
            }
      }
      style={{
        transformStyle: 'preserve-3d',
        transformOrigin: isHanging ? 'top center' : 'center center',
      }}
      whileHover={reducedMotion ? undefined : { y: -6 }}
      className={`night-surface group relative flex flex-col overflow-hidden rounded-3xl border border-emerald-100 ${activeWall.cardBg} shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-emerald-900/15`}
    >
      {/* #2 Spring-Pendulum Macrame Cords for Hanging Plants */}
      {isHanging && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-between px-10 opacity-75"
        >
          <span className="h-3 w-0.5 bg-amber-800/45" />
          <span className="h-3 w-0.5 bg-amber-800/45" />
        </div>
      )}

      {/* #5 Multi-Layer Terrarium Foreground Foliage Plane */}
      <motion.div
        animate={
          reducedMotion
            ? undefined
            : {
                rotate: sheen.active ? [-10, 16, -6, 10] : [-6, 8, -6],
                x: tilt.rotateY * 1.4,
                y: tilt.rotateX * -1.1,
              }
        }
        transition={{ duration: sheen.active ? 1.4 : 4, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-2 -top-2 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      >
        <Leaf className="h-8 w-8 text-softMint fill-mint drop-shadow" />
      </motion.div>

      <TransitionLink
        to={`/plants/${product._id}`}
        transition="productExpand"
        meta={{ productImage: primaryImage }}
        data-cursor-label="VIEW PLANT"
        className={`relative block aspect-[4/3] overflow-hidden ${activeWall.photoFrame} transition-colors duration-300`}
      >
        {/* #5 Back Mossy Depth Shadow Plane */}
        {!reducedMotion && (
          <div
            aria-hidden
            style={{ transform: `translate(${tilt.rotateY * -1.1}px, ${tilt.rotateX * 1.1}px) scale(1.06)` }}
            className="pointer-events-none absolute inset-2 rounded-2xl bg-emerald-950/15 blur-[2px] transition-transform duration-150"
          />
        )}

        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className="relative h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* #4 Scent & Fragrance Wisps for Flowering/Aromatic Plants */}
        {isAromatic && !reducedMotion && (
          <div className="pointer-events-none absolute left-3 top-11 z-10 flex flex-col items-start gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <motion.span
              animate={{ y: [-2, -14, -2], opacity: [0.35, 0.9, 0.35] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-bold text-forest shadow-sm backdrop-blur-sm"
            >
              ~ {scentNote}
            </motion.span>
          </div>
        )}

        {/* Sunlit Glass Specular Sheen on Hover */}
        {!reducedMotion && (
          <div
            aria-hidden
            style={{
              opacity: sheen.active ? 1 : 0,
              background: `linear-gradient(125deg, transparent ${sheen.x - 24}%, rgba(255,252,232,0.28) ${sheen.x}%, rgba(255,255,255,0.42) ${sheen.x + 2}%, transparent ${sheen.x + 26}%)`,
            }}
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          />
        )}

        {product.discountPercent > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-leaf px-2.5 py-1 text-[11px] font-bold text-white shadow">
            {product.discountPercent}% OFF
          </span>
        )}

        {/* Quick Care Flip Chip */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowQuickCare((v) => !v);
          }}
          className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1 rounded-full border border-white/50 bg-black/50 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md transition hover:bg-forest"
        >
          <Sparkles className="h-3 w-3 text-amber-200" />
          {showQuickCare ? 'Photo View' : 'Quick Care'}
        </button>

        <WishlistButton productId={product._id} className="absolute right-3 top-3 h-9 w-9" />

        {/* 3D Flipped Botanical Care Overlay */}
        <motion.div
          animate={{ rotateY: showQuickCare ? 0 : 90, opacity: showQuickCare ? 1 : 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          style={{ transformStyle: 'preserve-3d', pointerEvents: showQuickCare ? 'auto' : 'none' }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowQuickCare(false);
          }}
          className="absolute inset-0 z-10 flex flex-col justify-center gap-2 bg-deepForest/92 p-4 text-white backdrop-blur-md"
        >
          <p className="text-[10px] font-bold uppercase tracking-widest text-softMint">
            Botanical Quick Care
          </p>
          <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-1.5 text-xs">
            <span className="inline-flex items-center gap-1.5 text-mint">
              <ShieldCheck className="h-3.5 w-3.5 text-softMint" /> Pet-Safe
            </span>
            <span className="font-bold">{isPetFriendly ? 'Yes (Safe)' : 'Keep High'}</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-1.5 text-xs">
            <span className="inline-flex items-center gap-1.5 text-mint">
              <Leaf className="h-3.5 w-3.5 text-softMint" /> Air-Purifying
            </span>
            <span className="font-bold">{airPurifying}</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-1.5 text-xs">
            <span className="inline-flex items-center gap-1.5 text-mint">
              <Droplets className="h-3.5 w-3.5 text-sky-300" /> Humidity
            </span>
            <span className="font-bold">{humidityLabel}</span>
          </div>
        </motion.div>

        <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 hidden sm:block">
          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={handleAdd}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-forest/95 py-2.5 text-xs font-bold text-white shadow-lg backdrop-blur hover:bg-leaf disabled:opacity-50"
          >
            <ShoppingBag className="h-4 w-4" />
            {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </TransitionLink>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="font-semibold text-leaf">{product.category}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.rating}
          </span>
        </div>

        <TransitionLink
          to={`/plants/${product._id}`}
          transition="productExpand"
          meta={{ productImage: primaryImage }}
          className="mt-1.5 line-clamp-1 font-display text-base font-bold text-forest hover:text-leaf"
        >
          {product.name}
        </TransitionLink>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-forest">₹{product.price}</span>
          {product.originalPrice > product.price && (
            <span className="text-xs text-slate-400 line-through">₹{product.originalPrice}</span>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between text-xs">
          <span
            className={`font-semibold ${
              outOfStock
                ? 'text-rose-600'
                : product.stock <= 5
                ? 'text-amber-600'
                : 'text-emerald-700'
            }`}
          >
            {outOfStock
              ? 'Out of stock'
              : product.stock <= 5
              ? `Only ${product.stock} left`
              : 'In stock'}
          </span>
          <span className="capitalize text-slate-400">{product.environment}</span>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={handleAdd}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-leaf px-3 py-2 text-xs font-bold text-white transition hover:bg-forest disabled:opacity-50 sm:hidden"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openQuickView(product);
            }}
            title="Quick View Aperture"
            className="inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-white px-2.5 py-2 text-xs font-bold text-forest transition hover:bg-mint"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          <TransitionLink
            to={`/plants/${product._id}`}
            transition="productExpand"
            meta={{ productImage: primaryImage }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-cream px-3 py-2 text-xs font-bold text-forest transition hover:bg-mint"
          >
            <Eye className="h-3.5 w-3.5" />
            Details
          </TransitionLink>
        </div>
      </div>
    </motion.div>
  );
}
