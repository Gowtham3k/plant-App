import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { Leaf, ShoppingBag } from 'lucide-react';
import { useStore } from './StoreContext';
import { resolveRouteTransition } from '../config/animationConfig';

const PageTransitionContext = createContext(null);

export function PageTransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { reducedMotion } = useStore();

  const overlayRef = useRef(null);
  const propRef = useRef(null);
  const progressRef = useRef(null);
  const isTransitioningRef = useRef(false);

  const [transitionState, setTransitionState] = useState(null);

  const navigateWithTransition = useCallback(
    (to, explicitStyle = null, meta = {}) => {
      if (!to) return;
      const targetUrl = typeof to === 'string' ? to : to.pathname || '/';
      const currentFull = `${location.pathname}${location.search}`;
      if (targetUrl === currentFull) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (reducedMotion) {
        navigate(to);
        window.scrollTo(0, 0);
        return;
      }

      if (isTransitioningRef.current) return;
      isTransitioningRef.current = true;

      const style = explicitStyle || resolveRouteTransition(location.pathname, targetUrl);
      setTransitionState({ style, meta });

      requestAnimationFrame(() => {
        const el = overlayRef.current;
        const prop = propRef.current;
        const bar = progressRef.current;

        if (!el) {
          navigate(to);
          window.scrollTo(0, 0);
          isTransitioningRef.current = false;
          setTransitionState(null);
          return;
        }

        const tl = gsap.timeline({
          onComplete: () => {
            isTransitioningRef.current = false;
            setTransitionState(null);
          },
        });

        if (bar) {
          tl.fromTo(bar, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.78, ease: 'power2.inOut' }, 0);
        }

        // 1. HOME TO SHOP: Garden gate doors swing open + camera zoom forward
        if (style === 'homeToShop') {
          tl.fromTo(el, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1.04, duration: 0.44, ease: 'power3.inOut' }, 0);
          if (prop) {
            tl.fromTo(prop, { scale: 0.75, opacity: 0.8 }, { scale: 1.65, opacity: 1, duration: 0.48, ease: 'power2.in' }, 0);
          }
        }
        // 2. SHOP TO CATEGORY: Large animated leaf sweeps across screen
        else if (style === 'shopToCategory') {
          tl.fromTo(
            el,
            { x: '-105%', skewX: '-8deg', opacity: 1 },
            { x: '0%', skewX: '0deg', duration: 0.42, ease: 'power3.inOut' },
            0
          );
          if (prop) {
            tl.fromTo(prop, { x: -160, rotate: -35 }, { x: 40, rotate: 12, duration: 0.42 }, 0);
          }
        }
        // 3. CATEGORY TO PRODUCT DETAILS: Selected product image expands full-screen
        else if (style === 'productExpand') {
          tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0);
          if (prop) {
            tl.fromTo(
              prop,
              { scale: 0.35, borderRadius: '28px', opacity: 0.9 },
              { scale: 1.08, borderRadius: '0px', opacity: 1, duration: 0.46, ease: 'power3.out' },
              0
            );
          }
        }
        // 4. PRODUCT TO CART: Miniature plant flies toward cart badge
        else if (style === 'productToCart') {
          tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);
          if (prop) {
            tl.fromTo(
              prop,
              { scale: 1, x: -120, y: 80, rotate: -15 },
              { scale: 0.55, x: 180, y: -140, rotate: 24, duration: 0.46, ease: 'power2.inOut' },
              0
            );
          }
        }
        // 5. ANY PAGE TO WISHLIST: Flower petals bloom open
        else if (style === 'toWishlist') {
          tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.32 }, 0);
          if (prop) {
            tl.fromTo(prop, { scale: 0.2, rotate: -60 }, { scale: 1.5, rotate: 15, duration: 0.46, ease: 'back.out(1.4)' }, 0);
          }
        }
        // 6. CART TO CHECKOUT: Garden pathway grows forward
        else if (style === 'cartToCheckout') {
          tl.fromTo(
            el,
            { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.46, ease: 'power3.inOut' },
            0
          );
          if (prop) {
            tl.fromTo(prop, { y: 120, scale: 0.8 }, { y: -10, scale: 1.1, duration: 0.46 }, 0);
          }
        }
        // 7. ABOUT TO CONTACT: Butterfly flies across screen
        else if (style === 'aboutToContact') {
          tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.32 }, 0);
          if (prop) {
            tl.fromTo(
              prop,
              { x: -240, y: 60, rotate: -18, scale: 0.8 },
              { x: 240, y: -70, rotate: 18, scale: 1.3, duration: 0.5, ease: 'power1.inOut' },
              0
            );
          }
        }
        // 8. LOGIN TO DASHBOARD: Falling leaves cover screen
        else {
          tl.fromTo(el, { y: '-100%', opacity: 0.95 }, { y: '0%', opacity: 1, duration: 0.42, ease: 'power2.inOut' }, 0);
          if (prop) {
            tl.fromTo(prop, { y: -120, opacity: 0 }, { y: 20, opacity: 1, duration: 0.42 }, 0);
          }
        }

        // Navigate & reset scroll cleanly once outgoing animation covers
        tl.call(() => {
          navigate(to);
          window.scrollTo(0, 0);
        });

        // Reveal incoming destination smoothly
        if (style === 'shopToCategory') {
          tl.to(el, { x: '105%', opacity: 0, duration: 0.42, ease: 'power3.in' }, '+=0.06');
        } else {
          tl.to(el, { opacity: 0, duration: 0.38, ease: 'power2.out' }, '+=0.06');
        }

        if (bar) {
          tl.to(bar, { opacity: 0, duration: 0.2 }, '-=0.15');
        }
      });
    },
    [location.pathname, location.search, navigate, reducedMotion]
  );

  const style = transitionState?.style;
  const meta = transitionState?.meta || {};

  return (
    <PageTransitionContext.Provider
      value={{ navigateWithTransition, transitioning: Boolean(transitionState) }}
    >
      {children}

      {/* Top Transition Progress Indicator */}
      <div
        ref={progressRef}
        style={{ transformOrigin: 'left', opacity: 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[110] h-1 w-full bg-gradient-to-r from-leaf via-softMint to-amber-300"
      />

      {transitionState && (
        <div
          ref={overlayRef}
          className={`pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden ${
            style === 'toWishlist'
              ? 'bg-gradient-to-br from-rose-950 via-forest to-deepForest'
              : style === 'cartToCheckout'
              ? 'bg-gradient-to-t from-earth via-forest to-deepForest'
              : 'bg-gradient-to-br from-forest via-emerald-900 to-deepForest'
          }`}
        >
          <div ref={propRef} className="relative flex flex-col items-center justify-center text-white">
            {style === 'productExpand' && meta.productImage ? (
              <div className="h-64 w-64 overflow-hidden rounded-3xl border-4 border-softMint shadow-2xl">
                <img src={meta.productImage} alt="" className="h-full w-full object-cover" />
              </div>
            ) : style === 'toWishlist' ? (
              <svg width="110" height="110" viewBox="0 0 110 110">
                {[0, 60, 120, 180, 240, 300].map((a) => (
                  <ellipse
                    key={a}
                    cx="55"
                    cy="25"
                    rx="12"
                    ry="22"
                    fill="#F48FB1"
                    transform={`rotate(${a} 55 55)`}
                  />
                ))}
                <circle cx="55" cy="55" r="12" fill="#FFD54F" />
              </svg>
            ) : style === 'aboutToContact' ? (
              <svg width="88" height="72" viewBox="0 0 28 24">
                <ellipse cx="8" cy="9" rx="7" ry="6" fill="#FFD54F" />
                <ellipse cx="20" cy="9" rx="7" ry="6" fill="#FFD54F" />
                <ellipse cx="9" cy="16" rx="5" ry="4" fill="#FFA726" />
                <ellipse cx="19" cy="16" rx="5" ry="4" fill="#FFA726" />
                <rect x="13" y="5" width="2" height="14" rx="1" fill="#1B4332" />
              </svg>
            ) : style === 'productToCart' ? (
              <div className="flex items-center gap-3 rounded-full bg-white/15 px-6 py-4 backdrop-blur-md">
                {meta.productImage ? (
                  <img src={meta.productImage} alt="" className="h-14 w-14 rounded-full object-cover border-2 border-softMint" />
                ) : (
                  <Leaf className="h-10 w-10 text-softMint" />
                )}
                <ShoppingBag className="h-9 w-9 text-mint" />
              </div>
            ) : style === 'cartToCheckout' ? (
              <div className="flex flex-col items-center">
                <svg width="140" height="100" viewBox="0 0 140 100">
                  <path d="M20 96L55 10H85L120 96Z" fill="#D7CCC8" opacity="0.35" />
                  <ellipse cx="70" cy="78" rx="22" ry="6" fill="#EFEBE9" opacity="0.7" />
                  <ellipse cx="70" cy="54" rx="16" ry="5" fill="#EFEBE9" opacity="0.7" />
                  <ellipse cx="70" cy="34" rx="11" ry="4" fill="#EFEBE9" opacity="0.7" />
                </svg>
                <span className="mt-2 font-display text-lg font-bold text-mint">
                  Walking Toward Nursery Checkout...
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <Leaf className="h-16 w-16 text-softMint" />
                <span className="mt-3 font-display text-xl font-bold text-mint">
                  GreenBuddy Nursery
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </PageTransitionContext.Provider>
  );
}

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

export function TransitionLink({
  to,
  transition = null,
  meta = {},
  onClick,
  children,
  ...props
}) {
  const ctx = usePageTransition();

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    e.preventDefault();
    ctx?.navigateWithTransition(to, transition, meta);
  };

  return (
    <a href={typeof to === 'string' ? to : '#'} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
