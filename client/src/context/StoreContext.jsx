import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { ANIMATION_TIMING } from '../config/animationConfig';
import { gardenAudio } from '../utils/gardenAudio';

const StoreContext = createContext(null);

function detectDefaultMood() {
  const hr = new Date().getHours();
  if (hr >= 5 && hr < 9) return 'dawn';
  if (hr >= 9 && hr < 16) return 'noon';
  if (hr >= 16 && hr < 19) return 'golden';
  return 'noon'; // Default warm daylight unless evening/user toggles moonlight
}

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved =
        localStorage.getItem('gb_store_user') || sessionStorage.getItem('gb_store_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authChecked, setAuthChecked] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !(
      localStorage.getItem('gb_store_token') || sessionStorage.getItem('gb_store_token')
    );
  });

  const [cart, setCart] = useState({
    items: [],
    totalCount: 0,
    subtotal: 0,
    deliveryCharge: 0,
    totalPrice: 0,
  });
  const [wishlist, setWishlist] = useState([]);
  const [toast, setToast] = useState(null);
  const [cartBounce, setCartBounce] = useState(false);
  const [flyingPlant, setFlyingPlant] = useState(null);
  const [gardenMood, setGardenMood] = useState('noon');
  const [mistActive, setMistActive] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [wallTone, setWallTone] = useState('cream');
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [commandOpen, setCommandOpen] = useState(false);

  const openQuickView = useCallback((prod) => setQuickViewProduct(prod), []);
  const closeQuickView = useCallback(() => setQuickViewProduct(null), []);

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const cartIconRef = useRef(null);

  const triggerMist = useCallback(() => {
    setMistActive(true);
    setTimeout(() => setMistActive(false), 3400);
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      const next = !prev;
      if (next) gardenAudio.start();
      else gardenAudio.stop();
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setQuickViewProduct(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      gardenAudio.stop();
    };
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const fetchCartAndWishlist = useCallback(async () => {
    const token =
      localStorage.getItem('gb_store_token') || sessionStorage.getItem('gb_store_token');
    if (!token) {
      setCart({ items: [], totalCount: 0, subtotal: 0, deliveryCharge: 0, totalPrice: 0 });
      setWishlist([]);
      return;
    }
    try {
      const [cRes, wRes] = await Promise.all([api.get('/cart'), api.get('/wishlist')]);
      setCart(cRes.data.data);
      setWishlist(wRes.data.data || []);
    } catch {
      // handled on stale session
    }
  }, []);

  // Verify persisted JWT token against /api/auth/profile on app startup
  useEffect(() => {
    const token =
      localStorage.getItem('gb_store_token') || sessionStorage.getItem('gb_store_token');
    if (!token) {
      setUser(null);
      setAuthChecked(true);
      return;
    }
    let active = true;
    api
      .get('/auth/profile')
      .then((res) => {
        if (!active) return;
        const freshUser = res.data?.data?.user || null;
        if (freshUser) {
          setUser(freshUser);
          if (localStorage.getItem('gb_store_token')) {
            localStorage.setItem('gb_store_user', JSON.stringify(freshUser));
          } else {
            sessionStorage.setItem('gb_store_user', JSON.stringify(freshUser));
          }
        }
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem('gb_store_token');
        localStorage.removeItem('gb_store_user');
        sessionStorage.removeItem('gb_store_token');
        sessionStorage.removeItem('gb_store_user');
        setUser(null);
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    fetchCartAndWishlist();
  }, [fetchCartAndWishlist, user]);

  const persistAuth = (token, userData, rememberMe = true) => {
    const storage = rememberMe ? localStorage : sessionStorage;
    const other = rememberMe ? sessionStorage : localStorage;
    other.removeItem('gb_store_token');
    other.removeItem('gb_store_user');
    storage.setItem('gb_store_token', token);
    storage.setItem('gb_store_user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = async ({ email, password, rememberMe = true }) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: logged } = res.data.data;
    persistAuth(token, logged, rememberMe);
    return logged;
  };

  const register = async ({ name, email, phone, password }) => {
    const res = await api.post('/auth/register', { name, email, phone, password });
    const { token, user: created } = res.data.data;
    persistAuth(token, created, true);
    return created;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // continue cleanup
    }
    localStorage.removeItem('gb_store_token');
    localStorage.removeItem('gb_store_user');
    sessionStorage.removeItem('gb_store_token');
    sessionStorage.removeItem('gb_store_user');
    setUser(null);
    setCart({ items: [], totalCount: 0, subtotal: 0, deliveryCharge: 0, totalPrice: 0 });
    setWishlist([]);
  };

  const triggerFlyToCart = (sourceRect, productImage) => {
    if (reducedMotion || !sourceRect || !cartIconRef.current) return false;
    const targetRect = cartIconRef.current.getBoundingClientRect();
    setFlyingPlant({
      id: Date.now(),
      productImage,
      fromX: sourceRect.left + sourceRect.width / 2,
      fromY: sourceRect.top + sourceRect.height / 2,
      toX: targetRect.left + targetRect.width / 2,
      toY: targetRect.top + targetRect.height / 2,
    });
    setTimeout(() => {
      setFlyingPlant(null);
      setCartBounce(true);
      setTimeout(() => setCartBounce(false), 550);
    }, ANIMATION_TIMING.flyToCartMs);
    return true;
  };

  const addToCart = async (productId, quantity = 1, sourceEvent = null, productImage = '') => {
    if (!user) {
      showToast('Please sign in to add plants to your cart.', 'info');
      return { requiresAuth: true };
    }

    const sourceRect = sourceEvent?.currentTarget?.getBoundingClientRect?.() || null;

    const res = await api.post('/cart', { productId, quantity });
    const updatedCart = res.data.data;
    setCart(updatedCart);

    const resolvedImg =
      productImage ||
      updatedCart.items?.find((i) => String(i.productId?._id) === String(productId))?.productId?.images?.[0] ||
      '';

    const flew = triggerFlyToCart(sourceRect, resolvedImg);
    if (!flew) {
      setCartBounce(true);
      setTimeout(() => setCartBounce(false), 550);
    }

    showToast('Your new plant has found a home!');
    return { ok: true };
  };

  const updateCartItem = async (itemId, quantity) => {
    const res = await api.put(`/cart/${itemId}`, { quantity });
    setCart(res.data.data);
  };

  const removeCartItem = async (itemId) => {
    const res = await api.delete(`/cart/${itemId}`);
    setCart(res.data.data);
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      showToast('Please sign in to save plants to your wishlist.', 'info');
      return { requiresAuth: true };
    }
    const exists = wishlist.some((p) => String(p._id) === String(productId));
    if (exists) {
      const res = await api.delete(`/wishlist/${productId}`);
      setWishlist(res.data.data || []);
      showToast('Removed from your wishlist.', 'info');
      return { ok: true, action: 'removed' };
    } else {
      const res = await api.post('/wishlist', { productId });
      setWishlist(res.data.data || []);
      showToast('Saved to your botanical wishlist!');
      return { ok: true, action: 'added' };
    }
  };

  const isWishlisted = (productId) =>
    wishlist.some((p) => String(p._id) === String(productId));

  return (
    <StoreContext.Provider
      value={{
        user,
        setUser,
        authChecked,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        cart,
        fetchCartAndWishlist,
        addToCart,
        updateCartItem,
        removeCartItem,
        wishlist,
        toggleWishlist,
        isWishlisted,
        toast,
        showToast,
        cartIconRef,
        cartBounce,
        flyingPlant,
        reducedMotion,
        setReducedMotion,
        gardenMood,
        setGardenMood,
        mistActive,
        triggerMist,
        audioEnabled,
        toggleAudio,
        wallTone,
        setWallTone,
        quickViewProduct,
        openQuickView,
        closeQuickView,
        commandOpen,
        setCommandOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
