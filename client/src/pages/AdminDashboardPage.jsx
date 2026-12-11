import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  PackageCheck,
  Sprout,
  Layers,
  Users,
  LogOut,
  Plus,
  Trash2,
  ShieldAlert,
  TrendingUp,
  AlertTriangle,
  Search,
  Thermometer,
  Droplets,
  Radio,
  RefreshCw,
  Sun,
  Activity,
} from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { usePageTransition } from '../context/PageTransitionContext';

const GREENHOUSE_BAYS = [
  { id: 'tropical', name: 'Bay A · Tropical Mist', temp: '25.2°C', humidity: 74, light: 'Filtered Canopy', color: '#34D399' },
  { id: 'arid', name: 'Bay B · Succulent Dune', temp: '28.6°C', humidity: 34, light: 'Direct Solarium', color: '#FBBF24' },
  { id: 'bloom', name: 'Bay C · Orchid Conservatory', temp: '22.8°C', humidity: 62, light: 'Morning Dew', color: '#38BDF8' },
];

const ADMIN_FIREFLIES = [
  { id: 1, left: '12%', top: '24%', size: 4, dur: 8 },
  { id: 2, left: '34%', top: '72%', size: 5, dur: 11 },
  { id: 3, left: '58%', top: '18%', size: 3.5, dur: 9 },
  { id: 4, left: '78%', top: '62%', size: 4.5, dur: 10 },
  { id: 5, left: '89%', top: '28%', size: 3, dur: 12 },
];

