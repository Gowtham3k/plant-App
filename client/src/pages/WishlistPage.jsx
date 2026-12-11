import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TransitionLink, usePageTransition } from '../context/PageTransitionContext';
import WishlistButton from '../components/animations/WishlistButton';
import { WishlistEmptyState } from '../components/animations/BotanicalStates';

export default function WishlistPage() {
  const { user, wishlist, toggleWishlist, addToCart, showToast } = useStore();
  const { navigateWithTransition } = usePageTransition();
  const [movingId, setMovingId] = useState(null);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Heart className="mx-auto h-12 w-12 text-rose-500" />
        <h1 className="mt-4 font-display text-3xl font-bold text-forest">Your Plant Wishlist</h1>
        <p className="mt-2 text-sm text-slate-600">Sign in to view your saved garden favorites.</p>
        <TransitionLink
          to="/auth"
          transition="loginToDashboard"
          className="mt-6 inline-block rounded-full bg-forest px-8 py-3 text-sm font-bold text-white"
        >
          Sign In
        </TransitionLink>
      </div>
    );
  }

  const handleMoveToCart = async (product, e) => {
    setMovingId(product._id);
    try {
      const res = await addToCart(product._id, 1, e, product.images?.[0] || '');
      if (res?.ok) {
        await toggleWishlist(product._id);
      }
    } catch (err) {
      showToast(err.message || 'Unable to move item to cart.', 'error');
    } finally {
      setMovingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* #7 Water-Caustic Shimmer Reflection Header */}
      <div className="water-caustic-shimmer night-surface flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald-100 p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-50">
            <Heart className="h-5 w-5 fill-rose-500 text-rose-500" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-extrabold text-forest">
              Saved Wishlist ({wishlist.length})
            </h1>
            <p className="text-xs text-slate-600">Curated indoor &amp; flowering specimens saved for your space.</p>
          </div>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <WishlistEmptyState
          action={
            <button
              type="button"
              onClick={() => navigateWithTransition('/plants', 'shopToCategory')}
              className="mt-6 rounded-full bg-leaf px-7 py-3 text-sm font-bold text-white hover:bg-forest"
            >
              Explore Plants
            </button>
          }
        />
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {wishlist.map((prod, idx) => (
            <motion.div
              key={prod._id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm"
            >
              <TransitionLink
                to={`/plants/${prod._id}`}
                transition="productExpand"
                meta={{ productImage: prod.images?.[0] }}
                className="block h-52 overflow-hidden"
              >
                <img
                  src={prod.images?.[0]}
                  alt={prod.name}
                  className="h-full w-full object-cover"
                />
              </TransitionLink>
              <WishlistButton productId={prod._id} className="absolute right-3 top-3 h-9 w-9" />
              <div className="p-5">
                <p className="text-xs font-bold text-leaf">{prod.category}</p>
                <h3 className="mt-1 font-display text-lg font-bold text-forest">{prod.name}</h3>
                <p className="mt-1 text-base font-extrabold text-forest">₹{prod.price}</p>
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={movingId === prod._id}
                    onClick={(e) => handleMoveToCart(prod, e)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest py-2.5 text-xs font-bold text-white hover:bg-leaf disabled:opacity-60"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {movingId === prod._id ? 'Moving...' : 'Move to Cart'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
