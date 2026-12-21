import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Mail, MapPin, Phone, Send, CheckCircle2, Sparkles, MessageCircle, Stethoscope } from 'lucide-react';
import Lottie from 'lottie-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { FloatingLeavesLayer, SunlightRaysOverlay } from '../components/animations/BotanicalOverlayAnimations';
import botanicalLottie from '../assets/botanical-lottie.json';

export default function ContactPage() {
  const { reducedMotion } = useStore();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/contact', form);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden py-12">
      <SunlightRaysOverlay />
      <FloatingLeavesLayer count={5} />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 items-start">
          {/* Botanical Info & Animated Illustrations */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="rounded-[36px] border border-emerald-100 bg-gradient-to-br from-forest to-deepForest p-8 sm:p-10 text-white shadow-xl relative overflow-hidden"
          >
            <motion.div
              animate={reducedMotion ? undefined : { rotate: [0, 8, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity }}
              className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-mint"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Botanical Support Desk
            </motion.div>

            <h1 className="font-display text-4xl font-extrabold">
              Talk to Our Plant Specialists
            </h1>
            <p className="mt-3 text-sm text-emerald-100/85 leading-relaxed">
              Need help choosing low-light bedroom plants, bulk wedding favors, or tracking a nursery shipment? Our horticulturists are ready to assist.
            </p>

            <div className="mt-8 space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white/10 p-2.5">
                  <Mail className="h-4 w-4 text-softMint" />
                </div>
                <span>care@greenbuddystore.com</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white/10 p-2.5">
                  <Phone className="h-4 w-4 text-softMint" />
                </div>
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white/10 p-2.5">
                  <MapPin className="h-4 w-4 text-softMint" />
                </div>
                <span>GreenBuddy Conservatory, Bengaluru, India</span>
              </div>
              <a
                href="https://wa.me/919876543210?text=Hi%20GreenBuddy%20Team!%20I%20need%20help%20with%20a%20plant%20or%20order."
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 text-xs font-extrabold text-[#07130E] shadow hover:bg-emerald-300 transition"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            </div>

            <div className="mt-8 flex items-center gap-3 rounded-2xl bg-white/10 p-4">
              <Lottie
                animationData={botanicalLottie}
                loop={!reducedMotion}
                style={{ width: 52, height: 52 }}
              />
              <div className="text-xs text-emerald-100">
                <strong className="block text-white">Live Greenhouse Hours</strong>
                Monday – Saturday • 8:00 AM to 7:00 PM IST
              </div>
            </div>
          </motion.div>

          {/* Contact Form with Success Celebration */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="rounded-[36px] border border-emerald-100 bg-white p-8 shadow-lg"
          >
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ scale: 0.88, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-12 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 180 }}
                    className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-mint text-leaf"
                  >
                    <CheckCircle2 className="h-9 w-9" />
                  </motion.div>
                  <h2 className="font-display text-2xl font-bold text-forest">
                    Message Sent to Our Gardeners!
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Thank you for reaching out. We will reply within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 rounded-full bg-forest px-6 py-2.5 text-xs font-bold text-white hover:bg-leaf"
                  >
                    Send Another Inquiry
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-2 text-forest">
                    <Leaf className="h-5 w-5 text-leaf" />
                    <h2 className="font-display text-2xl font-bold">Send Us a Note</h2>
                  </div>

                  {error && (
                    <div className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                      {error}
                    </div>
                  )}

                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your Full Name"
                    className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-3 text-sm outline-none focus:border-leaf"
                  />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email Address"
                    className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-3 text-sm outline-none focus:border-leaf"
                  />
                  <input
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Subject (e.g., Corporate Plant Gifting)"
                    className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-3 text-sm outline-none focus:border-leaf"
                  />
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your space, sunlight, or order..."
                    className="w-full rounded-xl border border-emerald-200 bg-cream px-4 py-3 text-sm outline-none focus:border-leaf"
                  />

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3.5 text-sm font-bold text-white shadow-md hover:bg-leaf disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? 'Sending...' : 'Send Message'}
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Plant Doctor Quick Troubleshooting FAQ */}
        <section className="mt-12 rounded-[32px] border border-emerald-100 bg-white p-7 sm:p-9 shadow-sm">
          <div className="flex items-center gap-2 text-forest">
            <Stethoscope className="h-5 w-5 text-leaf" />
            <h2 className="font-display text-2xl font-extrabold">Plant Doctor — Quick Care FAQ</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {[
              ['Yellowing Lower Leaves', 'Usually overwatering. Let the top 2 inches of soil dry out before watering again and ensure pot drainage.'],
              ['Crispy Brown Leaf Tips', 'Low humidity or direct harsh sun. Move to bright indirect light and mist leaves twice a week.'],
              ['Drooping / Wilting Stems', 'Check soil moisture: if bone dry, give a deep soak; if soggy, aerate roots and pause watering.'],
              ['White Fuzzy Mealybugs', 'Wipe leaves gently with a cotton swab dipped in diluted neem oil + mild soap spray once a week.'],
            ].map(([title, fix]) => (
              <div key={title} className="rounded-2xl border border-emerald-100 bg-cream p-4">
                <p className="font-bold text-forest">{title}</p>
                <p className="mt-1.5 text-slate-600 leading-relaxed">{fix}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
