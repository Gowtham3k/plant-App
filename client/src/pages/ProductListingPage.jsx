import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, ChevronDown, Palette, Gauge, Scale, X } from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/shop/ProductCard';
import { SplitTextReveal } from '../components/animations/CinematicScrollModules';
import { WALL_TONES } from '../components/animations/BotanicalPhase2Effects';
import {
  ProductLoadingState,
  SearchEmptyState,
} from '../components/animations/BotanicalStates';

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { wallTone, setWallTone } = useStore();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [environment, setEnvironment] = useState(searchParams.get('environment') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');
  const [careNeedle, setCareNeedle] = useState(50); // 0=Low-Maintenance, 50=Balanced, 100=Collector
  const [compareList, setCompareList] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const toggleCompare = (prod) => {
    setCompareList((prev) => {
      if (prev.some((p) => p._id === prod._id)) {
        return prev.filter((p) => p._id !== prod._id);
      }
      if (prev.length >= 2) {
        return [prev[1], prod];
      }
      return [...prev, prod];
    });
  };

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data || [])).catch(() => {});
  }, []);

  // Sync URL query updates when navigating between categories
  useEffect(() => {
    const urlCat = searchParams.get('category') || 'All';
    const urlEnv = searchParams.get('environment') || '';
    if (urlCat !== category) setCategory(urlCat);
    if (urlEnv !== environment) setEnvironment(urlEnv);
  }, [searchParams]);

  const fetchProducts = async (targetPage = 1, append = false) => {
    setLoading(true);
    try {
      const params = { page: targetPage, limit: 8, sort };
      if (search.trim()) params.search = search.trim();
      if (category && category !== 'All') params.category = category;
      if (environment) params.environment = environment;
      if (maxPrice) params.maxPrice = maxPrice;

      const res = await api.get('/products', { params });
      const list = res.data.data || [];
      setProducts((prev) => (append ? [...prev, ...list] : list));
      setHasMore(Boolean(res.data.pagination?.hasMore));
      setPage(targetPage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1, false);
    const nextParams = {};
    if (category !== 'All') nextParams.category = category;
    if (environment) nextParams.environment = environment;
    if (search) nextParams.search = search;
    if (maxPrice) nextParams.maxPrice = maxPrice;
    if (sort !== 'popular') nextParams.sort = sort;
    setSearchParams(nextParams, { replace: true });
  }, [category, environment, maxPrice, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts(1, false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <SplitTextReveal
            as="h1"
            text="Botanical Nursery Catalog"
            className="font-display text-3xl font-extrabold text-forest sm:text-4xl"
          />
          <p className="mt-1 text-sm text-slate-600">
            Explore living plants arranged by collection, sunlight, and care rhythm.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-forest hover:bg-mint"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {filtersOpen ? 'Hide Filters' : 'Show Filters'}
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${filtersOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {/* Animated Horizontal Category Navigation Bar */}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
        {['All', ...categories.map((c) => c.name)].map((catName) => {
          const active = category === catName;
          return (
            <button
              key={catName}
              type="button"
              onClick={() => setCategory(catName)}
              className={`relative shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                active ? 'text-white' : 'bg-white text-forest border border-emerald-100 hover:bg-mint/50'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="shopCatPill"
                  className="absolute inset-0 -z-0 rounded-full bg-forest"
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                />
              )}
              <span className="relative z-10">{catName}</span>
            </button>
          );
        })}
      </div>

      {/* Slide-in Filter Panel */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            className="mb-8 overflow-hidden rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm"
          >
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <form onSubmit={handleSearchSubmit} className="relative lg:col-span-2">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Monstera, Bonsai, Cactus..."
                  className="w-full rounded-xl border border-emerald-200 bg-cream py-2.5 pl-10 pr-20 text-sm outline-none focus:border-leaf"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 rounded-lg bg-forest px-3 py-1.5 text-xs font-bold text-white hover:bg-leaf"
                >
                  Search
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-emerald-200 bg-cream p-1 text-xs font-bold">
                {[
                  ['', 'All'],
                  ['indoor', 'Indoor'],
                  ['outdoor', 'Outdoor'],
                ].map(([val, lbl]) => {
                  const active = environment === val;
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setEnvironment(val)}
                      className={`relative flex-1 rounded-lg px-2.5 py-2 transition ${
                        active ? 'text-white' : 'text-forest hover:text-leaf'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="liveEnvPill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 -z-0 rounded-lg bg-forest shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{lbl}</span>
                    </button>
                  );
                })}
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-xl border border-emerald-200 bg-cream px-3 py-2.5 text-sm outline-none focus:border-leaf"
              >
                <option value="popular">Sort: Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-50 pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-forest">Max Price:</span>
                {[
                  ['', 'Any'],
                  ['400', 'Under ₹400'],
                  ['750', 'Under ₹750'],
                  ['1200', 'Under ₹1200'],
                ].map(([val, label]) => {
                  const active = maxPrice === val;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setMaxPrice(val)}
                      className={`relative rounded-full px-3 py-1 font-semibold transition ${
                        active ? 'text-white' : 'bg-mint/50 text-forest hover:bg-mint'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="livePricePill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 -z-0 rounded-full bg-forest shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>

              {(search || category !== 'All' || environment || maxPrice || sort !== 'popular' || careNeedle !== 50) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                    setEnvironment('');
                    setMaxPrice('');
                    setSort('popular');
                    setCareNeedle(50);
                  }}
                  className="rounded-full border border-emerald-200 bg-cream px-3 py-1 font-bold text-forest hover:bg-mint transition"
                >
                  Clear All Filters
                </button>
              )}
            </div>

            {/* #13 Wall Color Swatch Matcher & #18 Tactile Care Needle Slider */}
            <div className="mt-4 grid gap-4 border-t border-emerald-50 pt-4 md:grid-cols-2">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-forest">
                  <Palette className="h-3.5 w-3.5 text-leaf" />
                  Match Home Wall:
                </span>
                {Object.values(WALL_TONES).map((wt) => (
                  <button
                    key={wt.id}
                    type="button"
                    onClick={() => setWallTone(wt.id)}
                    title={wt.label}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                      wallTone === wt.id
                        ? 'border-forest bg-mint text-forest shadow-xs'
                        : 'border-emerald-100 bg-white text-slate-600 hover:border-emerald-300'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: wt.swatch }}
                      className="h-3 w-3 rounded-full border border-black/20"
                    />
                    {wt.label}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-cream/70 px-3.5 py-2.5 text-xs">
                <div className="flex items-center justify-between font-bold text-forest">
                  <span className="inline-flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-leaf" />
                    Care Needle:
                  </span>
                  <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] text-forest">
                    {careNeedle < 35
                      ? 'Busy Beginner (Forget-Friendly)'
                      : careNeedle > 65
                      ? 'Rare Conservatory Collector'
                      : 'All Care Levels'}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={careNeedle}
                  onChange={(e) => setCareNeedle(Number(e.target.value))}
                  aria-label="Filter between Low-Maintenance and Rare Collector plants"
                  className="mt-1.5 w-full accent-leaf cursor-pointer"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Grid or Natural Loading / Empty States */}
      {loading && products.length === 0 ? (
        <ProductLoadingState />
      ) : products.length === 0 ? (
        <SearchEmptyState
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setEnvironment('');
                setMaxPrice('');
                setSort('popular');
              }}
              className="mt-5 rounded-full bg-leaf px-6 py-2.5 text-xs font-bold text-white hover:bg-forest"
            >
              Reset Nursery Filters
            </button>
          }
        />
      ) : (
        <>
          {(() => {
            const needleFiltered =
              careNeedle < 35
                ? products.filter((p) =>
                    /succulent|cactus|air|snake|pothos|zz|spider|aloe|jade/i.test(
                      `${p.category} ${p.name} ${p.wateringFrequency}`
                    )
                  )
                : careNeedle > 65
                ? products.filter(
                    (p) =>
                      /bonsai|orchid|monstera|flower|rose|jasmine|fiddle|medicinal/i.test(
                        `${p.category} ${p.name}`
                      ) || p.price >= 550
                  )
                : products;
            const visibleList = needleFiltered.length > 0 ? needleFiltered : products;
            return (
              <motion.div layout className="space-y-8">
                {Array.from({ length: Math.ceil(visibleList.length / 4) }).map((_, shelfIdx) => {
                  const shelfItems = visibleList.slice(shelfIdx * 4, shelfIdx * 4 + 4);
                  return (
                    <div key={shelfIdx} className="space-y-4">
                      <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {shelfItems.map((p, idx) => {
                          const isCompared = compareList.some((c) => c._id === p._id);
                          return (
                            <div key={p._id} className="space-y-1.5">
                              <ProductCard product={p} index={shelfIdx * 4 + idx} />
                              <button
                                type="button"
                                onClick={() => toggleCompare(p)}
                                className={`flex w-full items-center justify-center gap-1.5 rounded-xl border py-1.5 text-[11px] font-bold transition ${
                                  isCompared
                                    ? 'border-forest bg-forest text-white'
                                    : 'border-emerald-100 bg-white text-forest hover:bg-mint/50'
                                }`}
                              >
                                <Scale className="h-3 w-3" />
                                {isCompared ? 'Selected for Compare' : 'Compare Plant'}
                              </button>
                            </div>
                          );
                        })}
                      </motion.div>
                      <div className="wooden-nursery-shelf h-3.5 w-full rounded-full opacity-90" />
                    </div>
                  );
                })}
              </motion.div>
            );
          })()}

          {hasMore && (
            <div className="mt-10 text-center">
              <button
                type="button"
                disabled={loading}
                onClick={() => fetchProducts(page + 1, true)}
                className="rounded-full border border-emerald-200 bg-white px-8 py-3 text-sm font-bold text-forest shadow-sm transition hover:bg-mint"
              >
                {loading ? 'Loading...' : 'Load More Plants'}
              </button>
            </div>
          )}
        </>
      )}

      {/* Floating Compare Bar */}
      {compareList.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-emerald-200 bg-forest px-5 py-2.5 text-xs font-bold text-white shadow-xl">
          <span>{compareList.length}/2 selected</span>
          {compareList.length === 2 && (
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="rounded-full bg-amber-400 px-3.5 py-1 text-[#07130E] font-extrabold hover:bg-amber-300"
            >
              Compare Now
            </button>
          )}
          <button
            type="button"
            onClick={() => setCompareList([])}
            className="text-emerald-200 hover:text-white"
          >
            Clear
          </button>
        </div>
      )}

      {/* Side-by-Side Compare Modal */}
      <AnimatePresence>
        {compareOpen && compareList.length === 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              className="w-full max-w-2xl rounded-3xl border border-emerald-100 bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between border-b border-emerald-100 pb-3">
                <h2 className="font-display text-xl font-extrabold text-forest">
                  Side-by-Side Plant Comparison
                </h2>
                <button
                  type="button"
                  onClick={() => setCompareOpen(false)}
                  className="rounded-full p-1.5 text-slate-500 hover:bg-mint"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="overflow-x-auto text-xs">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-emerald-100">
                      <th className="py-2 text-left text-slate-500">Attribute</th>
                      {compareList.map((p) => (
                        <th key={p._id} className="py-2 px-3 text-left font-bold text-forest">
                          {p.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50">
                    {[
                      ['Price', (p) => `₹${p.price}`],
                      ['Category', (p) => p.category],
                      ['Environment', (p) => p.environment],
                      ['Sunlight', (p) => p.sunlight || 'Bright indirect'],
                      ['Watering', (p) => p.wateringFrequency || 'Every 4-6 days'],
                      ['Height', (p) => p.height || '30 - 45 cm'],
                      ['Pot Size', (p) => p.potSize || '6 inch Pot'],
                      ['Rating', (p) => `★ ${p.rating}`],
                      ['Stock', (p) => (p.stock > 0 ? `${p.stock} available` : 'Out of stock')],
                    ].map(([label, fn]) => (
                      <tr key={label}>
                        <td className="py-2 font-semibold text-slate-500">{label}</td>
                        {compareList.map((p) => (
                          <td key={p._id} className="py-2 px-3 font-medium text-forest capitalize">
                            {fn(p)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
