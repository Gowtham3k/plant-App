import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, CreditCard, CheckCircle2, ShieldAlert, Tag, Gift } from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { usePageTransition } from '../context/PageTransitionContext';
import {
  FloatingLeavesLayer,
  PlantGrowCelebration,
} from '../components/animations/BotanicalOverlayAnimations';

const emptyAddr = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
};

export default function CheckoutPage() {
  const { user, cart, fetchCartAndWishlist, showToast } = useStore();
  const { navigateWithTransition } = usePageTransition();

  const [step, setStep] = useState(1);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(emptyAddr);
  const [saveNewAddress, setSaveNewAddress] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [upiId, setUpiId] = useState('gardener@upi');
  const [cardLast4, setCardLast4] = useState('4242');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const subtotal = Number(cart.subtotal || 0);
  const promoDiscount =
    appliedPromo === 'GREEN10'
      ? Math.round(subtotal * 0.1)
      : appliedPromo === 'WELCOME50' && subtotal >= 499
      ? 50
      : appliedPromo === 'FRIEND50' && subtotal >= 399
      ? 50
      : appliedPromo === 'PLANT100' && subtotal >= 999
      ? 100
      : 0;
  const discountedSubtotal = Math.max(0, subtotal - promoDiscount);
  const effectiveDelivery = discountedSubtotal >= 999 ? 0 : 79;
  const effectiveTotal = discountedSubtotal + effectiveDelivery;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'GREEN10') {
      setAppliedPromo('GREEN10');
      showToast('GREEN10 applied: 10% off!');
    } else if (code === 'WELCOME50') {
      if (subtotal < 499) return showToast('WELCOME50 requires minimum ₹499 subtotal.', 'error');
      setAppliedPromo('WELCOME50');
      showToast('WELCOME50 applied: ₹50 off!');
    } else if (code === 'FRIEND50') {
      if (subtotal < 399) return showToast('FRIEND50 requires minimum ₹399 subtotal.', 'error');
      setAppliedPromo('FRIEND50');
      showToast('FRIEND50 referral applied: ₹50 off!');
    } else if (code === 'PLANT100') {
      if (subtotal < 999) return showToast('PLANT100 requires minimum ₹999 subtotal.', 'error');
      setAppliedPromo('PLANT100');
      showToast('PLANT100 applied: ₹100 off!');
    } else {
      showToast('Invalid promo code. Try GREEN10, WELCOME50, FRIEND50, or PLANT100.', 'error');
    }
  };

  useEffect(() => {
    if (!user) {
      navigateWithTransition('/auth', 'leaves');
      return;
    }
    api
      .get('/addresses')
      .then((res) => {
        const list = res.data.data || [];
        setAddresses(list);
        if (list.length > 0) {
          setSelectedAddress(list[0]);
        } else {
          setSelectedAddress((prev) => ({
            ...prev,
            fullName: user.name || '',
            phone: user.phone || '',
          }));
        }
      })
      .catch(() => {});
  }, [user]);

  const handleAddressContinue = async (e) => {
    e.preventDefault();
    if (!selectedAddress._id && saveNewAddress) {
      try {
        const res = await api.post('/addresses', selectedAddress);
        setSelectedAddress(res.data.data);
      } catch {
        // Proceed with inline shippingAddress
      }
    }
    setStep(2);
  };

  const handlePlaceOrder = async (simulateOutcome = 'success') => {
    setPaymentError('');
    setProcessing(true);

    try {
      let paymentId = null;

      if (paymentMethod === 'UPI' || paymentMethod === 'CARD') {
        const sessionRes = await api.post('/payments/create-session', {
          method: paymentMethod,
          amount: effectiveTotal,
          promoCode: appliedPromo,
        });
        const sessionPaymentId = sessionRes.data.data.paymentId;

        const verifyRes = await api.post('/payments/verify', {
          paymentId: sessionPaymentId,
          simulateOutcome,
          upiId,
          cardLast4,
        });

        if (verifyRes.data.data.status !== 'confirmed') {
          throw new Error('Payment not confirmed by gateway.');
        }
        paymentId = sessionPaymentId;
      }

      const orderRes = await api.post('/orders', {
        shippingAddress: {
          fullName: selectedAddress.fullName,
          phone: selectedAddress.phone,
          street: selectedAddress.street,
          city: selectedAddress.city,
          state: selectedAddress.state,
          postalCode: selectedAddress.postalCode,
          country: selectedAddress.country || 'India',
        },
        paymentMethod,
        paymentId,
        promoCode: appliedPromo,
        giftMessage: isGift ? giftMessage.trim() : '',
      });

      setConfirmedOrder(orderRes.data.data);
      await fetchCartAndWishlist();
      setStep(4);
      showToast('Your Green Journey Begins!');
    } catch (err) {
      setPaymentError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (cart.items.length === 0 && step < 4) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <h2 className="font-display text-2xl font-bold text-forest">Your cart is empty</h2>
        <button
          type="button"
          onClick={() => navigateWithTransition('/plants', 'wind')}
          className="mt-4 rounded-full bg-leaf px-6 py-2.5 text-sm font-bold text-white"
        >
          Shop Plants
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {step === 4 && <FloatingLeavesLayer count={6} intense />}

      {/* Growing Garden Stone Pathway Progress */}
      <div className="mb-8 rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm">
        <div className="relative flex items-center justify-between gap-2">
          <div className="absolute left-6 right-6 top-5 h-1.5 rounded-full bg-emerald-100">
            <motion.div
              animate={{ width: `${((step - 1) / 3) * 100}%` }}
              transition={{ duration: 0.55, ease: 'easeInOut' }}
              className="h-full rounded-full bg-gradient-to-r from-leaf via-emerald-400 to-softMint shadow-[0_0_12px_rgba(46,125,50,0.45)]"
            />
          </div>
          {[
            [1, 'Address'],
            [2, 'Summary'],
            [3, 'Payment'],
            [4, 'Confirmed'],
          ].map(([num, label]) => {
            const lit = step >= num;
            const current = step === num;
            return (
              <div key={num} className="relative z-10 flex flex-col items-center gap-1.5">
                <motion.div
                  animate={current ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                  transition={{ duration: 1.6, repeat: current ? Infinity : 0 }}
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl border-2 text-xs font-extrabold transition-colors ${
                    lit
                      ? 'border-leaf bg-forest text-white shadow-md shadow-emerald-900/20'
                      : 'border-emerald-200 bg-stone-100 text-slate-400'
                  }`}
                >
                  {num}
                </motion.div>
                <span className={`text-[11px] font-bold ${lit ? 'text-forest' : 'text-slate-400'}`}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.form
            key="step1"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleAddressContinue}
            className="rounded-3xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm space-y-5"
          >
            <div className="flex items-center gap-2 text-forest">
              <MapPin className="h-5 w-5 text-leaf" />
              <h1 className="font-display text-2xl font-bold">Delivery Address</h1>
            </div>

            {addresses.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => setSelectedAddress(addr)}
                    className={`rounded-2xl border p-4 text-left text-xs transition ${
                      selectedAddress._id === addr._id
                        ? 'border-leaf bg-mint/40'
                        : 'border-emerald-100 bg-cream'
                    }`}
                  >
                    <p className="font-bold text-forest">{addr.label} • {addr.fullName}</p>
                    <p className="mt-1 text-slate-600">
                      {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                    <p className="mt-1 text-slate-500">{addr.phone}</p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedAddress({ ...emptyAddr, fullName: user?.name || '' })}
                  className="rounded-2xl border border-dashed border-emerald-300 p-4 text-xs font-bold text-leaf hover:bg-mint/25"
                >
                  + Use Another Address
                </button>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                value={selectedAddress.fullName}
                onChange={(e) => setSelectedAddress({ ...selectedAddress, _id: undefined, fullName: e.target.value })}
                placeholder="Recipient Full Name"
                className="rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
              />
              <input
                required
                value={selectedAddress.phone}
                onChange={(e) => setSelectedAddress({ ...selectedAddress, _id: undefined, phone: e.target.value })}
                placeholder="Phone Number"
                className="rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
              />
              <input
                required
                value={selectedAddress.street}
                onChange={(e) => setSelectedAddress({ ...selectedAddress, _id: undefined, street: e.target.value })}
                placeholder="House / Street / Landmark"
                className="sm:col-span-2 rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
              />
              <input
                required
                value={selectedAddress.city}
                onChange={(e) => setSelectedAddress({ ...selectedAddress, _id: undefined, city: e.target.value })}
                placeholder="City"
                className="rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
              />
              <input
                required
                value={selectedAddress.state}
                onChange={(e) => setSelectedAddress({ ...selectedAddress, _id: undefined, state: e.target.value })}
                placeholder="State"
                className="rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
              />
              <input
                required
                value={selectedAddress.postalCode}
                onChange={(e) => setSelectedAddress({ ...selectedAddress, _id: undefined, postalCode: e.target.value })}
                placeholder="Postal / PIN Code"
                className="rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
              />
            </div>

            {!selectedAddress._id && (
              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={saveNewAddress}
                  onChange={(e) => setSaveNewAddress(e.target.checked)}
                />
                Save this address to my account
              </label>
            )}

            <button
              type="submit"
              className="w-full rounded-2xl bg-forest py-3.5 text-sm font-bold text-white hover:bg-leaf"
            >
              Continue to Order Summary
            </button>
          </motion.form>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="rounded-3xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm space-y-5"
          >
            <h1 className="font-display text-2xl font-bold text-forest">Order Summary</h1>

            <div className="rounded-2xl bg-cream p-4 text-xs text-slate-600">
              <strong className="text-forest">Delivering to:</strong> {selectedAddress.fullName} ({selectedAddress.phone}) — {selectedAddress.street}, {selectedAddress.city}, {selectedAddress.state} {selectedAddress.postalCode}
            </div>

            <div className="divide-y divide-emerald-100">
              {cart.items.map((item) => (
                <div key={item._id} className="flex items-center justify-between py-3 text-sm">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.productId.images?.[0]}
                      alt=""
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div>
                      <p className="font-bold text-forest">{item.productId.name}</p>
                      <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-forest">
                    ₹{item.productId.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-cream p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Tag className="h-4 w-4 text-leaf" />
                <input
                  type="text"
                  placeholder="Promo code (GREEN10, WELCOME50, PLANT100)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  className="flex-1 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs uppercase outline-none focus:border-leaf"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="rounded-xl bg-forest px-4 py-2 text-xs font-bold text-white hover:bg-leaf"
                >
                  Apply
                </button>
                {appliedPromo && (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedPromo('');
                      setPromoInput('');
                    }}
                    className="text-xs font-bold text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-forest cursor-pointer">
                <input
                  type="checkbox"
                  checked={isGift}
                  onChange={(e) => setIsGift(e.target.checked)}
                  className="rounded border-emerald-300 text-leaf"
                />
                <Gift className="h-3.5 w-3.5 text-leaf" />
                Send as a gift (add a personal plant note)
              </label>
              {isGift && (
                <input
                  type="text"
                  maxLength={250}
                  placeholder="Write your gift message here..."
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs outline-none focus:border-leaf"
                />
              )}
            </div>

            <div className="border-t border-emerald-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Promo ({appliedPromo})</span>
                  <span>-₹{promoDiscount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{effectiveDelivery === 0 ? 'FREE' : `₹${effectiveDelivery}`}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-forest">
                <span>Total</span>
                <span>₹{effectiveTotal}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-2xl border border-emerald-200 px-6 py-3 text-sm font-bold text-forest"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 rounded-2xl bg-forest py-3 text-sm font-bold text-white hover:bg-leaf"
              >
                Proceed to Payment
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="rounded-3xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm space-y-5"
          >
            <div className="flex items-center gap-2 text-forest">
              <CreditCard className="h-5 w-5 text-leaf" />
              <h1 className="font-display text-2xl font-bold">Payment</h1>
            </div>

            {paymentError && (
              <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{paymentError}</span>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ['COD', 'Cash on Delivery', 'Pay when your plants arrive'],
                ['UPI', 'UPI Payment', 'Instant UPI test gateway'],
                ['CARD', 'Online Payment Gateway', 'Card gateway (Test Mode)'],
              ].map(([code, title, desc]) => {
                const active = paymentMethod === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setPaymentMethod(code)}
                    className="relative rounded-2xl border border-emerald-100 bg-cream p-4 text-left transition"
                  >
                    {active && (
                      <motion.div
                        layoutId="payRing"
                        className="absolute inset-0 rounded-2xl border-2 border-leaf bg-mint/35"
                      />
                    )}
                    <div className="relative z-10">
                      <p className="text-sm font-bold text-forest">{title}</p>
                      <p className="mt-1 text-xs text-slate-500">{desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'UPI' && (
              <div>
                <label className="mb-1 block text-xs font-bold text-forest">Test UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@upi"
                  className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
                />
              </div>
            )}

            {paymentMethod === 'CARD' && (
              <div>
                <label className="mb-1 block text-xs font-bold text-forest">
                  Test Card Last 4 Digits (Gateway Test Mode)
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value)}
                  placeholder="4242"
                  className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-2.5 text-sm outline-none focus:border-leaf"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-2xl border border-emerald-200 px-6 py-3 text-sm font-bold text-forest"
              >
                Back
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={() => handlePlaceOrder('success')}
                className="flex-1 rounded-2xl bg-forest py-3.5 text-sm font-bold text-white hover:bg-leaf disabled:opacity-60"
              >
                {processing
                  ? 'Confirming with Gateway...'
                  : paymentMethod === 'COD'
                  ? `Place COD Order (₹${cart.totalPrice})`
                  : `Verify & Pay ₹${cart.totalPrice}`}
              </button>
              {(paymentMethod === 'UPI' || paymentMethod === 'CARD') && (
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handlePlaceOrder('fail')}
                  className="rounded-2xl border border-rose-200 px-4 py-3 text-xs font-bold text-rose-600 hover:bg-rose-50"
                >
                  Test Declined Payment
                </button>
              )}
            </div>
          </motion.div>
        )}

        {step === 4 && confirmedOrder && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, rotateX: -24, scaleY: 0.9 }}
            animate={{ opacity: 1, rotateX: 0, scaleY: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            style={{ transformOrigin: 'top center', perspective: '900px' }}
            className="night-surface rounded-[32px] border border-emerald-100 bg-white p-8 text-center shadow-lg"
          >
            <PlantGrowCelebration />
            <div className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-1 text-xs font-bold text-forest">
              <CheckCircle2 className="h-4 w-4 text-leaf" />
              Order Confirmed
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-forest">
              Your Green Journey Begins!
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Order ID: <strong className="text-forest">{confirmedOrder.orderNumber}</strong> • Total: ₹{confirmedOrder.totalAmount} ({confirmedOrder.paymentMethod} - {confirmedOrder.paymentStatus})
            </p>

            {/* Origami Kraft-Paper Dispatch Receipt */}
            <motion.div
              initial={{ opacity: 0, rotateX: -22 }}
              animate={{ opacity: 1, rotateX: 0 }}
              transition={{ delay: 0.2, duration: 0.55 }}
              style={{ transformOrigin: 'top center' }}
              className="kraft-paper-texture mx-auto mt-6 max-w-md rounded-2xl border border-amber-900/20 p-4 text-left text-xs text-amber-950 space-y-1.5 shadow-inner"
            >
              {confirmedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{item.name} × {item.quantity}</span>
                  <span className="font-bold text-forest">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </motion.div>

            <div className="mt-7 flex justify-center gap-4">
              <button
                type="button"
                onClick={() => navigateWithTransition('/orders', 'portal')}
                className="rounded-full bg-forest px-7 py-3 text-sm font-bold text-white hover:bg-leaf"
              >
                Track My Order
              </button>
              <button
                type="button"
                onClick={() => navigateWithTransition('/plants', 'leaves')}
                className="rounded-full border border-emerald-200 px-7 py-3 text-sm font-bold text-forest hover:bg-mint"
              >
                Continue Shopping
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
