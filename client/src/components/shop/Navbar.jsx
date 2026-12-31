import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Leaf,
  ShoppingBag,
  Heart,
  Bell,
  User,
  Menu,
  X,
  ChevronDown,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Search,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { TransitionLink, usePageTransition } from '../../context/PageTransitionContext';
import GreenBuddyLogo from '../brand/GreenBuddyLogo';

const CONSERVATORY_MOODS = [
  { id: 'noon', label: 'Sunlit Noon', short: 'Noon', icon: Sun },
  { id: 'moonlight', label: 'Night Mode', short: 'Night', icon: Moon },
];

const DROPDOWN_COLLECTIONS = [
  'Indoor Plants',
  'Outdoor Plants',
  'Flowering Plants',
  'Succulents',
  'Bonsai Plants',
  'Air Purifying Plants',
];

export default function Navbar() {
  const {
    user,
    cart,
    wishlist,
    cartIconRef,
    cartBounce,
    reducedMotion,
    gardenMood,
    setGardenMood,
    audioEnabled,
    toggleAudio,
    setCommandOpen,
  } = useStore();
  const { navigateWithTransition } = usePageTransition();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState(null);
  const [collections, setCollections] = useState(DROPDOWN_COLLECTIONS);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [announcement, setAnnouncement] = useState({ text: '', active: false });

  useEffect(() => {
    api
      .get('/store-config')
      .then((res) => {
        const d = res.data?.data;
        if (d) setAnnouncement({ text: d.announcementText || '', active: Boolean(d.announcementActive) });
      })
      .catch(() => {});
  }, [location.pathname]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    api
      .get('/notifications')
      .then((res) => {
        setNotifications((res.data?.data || []).slice(0, 6));
        setUnreadCount(res.data?.unreadCount || 0);
      })
      .catch(() => {});
  }, [user, location.pathname]);

  useEffect(() => {
    let active = true;
    api
      .get('/categories')
      .then((res) => {
        if (!active) return;
        const names = (res.data?.data || []).map((c) => c.name).filter(Boolean);
        if (names.length > 0) setCollections(names);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const navLinks = [
    { to: '/shop', label: 'Garden Home', transition: 'homeToShop' },
    { to: '/plants', label: 'Shop', transition: 'shopToCategory' },
    { to: '/about', label: 'About', transition: 'homeToShop' },
    { to: '/contact', label: 'Contact', transition: 'aboutToContact' },
    { to: '/orders', label: 'Orders', transition: 'cartToCheckout' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/80 bg-cream/85 backdrop-blur-lg">
      {announcement.active && announcement.text && (
        <div className="bg-forest px-4 py-1.5 text-center text-[11px] font-bold text-mint">
          {announcement.text}
        </div>
      )}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <TransitionLink to="/shop" transition="portal" className="flex items-center gap-2.5 group">
          <motion.div whileHover={{ rotate: 8, scale: 1.06 }}>
            <GreenBuddyLogo className="h-10 w-10 shadow-sm" />
          </motion.div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-forest">
              GreenBuddy
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-leaf">
              Bring Nature Home.
            </span>
          </div>
        </TransitionLink>

        <nav className="hidden lg:flex items-center gap-1.5">
          {navLinks.map((item) => {
            const isActive = location.pathname === item.to;
            const isMagnetic = hoveredNav === item.to;
            return (
              <motion.div
                key={item.to}
                onMouseEnter={() => setHoveredNav(item.to)}
                onMouseLeave={() => setHoveredNav(null)}
                animate={
                  !reducedMotion && isMagnetic ? { y: -1.5, scale: 1.04 } : { y: 0, scale: 1 }
                }
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
              >
                <TransitionLink
                  to={item.to}
                  transition={item.transition}
                  className={`relative block rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                    isActive ? 'text-forest' : 'text-ink/75 hover:text-forest'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute inset-0 -z-10 rounded-full border border-emerald-200/80 bg-mint/90 shadow-[0_0_18px_rgba(46,125,50,0.28)]"
                      transition={{ type: 'spring', stiffness: 340, damping: 26 }}
                    />
                  )}
                  {item.label}
                </TransitionLink>
              </motion.div>
            );
          })}

          {/* Animated Dropdown Menu */}
          <div
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-semibold text-ink/75 hover:text-forest"
            >
              Collections
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className="absolute left-0 top-full mt-2 w-56 rounded-2xl border border-emerald-100 bg-white/95 p-2 shadow-xl backdrop-blur-lg"
                >
                  {collections.map((col) => (
                    <TransitionLink
                      key={col}
                      to={`/plants?category=${encodeURIComponent(col)}`}
                      transition="leafMask"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-forest hover:bg-mint/60"
                    >
                      <Leaf className="h-3.5 w-3.5 text-leaf" />
                      {col}
                    </TransitionLink>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Glasshouse Quick-Command Search (Ctrl+K) */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            title="Quick Nursery Search (Ctrl+K)"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/85 px-2.5 py-1.5 text-xs font-semibold text-forest hover:bg-mint/60 transition"
          >
            <Search className="h-3.5 w-3.5 text-leaf" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden xl:inline rounded bg-cream px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
              ⌘K
            </kbd>
          </button>

          {/* Single-Click Noon / Night Pill */}
          {(() => {
            const currentIdx = Math.max(
              0,
              CONSERVATORY_MOODS.findIndex((m) => m.id === gardenMood)
            );
            const activeMood = CONSERVATORY_MOODS[currentIdx] || CONSERVATORY_MOODS[0];
            const nextMood = CONSERVATORY_MOODS[(currentIdx + 1) % CONSERVATORY_MOODS.length];
            const ActiveIcon = activeMood.icon;
            return (
              <button
                type="button"
                onClick={() => setGardenMood(nextMood.id)}
                title={`${activeMood.label} (Click to switch to ${nextMood.label})`}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/85 px-3 py-1.5 text-xs font-bold text-forest shadow-xs hover:bg-mint/60 transition"
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeMood.id}
                    initial={{ y: -6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 6, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <ActiveIcon className="h-3.5 w-3.5 text-leaf" />
                    <span>{activeMood.short}</span>
                  </motion.span>
                </AnimatePresence>
              </button>
            );
          })()}

          {/* Ambient Soundscape Toggle */}
          <button
            type="button"
            onClick={toggleAudio}
            title={`Garden Audio (${audioEnabled ? 'On' : 'Off'})`}
            className={`hidden sm:inline-flex items-center justify-center rounded-full border p-1.5 text-xs transition ${
              audioEnabled
                ? 'border-emerald-300 bg-mint text-forest'
                : 'border-emerald-200 bg-white/85 text-slate-500 hover:text-forest'
            }`}
          >
            {audioEnabled ? <Volume2 className="h-3.5 w-3.5 text-leaf" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative rounded-xl p-2 text-forest hover:bg-mint/60 transition"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-emerald-100 bg-white p-3 shadow-xl z-50"
                  >
                    <div className="mb-2 flex items-center justify-between border-b border-emerald-50 pb-2">
                      <span className="text-xs font-extrabold text-forest">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={async () => {
                            await api.put('/notifications/read-all').catch(() => {});
                            setUnreadCount(0);
                            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                          }}
                          className="text-[11px] font-bold text-leaf hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-400">No notifications yet.</p>
                    ) : (
                      <div className="max-h-64 space-y-2 overflow-y-auto">
                        {notifications.map((n) => (
                          <div
                            key={n._id}
                            className={`rounded-xl p-2.5 text-xs ${
                              n.isRead ? 'bg-cream/60 text-slate-600' : 'bg-mint/50 text-forest font-semibold'
                            }`}
                          >
                            <p className="font-bold">{n.title}</p>
                            <p className="mt-0.5 text-[11px] opacity-80">{n.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <TransitionLink
            to="/wishlist"
            transition="toWishlist"
            className="relative rounded-xl p-2 text-forest hover:bg-mint/60 transition"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </TransitionLink>

          <motion.button
            ref={cartIconRef}
            type="button"
            onClick={() => navigateWithTransition('/cart', 'productToCart')}
            animate={cartBounce ? { scale: [1, 1.32, 0.9, 1.1, 1] } : { scale: 1 }}
            transition={{ duration: 0.45 }}
            className="relative rounded-xl p-2 text-forest hover:bg-mint/60 transition"
            aria-label="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {cart.totalCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-leaf px-1 text-[10px] font-bold text-white">
                {cart.totalCount}
              </span>
            )}
          </motion.button>

          {user ? (
            <TransitionLink
              to="/account"
              transition="homeToShop"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-leaf transition"
            >
              <User className="h-3.5 w-3.5" />
              {user.name.split(' ')[0]}
            </TransitionLink>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <TransitionLink
                to="/auth?mode=login"
                transition="loginToDashboard"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold text-forest hover:bg-mint transition"
              >
                Sign In
              </TransitionLink>
              <TransitionLink
                to="/auth?mode=register"
                transition="loginToDashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-leaf transition"
              >
                Register
              </TransitionLink>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-xl p-2 text-forest hover:bg-mint/60 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-emerald-100 bg-white px-4 py-4 lg:hidden"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <TransitionLink
                  key={item.to}
                  to={item.to}
                  transition={item.transition}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-forest hover:bg-mint/50"
                >
                  {item.label}
                </TransitionLink>
              ))}
              <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-emerald-100 pt-3">
                {(() => {
                  const idx = Math.max(
                    0,
                    CONSERVATORY_MOODS.findIndex((m) => m.id === gardenMood)
                  );
                  const current = CONSERVATORY_MOODS[idx] || CONSERVATORY_MOODS[0];
                  const next = CONSERVATORY_MOODS[(idx + 1) % CONSERVATORY_MOODS.length];
                  const Icon = current.icon;
                  return (
                    <button
                      type="button"
                      onClick={() => setGardenMood(next.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-cream px-3 py-1 text-[11px] font-bold text-forest"
                    >
                      <Icon className="h-3 w-3 text-leaf" />
                      {current.short}
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={toggleAudio}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-cream px-3 py-1 text-[11px] font-bold text-forest"
                >
                  {audioEnabled ? <Volume2 className="h-3 w-3 text-leaf" /> : <VolumeX className="h-3 w-3 text-slate-500" />}
                  {audioEnabled ? 'Sound On' : 'Sound Off'}
                </button>
              </div>

              <TransitionLink
                to={user ? '/account' : '/auth?mode=login'}
                transition="loginToDashboard"
                onClick={() => setMenuOpen(false)}
                className="mt-1 rounded-xl bg-forest px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                {user ? `Account (${user.name.split(' ')[0]})` : 'Sign In / Register'}
              </TransitionLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
