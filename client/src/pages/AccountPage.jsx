import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  MapPin,
  Bell,
  Lock,
  Trash2,
  LogOut,
  Package,
  Heart,
  Sprout,
  ShoppingBag,
  ArrowRight,
  Droplets,
  Sun,
  Sparkles,
  Copy,
  Share2,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { FloatingLeavesLayer } from '../components/animations/BotanicalOverlayAnimations';

function AnimatedUserCounter({ value = 0 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    const start = performance.now();
    let raf;
    const step = (now) => {
      const p = Math.min(1, (now - start) / 600);
      setDisplay(Math.round(target * p));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span>{display}</span>;
}

export default function AccountPage() {
  const { user, setUser, cart, wishlist, logout, showToast, reducedMotion } = useStore();
  const navigate = useNavigate();

  const [tab, setTab] = useState('profile');
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [addresses, setAddresses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [wateringDrops, setWateringDrops] = useState(false);
  const [hydrationScore, setHydrationScore] = useState(65);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
  });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });
  const [deletePassword, setDeletePassword] = useState('');
  const [wateredMap, setWateredMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('gb_garden_watered') || '{}');
    } catch {
      return {};
    }
  });
  const [onlyWaterDue, setOnlyWaterDue] = useState(false);

  const referralCode = 'FRIEND50';

  const getWateringInfo = (plantName) => {
    const entry = wateredMap[plantName];
    const lastMs = typeof entry === 'object' && entry?.ts ? entry.ts : null;
    if (!lastMs) return { dueToday: true, label: 'Needs watering check' };
    const daysSince = Math.floor((Date.now() - lastMs) / (1000 * 60 * 60 * 24));
    const daysLeft = 3 - daysSince;
    if (daysLeft <= 0) return { dueToday: true, label: `Due today (last: ${entry.date})` };
    return { dueToday: false, label: `Due in ${daysLeft}d (last: ${entry.date})` };
  };

  const markPlantWatered = (plantKey) => {
    const next = {
      ...wateredMap,
      [plantKey]: { date: new Date().toLocaleDateString(), ts: Date.now() },
    };
    setWateredMap(next);
    try {
      localStorage.setItem('gb_garden_watered', JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    showToast('Watering logged for today!');
  };

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    Promise.all([
      api.get('/addresses'),
      api.get('/notifications'),
      api.get('/orders/my-orders').catch(() => ({ data: { data: [] } })),
    ])
      .then(([aRes, nRes, oRes]) => {
        setAddresses(aRes.data.data || []);
        setNotifications(nRes.data.data || []);
        setMyOrders(oRes.data?.data || []);
      })
      .catch(() => {});
  }, [user, navigate]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/auth/profile', { name, phone });
      setUser(res.data.data.user);
      localStorage.setItem('gb_store_user', JSON.stringify(res.data.data.user));
      showToast('Profile updated.');
    } catch (err) {
      showToast(err.message, 'info');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/addresses', newAddr);
      setAddresses((prev) => [res.data.data, ...prev]);
      setNewAddr({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
      });
      showToast('Address saved.');
    } catch (err) {
      showToast(err.message, 'info');
    }
  };

  const handleDeleteAddress = async (id) => {
    await api.delete(`/addresses/${id}`);
    setAddresses((prev) => prev.filter((a) => a._id !== id));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', pwd);
      setPwd({ currentPassword: '', newPassword: '' });
      showToast('Password updated successfully.');
    } catch (err) {
      showToast(err.message, 'info');
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!window.confirm('Permanently delete your account and saved data?')) return;
    try {
      await api.delete('/auth/account', { data: { password: deletePassword } });
      await logout();
      navigate('/shop');
    } catch (err) {
      showToast(err.message, 'info');
    }
  };

  const triggerSanctuaryMist = () => {
    setWateringDrops(true);
    setHydrationScore((h) => Math.min(100, h + 18));
    showToast('Morning dew mist applied to your sanctuary!');
    setTimeout(() => setWateringDrops(false), 1800);
  };

  return (
    <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6 overflow-x-clip">
      <FloatingLeavesLayer count={4} />

      {/* Distinct Customer Botanical Sanctuary Header with Sunlight & Living Plant Companion */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="night-surface relative mb-8 overflow-hidden rounded-[34px] border border-emerald-200/80 bg-gradient-to-br from-mint/80 via-cream to-white p-6 sm:p-8 shadow-md"
      >
        {/* Warm Sunbeam Sweep */}
        {!reducedMotion && (
          <motion.div
            aria-hidden
            animate={{ x: ['-15%', '20%', '-15%'], opacity: [0.3, 0.55, 0.3] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              background:
                'linear-gradient(115deg, transparent 20%, rgba(254, 243, 199, 0.55) 45%, transparent 70%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
        )}

        <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_270px] items-center">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-leaf shadow-xs">
                  <Sprout className="h-3.5 w-3.5" />
                  Customer Garden Sanctuary
                </span>
                <h1 className="mt-2 font-display text-3xl font-extrabold text-forest sm:text-4xl">
                  Welcome home, {user?.name?.split(' ')[0]}
                </h1>
                <p className="text-sm text-slate-600">{user?.email}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-leaf px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-forest transition"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Browse Plants
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    navigate('/shop');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-forest hover:bg-mint transition"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </div>

            {/* Live Animated Customer Metrics Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  icon: Package,
                  color: 'text-leaf',
                  val: myOrders.length,
                  label: 'Plant Orders',
                  onClick: () => navigate('/orders'),
                },
                {
                  icon: Heart,
                  color: 'text-rose-500',
                  val: wishlist.length,
                  label: 'Favorites',
                  onClick: () => navigate('/wishlist'),
                },
                {
                  icon: ShoppingBag,
                  color: 'text-amber-600',
                  val: cart.totalCount || 0,
                  label: 'In Eco-Crate',
                  onClick: () => navigate('/cart'),
                },
                {
                  icon: MapPin,
                  color: 'text-forest',
                  val: addresses.length,
                  label: 'Saved Homes',
                  onClick: () => setTab('addresses'),
                },
              ].map((m, i) => {
                const Icon = m.icon;
                return (
                  <motion.button
                    key={m.label}
                    type="button"
                    whileHover={{ y: -4, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    onClick={m.onClick}
                    className="rounded-2xl border border-emerald-100 bg-white/90 p-3.5 text-left shadow-xs hover:border-leaf transition"
                  >
                    <Icon className={`h-4 w-4 ${m.color}`} />
                    <p className="mt-1.5 font-display text-2xl font-extrabold text-forest">
                      <AnimatedUserCounter value={m.val} />
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500">{m.label}</p>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Interactive Living Sanctuary Care Companion Card */}
          <div className="relative overflow-hidden rounded-3xl border border-emerald-200/80 bg-white/90 p-4 shadow-sm">
            <div className="relative h-36 overflow-hidden rounded-2xl">
              <motion.img
                src="/images/conservatory-interior.jpg"
                alt="Your Botanical Sanctuary"
                animate={reducedMotion ? undefined : { scale: [1.02, 1.06, 1.02] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-full object-cover"
              />
              {/* Animated Mist Droplets When Watered */}
              <AnimatePresence>
                {wateringDrops && !reducedMotion && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="pointer-events-none absolute inset-0 flex justify-around bg-sky-200/20 backdrop-blur-[1px]"
                  >
                    {[0, 1, 2, 3, 4].map((d) => (
                      <motion.span
                        key={d}
                        initial={{ y: -10, opacity: 0 }}
                        animate={{ y: 120, opacity: [0, 1, 0] }}
                        transition={{ duration: 0.9, delay: d * 0.14 }}
                        className="h-3 w-2 rounded-full bg-sky-300 shadow"
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                <Sun className="mr-1 inline h-3 w-3 text-amber-300" />
                Sanctuary Light: Ideal
              </div>
            </div>

            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between font-bold text-forest">
                <span>Daily Hydration Level</span>
                <span className="text-leaf">{hydrationScore}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
                <motion.div
                  animate={{ width: `${hydrationScore}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-leaf"
                />
              </div>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={triggerSanctuaryMist}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest py-2 text-xs font-bold text-white hover:bg-leaf transition"
              >
                <Droplets className="h-3.5 w-3.5 text-sky-200" />
                Mist My Sanctuary
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Latest Live Order Snapshot (Customer View Only) */}
      {myOrders.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="night-surface mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald-100 bg-white px-5 py-4 shadow-xs text-xs"
        >
          <div className="flex items-center gap-3">
            <img
              src={myOrders[0].items?.[0]?.image || '/images/conservatory-interior.jpg'}
              alt=""
              className="h-12 w-12 rounded-2xl object-cover"
            />
            <div>
              <p className="font-bold text-forest">
                Latest Dispatch: {myOrders[0].orderNumber}
                <span className="ml-2 rounded-full bg-mint px-2.5 py-0.5 text-[10px] font-bold text-forest">
                  {myOrders[0].orderStatus}
                </span>
              </p>
              <p className="text-slate-500">
                {myOrders[0].items?.length || 1} specimen(s) • ₹{myOrders[0].totalAmount}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-cream px-4 py-2 font-bold text-forest hover:bg-mint transition"
          >
            Track Journey
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          ['profile', 'My Profile', User],
          ['garden', 'My Garden Care', Sprout],
          ['addresses', 'Saved Addresses', MapPin],
          ['notifications', 'Notifications', Bell],
          ['password', 'Change Password', Lock],
          ['delete', 'Delete Account', Trash2],
        ].map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === key
                ? 'bg-forest text-white'
                : 'bg-white text-forest border border-emerald-100 hover:bg-mint'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => navigate('/privacy-policy')}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2 text-xs font-bold text-forest hover:bg-mint transition"
        >
          Privacy Policy
        </button>
      </div>

      {tab === 'profile' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-forest">Profile Details</h2>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number"
              className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-forest px-6 py-2.5 text-sm font-bold text-white hover:bg-leaf"
            >
              Save Profile
            </button>
          </form>

          <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-mint/50 via-white to-cream p-6 shadow-sm space-y-4">
            <h2 className="font-display text-xl font-bold text-forest">Invite Friends &amp; Earn ₹50</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Share your referral code with fellow plant lovers. They get ₹50 off orders ₹399+ at checkout!
            </p>
            <div className="flex items-center justify-between rounded-2xl border border-dashed border-emerald-300 bg-white px-4 py-3">
              <span className="font-mono text-base font-extrabold tracking-wider text-forest">
                {referralCode}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(referralCode);
                    showToast('Referral code copied!');
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-mint px-3 py-1.5 text-xs font-bold text-forest hover:bg-emerald-200"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const msg = `Get ₹50 off your first plant order on GreenBuddy! Use code ${referralCode} at checkout.`;
                    if (navigator.share) {
                      navigator.share({ title: 'GreenBuddy Referral', text: msg }).catch(() => {});
                    } else {
                      navigator.clipboard?.writeText(msg);
                      showToast('Invite message copied!');
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-forest px-3 py-1.5 text-xs font-bold text-white hover:bg-leaf"
                >
                  <Share2 className="h-3.5 w-3.5" /> Share
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'garden' && (
        <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-forest">My Garden &amp; Care Tracker</h2>
              <p className="text-xs text-slate-500">
                Track 3-day watering schedules for plants from your orders.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOnlyWaterDue((v) => !v)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                onlyWaterDue
                  ? 'bg-forest text-white'
                  : 'border border-emerald-200 bg-cream text-forest hover:bg-mint'
              }`}
            >
              {onlyWaterDue ? 'Showing: Needs Water Today' : 'Filter: Needs Water Today'}
            </button>
          </div>
          {myOrders.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Place your first plant order to start tracking watering care here!
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {myOrders
                .flatMap((o) => o.items || [])
                .filter((item, idx, arr) => arr.findIndex((x) => x.name === item.name) === idx)
                .filter((plant) => !onlyWaterDue || getWateringInfo(plant.name).dueToday)
                .map((plant) => {
                  const info = getWateringInfo(plant.name);
                  return (
                    <div
                      key={plant.name}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-cream p-3.5 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={plant.image || '/images/conservatory-interior.jpg'}
                          alt=""
                          className="h-12 w-12 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-forest">{plant.name}</p>
                          <p className={`text-[11px] ${info.dueToday ? 'font-semibold text-amber-700' : 'text-slate-500'}`}>
                            {info.label}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => markPlantWatered(plant.name)}
                        className="inline-flex items-center gap-1 rounded-xl bg-forest px-3 py-1.5 font-bold text-white hover:bg-leaf shrink-0"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Watered
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            {addresses.map((a) => (
              <div
                key={a._id}
                className="flex items-start justify-between rounded-2xl border border-emerald-100 bg-white p-4"
              >
                <div className="text-xs">
                  <p className="font-bold text-forest">{a.label} • {a.fullName}</p>
                  <p className="mt-1 text-slate-600">
                    {a.street}, {a.city}, {a.state} - {a.postalCode}
                  </p>
                  <p className="mt-1 text-slate-500">{a.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(a._id)}
                  className="text-rose-500 p-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {addresses.length === 0 && (
              <p className="text-sm text-slate-500">No saved addresses yet.</p>
            )}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-3"
          >
            <h3 className="font-display text-lg font-bold text-forest">Add New Address</h3>
            <input
              required
              value={newAddr.fullName}
              onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
              placeholder="Recipient Name"
              className="w-full rounded-xl border border-emerald-200 bg-cream px-3 py-2 text-sm"
            />
            <input
              required
              value={newAddr.phone}
              onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
              placeholder="Phone"
              className="w-full rounded-xl border border-emerald-200 bg-cream px-3 py-2 text-sm"
            />
            <input
              required
              value={newAddr.street}
              onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
              placeholder="Street Address"
              className="w-full rounded-xl border border-emerald-200 bg-cream px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                required
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                placeholder="City"
                className="rounded-xl border border-emerald-200 bg-cream px-3 py-2 text-sm"
              />
              <input
                required
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                placeholder="State"
                className="rounded-xl border border-emerald-200 bg-cream px-3 py-2 text-sm"
              />
              <input
                required
                value={newAddr.postalCode}
                onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                placeholder="PIN"
                className="rounded-xl border border-emerald-200 bg-cream px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-forest py-2.5 text-sm font-bold text-white hover:bg-leaf"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-3 max-w-2xl">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={async () => {
                await api.put(`/notifications/${n._id}/read`);
                setNotifications((prev) =>
                  prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x))
                );
              }}
              className={`cursor-pointer rounded-2xl border p-4 ${
                n.isRead ? 'border-emerald-100 bg-white' : 'border-leaf bg-mint/40'
              }`}
            >
              <p className="text-sm font-bold text-forest">{n.title}</p>
              <p className="mt-1 text-xs text-slate-600">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'password' && (
        <form
          onSubmit={handleChangePassword}
          className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-4 max-w-md"
        >
          <h2 className="font-display text-xl font-bold text-forest">Change Password</h2>
          <input
            type="password"
            required
            value={pwd.currentPassword}
            onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })}
            placeholder="Current Password"
            className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            value={pwd.newPassword}
            onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })}
            placeholder="New Password (8+ characters)"
            className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-forest px-6 py-2.5 text-sm font-bold text-white"
          >
            Update Password
          </button>
        </form>
      )}

      {tab === 'delete' && (
        <form
          onSubmit={handleDeleteAccount}
          className="rounded-3xl border border-rose-200 bg-rose-50/70 p-6 space-y-4 max-w-md"
        >
          <h2 className="font-display text-xl font-bold text-rose-700">Delete Account</h2>
          <p className="text-xs text-slate-600">
            This permanently removes your profile, saved addresses, cart, wishlist, and notifications.
          </p>
          <input
            type="password"
            required
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Confirm with your password"
            className="w-full rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
          >
            Permanently Delete Account
          </button>
        </form>
      )}
    </div>
  );
}
