import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Lock, Mail, User, Phone, ArrowLeft, Sprout } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { usePageTransition } from '../context/PageTransitionContext';
import api from '../services/api';
import { FloatingLeavesLayer } from '../components/animations/BotanicalOverlayAnimations';
import GreenBuddyLogo from '../components/brand/GreenBuddyLogo';

export default function AuthCurtainPage() {
  const [searchParams] = useSearchParams();
  const { navigateWithTransition } = usePageTransition();
  const { user, login, register, logout, showToast, reducedMotion } = useStore();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot'
  const [loginSuccessShower, setLoginSuccessShower] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [resetStep, setResetStep] = useState(1);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'register' || paramMode === 'login') {
      setMode(paramMode);
    }
  }, [searchParams]);

  const triggerAuthenticatedReveal = (account) => {
    setLoginSuccessShower(true);
    const target = account?.role === 'admin' ? '/admin' : '/shop';
    const transitionType = account?.role === 'admin' ? 'portal' : 'loginToDashboard';
    setTimeout(() => {
      navigateWithTransition(target, transitionType);
    }, 650);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const logged = await login({ email: email.trim(), password, rememberMe });
      showToast(
        logged?.role === 'admin'
          ? 'Welcome back, Admin! Opening Operations Console...'
          : 'Welcome back to GreenBuddy!'
      );
      triggerAuthenticatedReveal(logged);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      return setError('Password must be at least 8 characters long.');
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }
    setLoading(true);
    try {
      const created = await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      showToast('Welcome to GreenBuddy! Your green account is ready.');
      triggerAuthenticatedReveal(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (resetStep === 1) {
        const res = await api.post('/auth/forgot-password', { email: email.trim() });
        showToast(res.data.message, 'info');
        setResetStep(2);
      } else {
        const res = await api.post('/auth/reset-password', {
          email: email.trim(),
          resetCode: resetCode.trim(),
          newPassword,
        });
        showToast(res.data.message);
        setMode('login');
        setResetStep(1);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isPasswordValid = password.length >= 8;
  const isNameValid = name.trim().length >= 2;
  const isPhoneValid = phone.replace(/\D/g, '').length >= 7;
  const isConfirmValid = confirmPassword.length >= 8 && confirmPassword === password;

  const SproutValid = ({ show }) => (
    <AnimatePresence>
      {show && (
        <motion.span
          initial={{ scale: 0, opacity: 0, rotate: -20 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 20 }}
          title="Verified botanical input"
          className="pointer-events-none absolute right-3 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-forest"
        >
          <Sprout className="h-3.5 w-3.5 text-leaf" />
        </motion.span>
      )}
    </AnimatePresence>
  );

  return (
    <div className="relative flex min-h-screen bg-cream">
      {loginSuccessShower && <FloatingLeavesLayer count={6} intense />}

      {/* Left Photorealistic Conservatory Panel + Living Canopy Shadow Sweep */}
      <div className="relative hidden lg:block lg:w-1/2 overflow-hidden bg-deepForest">
        <motion.img
          src="/images/conservatory-interior.jpg"
          alt="GreenBuddy Glasshouse Nursery"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
          className="h-full w-full object-cover opacity-85"
        />
        {!reducedMotion && (
          <motion.div
            aria-hidden
            animate={{ x: ['-8%', '10%', '-8%'], y: ['-4%', '5%', '-4%'], rotate: [-2, 3, -2] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              background:
                'radial-gradient(ellipse 34% 22% at 28% 26%, rgba(6,24,14,0.46) 0%, transparent 72%), radial-gradient(ellipse 40% 26% at 68% 58%, rgba(6,24,14,0.38) 0%, transparent 70%), radial-gradient(ellipse 28% 18% at 45% 78%, rgba(16,60,36,0.32) 0%, transparent 75%)',
            }}
            className="pointer-events-none absolute -inset-12 mix-blend-multiply"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-deepForest/90 via-deepForest/30 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-mint backdrop-blur">
            <Leaf className="h-3.5 w-3.5 text-softMint" />
            GreenBuddy Member Conservatory
          </div>
          <h2 className="font-display text-4xl font-bold leading-snug">
            Bring Nature Into Your Home.
          </h2>
          <p className="mt-2 max-w-md text-sm text-emerald-100/85">
            Save your favourite plants, manage greenhouse deliveries, and track every botanical order from our nursery to your doorstep.
          </p>
        </div>
      </div>

      {/* Right Visible Auth Form Panel */}
      <div className="relative flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-1/2">
        <button
          type="button"
          onClick={() => navigateWithTransition('/', 'homeToShop')}
          className="absolute left-6 top-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold text-forest hover:bg-mint transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Conservatory Gate
        </button>

        {user && !loginSuccessShower && (
          <div className="mx-auto mt-10 -mb-4 flex w-full max-w-md flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-mint/60 px-4 py-2.5 text-xs text-forest">
            <span>
              Signed in as <strong>{user.name}</strong> ({user.role})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  navigateWithTransition(
                    user.role === 'admin' ? '/admin' : '/shop',
                    user.role === 'admin' ? 'portal' : 'loginToDashboard'
                  )
                }
                className="rounded-full bg-forest px-3 py-1 font-bold text-white hover:bg-leaf"
              >
                Continue
              </button>
              <button
                type="button"
                onClick={() => logout()}
                className="rounded-full border border-emerald-300 bg-white px-3 py-1 font-bold text-forest hover:bg-cream"
              >
                Switch
              </button>
            </div>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="mx-auto mt-8 w-full max-w-md rounded-[30px] border border-emerald-200/80 bg-white p-7 sm:p-9 shadow-xl shadow-emerald-950/5"
        >
          <div className="mb-6 flex items-center gap-3">
            <GreenBuddyLogo className="h-11 w-11 shrink-0 shadow-sm" />
            <div>
              <h1 className="font-display text-2xl font-bold text-forest">
                {mode === 'login'
                  ? 'Welcome Back'
                  : mode === 'register'
                    ? 'Create Your Account'
                    : 'Reset Password'}
              </h1>
              <p className="text-xs text-slate-500">GreenBuddy Botanical Store</p>
            </div>
          </div>

          {/* Smooth Morphing Sign In / Register Switcher Tabs */}
          {mode !== 'forgot' && (
            <div className="relative mb-6 grid grid-cols-2 rounded-2xl bg-cream p-1 border border-emerald-100">
              {['login', 'register'].map((tab) => {
                const active = mode === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setError('');
                      setMode(tab);
                    }}
                    className={`relative z-10 rounded-xl py-2 text-xs font-bold transition-colors ${active ? 'text-white' : 'text-forest hover:text-leaf'
                      }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="authTabPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-xl bg-forest shadow-sm"
                      />
                    )}
                    {tab === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                );
              })}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            {mode === 'login' && (
              <motion.form
                key="login"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                onSubmit={handleLogin}
                className="space-y-4"
              >
                <div>
                  <label className="mb-1 block text-xs font-bold text-forest">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-emerald-200 bg-cream py-2.5 pl-10 pr-10 text-sm outline-none transition-all duration-200 focus:border-leaf focus:ring-4 focus:ring-emerald-400/20"
                    />
                    <SproutValid show={isEmailValid} />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-forest">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-emerald-200 bg-cream py-2.5 pl-10 pr-10 text-sm outline-none transition-all duration-200 focus:border-leaf focus:ring-4 focus:ring-emerald-400/20"
                    />
                    <SproutValid show={isPasswordValid} />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 font-medium text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-emerald-300 text-leaf focus:ring-leaf"
                    />
                    Remember Me
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setMode('forgot');
                    }}
                    className="font-bold text-leaf hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-forest py-3 text-sm font-bold text-white shadow-md transition hover:bg-leaf disabled:opacity-60"
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
              </motion.form>
            )}

            {mode === 'register' && (
              <motion.form
                key="register"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                onSubmit={handleRegister}
                className="space-y-3"
              >
                <div>
                  <label className="mb-1 block text-xs font-bold text-forest">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Maya Patel"
                      className="w-full rounded-xl border border-emerald-200 bg-cream py-2.5 pl-10 pr-10 text-sm outline-none transition-all duration-200 focus:border-leaf focus:ring-4 focus:ring-emerald-400/20"
                    />
                    <SproutValid show={isNameValid} />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-forest">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-emerald-200 bg-cream py-2.5 pl-10 pr-10 text-sm outline-none transition-all duration-200 focus:border-leaf focus:ring-4 focus:ring-emerald-400/20"
                    />
                    <SproutValid show={isEmailValid} />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-forest">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-emerald-200 bg-cream py-2.5 pl-10 pr-10 text-sm outline-none transition-all duration-200 focus:border-leaf focus:ring-4 focus:ring-emerald-400/20"
                    />
                    <SproutValid show={isPhoneValid} />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-forest">Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full rounded-xl border border-emerald-200 bg-cream pl-4 pr-10 py-2.5 text-sm outline-none transition-all duration-200 focus:border-leaf focus:ring-4 focus:ring-emerald-400/20"
                    />
                    <SproutValid show={isPasswordValid} />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-forest">Confirm Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full rounded-xl border border-emerald-200 bg-cream pl-4 pr-10 py-2.5 text-sm outline-none transition-all duration-200 focus:border-leaf focus:ring-4 focus:ring-emerald-400/20"
                    />
                    <SproutValid show={isConfirmValid} />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-forest py-3 text-sm font-bold text-white shadow-md transition hover:bg-leaf disabled:opacity-60"
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
              </motion.form>
            )}

            {mode === 'forgot' && (
              <motion.form
                key="forgot"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                onSubmit={handleForgot}
                className="space-y-4"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={resetStep === 2}
                  placeholder="Enter your account email"
                  className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
                />
                {resetStep === 2 && (
                  <>
                    <input
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="6-digit reset code"
                      className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
                    />
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (8+ chars)"
                      className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
                    />
                  </>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-forest py-3 text-sm font-bold text-white hover:bg-leaf"
                >
                  {resetStep === 1 ? 'Send Reset Code' : 'Update Password'}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="w-full text-xs font-bold text-leaf hover:underline"
                >
                  Back to Sign In
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <p className="mt-5 text-center text-[11px] text-slate-500">
            By continuing, you agree to GreenBuddy&apos;s{' '}
            <button
              type="button"
              onClick={() => navigateWithTransition('/privacy-policy', 'homeToShop')}
              className="font-bold text-leaf underline hover:text-forest"
            >
              Privacy Policy
            </button>
            .
          </p>
        </motion.div>
      </div>
    </div>
  );
}
