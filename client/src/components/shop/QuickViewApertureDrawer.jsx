import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Sun, Droplets, Ruler, ArrowUpRight, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { usePageTransition } from '../../context/PageTransitionContext';

const POT_SWATCHES = [
  { id: 'cream', label: 'Cream Stone', color: '#EFE8DC', border: 'ring-stone-300' },
  { id: 'terracotta', label: 'Terracotta', color: '#C66B4D', border: 'ring-[#C66B4D]' },
  { id: 'sage', label: 'Sage Ceramic', color: '#8FA98F', border: 'ring-emerald-400' },
  { id: 'charcoal', label: 'Charcoal', color: '#374151', border: 'ring-slate-600' },
];

export default function QuickViewApertureDrawer() {
  const { quickViewProduct, closeQuickView, addToCart, showToast } = useStore();
  const { navigateWithTransition } = usePageTransition();

  const [potTone, setPotTone] = useState(POT_SWATCHES[0]);
  const [adding, setAdding] = useState(false);

  const prod = quickViewProduct;

  const handleQuickAdd = async (e) => {
    if (!prod || adding || prod.stock <= 0) return;
    setAdding(true);
    try {
      const res = await addToCart(prod._id, 1, e, prod.images?.[0]);
      if (res?.requiresAuth) {
        closeQuickView();
        navigateWithTransition('/auth', 'loginToDashboard');
      } else if (res?.ok) {
        closeQuickView();
      }
    } catch (err) {
      showToast(err.message || 'Could not add plant to cart.', 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <AnimatePresence>
      {prod && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={closeQuickView}
          className="fixed inset-0 z-50 flex justify-end bg-deepForest/40 backdrop-blur-md"
        >
          <motion.aside
            initial={{ x: '100%', opacity: 0.85 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.85 }}
            transition={{ type: 'spring', stiffness: 290, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="night-surface flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-emerald-200 bg-cream/95 p-6 shadow-2xl backdrop-blur-xl"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-mint px-3 py-1 text-[11px] font-bold text-forest">
                  {prod.category}
                </span>
                <button
                  type="button"
                  onClick={closeQuickView}
                  className="rounded-full border border-emerald-200 bg-white p-2 text-forest hover:bg-mint transition"
                  aria-label="Close Quick View"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative mt-4 overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-md">
                <img
                  src={prod.images?.[0]}
                  alt={prod.name}
                  className="h-64 w-full object-cover"
                />
                <div
                  style={{ borderColor: potTone.color }}
                  className="pointer-events-none absolute inset-0 rounded-3xl border-[6px] transition-colors duration-300"
                />
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Preview Pot Finish
                </span>
                <div className="flex items-center gap-2">
                  {POT_SWATCHES.map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      title={sw.label}
                      onClick={() => setPotTone(sw)}
                      style={{ backgroundColor: sw.color }}
                      className={`h-6 w-6 rounded-full border border-black/20 transition-transform ${
                        potTone.id === sw.id ? 'scale-115 ring-2 ring-leaf ring-offset-1' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h2 className="mt-4 font-display text-2xl font-extrabold text-forest">{prod.name}</h2>
              <div className="mt-1 flex items-center gap-3 text-sm">
                <span className="text-2xl font-extrabold text-forest">₹{prod.price}</span>
                {prod.originalPrice > prod.price && (
                  <span className="text-sm text-slate-400 line-through">₹{prod.originalPrice}</span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {prod.rating}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600">{prod.description}</p>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-2xl border border-emerald-100 bg-white p-2.5">
                  <Sun className="mx-auto h-4 w-4 text-amber-500" />
                  <p className="mt-1 font-bold text-forest line-clamp-1">{prod.sunlight}</p>
                </div>
                <div className="rounded-2xl border border-emerald-100 bg-white p-2.5">
                  <Droplets className="mx-auto h-4 w-4 text-sky-500" />
                  <p className="mt-1 font-bold text-forest line-clamp-1">{prod.wateringFrequency}</p>
                </div>
                <div className="rounded-2xl border border-emerald-100 bg-white p-2.5">
                  <Ruler className="mx-auto h-4 w-4 text-leaf" />
                  <p className="mt-1 font-bold text-forest line-clamp-1">{prod.height}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-emerald-100 pt-4">
              <button
                type="button"
                disabled={prod.stock <= 0 || adding}
                onClick={handleQuickAdd}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-leaf disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                {prod.stock <= 0 ? 'Out of Stock' : adding ? 'Adding to Sanctuary...' : 'Add to Cart'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const pid = prod._id;
                  const pImg = prod.images?.[0];
                  closeQuickView();
                  navigateWithTransition(`/plants/${pid}`, 'productExpand', { productImage: pImg });
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-emerald-200 bg-white py-3 text-xs font-bold text-forest hover:bg-mint transition"
              >
                Open Full Conservatory Page
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
