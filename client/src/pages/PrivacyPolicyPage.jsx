import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck, Lock, Database, Smartphone, Trash2, Mail } from 'lucide-react';
import GreenBuddyLogo from '../components/brand/GreenBuddyLogo';

const POLICY_SECTIONS = [
  {
    icon: Database,
    title: '1. Information We Collect',
    body: 'When you register or place a plant order on GreenBuddy, we collect only what is required to deliver and manage your order: your full name, email address, phone number, shipping addresses, wishlist selections, cart items, and order history.',
  },
  {
    icon: Lock,
    title: '2. Security, Encryption & Storage',
    body: 'Account passwords are never stored in plain text — every password is hashed with bcrypt before persistence in MongoDB Atlas. Authenticated sessions use signed JSON Web Tokens (JWT) transmitted over HTTPS.',
  },
  {
    icon: ShieldCheck,
    title: '3. Third-Party Infrastructure & Payments',
    body: 'Our backend API runs securely via HTTPS, botanical imagery is hosted cleanly via Cloudinary/CDN, and online payments verify gateway confirmations before marking orders confirmed. GreenBuddy never sells or rents customer data to advertisers.',
  },
  {
    icon: Smartphone,
    title: '4. Android App Permissions',
    body: 'The GreenBuddy Android APK requests only standard network access (`INTERNET`) to load plant catalogs, authenticate your account, and track deliveries. It does not read contacts, SMS messages, call logs, or background GPS location.',
  },
  {
    icon: Trash2,
    title: '5. Your Control & Account Deletion',
    body: 'You may update your profile or delivery addresses anytime inside your Sanctuary Account page, or permanently delete your account and personal records using the Delete Account tab after confirming your password.',
  },
  {
    icon: Mail,
    title: '6. Contact & Policy Updates',
    body: 'If you have questions regarding how GreenBuddy handles privacy or want data removal assistance, reach out through our nursery support page (`/contact`) or email support@greenbuddystore.com.',
  },
];

export default function PrivacyPolicyPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cream px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-forest hover:bg-mint transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="flex items-center gap-2.5">
            <GreenBuddyLogo className="h-9 w-9" />
            <span className="font-display text-lg font-extrabold text-forest">
              GreenBuddy Botanical Store
            </span>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[32px] border border-emerald-200/80 bg-white p-7 sm:p-10 shadow-lg"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-forest">
            <ShieldCheck className="h-3.5 w-3.5 text-leaf" />
            Privacy &amp; Data Transparency
          </span>

          <h1 className="mt-3 font-display text-3xl font-extrabold text-forest sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs font-semibold text-slate-500">
            Last updated: December 2026 • Applies to GreenBuddy Web &amp; Android App
          </p>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            GreenBuddy (&ldquo;Bring Nature Home.&rdquo;) respects your privacy. This policy explains clearly what personal data we collect, how we safeguard it, and how you control your account.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {POLICY_SECTIONS.map((sec, idx) => {
              const Icon = sec.icon;
              return (
                <motion.div
                  key={sec.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="rounded-3xl border border-emerald-100 bg-cream/70 p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-softMint">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="mt-3 font-display text-base font-bold text-forest">{sec.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{sec.body}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