function AnimatedAdminStat({ value = 0, prefix = '', suffix = '' }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    const startTime = performance.now();
    let raf;
    const step = (now) => {
      const p = Math.min(1, (now - startTime) / 720);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <span>
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

const ORDER_STATUSES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

const TABS = [
  { id: 'overview', label: 'Operations Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'Order Fulfillment', icon: PackageCheck },
  { id: 'inventory', label: 'Plant Inventory', icon: Sprout },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'customers', label: 'Customers', icon: Users },
];

export default function AdminDashboardPage() {
  const { user, logout, showToast } = useStore();
  const { navigateWithTransition } = usePageTransition();

  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState('All');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [custSearch, setCustSearch] = useState('');
  const [activeBay, setActiveBay] = useState(GREENHOUSE_BAYS[0]);
  const [syncing, setSyncing] = useState(false);

  const [showAddPlant, setShowAddPlant] = useState(false);
  const [newPlant, setNewPlant] = useState({
    name: '',
    category: 'Indoor Plants',
    environment: 'indoor',
    price: '',
    originalPrice: '',
    stock: '20',
    description: '',
    images: '',
    sunlight: 'Bright, indirect sunlight',
    wateringFrequency: 'Every 4-6 days',
  });

  const [newCat, setNewCat] = useState({ name: '', description: '', image: '' });

  const loadAllAdminData = useCallback(async () => {
    if (!user || user.role !== 'admin') {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [dashRes, ordRes, prodRes, catRes, custRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/orders', { params: orderFilter !== 'All' ? { status: orderFilter } : {} }),
        api.get('/products', { params: { limit: 48 } }),
        api.get('/categories'),
        api.get('/admin/customers', { params: custSearch ? { search: custSearch } : {} }),
      ]);
      setDashboard(dashRes.data.data);
      setOrders(ordRes.data.data || []);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
      setCustomers(custRes.data.data || []);
    } catch (err) {
      showToast(err.message || 'Unable to load admin console data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, orderFilter, custSearch, showToast]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#081510] px-4 text-emerald-50">
        <div className="max-w-md rounded-3xl border border-amber-400/25 bg-[#0E231B] p-8 text-center shadow-2xl">
          <ShieldAlert className="mx-auto h-11 w-11 text-amber-300" />
          <h1 className="mt-4 font-display text-2xl font-bold">Admin Operations Console</h1>
          <p className="mt-2 text-xs text-emerald-100/75">
            Sign in with an administrator account to manage GreenBuddy inventory, orders, and analytics.
          </p>
          <button
            type="button"
            onClick={() => navigateWithTransition('/auth?mode=login', 'loginToDashboard')}
            className="mt-6 rounded-full bg-amber-400 px-6 py-2.5 text-xs font-extrabold text-[#081510] hover:bg-amber-300 transition"
          >
            Go to Admin Sign In
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#081510] px-4 text-emerald-50">
        <div className="max-w-md rounded-3xl border border-rose-400/25 bg-[#0E231B] p-8 text-center shadow-2xl">
          <ShieldAlert className="mx-auto h-11 w-11 text-rose-400" />
          <h1 className="mt-4 font-display text-2xl font-bold">Customer Account Detected</h1>
          <p className="mt-2 text-xs text-emerald-100/75">
            This command console is restricted to store administrators. Visit your personal Garden Sanctuary dashboard to manage orders and plants.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigateWithTransition('/account', 'portal')}
              className="rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-bold text-[#081510] hover:bg-emerald-400"
            >
              My Customer Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigateWithTransition('/shop', 'homeToShop')}
              className="rounded-full border border-emerald-200/30 px-5 py-2.5 text-xs font-bold text-emerald-100 hover:bg-white/10"
            >
              Browse Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    try {
      await api.put(`/admin/orders/${orderId}`, { orderStatus: nextStatus });
      showToast(`Order marked ${nextStatus}.`);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Status update failed.', 'error');
    }
  };

  const handleCreatePlant = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products', {
        ...newPlant,
        price: Number(newPlant.price),
        originalPrice: Number(newPlant.originalPrice || newPlant.price),
        stock: Number(newPlant.stock || 15),
        images: newPlant.images
          ? newPlant.images.split(',').map((s) => s.trim()).filter(Boolean)
          : ['https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=900&q=80'],
      });
      showToast('New plant added to nursery catalog.');
      setShowAddPlant(false);
      setNewPlant({
        name: '',
        category: categories[0]?.name || 'Indoor Plants',
        environment: 'indoor',
        price: '',
        originalPrice: '',
        stock: '20',
        description: '',
        images: '',
        sunlight: 'Bright, indirect sunlight',
        wateringFrequency: 'Every 4-6 days',
      });
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Unable to add plant.', 'error');
    }
  };

  const handleQuickStockAdjust = async (prod, delta) => {
    try {
      const nextStock = Math.max(0, Number(prod.stock || 0) + delta);
      await api.put(`/products/${prod._id}`, { stock: nextStock });
      showToast(`${prod.name} stock updated to ${nextStock}.`);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Stock update failed.', 'error');
    }
  };

  const handleDeletePlant = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from the nursery catalog?`)) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Plant removed from catalog.');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Delete failed.', 'error');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', {
        name: newCat.name,
        description: newCat.description,
        image:
          newCat.image ||
          'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=700&q=80',
      });
      showToast('Category added.');
      setNewCat({ name: '', description: '', image: '' });
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to add category.', 'error');
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await api.delete(`/categories/${id}`);
      showToast('Category deleted.');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Delete category failed.', 'error');
    }
  };

  const totals = dashboard?.totals || {};
  const maxRevenue = Math.max(1, ...(dashboard?.salesSeries || []).map((s) => s.revenue || 0));
  const totalSkus = Math.max(1, totals.products || 1);
  const stockHealthPct = Math.round(((totalSkus - (totals.lowStockCount || 0)) / totalSkus) * 100);
  const ringCircumference = 2 * Math.PI * 44;

  const handleManualSync = async () => {
    setSyncing(true);
    await loadAllAdminData();
    setTimeout(() => setSyncing(false), 500);
    showToast('Atlas telemetry synced!');
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#07130E] text-emerald-50">
      {/* Subtle Dark Architectural Glasshouse Blueprint Grid + Bioluminescent Fireflies */}
      <div
        aria-hidden
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(52,211,153,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(52,211,153,0.04) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
        className="pointer-events-none fixed inset-0 z-0"
      />
      <motion.div
        aria-hidden
        animate={{ opacity: [0.16, 0.3, 0.16], scale: [1, 1.06, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed -top-48 right-0 z-0 h-[520px] w-[520px] rounded-full bg-amber-400/10 blur-[120px]"
      />
      {ADMIN_FIREFLIES.map((f) => (
        <motion.div
          key={f.id}
          aria-hidden
          style={{ left: f.left, top: f.top, width: f.size, height: f.size }}
          animate={{ y: [0, -22, 6, 0], x: [0, 12, -8, 0], opacity: [0.15, 0.75, 0.2] }}
          transition={{ duration: f.dur, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none fixed z-0 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.85)]"
        />
      ))}

      {/* Top Operations Header — Pure Admin Operations Only (No Storefront Links) */}
      <header className="sticky top-0 z-30 border-b border-amber-400/20 bg-[#0B1D15]/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 12, scale: 1.06 }}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 border border-amber-300/40 text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.18)]"
            >
              <LayoutDashboard className="h-5 w-5" />
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-extrabold tracking-tight text-white">
                  GreenBuddy Operations Console
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 border border-emerald-400/30">
                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                  Live Telemetry
                </span>
              </div>
              <p className="text-[11px] text-emerald-200/65">
                Signed in as {user.name} ({user.email})
              </p>
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-3.5 whitespace-nowrap rounded-full border border-emerald-400/20 bg-[#07130E]/85 px-4 py-1.5 text-[11px] text-emerald-200/85">
            <span className="inline-flex items-center gap-1.5">
              <Thermometer className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span>{activeBay.temp}</span>
            </span>
            <span className="text-emerald-500/35">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Droplets className="h-3.5 w-3.5 text-sky-300 shrink-0" />
              <span>Mist {activeBay.humidity}%</span>
            </span>
            <span className="text-emerald-500/35">|</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
              <Radio className="h-3.5 w-3.5 shrink-0" />
              <span>Atlas DB Synced</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={handleManualSync}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-950/60 px-4 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-900/70 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin text-amber-300' : ''}`} />
              Sync Atlas
            </motion.button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigateWithTransition('/auth?mode=login', 'loginToDashboard');
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-extrabold text-[#07130E] hover:bg-amber-300 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[240px_1fr]">
        {/* Left Operations Navigation Rail */}
        <aside className="h-fit rounded-3xl border border-emerald-400/15 bg-[#0B1D15]/90 p-3 space-y-1.5 backdrop-blur-md">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative z-10 flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                  active ? 'text-[#07130E]' : 'text-emerald-100/75 hover:bg-emerald-900/45 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="adminActiveTabPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-300 shadow-md"
                  />
                )}
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Main Console Workspace */}
        <main className="space-y-6">
          {loading && !dashboard ? (
            <div className="rounded-3xl border border-emerald-400/15 bg-[#0B1D15] p-12 text-center text-sm text-emerald-200/70">
              Loading GreenBuddy nursery telemetry...
            </div>
          ) : null}

          <AnimatePresence mode="wait">
            {tab === 'overview' && dashboard && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Top 4 Admin KPI Cards with Animated Rolling Counters & Live Sparklines */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      label: 'Total Revenue',
                      raw: totals.revenue || 0,
                      prefix: '₹',
                      sub: 'Excl. cancelled',
                      accent: 'text-amber-300',
                      stroke: '#FBBF24',
                      curve: 'M2 22 C 16 18, 24 20, 38 12 T 78 6',
                    },
                    {
                      label: 'Total Orders',
                      raw: totals.orders || 0,
                      prefix: '',
                      sub: 'Fulfillment pipeline',
                      accent: 'text-emerald-300',
                      stroke: '#34D399',
                      curve: 'M2 20 C 18 16, 30 14, 48 10 T 78 5',
                    },
                    {
                      label: 'Customer Accounts',
                      raw: totals.customers || 0,
                      prefix: '',
                      sub: 'Registered buyers',
                      accent: 'text-sky-300',
                      stroke: '#38BDF8',
                      curve: 'M2 23 C 20 20, 35 16, 52 12 T 78 8',
                    },
                    {
                      label: 'Nursery SKUs',
                      raw: totals.products || 0,
                      prefix: '',
                      sub: `${totals.lowStockCount || 0} low-stock alerts`,
                      accent: totals.lowStockCount > 0 ? 'text-rose-300' : 'text-emerald-300',
                      stroke: totals.lowStockCount > 0 ? '#FB7185' : '#34D399',
                      curve: 'M2 14 C 18 12, 34 15, 50 11 T 78 7',
                    },
                  ].map((kpi, idx) => (
                    <motion.div
                      key={kpi.label}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.07 }}
                      whileHover={{
                        y: -5,
                        borderColor: 'rgba(251, 191, 36, 0.45)',
                        boxShadow: '0 14px 32px -10px rgba(251,191,36,0.18)',
                      }}
                      className="relative overflow-hidden rounded-3xl border border-emerald-400/15 bg-[#0B1D15]/95 p-5 shadow-lg transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-200/60">
                            {kpi.label}
                          </p>
                          <p className={`mt-2 font-display text-3xl font-extrabold ${kpi.accent}`}>
                            <AnimatedAdminStat value={kpi.raw} prefix={kpi.prefix} />
                          </p>
                        </div>
                        <svg viewBox="0 0 80 28" className="h-8 w-20 shrink-0 overflow-visible">
                          <motion.path
                            d={kpi.curve}
                            fill="none"
                            stroke={kpi.stroke}
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            initial={{ pathLength: 0, opacity: 0.3 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 1.1, delay: idx * 0.12, ease: 'easeOut' }}
                          />
                        </svg>
                      </div>
                      <p className="mt-1.5 text-[11px] text-emerald-100/60">{kpi.sub}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Unique Botanical Biosphere Telemetry Strip: Health Radar + Interactive Bay Micro-Climate */}
                <div className="grid gap-6 lg:grid-cols-[310px_1fr]">
                  <div className="rounded-3xl border border-emerald-400/15 bg-[#0B1D15]/95 p-6 flex items-center gap-5">
                    <div className="relative h-28 w-28 shrink-0">
                      <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
                        <circle
                          cx="55"
                          cy="55"
                          r="44"
                          fill="none"
                          stroke="rgba(52,211,153,0.14)"
                          strokeWidth="9"
                        />
                        <motion.circle
                          cx="55"
                          cy="55"
                          r="44"
                          fill="none"
                          stroke="#34D399"
                          strokeWidth="9"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          initial={{ strokeDashoffset: ringCircumference }}
                          animate={{
                            strokeDashoffset:
                              ringCircumference - (stockHealthPct / 100) * ringCircumference,
                          }}
                          transition={{ duration: 1.1, ease: 'easeOut' }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-display text-xl font-extrabold text-white">
                          {stockHealthPct}%
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                          Healthy
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <p className="font-display text-base font-bold text-white">
                        Nursery Vitality
                      </p>
                      <p className="text-emerald-200/70">
                        {totals.categories || 0} active botanical collections monitored.
                      </p>
                      <p className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        <Activity className="h-3 w-3" />
                        Zero critical stockouts
                      </p>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-emerald-400/15 bg-[#0B1D15]/95 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                        <Sun className="h-4 w-4 text-amber-300" />
                        Greenhouse Micro-Climate Bays
                      </h2>
                      <div className="flex flex-wrap gap-1.5">
                        {GREENHOUSE_BAYS.map((bay) => {
                          const active = activeBay.id === bay.id;
                          return (
                            <button
                              key={bay.id}
                              type="button"
                              onClick={() => setActiveBay(bay)}
                              className={`relative rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                active
                                  ? 'bg-amber-400 text-[#07130E]'
                                  : 'bg-[#07130E] text-emerald-200/75 border border-emerald-400/20 hover:text-white'
                              }`}
                            >
                              {bay.name.split(' · ')[0]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <motion.div
                      key={activeBay.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 grid gap-3 sm:grid-cols-3"
                    >
                      <div className="rounded-2xl border border-emerald-400/15 bg-[#07130E]/90 p-3.5 text-xs">
                        <p className="text-emerald-200/60">Zone &amp; Temperature</p>
                        <p className="mt-1 font-display text-lg font-bold text-white">
                          {activeBay.temp}
                        </p>
                        <p className="text-[11px] text-amber-300">{activeBay.name}</p>
                      </div>
                      <div className="rounded-2xl border border-emerald-400/15 bg-[#07130E]/90 p-3.5 text-xs">
                        <p className="text-emerald-200/60">Relative Humidity</p>
                        <p className="mt-1 font-display text-lg font-bold text-sky-300">
                          {activeBay.humidity}%
                        </p>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-emerald-950">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${activeBay.humidity}%` }}
                            transition={{ duration: 0.6 }}
                            style={{ backgroundColor: activeBay.color }}
                            className="h-full rounded-full"
                          />
                        </div>
                      </div>
                      <div className="rounded-2xl border border-emerald-400/15 bg-[#07130E]/90 p-3.5 text-xs">
                        <p className="text-emerald-200/60">Light Exposure</p>
                        <p className="mt-1 font-display text-lg font-bold text-emerald-300">
                          {activeBay.light}
                        </p>
                        <p className="text-[11px] text-emerald-200/65">Automated louver control</p>
                      </div>
                    </motion.div>
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  {/* 6-Month Revenue Telemetry Rising Bars */}
                  <div className="rounded-3xl border border-emerald-400/15 bg-[#0B1D15]/95 p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                        <TrendingUp className="h-4 w-4 text-amber-300" />
                        6-Month Revenue Velocity
                      </h2>
                      <span className="text-[11px] text-emerald-200/60">MongoDB Live</span>
                    </div>
                    <div className="mt-6 flex items-end gap-3 h-40">
                      {(dashboard.salesSeries || []).map((pt, bIdx) => {
                        const pct = Math.max(8, Math.round(((pt.revenue || 0) / maxRevenue) * 100));
                        return (
                          <div key={pt.month} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                            <span className="text-[10px] font-bold text-amber-200">
                              {pt.revenue > 0 ? `₹${pt.revenue}` : '0'}
                            </span>
                            <motion.div
                              initial={{ height: '0%' }}
                              animate={{ height: `${pct}%` }}
                              transition={{ duration: 0.7, delay: bIdx * 0.08, ease: 'easeOut' }}
                              className="w-full rounded-t-xl bg-gradient-to-t from-emerald-600 to-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.2)]"
                            />
                            <span className="text-[10px] font-semibold text-emerald-200/70">
                              {pt.month}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Category Inventory Breakdown Smooth Growth Bars */}
                  <div className="rounded-3xl border border-emerald-400/15 bg-[#0B1D15]/95 p-6">
                    <h2 className="font-display text-lg font-bold text-white">
                      Stock by Botanical Category
                    </h2>
                    <div className="admin-dark-scroll mt-4 space-y-3 max-h-52 overflow-y-auto pr-2">
                      {(dashboard.categoryStock || []).map((cat, cIdx) => (
                        <div key={cat.category} className="space-y-1 text-xs">
                          <div className="flex justify-between font-semibold">
                            <span className="text-emerald-100">{cat.category}</span>
                            <span className="text-amber-300">
                              {cat.count} SKUs · {cat.stock} units
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-emerald-950">
                            <motion.div
                              initial={{ width: '0%' }}
                              animate={{ width: `${Math.min(100, Math.max(10, cat.stock * 1.4))}%` }}
                              transition={{ duration: 0.7, delay: cIdx * 0.05, ease: 'easeOut' }}
                              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-300"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              {/* Recent Orders Snapshot */}
              <div className="rounded-3xl border border-emerald-400/15 bg-[#0B1D15] p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-white">Latest Store Orders</h2>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="text-xs font-bold text-amber-300 hover:underline"
                  >
                    Manage All Orders →
                  </button>
                </div>
                {(dashboard.recentOrders || []).length === 0 ? (
                  <p className="text-xs text-emerald-200/60">No orders placed yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {dashboard.recentOrders.map((ord) => (
                      <div
                        key={ord._id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/10 bg-[#081510] px-4 py-3 text-xs"
                      >
                        <div>
                          <span className="font-bold text-white">{ord.orderNumber}</span>
                          <span className="ml-2 text-emerald-200/70">
                            {ord.userId?.name || 'Customer'} ({ord.userId?.email})
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-amber-300">₹{ord.totalAmount}</span>
                          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-bold text-emerald-300">
                            {ord.orderStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
          </AnimatePresence>

          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-white">Order Fulfillment</h2>
                <div className="flex flex-wrap gap-1.5">
                  {['All', ...ORDER_STATUSES].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderFilter(st)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        orderFilter === st
                          ? 'bg-amber-400 text-[#07130E]'
                          : 'bg-[#0B1D15] text-emerald-200/75 border border-emerald-400/20 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {orders.length === 0 ? (
                  <div className="rounded-3xl border border-emerald-400/15 bg-[#0B1D15] p-10 text-center text-xs text-emerald-200/65">
                    No orders match filter &ldquo;{orderFilter}&rdquo;.
                  </div>
                ) : (
                  orders.map((ord) => (
                    <div
                      key={ord._id}
                      className="rounded-3xl border border-emerald-400/15 bg-[#0B1D15] p-5 text-xs space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-extrabold text-white">{ord.orderNumber}</p>
                          <p className="text-emerald-200/70">
                            {ord.userId?.name} • {ord.userId?.email} • {ord.paymentMethod} ({ord.paymentStatus})
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-base font-extrabold text-amber-300">
                            ₹{ord.totalAmount}
                          </span>
                          <select
                            value={ord.orderStatus}
                            onChange={(e) => handleOrderStatusChange(ord._id, e.target.value)}
                            className="rounded-xl border border-amber-400/35 bg-[#07130E] px-3 py-1.5 text-xs font-bold text-white outline-none"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 text-[11px] text-emerald-200/75">
                        {ord.items.map((it, idx) => (
                          <span key={idx} className="rounded-lg bg-[#07130E] px-2.5 py-1">
                            {it.name} × {it.quantity}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'inventory' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-white">
                  Plant Inventory ({products.length} SKUs)
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddPlant((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-extrabold text-[#07130E] hover:bg-amber-300 transition"
                >
                  <Plus className="h-4 w-4" />
                  {showAddPlant ? 'Close Form' : 'Add New Plant'}
                </button>
              </div>

              {showAddPlant && (
                <form
                  onSubmit={handleCreatePlant}
                  className="grid gap-3 rounded-3xl border border-amber-400/30 bg-[#0B1D15] p-5 sm:grid-cols-2 text-xs"
                >
                  <input
                    required
                    placeholder="Plant Name"
                    value={newPlant.name}
                    onChange={(e) => setNewPlant({ ...newPlant, name: e.target.value })}
                    className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                  />
                  <select
                    value={newPlant.category}
                    onChange={(e) => setNewPlant({ ...newPlant, category: e.target.value })}
                    className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="Price (₹)"
                    value={newPlant.price}
                    onChange={(e) => setNewPlant({ ...newPlant, price: e.target.value })}
                    className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                  />
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="Initial Stock"
                    value={newPlant.stock}
                    onChange={(e) => setNewPlant({ ...newPlant, stock: e.target.value })}
                    className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                  />
                  <input
                    placeholder="Image URL (optional Unsplash link)"
                    value={newPlant.images}
                    onChange={(e) => setNewPlant({ ...newPlant, images: e.target.value })}
                    className="sm:col-span-2 rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Botanical description & care highlights"
                    value={newPlant.description}
                    onChange={(e) => setNewPlant({ ...newPlant, description: e.target.value })}
                    className="sm:col-span-2 rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-[#07130E] hover:bg-emerald-300"
                  >
                    Publish Specimen to Nursery Catalog
                  </button>
                </form>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                {products.map((prod) => (
                  <div
                    key={prod._id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/15 bg-[#0B1D15] p-3.5 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={prod.images?.[0]}
                        alt={prod.name}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-white">{prod.name}</p>
                        <p className="text-[11px] text-emerald-200/65">
                          {prod.category} • ₹{prod.price}
                        </p>
                        <p
                          className={`mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold ${
                            prod.stock <= 5 ? 'text-rose-300' : 'text-emerald-300'
                          }`}
                        >
                          {prod.stock <= 5 && <AlertTriangle className="h-3 w-3" />}
                          Stock: {prod.stock}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleQuickStockAdjust(prod, -1)}
                        className="rounded-lg border border-emerald-400/25 px-2 py-1 font-bold hover:bg-emerald-900"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickStockAdjust(prod, 5)}
                        className="rounded-lg border border-emerald-400/25 px-2 py-1 font-bold text-emerald-300 hover:bg-emerald-900"
                      >
                        +5
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePlant(prod._id, prod.name)}
                        className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-950/60"
                        aria-label="Delete plant"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'categories' && (
            <div className="space-y-5">
              <h2 className="font-display text-2xl font-bold text-white">
                Nursery Categories ({categories.length})
              </h2>

              <form
                onSubmit={handleCreateCategory}
                className="grid gap-3 rounded-3xl border border-emerald-400/20 bg-[#0B1D15] p-5 sm:grid-cols-3 text-xs"
              >
                <input
                  required
                  placeholder="Category Name"
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                  className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                />
                <input
                  required
                  placeholder="Short Description"
                  value={newCat.description}
                  onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                  className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-amber-400 px-4 py-2 font-extrabold text-[#07130E] hover:bg-amber-300"
                >
                  + Add Category
                </button>
              </form>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                  <div
                    key={cat._id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/15 bg-[#0B1D15] p-3.5 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={cat.image} alt="" className="h-12 w-12 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-white">{cat.name}</p>
                        <p className="truncate text-[11px] text-emerald-200/65">{cat.description}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat._id, cat.name)}
                      className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-950/60 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'customers' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-white">
                  Registered Customers ({customers.length})
                </h2>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-emerald-200/60" />
                  <input
                    type="text"
                    value={custSearch}
                    onChange={(e) => setCustSearch(e.target.value)}
                    placeholder="Filter by name or email..."
                    className="rounded-full border border-emerald-400/20 bg-[#0B1D15] py-1.5 pl-8 pr-4 text-xs text-white outline-none focus:border-amber-300"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {customers.map((c) => (
                  <div
                    key={c._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/15 bg-[#0B1D15] px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">
                        {c.name}
                        <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300 uppercase">
                          {c.role}
                        </span>
                      </p>
                      <p className="text-emerald-200/65">
                        {c.email} {c.phone ? `• ${c.phone}` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-amber-300">
                        {c.orderCount} orders • ₹{c.totalSpent}
                      </p>
                      <p className="text-[10px] text-emerald-200/50">
                        Joined {new Date(c.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
