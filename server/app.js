const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const addressRoutes = require('./routes/addressRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const contactRoutes = require('./routes/contactRoutes');
const promoRoutes = require('./routes/promoRoutes');
const { getStoreConfig } = require('./controllers/promoController');

const MOBILE_APP_ORIGINS = [
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  'ionic://localhost',
];

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin(origin, cb) {
      if (
        !origin ||
        env.nodeEnv === 'development' ||
        env.corsOrigins.includes(origin) ||
        MOBILE_APP_ORIGINS.includes(origin)
      ) {
        return cb(null, true);
      }
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  const readyState = mongoose.connection.readyState;
  const dbMode = env.mongoUri.startsWith('mongodb+srv://') ? 'atlas' : 'local';
  res.json({
    success: true,
    service: 'GreenBuddy Store API',
    status: 'healthy',
    database: readyState === 1 ? 'connected' : 'disconnected',
    dbMode,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/promos', promoRoutes);
app.get('/api/store-config', getStoreConfig);

app.get('/privacy-policy', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Privacy Policy - GreenNest (MCA RVSCAS)</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f6f9f4; color: #1e293b; margin: 0; padding: 32px 16px; line-height: 1.6; }
    .card { max-width: 780px; margin: 0 auto; background: #ffffff; border: 1px solid #d1fae5; border-radius: 20px; padding: 32px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06); }
    .badge { display: inline-block; background: #d1fae5; color: #065f46; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.05em; }
    h1 { color: #064e3b; margin: 12px 0 4px; font-size: 28px; }
    .meta { font-size: 13px; color: #64748b; margin-bottom: 16px; }
    .section { background: #f8faf8; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 20px; margin-top: 14px; }
    .section h2 { color: #064e3b; font-size: 16px; margin: 0 0 6px; }
    .section p { margin: 0; font-size: 14px; color: #475569; }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">Privacy &amp; Data Transparency</span>
    <h1>Privacy Policy &mdash; GreenNest</h1>
    <p class="meta">Last updated: December 2026 &bull; App: <strong>GreenNest</strong> (com.greenbuddy.store) &bull; Developer: <strong>MCA RVSCAS</strong></p>
    <p><strong>GreenNest</strong>, developed by <strong>MCA RVSCAS</strong> (&ldquo;Bring Nature Home.&rdquo;), respects your privacy. This policy explains clearly what personal data we collect, how we safeguard it, and how you control your account.</p>

    <section class="section">
      <h2>1. Information We Collect</h2>
      <p>When you register or place a plant order on <strong>GreenNest</strong>, we collect only what is required to deliver and manage your order: your full name, email address, phone number, shipping addresses, wishlist selections, cart items, and order history.</p>
    </section>

    <section class="section">
      <h2>2. Security, Encryption &amp; Storage</h2>
      <p>Account passwords are never stored in plain text &mdash; every password is hashed with bcrypt before persistence in MongoDB Atlas. Authenticated sessions use signed JSON Web Tokens (JWT) transmitted over HTTPS.</p>
    </section>

    <section class="section">
      <h2>3. Third-Party Infrastructure &amp; Payments</h2>
      <p>Our backend API runs securely via HTTPS, botanical imagery is hosted cleanly via Cloudinary/CDN, and online payments verify gateway confirmations before marking orders confirmed. <strong>GreenNest</strong> and <strong>MCA RVSCAS</strong> never sell or rent customer data to advertisers.</p>
    </section>

    <section class="section">
      <h2>4. Android App Permissions</h2>
      <p>The <strong>GreenNest</strong> Android app (<code>com.greenbuddy.store</code>) requests only standard network access (INTERNET) to load plant catalogs, authenticate your account, and track deliveries. It does not read contacts, SMS messages, call logs, or background GPS location.</p>
    </section>

    <section class="section">
      <h2>5. Your Control &amp; Account Deletion</h2>
      <p>You may update your profile or delivery addresses anytime inside your Account page, or permanently delete your <strong>GreenNest</strong> account and personal records using the Delete Account tab or via <a href="https://plant-app-youo.onrender.com/delete-account">our account deletion page</a>.</p>
    </section>

    <section class="section">
      <h2>6. Contact &amp; Policy Updates</h2>
      <p>If you have questions regarding how <strong>GreenNest</strong> (Developer: <strong>MCA RVSCAS</strong>) handles privacy or want data removal assistance, reach out through our support page or email <a href="mailto:gowthamsiva153@gmail.com">gowthamsiva153@gmail.com</a>.</p>
    </section>
  </main>
</body>
</html>`);
});

app.get('/delete-account', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Delete Account - GreenNest (MCA RVSCAS)</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f6f9f4; color: #1e293b; margin: 0; padding: 32px 16px; line-height: 1.6; }
    .card { max-width: 720px; margin: 0 auto; background: #ffffff; border: 1px solid #d1fae5; border-radius: 20px; padding: 32px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06); }
    .badge { display: inline-block; background: #fee2e2; color: #991b1b; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.05em; }
    h1 { color: #064e3b; margin: 12px 0 6px; font-size: 28px; }
    .meta { font-size: 13px; color: #64748b; margin-bottom: 18px; }
    .section { background: #f8faf8; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 20px; margin-top: 14px; }
    .section h2 { color: #064e3b; font-size: 16px; margin: 0 0 8px; }
    .section p, .section li { margin: 0; font-size: 14px; color: #475569; }
    ol, ul { margin: 6px 0 0; padding-left: 20px; }
    li + li { margin-top: 6px; }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">Account &amp; Data Deletion</span>
    <h1>Delete Your GreenNest Account</h1>
    <p class="meta">App: <strong>GreenNest</strong> (com.greenbuddy.store) &bull; Developer: <strong>MCA RVSCAS</strong></p>
    <p>You can permanently delete your <strong>GreenNest</strong> (GreenBuddy Store) account and associated personal data directly inside the app or by contacting <strong>MCA RVSCAS</strong> support.</p>

    <section class="section">
      <h2>How to Request Account Deletion</h2>
      <ol>
        <li>Open the <strong>GreenNest</strong> app and sign in to your account.</li>
        <li>Go to the <strong>Account</strong> page and open the <strong>Delete Account</strong> tab.</li>
        <li>Enter your current password to confirm and tap <strong>Delete Account</strong>.</li>
        <li>Alternatively, email <a href="mailto:gowthamsiva153@gmail.com">gowthamsiva153@gmail.com</a> from your registered email address with the subject <strong>GreenNest Account Deletion Request</strong>.</li>
      </ol>
    </section>

    <section class="section">
      <h2>Data Deleted vs. Data Retained</h2>
      <ul>
        <li><strong>Deleted immediately:</strong> Your account profile (name, email, phone number), saved shipping addresses, cart items, wishlist, and authentication credentials.</li>
        <li><strong>Retention period:</strong> Completed order/transaction records required for legal, tax, or accounting compliance may be retained in anonymized or restricted form for up to 90 days before permanent purge.</li>
      </ul>
    </section>
  </main>
</body>
</html>`);
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
