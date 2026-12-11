/**
 * Centralized animation configuration for GreenBuddy Botanical Storefront.
 * Keeps timing, easing, and route-to-route transition mapping consistent.
 */

export const ANIMATION_TIMING = {
  fast: 0.28,
  normal: 0.55,
  cinematic: 0.85,
  flyToCartMs: 820,
};

export const EASING = {
  organic: 'power3.out',
  sweep: 'power3.inOut',
  gentle: 'power2.inOut',
};

/**
 * Resolve the unique cinematic transition style for a navigation pair.
 */
export function resolveRouteTransition(fromPath = '', toPath = '') {
  const cleanFrom = String(fromPath).split('?')[0];
  const cleanTo = String(toPath).split('?')[0];

  if (cleanTo === '/wishlist') return 'toWishlist';
  if (cleanFrom === '/' && (cleanTo === '/shop' || cleanTo === '/auth')) return 'homeToShop';
  if (cleanFrom === '/auth' && cleanTo === '/shop') return 'loginToDashboard';
  if (cleanFrom === '/cart' && cleanTo === '/checkout') return 'cartToCheckout';
  if (cleanFrom === '/about' && cleanTo === '/contact') return 'aboutToContact';
  if (cleanTo.startsWith('/plants/') && cleanTo !== '/plants') return 'productExpand';
  if (cleanTo.startsWith('/plants')) return 'shopToCategory';
  if (cleanTo === '/cart') return 'productToCart';

  return 'homeToShop';
}
