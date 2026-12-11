import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Truck, CheckCircle2, Sprout, Home } from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { TransitionLink } from '../context/PageTransitionContext';
import { OrderLoadingState } from '../components/animations/BotanicalStates';

const STEPS = [
  { key: 'Placed', label: 'Greenhouse Acclimatization', icon: Sprout },
  { key: 'Confirmed', label: 'Care Checked', icon: CheckCircle2 },
  { key: 'Packed', label: 'Eco-Packaged', icon: Package },
  { key: 'Shipped', label: 'Out for Delivery', icon: Truck },
  { key: 'Delivered', label: 'Home Sanctuary', icon: Home },
];

export default function OrdersPage() {
  const { user } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data.data || []))
      .finally(() => setLoading(false));
  }, [user]);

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
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
