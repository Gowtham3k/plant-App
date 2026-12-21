import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { StoreProvider, useStore } from './context/StoreContext';
import { PageTransitionProvider } from './context/PageTransitionContext';
import Navbar from './components/shop/Navbar';
import Footer from './components/shop/Footer';
import FlyToCartLayer from './components/animations/FlyToCartLayer';
import LeafCursor from './components/animations/LeafCursor';
import ScrollProgressAndTop from './components/animations/ScrollProgressAndTop';
import RealGardenAtmosphere from './components/animations/RealGardenAtmosphere';
import QuickCommandPalette from './components/shop/QuickCommandPalette';
import QuickViewApertureDrawer from './components/shop/QuickViewApertureDrawer';

const GardenOpeningPage = lazy(() => import('./pages/GardenOpeningPage'));
const AuthCurtainPage = lazy(() => import('./pages/AuthCurtainPage'));
const ShopHomePage = lazy(() => import('./pages/ShopHomePage'));
const ProductListingPage = lazy(() => import('./pages/ProductListingPage'));
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));

function FastFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-cream text-sm font-semibold text-leaf">
      Loading GreenBuddy...
    </div>
  );
}

function RequireAuth({ children, requiredRole }) {
  const { user, authChecked } = useStore();
  if (!authChecked) return <FastFallback />;
  if (!user) return <Navigate to="/auth?mode=login" replace />;
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/shop'} replace />;
  }
  return children;
}

function StoreLayout() {
  const { gardenMood } = useStore();
  return (
    <div data-mood={gardenMood} className="relative flex min-h-screen flex-col transition-colors duration-500">
      <RealGardenAtmosphere />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <QuickCommandPalette />
      <QuickViewApertureDrawer />
    </div>
  );
}

function AppRoutes() {
  const { reducedMotion } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onBack = (e) => {
      if (location.pathname !== '/' && location.pathname !== '/shop') {
        e.preventDefault?.();
        navigate(-1);
      }
    };
    document.addEventListener('backbutton', onBack, false);
    const capApp = window?.Capacitor?.Plugins?.App;
    let listener;
    if (capApp?.addListener) {
      listener = capApp.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack && location.pathname !== '/shop' && location.pathname !== '/') {
          navigate(-1);
        } else {
          capApp.exitApp?.();
        }
      });
    }
    return () => {
      document.removeEventListener('backbutton', onBack, false);
      listener?.remove?.();
    };
  }, [location.pathname, navigate]);
  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <PageTransitionProvider>
        <LeafCursor />
        <ScrollProgressAndTop />
        <FlyToCartLayer />
        <Suspense fallback={<FastFallback />}>
          <Routes>
            <Route path="/" element={<GardenOpeningPage />} />
            <Route path="/auth" element={<AuthCurtainPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route
              path="/admin"
              element={
                <RequireAuth requiredRole="admin">
                  <AdminDashboardPage />
                </RequireAuth>
              }
            />
            <Route
              element={
                <RequireAuth>
                  <StoreLayout />
                </RequireAuth>
              }
            >
              <Route path="/shop" element={<ShopHomePage />} />
              <Route path="/plants" element={<ProductListingPage />} />
              <Route path="/plants/:id" element={<ProductDetailsPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </PageTransitionProvider>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </StoreProvider>
  );
}
