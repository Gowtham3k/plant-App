import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Truck, CheckCircle2, Sprout, Home, RotateCcw, XCircle, Download, Gift } from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { TransitionLink, usePageTransition } from '../context/PageTransitionContext';
import { OrderLoadingState } from '../components/animations/BotanicalStates';

const STEPS = [
  { key: 'Placed', label: 'Greenhouse Acclimatization', icon: Sprout },
  { key: 'Confirmed', label: 'Care Checked', icon: CheckCircle2 },
  { key: 'Packed', label: 'Eco-Packaged', icon: Package },
  { key: 'Shipped', label: 'Out for Delivery', icon: Truck },
  { key: 'Delivered', label: 'Home Sanctuary', icon: Home },
];

export default function OrdersPage() {
  const { user, addToCart, showToast } = useStore();
  const { navigateWithTransition } = usePageTransition();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadOrders = () => {
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [user]);

  const handleCancelOrder = async (order) => {
    if (!window.confirm(`Cancel order ${order.orderNumber}?`)) return;
    setBusyId(order._id);
    try {
      await api.put(`/orders/${order._id}/cancel`);
      showToast(`Order ${order.orderNumber} cancelled.`);
      loadOrders();
    } catch (err) {
      showToast(err.message || 'Could not cancel order.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleReplacementRequest = async (order) => {
    const reason = window.prompt('Describe the issue (e.g., damaged pot or wilted leaves):');
    if (!reason || reason.trim().length < 5) return;
    setBusyId(order._id);
    try {
      await api.put(`/orders/${order._id}/replacement`, { reason: reason.trim() });
      showToast('Replacement request submitted!');
      loadOrders();
    } catch (err) {
      showToast(err.message || 'Could not submit replacement request.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleReorder = async (order) => {
    setBusyId(order._id);
    try {
      for (const item of order.items) {
        if (item.productId) {
          await addToCart(item.productId, item.quantity || 1);
        }
      }
      showToast('Plants added to your cart!');
      navigateWithTransition('/cart', 'leaves');
    } catch (err) {
      showToast(err.message || 'Some items could not be reordered.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDownloadReceipt = (order) => {
    const addr = order.shippingAddress || {};
    const txnRef = order.paymentId?.transactionRef ? ` • Ref: ${order.paymentId.transactionRef}` : '';
    const rows = order.items
      .map(
        (it, idx) => `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;color:#64748b">${idx + 1}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#1b4332">${it.name}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:center">${it.quantity}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right">₹${Number(it.price).toFixed(2)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600">₹${(it.price * it.quantity).toFixed(2)}</td>
        </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Official Receipt - ${order.orderNumber}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f4f7f5; color: #1e293b; margin: 0; padding: 28px 16px; }
    .invoice { max-width: 760px; margin: 0 auto; background: #fff; border: 1px solid #d1fae5; border-radius: 14px; overflow: hidden; box-shadow: 0 10px 30px rgba(27,67,50,0.08); }
    .header { background: #1b4332; color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
    .brand { font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
    .sub { font-size: 12px; color: #a7f3d0; margin-top: 4px; }
    .badge { display: inline-block; background: #d1fae5; color: #065f46; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.05em; }
    .body { padding: 26px 28px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px; margin-bottom: 22px; padding-bottom: 18px; border-bottom: 1px solid #e2e8f0; }
    .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; font-weight: 700; margin-bottom: 6px; }
    .val { font-size: 13px; line-height: 1.55; color: #1e293b; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; background: #f8faf8; padding: 10px 8px; border-bottom: 2px solid #d1fae5; }
    .totals { margin-top: 18px; margin-left: auto; max-width: 280px; font-size: 13px; }
    .row { display: flex; justify-content: space-between; padding: 5px 0; color: #475569; }
    .grand { display: flex; justify-content: space-between; padding: 10px 0 0; margin-top: 6px; border-top: 2px solid #1b4332; font-size: 16px; font-weight: 800; color: #1b4332; }
    .gift { margin-top: 18px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 12px 14px; font-size: 12px; color: #92400e; }
    .footer { background: #f8faf8; border-top: 1px solid #e2e8f0; padding: 16px 28px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; font-size: 11px; color: #64748b; }
    .print-btn { background: #1b4332; color: #fff; border: none; border-radius: 8px; padding: 8px 16px; font-size: 12px; font-weight: 700; cursor: pointer; }
    @media print { body { background: #fff; padding: 0; } .invoice { box-shadow: none; border: none; } .print-btn { display: none; } }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <div>
        <div class="brand">GreenBuddy Botanical Store</div>
        <div class="sub">Bring Nature Home. &bull; Bengaluru, India &bull; care@greenbuddystore.com</div>
      </div>
      <div style="text-align:right">
        <span class="badge">Official Order Receipt</span>
        <div style="font-size:13px;font-weight:700;margin-top:8px">INV-${order.orderNumber}</div>
      </div>
    </div>

    <div class="body">
      <div class="grid">
        <div>
          <div class="label">Billed &amp; Shipped To</div>
          <div class="val">
            <strong>${addr.fullName || user?.name || 'Valued Customer'}</strong><br />
            ${addr.street || ''}<br />
            ${[addr.city, addr.state, addr.postalCode].filter(Boolean).join(', ')}<br />
            ${addr.country || 'India'} ${addr.phone ? `&bull; ${addr.phone}` : ''}
          </div>
        </div>
        <div>
          <div class="label">Order &amp; Payment Details</div>
          <div class="val">
            <strong>Order No:</strong> ${order.orderNumber}<br />
            <strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleString()}<br />
            <strong>Order Status:</strong> ${order.orderStatus}<br />
            <strong>Payment:</strong> ${order.paymentMethod} (${String(order.paymentStatus || '').toUpperCase()})${txnRef}
          </div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Plant / Item</th>
            <th style="text-align:center">Qty</th>
            <th style="text-align:right">Unit Price</th>
            <th style="text-align:right">Amount</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <div class="totals">
        <div class="row"><span>Subtotal</span><span>₹${Number(order.subtotal).toFixed(2)}</span></div>
        ${order.discountAmount ? `<div class="row" style="color:#047857;font-weight:600"><span>Promo (${order.promoCode})</span><span>-₹${Number(order.discountAmount).toFixed(2)}</span></div>` : ''}
        <div class="row"><span>Delivery Charge</span><span>${order.deliveryCharge === 0 ? 'FREE' : `₹${Number(order.deliveryCharge).toFixed(2)}`}</span></div>
        <div class="grand"><span>Total Paid / Due</span><span>₹${Number(order.totalAmount).toFixed(2)}</span></div>
      </div>

      ${order.giftMessage ? `<div class="gift"><strong>Gift Note:</strong> ${order.giftMessage}</div>` : ''}
    </div>

    <div class="footer">
      <span>This is a computer-generated official receipt from GreenBuddy Botanical Store and does not require a physical signature.</span>
      <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `INV-${order.orderNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <Package className="mx-auto h-12 w-12 text-leaf" />
        <h1 className="mt-4 font-display text-3xl font-bold text-forest">Track Your Orders</h1>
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-forest">My Orders &amp; Tracking</h1>

      {loading ? (
        <OrderLoadingState />
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-emerald-100 bg-white p-12 text-center">
          <p className="font-display text-xl font-bold text-forest">No orders placed yet</p>
          <TransitionLink
            to="/plants"
            transition="shopToCategory"
            className="mt-4 inline-block rounded-full bg-leaf px-6 py-2.5 text-sm font-bold text-white"
          >
            Start Shopping
          </TransitionLink>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order, idx) => {
            const currentIdx = STEPS.findIndex((s) => s.key === order.orderStatus);
            const activePct = currentIdx >= 0 ? (currentIdx / (STEPS.length - 1)) * 100 : 0;
            return (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-50 pb-4">
                  <div>
                    <p className="text-sm font-extrabold text-forest">
                      Order {order.orderNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      Placed on {new Date(order.createdAt).toLocaleString()} • {order.paymentMethod} ({order.paymentStatus})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full bg-mint px-3.5 py-1 text-xs font-bold text-forest">
                      {order.orderStatus}
                    </span>
                    <p className="mt-1 text-base font-extrabold text-forest">
                      ₹{order.totalAmount}
                    </p>
                  </div>
                </div>

                {order.orderStatus !== 'Cancelled' && (
                  <div className="relative my-6">
                    <div className="absolute left-6 right-6 top-4 h-1 rounded-full bg-emerald-100">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${activePct}%` }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-leaf to-emerald-400"
                      />
                    </div>
                    <div className="relative grid grid-cols-5 gap-2 text-center text-[10px] sm:text-[11px] font-bold">
                      {STEPS.map((st, sIdx) => {
                        const active = sIdx <= currentIdx;
                        const isCurrent = sIdx === currentIdx;
                        const Icon = st.icon;
                        return (
                          <div key={st.key} className="flex flex-col items-center gap-1.5">
                            <motion.div
                              animate={isCurrent ? { scale: [1, 1.15, 1] } : undefined}
                              transition={{ duration: 1.8, repeat: isCurrent ? Infinity : 0 }}
                              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-xs ${
                                active ? 'bg-forest text-white ring-4 ring-mint' : 'bg-emerald-50 text-slate-400'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </motion.div>
                            <span className={active ? 'text-forest leading-tight' : 'text-slate-400 leading-tight'}>
                              {st.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  {order.items.map((item, iIdx) => (
                    <div key={iIdx} className="flex items-center gap-3 rounded-2xl bg-cream p-3">
                      <img src={item.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
                      <div className="text-xs">
                        <p className="font-bold text-forest">{item.name}</p>
                        <p className="text-slate-500">
                          Qty {item.quantity} × ₹{item.price}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {(order.promoCode || order.giftMessage || order.replacementRequest?.requested) && (
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    {order.promoCode && (
                      <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
                        Promo {order.promoCode}: -₹{order.discountAmount}
                      </span>
                    )}
                    {order.giftMessage && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-800">
                        <Gift className="h-3.5 w-3.5" />
                        Gift Note: {order.giftMessage}
                      </span>
                    )}
                    {order.replacementRequest?.requested && (
                      <span className="rounded-full bg-sky-50 px-3 py-1 font-semibold text-sky-800">
                        Replacement: {order.replacementRequest.status}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-emerald-50 pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => handleDownloadReceipt(order)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-4 py-1.5 font-bold text-forest hover:bg-mint transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Receipt
                  </button>
                  <button
                    type="button"
                    disabled={busyId === order._id}
                    onClick={() => handleReorder(order)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-mint px-4 py-1.5 font-bold text-forest hover:bg-emerald-200 transition disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reorder
                  </button>
                  {order.orderStatus === 'Delivered' && !order.replacementRequest?.requested && (
                    <button
                      type="button"
                      disabled={busyId === order._id}
                      onClick={() => handleReplacementRequest(order)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 font-bold text-amber-900 hover:bg-amber-100 transition disabled:opacity-50"
                    >
                      Request Replacement
                    </button>
                  )}
                  {['Placed', 'Confirmed'].includes(order.orderStatus) && (
                    <button
                      type="button"
                      disabled={busyId === order._id}
                      onClick={() => handleCancelOrder(order)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 font-bold text-rose-700 hover:bg-rose-100 transition disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Order
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
