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
  Pencil,
  Upload,
  Check,
  X,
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
  Download,
  Star,
  Mail,
  Tag,
} from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { usePageTransition } from '../context/PageTransitionContext';
import GreenBuddyLogo from '../components/brand/GreenBuddyLogo';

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
  { id: 'enquiries', label: 'Enquiries', icon: Mail },
  { id: 'promos', label: 'Promos & Banner', icon: Tag },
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
  const [enquiries, setEnquiries] = useState([]);
  const [promos, setPromos] = useState([]);
  const [newPromo, setNewPromo] = useState({ code: '', type: 'percent', value: '10', minSubtotal: '0' });
  const [storeConfig, setStoreConfig] = useState({ announcementText: '', announcementActive: false });
  const [orderSearch, setOrderSearch] = useState('');
  const [plantSearch, setPlantSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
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
  const [editingCatId, setEditingCatId] = useState(null);
  const [editCat, setEditCat] = useState({ name: '', description: '', image: '' });
  const [savingCat, setSavingCat] = useState(false);

  const [editingPlantId, setEditingPlantId] = useState(null);
  const [editPlant, setEditPlant] = useState({
    name: '',
    category: 'Indoor Plants',
    environment: 'indoor',
    price: '',
    originalPrice: '',
    stock: '20',
    description: '',
    images: [],
    featured: false,
  });
  const [savingPlant, setSavingPlant] = useState(false);

  const readCompressedImageFile = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxSize = 720;
          let { width, height } = img;
          if (width > maxSize || height > maxSize) {
            if (width >= height) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            } else {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => reject(new Error('Invalid image file.'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });

  const handleCategoryFilePick = async (e, targetSetter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readCompressedImageFile(file);
      targetSetter((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      showToast(err.message || 'Could not load image.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const loadAllAdminData = useCallback(async () => {
    if (!user || user.role !== 'admin') {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [dashRes, ordRes, prodRes, catRes, custRes, enqRes, promoRes, cfgRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/orders', { params: orderFilter !== 'All' ? { status: orderFilter } : {} }),
        api.get('/products', { params: { limit: 48 } }),
        api.get('/categories'),
        api.get('/admin/customers', { params: custSearch ? { search: custSearch } : {} }),
        api.get('/admin/enquiries'),
        api.get('/admin/promos'),
        api.get('/store-config'),
      ]);
      setDashboard(dashRes.data.data);
      setOrders(ordRes.data.data || []);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
      setCustomers(custRes.data.data || []);
      setEnquiries(enqRes.data.data || []);
      setPromos(promoRes.data.data || []);
      if (cfgRes.data?.data) setStoreConfig(cfgRes.data.data);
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

  const handlePlantFilePick = async (e, targetSetter, isEdit = false) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    if (files.length === 0) return;
    try {
      const urls = await Promise.all(files.map((f) => readCompressedImageFile(f)));
      if (isEdit) {
        targetSetter((prev) => ({
          ...prev,
          images: [...(prev.images || []), ...urls].slice(0, 4),
        }));
      } else {
        targetSetter((prev) => ({
          ...prev,
          images: prev.images
            ? [...prev.images.split(',').map((s) => s.trim()).filter(Boolean), ...urls]
                .slice(0, 4)
                .join(',')
            : urls.join(','),
        }));
      }
    } catch (err) {
      showToast(err.message || 'Could not load image.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleCreatePlant = async (e) => {
    e.preventDefault();
    try {
      const imgList = newPlant.images
        ? newPlant.images.split(/,(?=https?:|data:)/).map((s) => s.trim()).filter(Boolean)
        : ['https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=900&q=80'];
      await api.post('/products', {
        ...newPlant,
        price: Number(newPlant.price),
        originalPrice: Number(newPlant.originalPrice || newPlant.price),
        stock: Number(newPlant.stock || 15),
        images: imgList,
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

  const startEditPlant = (prod) => {
    setEditingPlantId(prod._id);
    setEditPlant({
      name: prod.name || '',
      category: prod.category || categories[0]?.name || 'Indoor Plants',
      environment: prod.environment || 'indoor',
      price: String(prod.price ?? ''),
      originalPrice: String(prod.originalPrice ?? prod.price ?? ''),
      stock: String(prod.stock ?? 0),
      description: prod.description || '',
      images: Array.isArray(prod.images) ? prod.images : [],
      featured: Boolean(prod.featured),
    });
  };

  const handleUpdatePlant = async (e, id) => {
    e.preventDefault();
    setSavingPlant(true);
    try {
      await api.put(`/products/${id}`, {
        name: editPlant.name.trim(),
        category: editPlant.category,
        environment: editPlant.environment,
        price: Number(editPlant.price),
        originalPrice: Number(editPlant.originalPrice || editPlant.price),
        stock: Number(editPlant.stock || 0),
        description: editPlant.description.trim(),
        featured: Boolean(editPlant.featured),
        images: editPlant.images?.length ? editPlant.images : undefined,
      });
      showToast('Plant updated.');
      setEditingPlantId(null);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to update plant.', 'error');
    } finally {
      setSavingPlant(false);
    }
  };

  const handleToggleFeatured = async (prod) => {
    try {
      await api.put(`/products/${prod._id}`, { featured: !prod.featured });
      showToast(`${prod.name} ${!prod.featured ? 'marked Featured' : 'removed from Featured'}.`);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to update featured status.', 'error');
    }
  };

  const handleEnquiryStatus = async (enq) => {
    const nextStatus = enq.status === 'resolved' ? 'new' : 'resolved';
    try {
      await api.put(`/admin/enquiries/${enq._id}`, { status: nextStatus });
      showToast(`Enquiry marked ${nextStatus}.`);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to update enquiry.', 'error');
    }
  };

  const handleDeleteEnquiry = async (id) => {
    if (!window.confirm('Delete this enquiry message?')) return;
    try {
      await api.delete(`/admin/enquiries/${id}`);
      showToast('Enquiry deleted.');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to delete enquiry.', 'error');
    }
  };

  const handleReplacementStatus = async (orderId, status) => {
    try {
      await api.put(`/admin/orders/${orderId}/replacement`, { status });
      showToast(`Replacement ${status}.`);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Replacement update failed.', 'error');
    }
  };

  const handleOpenCustomerOrders = async (customer) => {
    setSelectedCustomer(customer);
    try {
      const res = await api.get(`/admin/customers/${customer._id}/orders`);
      setCustomerOrders(res.data.data || []);
    } catch {
      setCustomerOrders([]);
    }
  };

  const handleCreatePromo = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/promos', newPromo);
      showToast('Promo code created.');
      setNewPromo({ code: '', type: 'percent', value: '10', minSubtotal: '0' });
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to create promo.', 'error');
    }
  };

  const handleTogglePromo = async (id) => {
    try {
      await api.put(`/admin/promos/${id}/toggle`);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to toggle promo.', 'error');
    }
  };

  const handleDeletePromo = async (id) => {
    try {
      await api.delete(`/admin/promos/${id}`);
      showToast('Promo deleted.');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to delete promo.', 'error');
    }
  };

  const handleSaveStoreConfig = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/store-config', storeConfig);
      showToast('Announcement banner updated!');
    } catch (err) {
      showToast(err.message || 'Failed to update banner.', 'error');
    }
  };

  const exportCsv = (filename, headers, rows) => {
    const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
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
    setSavingCat(true);
    try {
      await api.post('/categories', {
        name: newCat.name.trim(),
        description: newCat.description.trim(),
        image:
          newCat.image.trim() ||
          'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=700&q=80',
      });
      showToast('Category added.');
      setNewCat({ name: '', description: '', image: '' });
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to add category.', 'error');
    } finally {
      setSavingCat(false);
    }
  };

  const startEditCategory = (cat) => {
    setEditingCatId(cat._id);
    setEditCat({
      name: cat.name || '',
      description: cat.description || '',
      image: cat.image || '',
    });
  };

  const handleUpdateCategory = async (e, id) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      await api.put(`/categories/${id}`, {
        name: editCat.name.trim(),
        description: editCat.description.trim(),
        image: editCat.image.trim(),
      });
      showToast('Category updated.');
      setEditingCatId(null);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Update category failed.', 'error');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await api.delete(`/categories/${id}`);
      if (editingCatId === id) setEditingCatId(null);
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
            <motion.div whileHover={{ rotate: 10, scale: 1.06 }}>
              <GreenBuddyLogo variant="dark" className="h-10 w-10 shadow-[0_0_20px_rgba(251,191,36,0.18)]" />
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
                {((totals.lowStockCount || 0) > 0 ||
                  orders.filter((o) => o.orderStatus === 'Placed').length > 0) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
                    <div className="flex items-center gap-2 font-bold">
                      <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>
                        Action Needed: {orders.filter((o) => o.orderStatus === 'Placed').length} pending orders &bull;{' '}
                        {totals.lowStockCount || 0} low-stock plants (≤ 5)
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setTab('orders')}
                        className="rounded-full bg-amber-400 px-3 py-1 font-extrabold text-[#07130E]"
                      >
                        View Orders
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab('inventory')}
                        className="rounded-full border border-amber-300/40 px-3 py-1 font-bold text-amber-200"
                      >
                        Restock
                      </button>
                    </div>
                  </div>
                )}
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
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    placeholder="Search order # or customer..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="rounded-full border border-emerald-400/20 bg-[#0B1D15] px-3 py-1 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        'greenbuddy-orders.csv',
                        ['Order Number', 'Customer', 'Email', 'Total', 'Payment', 'Status', 'Date'],
                        orders.map((o) => [
                          o.orderNumber,
                          o.userId?.name,
                          o.userId?.email,
                          o.totalAmount,
                          `${o.paymentMethod} (${o.paymentStatus})`,
                          o.orderStatus,
                          new Date(o.createdAt).toLocaleDateString(),
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-[#0B1D15] px-3 py-1 text-xs font-bold text-emerald-200 hover:bg-emerald-950"
                  >
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </button>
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
                  orders
                    .filter((ord) => {
                      const q = orderSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        String(ord.orderNumber || '').toLowerCase().includes(q) ||
                        String(ord.userId?.name || '').toLowerCase().includes(q) ||
                        String(ord.userId?.email || '').toLowerCase().includes(q)
                      );
                    })
                    .map((ord) => (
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
                      {ord.replacementRequest?.requested && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-400/25 bg-sky-950/30 px-3.5 py-2.5">
                          <div>
                            <span className="font-bold text-sky-300 uppercase">
                              Replacement ({ord.replacementRequest.status}):{' '}
                            </span>
                            <span className="text-emerald-100">{ord.replacementRequest.reason}</span>
                          </div>
                          {ord.replacementRequest.status === 'requested' && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleReplacementStatus(ord._id, 'approved')}
                                className="rounded-lg bg-sky-400 px-2.5 py-1 font-bold text-[#07130E]"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReplacementStatus(ord._id, 'resolved')}
                                className="rounded-lg bg-emerald-400 px-2.5 py-1 font-bold text-[#07130E]"
                              >
                                Resolve
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {selectedCustomer && (
                <div className="mt-4 rounded-3xl border border-amber-400/30 bg-[#0B1D15] p-5 text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-sm">
                      Order History: {selectedCustomer.name} ({selectedCustomer.email})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(null)}
                      className="rounded-lg px-2 py-1 text-emerald-200 hover:bg-emerald-950"
                    >
                      Close ×
                    </button>
                  </div>
                  {customerOrders.length === 0 ? (
                    <p className="text-emerald-200/60">No orders placed by this customer yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {customerOrders.map((co) => (
                        <div
                          key={co._id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#07130E] px-3.5 py-2.5"
                        >
                          <span className="font-bold text-white">{co.orderNumber}</span>
                          <span className="text-emerald-200/70">
                            {new Date(co.createdAt).toLocaleDateString()} • {co.orderStatus}
                          </span>
                          <span className="font-extrabold text-amber-300">₹{co.totalAmount}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'inventory' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-white">
                  Plant Inventory ({products.length} SKUs)
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search plants..."
                    value={plantSearch}
                    onChange={(e) => setPlantSearch(e.target.value)}
                    className="rounded-full border border-emerald-400/20 bg-[#0B1D15] px-3.5 py-1.5 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        'greenbuddy-inventory.csv',
                        ['Name', 'Category', 'Environment', 'Price', 'Stock', 'Featured'],
                        products.map((p) => [
                          p.name,
                          p.category,
                          p.environment,
                          p.price,
                          p.stock,
                          p.featured ? 'Yes' : 'No',
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-[#0B1D15] px-3.5 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-950"
                  >
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddPlant((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-extrabold text-[#07130E] hover:bg-amber-300 transition"
                  >
                    <Plus className="h-4 w-4" />
                    {showAddPlant ? 'Close Form' : 'Add New Plant'}
                  </button>
                </div>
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
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                    {newPlant.images &&
                      newPlant.images
                        .split(/,(?=https?:|data:)/)
                        .filter(Boolean)
                        .map((src, i) => (
                          <img
                            key={i}
                            src={src}
                            alt="Preview"
                            className="h-10 w-10 rounded-lg object-cover border border-emerald-400/30 shrink-0"
                          />
                        ))}
                    <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-400/40 bg-[#07130E] px-3 py-2 font-semibold text-emerald-200 hover:bg-emerald-950/60 transition">
                      <Upload className="h-4 w-4" />
                      <span>Upload Plant Images (up to 4)</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handlePlantFilePick(e, setNewPlant, false)}
                        className="hidden"
                      />
                    </label>
                  </div>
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
                {products
                  .filter((p) => {
                    const q = plantSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      String(p.name || '').toLowerCase().includes(q) ||
                      String(p.category || '').toLowerCase().includes(q)
                    );
                  })
                  .map((prod) => {
                  const isEditing = editingPlantId === prod._id;
                  return (
                    <div
                      key={prod._id}
                      className="rounded-2xl border border-emerald-400/15 bg-[#0B1D15] p-3.5 text-xs"
                    >
                      {isEditing ? (
                        <form onSubmit={(e) => handleUpdatePlant(e, prod._id)} className="space-y-2.5">
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              required
                              placeholder="Plant Name"
                              value={editPlant.name}
                              onChange={(e) => setEditPlant({ ...editPlant, name: e.target.value })}
                              className="col-span-2 rounded-lg border border-emerald-400/25 bg-[#07130E] px-2.5 py-1.5 text-white outline-none"
                            />
                            <select
                              value={editPlant.category}
                              onChange={(e) => setEditPlant({ ...editPlant, category: e.target.value })}
                              className="rounded-lg border border-emerald-400/25 bg-[#07130E] px-2.5 py-1.5 text-white outline-none"
                            >
                              {categories.map((c) => (
                                <option key={c._id} value={c.name}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                            <select
                              value={editPlant.environment}
                              onChange={(e) =>
                                setEditPlant({ ...editPlant, environment: e.target.value })
                              }
                              className="rounded-lg border border-emerald-400/25 bg-[#07130E] px-2.5 py-1.5 text-white outline-none"
                            >
                              <option value="indoor">Indoor</option>
                              <option value="outdoor">Outdoor</option>
                              <option value="both">Both</option>
                            </select>
                            <input
                              required
                              type="number"
                              min="0"
                              placeholder="Price (₹)"
                              value={editPlant.price}
                              onChange={(e) => setEditPlant({ ...editPlant, price: e.target.value })}
                              className="rounded-lg border border-emerald-400/25 bg-[#07130E] px-2.5 py-1.5 text-white outline-none"
                            />
                            <input
                              required
                              type="number"
                              min="0"
                              placeholder="Stock"
                              value={editPlant.stock}
                              onChange={(e) => setEditPlant({ ...editPlant, stock: e.target.value })}
                              className="rounded-lg border border-emerald-400/25 bg-[#07130E] px-2.5 py-1.5 text-white outline-none"
                            />
                          </div>
                          <textarea
                            rows={2}
                            required
                            placeholder="Description"
                            value={editPlant.description}
                            onChange={(e) =>
                              setEditPlant({ ...editPlant, description: e.target.value })
                            }
                            className="w-full rounded-lg border border-emerald-400/25 bg-[#07130E] px-2.5 py-1.5 text-white outline-none"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            {(editPlant.images || []).map((src, idx) => (
                              <div key={idx} className="relative">
                                <img
                                  src={src}
                                  alt=""
                                  className="h-9 w-9 rounded-lg object-cover border border-emerald-400/20"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditPlant((prev) => ({
                                      ...prev,
                                      images: prev.images.filter((_, i) => i !== idx),
                                    }))
                                  }
                                  className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                            <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-emerald-400/40 bg-[#07130E] px-2.5 py-1.5 font-semibold text-emerald-200 hover:bg-emerald-950/60">
                              <Upload className="h-3.5 w-3.5" />
                              <span>Add Images (max 4)</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => handlePlantFilePick(e, setEditPlant, true)}
                                className="hidden"
                              />
                            </label>
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-1.5 text-emerald-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editPlant.featured}
                                onChange={(e) =>
                                  setEditPlant({ ...editPlant, featured: e.target.checked })
                                }
                              />
                              Featured
                            </label>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingPlantId(null)}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/20 px-2.5 py-1 font-semibold text-emerald-200"
                              >
                                <X className="h-3.5 w-3.5" /> Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={savingPlant}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-3 py-1 font-bold text-[#07130E] hover:bg-emerald-300 disabled:opacity-60"
                              >
                                <Check className="h-3.5 w-3.5" /> Save
                              </button>
                            </div>
                          </div>
                        </form>
                      ) : (
                        <div className="flex items-center justify-between gap-3">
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

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(prod)}
                              title={prod.featured ? 'Remove Featured' : 'Mark Featured'}
                              className={`rounded-lg p-1.5 transition ${
                                prod.featured
                                  ? 'text-amber-300 bg-amber-400/15'
                                  : 'text-emerald-200/50 hover:bg-emerald-900/50'
                              }`}
                            >
                              <Star className={`h-4 w-4 ${prod.featured ? 'fill-amber-300' : ''}`} />
                            </button>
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
                              onClick={() => startEditPlant(prod)}
                              title="Edit Plant"
                              className="rounded-lg p-1.5 text-emerald-200 hover:bg-emerald-900/50"
                            >
                              <Pencil className="h-4 w-4" />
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
                      )}
                    </div>
                  );
                })}
              </div>

              {selectedCustomer && (
                <div className="mt-4 rounded-3xl border border-amber-400/30 bg-[#0B1D15] p-5 text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-sm">
                      Order History: {selectedCustomer.name} ({selectedCustomer.email})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(null)}
                      className="rounded-lg px-2 py-1 text-emerald-200 hover:bg-emerald-950"
                    >
                      Close ×
                    </button>
                  </div>
                  {customerOrders.length === 0 ? (
                    <p className="text-emerald-200/60">No orders placed by this customer yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {customerOrders.map((co) => (
                        <div
                          key={co._id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#07130E] px-3.5 py-2.5"
                        >
                          <span className="font-bold text-white">{co.orderNumber}</span>
                          <span className="text-emerald-200/70">
                            {new Date(co.createdAt).toLocaleDateString()} • {co.orderStatus}
                          </span>
                          <span className="font-extrabold text-amber-300">₹{co.totalAmount}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'categories' && (
            <div className="space-y-5">
              <h2 className="font-display text-2xl font-bold text-white">
                Nursery Categories ({categories.length})
              </h2>

              <form
                onSubmit={handleCreateCategory}
                className="grid gap-3 rounded-3xl border border-emerald-400/20 bg-[#0B1D15] p-5 sm:grid-cols-2 lg:grid-cols-4 text-xs items-center"
              >
                <input
                  required
                  placeholder="Category Name"
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                  className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2.5 text-white outline-none"
                />
                <input
                  required
                  placeholder="Short Description"
                  value={newCat.description}
                  onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                  className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2.5 text-white outline-none"
                />
                <div className="flex items-center gap-2">
                  {newCat.image && (
                    <img
                      src={newCat.image}
                      alt="Preview"
                      className="h-9 w-9 rounded-lg object-cover border border-emerald-400/30 shrink-0"
                    />
                  )}
                  <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-400/40 bg-[#07130E] px-3 py-2.5 font-semibold text-emerald-200 hover:bg-emerald-950/60 transition">
                    <Upload className="h-4 w-4 shrink-0" />
                    <span className="truncate">{newCat.image ? 'Change Image' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleCategoryFilePick(e, setNewCat)}
                      className="hidden"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="rounded-xl bg-amber-400 px-4 py-2.5 font-extrabold text-[#07130E] hover:bg-amber-300 disabled:opacity-60"
                >
                  {savingCat ? 'Saving...' : '+ Add Category'}
                </button>
              </form>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => {
                  const isEditing = editingCatId === cat._id;
                  return (
                    <div
                      key={cat._id}
                      className="rounded-2xl border border-emerald-400/15 bg-[#0B1D15] p-3.5 text-xs"
                    >
                      {isEditing ? (
                        <form onSubmit={(e) => handleUpdateCategory(e, cat._id)} className="space-y-2.5">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={editCat.image || cat.image}
                              alt=""
                              className="h-12 w-12 rounded-xl object-cover shrink-0 border border-emerald-400/20"
                            />
                            <div className="flex-1 space-y-1.5">
                              <input
                                required
                                placeholder="Category Name"
                                value={editCat.name}
                                onChange={(e) => setEditCat({ ...editCat, name: e.target.value })}
                                className="w-full rounded-lg border border-emerald-400/25 bg-[#07130E] px-2.5 py-1.5 text-white outline-none"
                              />
                              <input
                                required
                                placeholder="Description"
                                value={editCat.description}
                                onChange={(e) =>
                                  setEditCat({ ...editCat, description: e.target.value })
                                }
                                className="w-full rounded-lg border border-emerald-400/25 bg-[#07130E] px-2.5 py-1.5 text-white outline-none"
                              />
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-emerald-400/40 bg-[#07130E] px-3 py-1.5 font-semibold text-emerald-200 hover:bg-emerald-950/60 transition">
                              <Upload className="h-3.5 w-3.5" />
                              <span>Upload New Image</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleCategoryFilePick(e, setEditCat)}
                                className="hidden"
                              />
                            </label>
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingCatId(null)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/20 px-2.5 py-1 font-semibold text-emerald-200 hover:bg-emerald-950/50"
                            >
                              <X className="h-3.5 w-3.5" /> Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={savingCat}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-3 py-1 font-bold text-[#07130E] hover:bg-emerald-300 disabled:opacity-60"
                            >
                              <Check className="h-3.5 w-3.5" /> Save
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={cat.image}
                              alt=""
                              className="h-12 w-12 rounded-xl object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-bold text-white">{cat.name}</p>
                              <p className="truncate text-[11px] text-emerald-200/65">
                                {cat.description}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditCategory(cat)}
                              title="Edit Category"
                              className="rounded-lg p-1.5 text-emerald-200 hover:bg-emerald-900/50"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat._id, cat.name)}
                              title="Delete Category"
                              className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-950/60"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {selectedCustomer && (
                <div className="mt-4 rounded-3xl border border-amber-400/30 bg-[#0B1D15] p-5 text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-sm">
                      Order History: {selectedCustomer.name} ({selectedCustomer.email})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(null)}
                      className="rounded-lg px-2 py-1 text-emerald-200 hover:bg-emerald-950"
                    >
                      Close ×
                    </button>
                  </div>
                  {customerOrders.length === 0 ? (
                    <p className="text-emerald-200/60">No orders placed by this customer yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {customerOrders.map((co) => (
                        <div
                          key={co._id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#07130E] px-3.5 py-2.5"
                        >
                          <span className="font-bold text-white">{co.orderNumber}</span>
                          <span className="text-emerald-200/70">
                            {new Date(co.createdAt).toLocaleDateString()} • {co.orderStatus}
                          </span>
                          <span className="font-extrabold text-amber-300">₹{co.totalAmount}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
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
                    onClick={() => handleOpenCustomerOrders(c)}
                    className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/15 bg-[#0B1D15] px-4 py-3 text-xs hover:border-amber-300/40 transition"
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

              {selectedCustomer && (
                <div className="mt-4 rounded-3xl border border-amber-400/30 bg-[#0B1D15] p-5 text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-sm">
                      Order History: {selectedCustomer.name} ({selectedCustomer.email})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(null)}
                      className="rounded-lg px-2 py-1 text-emerald-200 hover:bg-emerald-950"
                    >
                      Close ×
                    </button>
                  </div>
                  {customerOrders.length === 0 ? (
                    <p className="text-emerald-200/60">No orders placed by this customer yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {customerOrders.map((co) => (
                        <div
                          key={co._id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#07130E] px-3.5 py-2.5"
                        >
                          <span className="font-bold text-white">{co.orderNumber}</span>
                          <span className="text-emerald-200/70">
                            {new Date(co.createdAt).toLocaleDateString()} • {co.orderStatus}
                          </span>
                          <span className="font-extrabold text-amber-300">₹{co.totalAmount}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'enquiries' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-white">
                  User Enquiries ({enquiries.length})
                </h2>
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-300">
                  {enquiries.filter((e) => e.status === 'new').length} Unresolved
                </span>
              </div>

              {enquiries.length === 0 ? (
                <div className="rounded-3xl border border-emerald-400/15 bg-[#0B1D15] p-10 text-center text-xs text-emerald-200/65">
                  No user enquiries yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {enquiries.map((enq) => (
                    <div
                      key={enq._id}
                      className="rounded-3xl border border-emerald-400/15 bg-[#0B1D15] p-5 text-xs space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-extrabold text-white">{enq.subject}</p>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                enq.status === 'resolved'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-400/20 text-amber-300'
                              }`}
                            >
                              {enq.status || 'new'}
                            </span>
                          </div>
                          <p className="mt-0.5 text-emerald-200/75">
                            {enq.name} • {enq.email} • {new Date(enq.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={`mailto:${enq.email}?subject=${encodeURIComponent(`Re: ${enq.subject}`)}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/25 bg-[#07130E] px-3 py-1.5 font-bold text-emerald-200 hover:bg-emerald-950"
                          >
                            <Mail className="h-3.5 w-3.5" /> Reply
                          </a>
                          <button
                            type="button"
                            onClick={() => handleEnquiryStatus(enq)}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-400 px-3 py-1.5 font-bold text-[#07130E] hover:bg-emerald-300"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {enq.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEnquiry(enq._id)}
                            className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-950/60"
                            aria-label="Delete enquiry"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="rounded-2xl bg-[#07130E] p-3.5 text-emerald-100/90 leading-relaxed">
                        {enq.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'promos' && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-emerald-400/20 bg-[#0B1D15] p-5 space-y-3 text-xs">
                <h2 className="font-display text-xl font-bold text-white">
                  Storefront Announcement Banner
                </h2>
                <form onSubmit={handleSaveStoreConfig} className="flex flex-wrap items-center gap-3">
                  <input
                    placeholder="e.g., Monsoon Sale: Use GREEN10 for 10% off!"
                    value={storeConfig.announcementText}
                    onChange={(e) =>
                      setStoreConfig({ ...storeConfig, announcementText: e.target.value })
                    }
                    className="flex-1 min-w-[220px] rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                  />
                  <label className="flex items-center gap-2 font-bold text-emerald-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(storeConfig.announcementActive)}
                      onChange={(e) =>
                        setStoreConfig({ ...storeConfig, announcementActive: e.target.checked })
                      }
                    />
                    Show on Storefront
                  </label>
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-400 px-4 py-2 font-extrabold text-[#07130E] hover:bg-emerald-300"
                  >
                    Save Banner
                  </button>
                </form>
              </div>

              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-white">
                  Promo &amp; Coupon Manager ({promos.length} Custom)
                </h2>
                <form
                  onSubmit={handleCreatePromo}
                  className="grid gap-3 rounded-3xl border border-emerald-400/20 bg-[#0B1D15] p-5 sm:grid-cols-5 text-xs"
                >
                  <input
                    required
                    placeholder="Code (e.g. SAVE20)"
                    value={newPromo.code}
                    onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                    className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white uppercase outline-none"
                  />
                  <select
                    value={newPromo.type}
                    onChange={(e) => setNewPromo({ ...newPromo, type: e.target.value })}
                    className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                  >
                    <option value="percent">% Off</option>
                    <option value="flat">Flat ₹ Off</option>
                  </select>
                  <input
                    required
                    type="number"
                    min="1"
                    placeholder="Value"
                    value={newPromo.value}
                    onChange={(e) => setNewPromo({ ...newPromo, value: e.target.value })}
                    className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Min Order (₹)"
                    value={newPromo.minSubtotal}
                    onChange={(e) => setNewPromo({ ...newPromo, minSubtotal: e.target.value })}
                    className="rounded-xl border border-emerald-400/20 bg-[#07130E] px-3 py-2 text-white outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-amber-400 px-4 py-2 font-extrabold text-[#07130E] hover:bg-amber-300"
                  >
                    + Add Promo
                  </button>
                </form>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                  {promos.map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/15 bg-[#0B1D15] p-3.5"
                    >
                      <div>
                        <p className="font-mono text-sm font-extrabold text-white">{p.code}</p>
                        <p className="text-emerald-200/70">
                          {p.type === 'percent' ? `${p.value}% off` : `₹${p.value} off`} • Min ₹{p.minSubtotal}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleTogglePromo(p._id)}
                          className={`rounded-lg px-2.5 py-1 font-bold ${
                            p.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {p.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePromo(p._id)}
                          className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-950/60"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
