import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, ShoppingBag, ArrowRight, PackageCheck, Leaf, Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TransitionLink, usePageTransition } from '../context/PageTransitionContext';
import { CartLoadingState } from '../components/animations/BotanicalStates';

function AnimatedPrice({ value }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const start = display;
    const diff = value - start;
    if (diff === 0) return;
    const startTime = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - startTime) / 360);
      setDisplay(Math.round(start + diff * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span>₹{display}</span>;
}

export default function CartPage() {
  const { user, cart, fetchCartAndWishlist, updateCartItem, removeCartItem, toggleWishlist, isWishlisted, showToast } = useStore();
  const { navigateWithTransition } = usePageTransition();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchCartAndWishlist().finally(() => setLoading(false));
  }, [fetchCartAndWishlist]);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-leaf" />
        <h1 className="mt-4 font-display text-3xl font-bold text-forest">Your Plant Cart</h1>
        <p className="mt-2 text-sm text-slate-600">
          Please sign in to view and manage the plants in your cart.
        </p>
        <TransitionLink
          to="/auth"
          transition="loginToDashboard"
          className="mt-6 inline-block rounded-full bg-forest px-8 py-3 text-sm font-bold text-white hover:bg-leaf"
        >
          Sign In to Continue
        </TransitionLink>
      </div>
    );
  }

  const handleQty = async (itemId, nextQty) => {
    try {
      await updateCartItem(itemId, nextQty);
    } catch (err) {
      showToast(err.message || 'Unable to update quantity.', 'error');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await removeCartItem(itemId);
    } catch (err) {
      showToast(err.message || 'Unable to remove item.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-extrabold text-forest">
        Shopping Cart ({cart.totalCount})
      </h1>

      {loading ? (
        <CartLoadingState />
      ) : cart.items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-emerald-100 bg-white p-12 text-center shadow-sm">
          <p className="font-display text-xl font-bold text-forest">Your garden cart is empty</p>
          <p className="mt-2 text-sm text-slate-500">
            Explore our living collection to bring fresh greenery home.
          </p>
          <TransitionLink
            to="/plants"
            transition="shopToCategory"
            className="mt-6 inline-block rounded-full bg-leaf px-7 py-3 text-sm font-bold text-white"
          >
            Browse Plants
          </TransitionLink>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <AnimatePresence>
              {cart.items.map((item) => {
                const prod = item.productId;
                return (
                  <motion.div
                    key={item._id}
                    layout
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 40, scale: 0.95 }}
                    transition={{ duration: 0.28 }}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={prod.images?.[0]}
                        alt={prod.name}
                        className="h-20 w-20 rounded-2xl object-cover"
                      />
                      <div>
                        <TransitionLink
                          to={`/plants/${prod._id}`}
                          transition="productExpand"
                          meta={{ productImage: prod.images?.[0] }}
                          className="font-display text-base font-bold text-forest hover:text-leaf"
                        >
                          {prod.name}
                        </TransitionLink>
                        <p className="text-xs text-slate-500">{prod.category}</p>
                        <p className="mt-1 text-sm font-extrabold text-forest">₹{prod.price}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center rounded-xl border border-emerald-200 bg-cream">
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          type="button"
                          onClick={() =>
                            item.quantity > 1
                              ? handleQty(item._id, item.quantity - 1)
                              : handleRemove(item._id)
                          }
                          className="px-3 py-1.5 font-bold text-forest"
                        >
                          -
                        </motion.button>
                        <motion.span
                          key={item.quantity}
                          initial={{ scale: 1.3 }}
                          animate={{ scale: 1 }}
                          className="px-3 text-sm font-bold"
                        >
                          {item.quantity}
                        </motion.span>
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          type="button"
                          onClick={() => handleQty(item._id, item.quantity + 1)}
                          className="px-3 py-1.5 font-bold text-forest"
                        >
                          +
                        </motion.button>
                      </div>

                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            if (!isWishlisted(prod._id)) {
                              await toggleWishlist(prod._id);
                            }
                            await removeCartItem(item._id);
                            showToast('Moved to Wishlist!');
                          } catch (err) {
                            showToast(err.message || 'Could not move to wishlist.', 'error');
                          }
                        }}
                        title="Save for Later (Move to Wishlist)"
                        className="rounded-xl p-2 text-forest hover:bg-mint/60 transition"
                        aria-label="Move to wishlist"
                      >
                        <Heart className="h-4 w-4" />
                      </button>

                      <motion.button
                        whileHover={{ rotate: 10 }}
                        whileTap={{ scale: 0.85 }}
                        type="button"
                        onClick={() => handleRemove(item._id)}
                        className="rounded-xl p-2 text-rose-500 hover:bg-rose-50"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <div className="night-surface h-fit rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-forest">Order Summary</h2>

            {/* #15 Live Eco-Crate Capacity Meter */}
            <div className="mt-4 rounded-2xl border border-amber-200/80 bg-[#FBF6EC] p-3.5 text-xs">
              <div className="flex items-center justify-between font-bold text-forest">
                <span>Greenhouse Eco-Crate</span>
                <span className="text-leaf">
                  {cart.subtotal >= 999
                    ? 'Unlocked: Free Courier!'
                    : `${Math.min(100, Math.round((cart.subtotal / 999) * 100))}% Filled`}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-1.5 rounded-xl bg-amber-950/10 p-1.5">
                {Array.from({ length: 4 }).map((_, slotIdx) => {
                  const filled = cart.totalCount > slotIdx || cart.subtotal >= (slotIdx + 1) * 250;
                  return (
                    <motion.div
                      key={slotIdx}
                      animate={filled ? { scale: [0.9, 1.06, 1] } : { opacity: 0.35 }}
                      className={`flex h-7 flex-1 items-center justify-center rounded-lg ${
                        filled ? 'bg-forest text-softMint shadow-xs' : 'bg-white/60 text-slate-300'
                      }`}
                    >
                      <Leaf className="h-3.5 w-3.5" />
                    </motion.div>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-600">
                {cart.subtotal >= 999
                  ? 'Free plastic-free greenhouse delivery unlocked.'
                  : `Add ₹${999 - cart.subtotal} more to unlock free eco-delivery.`}
              </p>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-forest">
                  <AnimatedPrice value={cart.subtotal} />
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span className="font-semibold text-forest">
                  {cart.deliveryCharge === 0 ? 'FREE' : `₹${cart.deliveryCharge}`}
                </span>
              </div>
              {cart.deliveryCharge > 0 && (
                <p className="text-xs text-leaf">
                  Add ₹{999 - cart.subtotal} more for free eco-delivery!
                </p>
              )}
              <div className="flex justify-between border-t border-emerald-100 pt-3 text-base font-extrabold text-forest">
                <span>Total Price</span>
                <AnimatedPrice value={cart.totalPrice} />
              </div>
            </div>

            {/* Botanical Eco-Packaging Wrap Preview */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-mint/60 via-cream to-amber-50/60 p-3.5 text-xs"
            >
              <div className="flex items-center gap-2 font-bold text-forest">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-forest text-softMint">
                  <PackageCheck className="h-4 w-4" />
                </span>
                Eco-Packaging Preview Included
              </div>
              <p className="mt-1.5 leading-relaxed text-slate-600">
                Plants travel cradled in breathable <strong className="text-forest">coco-husk root wraps</strong> and cushioned <strong className="text-forest">kraft sleeves</strong> to stay hydrated.
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-leaf">
                <Leaf className="h-3.5 w-3.5" />
                100% plastic-free ventilated plant box
              </div>
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => navigateWithTransition('/checkout', 'cartToCheckout')}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-leaf"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
}
