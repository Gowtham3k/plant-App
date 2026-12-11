import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Sun, Leaf, ArrowRight, Eye } from 'lucide-react';
import api from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { usePageTransition } from '../../context/PageTransitionContext';

const QUICK_COLLECTIONS = [
  'Indoor Plants',
  'Flowering Plants',
  'Succulents',
  'Bonsai Plants',
  'Hanging Plants',
  'Air Purifying Plants',
];

export default function QuickCommandPalette() {
  const { commandOpen, setCommandOpen, openQuickView } = useStore();
  const { navigateWithTransition } = usePageTransition();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (commandOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [commandOpen]);

  useEffect(() => {
    if (!commandOpen) return;
    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get('/products', {
          params: { search: query.trim() || undefined, limit: 6, sort: 'popular' },
        });
        if (active) setResults(res.data.data || []);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setSearching(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, commandOpen]);

  return (
    <AnimatePresence>
      {commandOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => setCommandOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-deepForest/45 px-4 pt-20 backdrop-blur-md"
        >
          {/* Origami Kraft-Paper Fold Opening */}
          <motion.div
            initial={{ opacity: 0, rotateX: -20, scale: 0.94, y: -16 }}
            animate={{ opacity: 1, rotateX: 0, scale: 1, y: 0 }}
            exit={{ opacity: 0, rotateX: -14, scale: 0.96, y: -12 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            style={{ transformOrigin: 'top center', perspective: '900px' }}
            onClick={(e) => e.stopPropagation()}
            className="night-surface w-full max-w-2xl overflow-hidden rounded-[28px] border border-emerald-200/80 bg-white/95 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 border-b border-emerald-100 px-5 py-4">
              <Search className="h-5 w-5 text-leaf shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search botanical specimens, indoor plants, bonsai..."
                className="flex-1 bg-transparent text-sm font-medium text-forest outline-none placeholder:text-slate-400"
              />
              <kbd className="hidden sm:inline-block rounded-md border border-emerald-200 bg-cream px-2 py-0.5 text-[10px] font-bold text-slate-500">
                ESC
              </kbd>
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="rounded-xl p-1.5 text-slate-500 hover:bg-mint/50"
                aria-label="Close Quick Search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-5 space-y-5">
              <div>
                <p className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-leaf">
                  Jump to Collection
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_COLLECTIONS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => {
                        setCommandOpen(false);
                        navigateWithTransition(`/plants?category=${encodeURIComponent(col)}`, 'shopToCategory');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-mint/45 px-3 py-1 text-xs font-bold text-forest hover:bg-forest hover:text-white transition"
                    >
                      <Leaf className="h-3 w-3" />
                      {col}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-leaf">
                  {searching ? 'Scanning Conservatory...' : 'Botanical Matches'}
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {results.map((prod) => (
                    <div
                      key={prod._id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-cream/70 p-2.5 hover:border-leaf transition"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setCommandOpen(false);
                          navigateWithTransition(`/plants/${prod._id}`, 'productExpand', {
                            productImage: prod.images?.[0],
                          });
                        }}
                        className="flex flex-1 items-center gap-3 text-left min-w-0"
                      >
                        <img
                          src={prod.images?.[0]}
                          alt={prod.name}
                          className="h-12 w-12 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-display text-xs font-bold text-forest">
                            {prod.name}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-bold text-leaf">₹{prod.price}</span>
                            <span className="inline-flex items-center gap-0.5 truncate">
                              <Sun className="h-3 w-3 text-amber-500" />
                              {prod.sunlight?.split(' ')[0] || 'Indirect'}
                            </span>
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCommandOpen(false);
                          openQuickView(prod);
                        }}
                        title="Slide-Over Quick View"
                        className="rounded-xl bg-white p-2 text-forest shadow-xs hover:bg-forest hover:text-white transition"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {query.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      navigateWithTransition(`/plants?search=${encodeURIComponent(query.trim())}`, 'shopToCategory');
                    }}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-2.5 text-xs font-bold text-white hover:bg-leaf transition"
                  >
                    View all results for &ldquo;{query.trim()}&rdquo;
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
