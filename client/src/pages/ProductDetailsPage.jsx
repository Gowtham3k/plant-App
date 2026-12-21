import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Sun,
  Droplets,
  Ruler,
  Star,
  Leaf,
  Zap,
  ArrowLeft,
  Rotate3D,
  Share2,
  MapPin,
  Bell,
  MessageCircle,
} from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { usePageTransition } from '../context/PageTransitionContext';
import Product3DViewer from '../components/garden/Product3DViewer';
import WishlistButton from '../components/animations/WishlistButton';
import ProductCard from '../components/shop/ProductCard';
import { ProductLoadingState } from '../components/animations/BotanicalStates';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { navigateWithTransition } = usePageTransition();
  const { user, addToCart, showToast, reducedMotion } = useStore();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [view3D, setView3D] = useState(false);
  const [potStyle, setPotStyle] = useState('cream');
  const [roomBackdrop, setRoomBackdrop] = useState('studio');
  const [sunlightLevel, setSunlightLevel] = useState(55);
  const [soilTapped, setSoilTapped] = useState(false);
  const [herbariumOpen, setHerbariumOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [careTab, setCareTab] = useState('sunlight');
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);
  const [stockAlertSet, setStockAlertSet] = useState(false);

  const loadProduct = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/products/${id}`);
      const loaded = res.data.data.product;
      setProduct(loaded);
      setReviews(res.data.data.reviews || []);
      setActiveImage(0);
      try {
        const alerts = JSON.parse(localStorage.getItem('gb_stock_alerts') || '[]');
        setStockAlertSet(alerts.includes(loaded._id));
      } catch {
        setStockAlertSet(false);
      }

      try {
        const raw = localStorage.getItem('gb_recent_plants');
        const list = raw ? JSON.parse(raw) : [];
        const compact = {
          _id: loaded._id,
          name: loaded.name,
          category: loaded.category,
          price: loaded.price,
          originalPrice: loaded.originalPrice,
          discountPercent: loaded.discountPercent,
          images: loaded.images,
          rating: loaded.rating,
          stock: loaded.stock,
          environment: loaded.environment,
        };
        const updated = [compact, ...list.filter((p) => p._id !== loaded._id)].slice(0, 4);
        localStorage.setItem('gb_recent_plants', JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }

      // Load related nursery shelf plants in same category
      const relRes = await api.get('/products', {
        params: { category: loaded.category, limit: 5 },
      });
      setRelated((relRes.data.data || []).filter((p) => p._id !== loaded._id).slice(0, 4));
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  if (loading) {
    return <ProductLoadingState label="Unfolding botanical specimen details..." />;
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl py-24 text-center">
        <h2 className="font-display text-2xl font-bold text-forest">Plant not found</h2>
        <button
          type="button"
          onClick={() => navigateWithTransition('/plants', 'shopToCategory')}
          className="mt-4 rounded-full bg-leaf px-6 py-2.5 text-sm font-bold text-white"
        >
          Back to Nursery
        </button>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const primaryImage = product.images?.[0] || '';

  const ROOM_BACKDROPS = {
    studio: {
      label: 'Nursery Studio',
      frame: 'bg-white border-emerald-100',
      sill: '',
      hint: 'Neutral studio backdrop showing true leaf tones',
    },
    living: {
      label: 'Sunlit Living Room',
      frame: 'bg-gradient-to-b from-amber-50 via-[#F8F3EA] to-[#E6D5BE] border-amber-200 p-4 pb-8',
      sill: 'Sits beside a linen sofa in warm morning light',
      hint: 'Warm Oak Living Room Corner',
    },
    balcony: {
      label: 'Balcony Terrace',
      frame: 'bg-gradient-to-b from-sky-100 via-emerald-50 to-[#D9C7B0] border-sky-200 p-4 pb-8',
      sill: 'Breezy outdoor terrace tile & natural sky glow',
      hint: 'Breezy Sunlit Balcony Corner',
    },
    desk: {
      label: 'Minimalist Desk',
      frame: 'bg-gradient-to-b from-stone-100 via-stone-50 to-[#DDD3C5] border-stone-200 p-4 pb-8',
      sill: 'Styled for a calm home-office workstation shelf',
      hint: 'Calm Minimalist Desk Setup',
    },
  };

  const activeRoom = ROOM_BACKDROPS[roomBackdrop] || ROOM_BACKDROPS.studio;
  const sunZone =
    sunlightLevel < 34 ? 'Low Shade' : sunlightLevel < 72 ? 'Bright Indirect Light' : 'Direct Sunlight';
  const prefersDirect = /direct|full|outdoor/i.test(`${product.sunlight} ${product.environment}`);
  const sunCompatible = prefersDirect
    ? sunlightLevel >= 50
      ? 'Great Sun Match for This Specimen'
      : 'Tip: Needs Brighter Window or Outdoor Light'
    : sunlightLevel <= 78
    ? 'Ideal Indirect Match for This Room'
    : 'Caution: Direct Noon Rays May Scorch Leaves';

  // Semicircle SVG arc sun coordinates
  const sunAngleRad = Math.PI - (sunlightLevel / 100) * Math.PI;
  const sunCx = 120 + 90 * Math.cos(sunAngleRad);
  const sunCy = 100 - 80 * Math.sin(sunAngleRad);

  const POT_OPTIONS = [
    { id: 'terracotta', label: 'Terracotta', dot: '#C66B4D' },
    { id: 'sage', label: 'Matte Sage', dot: '#8FA98F' },
    { id: 'cream', label: 'Cream Stoneware', dot: '#EFE8DC' },
    { id: 'charcoal', label: 'Charcoal', dot: '#374151' },
  ];

  const handleAdd = async (e) => {
    try {
      const res = await addToCart(product._id, quantity, e, primaryImage);
      if (res?.requiresAuth) navigateWithTransition('/auth', 'loginToDashboard');
    } catch (err) {
      showToast(err.message || 'Could not add plant to cart.', 'error');
    }
  };

  const handleBuyNow = async (e) => {
    try {
      const res = await addToCart(product._id, quantity, e, primaryImage);
      if (res?.requiresAuth) {
        navigateWithTransition('/auth', 'loginToDashboard');
      } else if (res?.ok) {
        navigateWithTransition('/checkout', 'cartToCheckout');
      }
    } catch (err) {
      showToast(err.message || 'Could not proceed to checkout.', 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigateWithTransition('/auth', 'loginToDashboard');
    setSubmittingReview(true);
    try {
      await api.post(`/products/${product._id}/reviews`, { rating, comment });
      setComment('');
      showToast('Thank you for reviewing this plant!');
      await loadProduct();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-leaf"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image Gallery & 360° 3D Rotation Viewer */}
        <div className="relative">
          {!reducedMotion &&
            [
              { top: '-12px', left: '-12px', delay: 0 },
              { bottom: '40px', right: '-10px', delay: 0.8 },
            ].map((pos, i) => (
              <motion.div
                key={i}
                style={{ top: pos.top, left: pos.left, bottom: pos.bottom, right: pos.right }}
                animate={{ y: [0, -10, 0], rotate: [-10, 12, -10] }}
                transition={{ duration: 4.5, delay: pos.delay, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute z-10 rounded-full bg-mint/85 p-2.5 shadow-md"
              >
                <Leaf className="h-5 w-5 text-leaf" />
              </motion.div>
            ))}

          <div
            className={`relative overflow-hidden rounded-[32px] border shadow-lg transition-all duration-500 h-[380px] sm:h-[460px] ${activeRoom.frame}`}
          >
            <button
              type="button"
              onClick={() => setView3D(!view3D)}
              className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-forest/90 px-4 py-2 text-xs font-bold text-white shadow-md backdrop-blur hover:bg-leaf transition"
            >
              <Rotate3D className="h-4 w-4" />
              {view3D ? 'Show Photos' : '360° 3D View'}
            </button>

            {roomBackdrop !== 'studio' && (
              <div className="pointer-events-none absolute left-4 bottom-2 z-20 rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                {activeRoom.hint}
              </div>
            )}

            {/* Live Sunlight Warmth & Lighting Overlay */}
            <div
              aria-hidden
              style={{
                background: `radial-gradient(circle at ${Math.round(sunlightLevel)}% 18%, rgba(254, 240, 138, ${
                  0.06 + (sunlightLevel / 100) * 0.28
                }), transparent 66%)`,
              }}
              className="pointer-events-none absolute inset-0 z-10 transition-all duration-300"
            />

            <AnimatePresence mode="wait">
              {view3D ? (
                <motion.div
                  key="3d"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="h-full w-full overflow-hidden rounded-2xl"
                >
                  <Product3DViewer fallbackImage={primaryImage} potStyle={potStyle} />
                </motion.div>
              ) : (
                <motion.img
                  key={`${activeImage}-${roomBackdrop}`}
                  src={product.images?.[activeImage] || primaryImage}
                  alt={product.name}
                  style={{
                    filter: `brightness(${0.86 + (sunlightLevel / 100) * 0.28}) saturate(${
                      0.92 + (sunlightLevel / 100) * 0.2
                    })`,
                  }}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className={`h-full w-full object-cover transition-all duration-300 ${
                    roomBackdrop === 'studio' ? '' : 'rounded-2xl shadow-xl'
                  }`}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Room Corner Preview & 360° 3D Pot Switcher Controls */}
          <div className="mt-4 space-y-3 rounded-2xl border border-emerald-100 bg-white p-3.5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Room Corner Preview
              </span>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(ROOM_BACKDROPS).map(([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRoomBackdrop(key)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                      roomBackdrop === key
                        ? 'bg-forest text-white shadow-sm'
                        : 'bg-cream text-forest hover:bg-mint'
                    }`}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-50 pt-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-forest">
                3D Planter Pot Finish
              </span>
              <div className="flex flex-wrap gap-1.5">
                {POT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPotStyle(opt.id);
                      setView3D(true);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                      potStyle === opt.id
                        ? 'border-forest bg-mint text-forest shadow-xs'
                        : 'border-emerald-100 bg-white text-slate-600 hover:border-emerald-300'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: opt.dot }}
                      className="h-3 w-3 rounded-full border border-black/15"
                    />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {product.images?.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setView3D(false);
                    setActiveImage(i);
                  }}
                  className={`h-20 w-20 overflow-hidden rounded-2xl border-2 transition ${
                    !view3D && activeImage === i ? 'border-leaf scale-105' : 'border-transparent opacity-70'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Plant Details & Interactive Care Explorer */}
        <div>
          <span className="inline-block rounded-full bg-mint px-3.5 py-1 text-xs font-bold text-forest">
            {product.category}
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-forest sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1 font-bold text-amber-600">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {product.rating} ({product.reviewCount} reviews)
            </span>
            <span className={`font-bold ${outOfStock ? 'text-rose-600' : 'text-emerald-700'}`}>
              {outOfStock ? 'Out of Stock' : `In Stock (${product.stock} available)`}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-forest">₹{product.price}</span>
            {product.originalPrice > product.price && (
              <>
                <span className="text-lg text-slate-400 line-through">₹{product.originalPrice}</span>
                <span className="rounded-full bg-leaf/15 px-3 py-0.5 text-xs font-bold text-leaf">
                  Save {product.discountPercent}%
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600">{product.description}</p>

          {/* Interactive Sunlight & Watering Guide */}
          <div className="mt-6 rounded-3xl border border-emerald-100 bg-white p-5 shadow-xs">
            <div className="flex gap-2 border-b border-emerald-100 pb-3">
              {[
                ['sunlight', 'Sunlight Needs', Sun],
                ['watering', 'Watering Rhythm', Droplets],
                ['dimensions', 'Size & Care', Ruler],
              ].map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCareTab(key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    careTab === key ? 'bg-forest text-white' : 'bg-cream text-forest hover:bg-mint'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={careTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="pt-4 text-sm text-slate-600"
              >
                {careTab === 'sunlight' && (
                  <div className="space-y-3">
                    <p>
                      <strong className="text-forest">Light Placement:</strong> {product.sunlight} ({product.environment} friendly).
                    </p>
                    {/* Interactive Sunlight Arc Slider */}
                    <div className="rounded-2xl border border-amber-200/70 bg-gradient-to-b from-amber-50/60 to-cream p-3.5">
                      <div className="flex items-center justify-between text-xs font-bold text-forest">
                        <span>Interactive Room Sunlight Simulator</span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900">
                          {sunZone}
                        </span>
                      </div>
                      <svg viewBox="0 0 240 112" className="mx-auto mt-2 h-24 w-56 overflow-visible">
                        <path
                          d="M 30 100 A 90 80 0 0 1 210 100"
                          fill="none"
                          stroke="#D1FAE5"
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 30 100 A 90 80 0 0 1 210 100"
                          fill="none"
                          stroke="#F59E0B"
                          strokeDasharray="280"
                          strokeDashoffset={280 - (sunlightLevel / 100) * 280}
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                        <circle cx={sunCx} cy={sunCy} r="13" fill="#FDE68A" opacity="0.55" />
                        <circle cx={sunCx} cy={sunCy} r="7.5" fill="#F59E0B" stroke="#FFFBEB" strokeWidth="2" />
                        <text x="16" y="110" fontSize="9" fill="#475569">Shade</text>
                        <text x="102" y="14" fontSize="9" fill="#1B4332" fontWeight="bold">Indirect</text>
                        <text x="194" y="110" fontSize="9" fill="#B45309">Direct</text>
                      </svg>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={sunlightLevel}
                        onChange={(e) => setSunlightLevel(Number(e.target.value))}
                        aria-label="Simulate room sunlight intensity"
                        className="mt-1 w-full accent-amber-500 cursor-pointer"
                      />
                      <p className="mt-1.5 text-center text-xs font-semibold text-leaf">
                        {sunCompatible}
                      </p>
                    </div>
                  </div>
                )}
                {careTab === 'watering' && (
                  <div className="space-y-3">
                    <p>
                      <strong className="text-forest">Hydration Schedule:</strong> {product.wateringFrequency}. Check top soil moisture before watering.
                    </p>
                    {/* #3 Soil Finger-Touch Moisture Tester + #7 Water Caustic Shimmer */}
                    <div className="water-caustic-shimmer rounded-2xl border border-emerald-200/70 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSoilTapped((v) => !v)}
                          className="relative flex items-center gap-3 rounded-2xl border border-amber-900/20 bg-white/90 px-3.5 py-2 text-left shadow-xs hover:border-leaf transition overflow-hidden"
                        >
                          <div className="soil-texture relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-amber-900/30">
                            {soilTapped && !reducedMotion && (
                              <motion.span
                                initial={{ scale: 0.4, opacity: 0.9 }}
                                animate={{ scale: 2.1, opacity: 0 }}
                                transition={{ duration: 0.8, ease: 'easeOut' }}
                                className="absolute inset-0 rounded-full border-2 border-sky-300"
                              />
                            )}
                            <Droplets className={`h-4 w-4 ${soilTapped ? 'text-sky-300' : 'text-amber-100'}`} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-forest">
                              {soilTapped ? 'Soil Test Complete' : 'Tap Soil to Test Moisture'}
                            </p>
                            <p className="text-[11px] text-slate-600">
                              {soilTapped
                                ? `Top 2 inches dry → Pour 150 ml (${product.wateringFrequency})`
                                : 'Touch organic mix to inspect root hydration rhythm'}
                            </p>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {careTab === 'dimensions' && (
                  <div className="space-y-3">
                    <p>
                      <strong className="text-forest">{product.height}</strong> in a <strong>{product.potSize}</strong>. {product.careInstructions}
                    </p>
                    {/* #8 Pressed Herbarium Archival Sheet + #12 Origami Kraft-Paper Fold */}
                    <button
                      type="button"
                      onClick={() => setHerbariumOpen((o) => !o)}
                      className="inline-flex items-center gap-2 rounded-full border border-amber-800/25 bg-[#F6EFE2] px-4 py-1.5 text-xs font-bold text-amber-950 hover:bg-[#EFE2CB] transition"
                    >
                      <Leaf className="h-3.5 w-3.5 text-forest" />
                      {herbariumOpen ? 'Fold Herbarium Sheet' : 'Open Pressed Herbarium Record'}
                    </button>

                    <AnimatePresence>
                      {herbariumOpen && (
                        <motion.div
                          initial={{ opacity: 0, rotateX: -28, scaleY: 0.85 }}
                          animate={{ opacity: 1, rotateX: 0, scaleY: 1 }}
                          exit={{ opacity: 0, rotateX: -24, scaleY: 0.85 }}
                          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                          style={{ transformOrigin: 'top center', perspective: '800px' }}
                          className="kraft-paper-texture relative overflow-hidden rounded-2xl border border-amber-900/25 p-4 text-xs text-amber-950 shadow-inner"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-900/70">
                                Herbarium Archive · Specimen Record
                              </p>
                              <p className="mt-1 font-display text-base italic font-bold text-forest">
                                {product.name} ({product.category})
                              </p>
                              <p className="mt-1 text-[11px] text-amber-950/80">
                                Acclimatized 21 days in living compost · Grown for {product.environment} sanctuaries.
                              </p>
                            </div>
                            {/* Animated Burgundy Wax Nursery Seal */}
                            <motion.div
                              initial={{ scale: 1.5, rotate: -18, opacity: 0 }}
                              animate={{ scale: 1, rotate: -6, opacity: 1 }}
                              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-rose-900/30 bg-rose-800 text-[10px] font-extrabold text-amber-100 shadow-md"
                            >
                              GB·26
                            </motion.div>
                          </div>
                          <svg viewBox="0 0 260 44" fill="none" className="mt-2 h-8 w-full">
                            <motion.path
                              d="M 8 32 Q 70 12, 130 24 T 248 16"
                              stroke="#5D4037"
                              strokeOpacity="0.45"
                              strokeWidth="1.5"
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.9 }}
                            />
                          </svg>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Animated Quantity Selector & Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-2xl border border-emerald-200 bg-white overflow-hidden">
              <motion.button
                whileTap={{ scale: 0.85 }}
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-4 py-2.5 font-bold text-forest hover:bg-mint/40"
              >
                -
              </motion.button>
              <AnimatePresence mode="wait">
                <motion.span
                  key={quantity}
                  initial={{ y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 8, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="w-8 text-center text-sm font-bold"
                >
                  {quantity}
                </motion.span>
              </AnimatePresence>
              <motion.button
                whileTap={{ scale: 0.85 }}
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                className="px-4 py-2.5 font-bold text-forest hover:bg-mint/40"
              >
                +
              </motion.button>
            </div>

            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              disabled={outOfStock}
              onClick={handleAdd}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-forest px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-leaf disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Cart
            </motion.button>

            <button
              type="button"
              onClick={async () => {
                const url = window.location.href;
                if (navigator.share) {
                  try {
                    await navigator.share({ title: product.name, text: `Check out ${product.name} on GreenBuddy!`, url });
                    return;
                  } catch {
                    // Fallback to clipboard
                  }
                }
                navigator.clipboard?.writeText(url);
                showToast('Plant link copied!');
              }}
              title="Share Plant"
              className="inline-flex items-center justify-center rounded-2xl border border-emerald-200 bg-white p-3.5 text-forest hover:bg-mint transition"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="flex items-center justify-center gap-2 rounded-2xl bg-leaf px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-forest disabled:opacity-50"
            >
              <Zap className="h-4 w-4" />
              Buy Now
            </motion.button>

            <WishlistButton productId={product._id} className="h-12 w-12 border border-emerald-200" />

            <a
              href={`https://wa.me/919876543210?text=${encodeURIComponent(`Hi GreenBuddy! I have a question about ${product.name} (₹${product.price}).`)}`}
              target="_blank"
              rel="noreferrer"
              title="Ask on WhatsApp"
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          </div>

          {outOfStock && (
            <button
              type="button"
              onClick={() => {
                try {
                  const alerts = JSON.parse(localStorage.getItem('gb_stock_alerts') || '[]');
                  if (!alerts.includes(product._id)) {
                    localStorage.setItem('gb_stock_alerts', JSON.stringify([...alerts, product._id]));
                  }
                  setStockAlertSet(true);
                  showToast('We will alert you when this plant is back in stock!');
                } catch {
                  setStockAlertSet(true);
                }
              }}
              className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
                stockAlertSet
                  ? 'border-emerald-300 bg-mint text-forest'
                  : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
              }`}
            >
              <Bell className="h-4 w-4" />
              {stockAlertSet ? 'Back-in-Stock Alert Enabled' : 'Notify Me When Back in Stock'}
            </button>
          )}

          {/* Pincode Delivery Check */}
          <div className="mt-5 rounded-2xl border border-emerald-100 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <MapPin className="h-4 w-4 text-leaf shrink-0" />
              <input
                type="text"
                maxLength={6}
                placeholder="Enter 6-digit pincode for delivery check"
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                className="flex-1 rounded-xl border border-emerald-200 bg-cream px-3 py-2 text-xs outline-none focus:border-leaf"
              />
              <button
                type="button"
                onClick={() => {
                  if (pincode.length !== 6) {
                    setPincodeStatus({ ok: false, text: 'Enter a valid 6-digit Indian pincode.' });
                    return;
                  }
                  const days = Number(pincode[0]) <= 6 ? '2–4 days' : '4–6 days';
                  setPincodeStatus({
                    ok: true,
                    text: `Delivery available to ${pincode} in ${days} • Free delivery on orders ₹999+`,
                  });
                }}
                className="rounded-xl bg-forest px-4 py-2 text-xs font-bold text-white hover:bg-leaf"
              >
                Check
              </button>
            </div>
            {pincodeStatus && (
              <p
                className={`mt-2 text-xs font-semibold ${
                  pincodeStatus.ok ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {pincodeStatus.text}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Related Plants Displayed Like a Wooden Nursery Shelf */}
      {related.length > 0 && (
        <section className="mt-16">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-leaf">
              Greenhouse Shelf Companions
            </p>
            <h2 className="font-display text-2xl font-extrabold text-forest">
              More From {product.category}
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p, idx) => (
              <ProductCard key={p._id} product={p} index={idx} />
            ))}
          </div>
          <div className="wooden-nursery-shelf mt-3 h-4 w-full rounded-full" />
        </section>
      )}

      {/* Customer Reviews */}
      <section className="mt-16 border-t border-emerald-100 pt-10">
        <h2 className="font-display text-2xl font-bold text-forest">
          Customer Reviews ({reviews.length})
        </h2>
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <form
            onSubmit={handleReviewSubmit}
            className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm"
          >
            <h3 className="text-sm font-bold text-forest">Write a Review</h3>
            <div className="mt-3 flex gap-1.5">
              {[1, 2, 3, 4, 5].map((num) => (
                <button key={num} type="button" onClick={() => setRating(num)}>
                  <Star
                    className={`h-5 w-5 ${
                      num <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share how this plant arrived and is thriving..."
              className="mt-3 w-full rounded-xl border border-emerald-200 bg-cream p-3 text-sm outline-none focus:border-leaf"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="mt-3 w-full rounded-xl bg-forest py-2.5 text-xs font-bold text-white hover:bg-leaf"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-2">
            {reviews.length === 0 ? (
              <div className="rounded-3xl border border-emerald-100 bg-white p-8 text-center text-sm text-slate-500">
                No reviews yet. Be the first gardener to share your experience!
              </div>
            ) : (
              reviews.map((r) => (
                <div
                  key={r._id}
                  className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-forest">
                      {r.userId?.name || 'Verified Gardener'}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mt-1 flex gap-0.5">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
