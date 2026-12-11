import React from 'react';
import { TransitionLink } from '../../context/PageTransitionContext';
import GreenBuddyLogo from '../brand/GreenBuddyLogo';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-emerald-100 bg-forest text-emerald-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <GreenBuddyLogo className="h-9 w-9" />
            <span className="font-display text-xl font-bold text-white">GreenBuddy</span>
          </div>
          <p className="mt-2 text-sm text-emerald-200/80">
            Bring Nature Home. Curated botanical specimens delivered fresh from our sustainable greenhouse.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white">Explore Store</h4>
          <ul className="mt-3 space-y-2 text-sm text-emerald-200/80">
            <li><TransitionLink to="/plants" transition="wind" className="hover:text-white">All Plants</TransitionLink></li>
            <li><TransitionLink to="/plants?environment=indoor" transition="leafMask" className="hover:text-white">Indoor Plants</TransitionLink></li>
            <li><TransitionLink to="/plants?environment=outdoor" transition="leafMask" className="hover:text-white">Outdoor Plants</TransitionLink></li>
            <li><TransitionLink to="/wishlist" transition="petals" className="hover:text-white">Saved Wishlist</TransitionLink></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white">GreenBuddy World</h4>
          <ul className="mt-3 space-y-2 text-sm text-emerald-200/80">
            <li><TransitionLink to="/about" transition="leafMask" className="hover:text-white">About Our Nursery</TransitionLink></li>
            <li><TransitionLink to="/contact" transition="particles" className="hover:text-white">Contact Horticulturists</TransitionLink></li>
            <li><TransitionLink to="/orders" transition="portal" className="hover:text-white">Track Your Order</TransitionLink></li>
            <li><TransitionLink to="/" transition="portal" className="hover:text-white">Re-visit 3D Garden</TransitionLink></li>
            <li><TransitionLink to="/privacy-policy" transition="leafMask" className="hover:text-white">Privacy Policy</TransitionLink></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white">Greenhouse Promise</h4>
          <p className="mt-3 text-sm text-emerald-200/80">
            Eco-friendly plastic-free packaging, safe root hydration wraps, and free delivery above ₹999.
          </p>
        </div>
      </div>
      <div className="border-t border-emerald-900/70 py-4 text-center text-xs text-emerald-300/75">
        © {new Date().getFullYear()} GreenBuddy Botanical Store. Bring Nature Home. ·{' '}
        <TransitionLink to="/privacy-policy" transition="leafMask" className="underline hover:text-white">
          Privacy Policy
        </TransitionLink>
      </div>
    </footer>
  );
}
