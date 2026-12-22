import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Receipt, ArrowRight, MapPin } from 'lucide-react';
import { api, inr } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import type { Order } from '../types';

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getOrders().then(setOrders).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-48 animate-pulse rounded-2xl bg-white" />;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900">My Group Orders</h1>
          <p className="text-sm text-charcoal-500">Review split receipts and track simulated delivery stages.</p>
        </div>
        <span className="badge-demo">Simulated Orders</span>
      </div>

      {orders.length === 0 ? (
        <div className="card p-10 text-center">
          <Receipt className="mx-auto h-10 w-10 text-charcoal-300" />
          <p className="mt-3 text-sm text-charcoal-500">No placed orders yet.</p>
          <Link to="/groups/create" className="btn-primary mt-4">Create Group Order</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Link key={o.id} to={`/orders/${o.id}`} className="card block p-5 transition hover:border-brand-300 hover:shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <img src={o.restaurantImageUrl || '/images/hero-feast.jpg'} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-extrabold text-charcoal-900">{o.groupName}</h2>
                      <span className="rounded bg-surface-warm px-2 py-0.5 font-mono text-xs font-semibold text-charcoal-600">#{o.orderNumber}</span>
                      <StatusBadge status={o.trackingStage} />
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-charcoal-500">
                      <MapPin className="h-3.5 w-3.5 text-brand-500" /> {o.restaurantName} → {o.deliveryLocation} ({o.collegeName})
                    </p>
                    <p className="mt-1 text-xs font-medium text-charcoal-600">
                      {o.payments.length} students · Saved {inr(o.discountAmount)} {o.appliedCouponCode ? `(${o.appliedCouponCode})` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-lg font-extrabold text-charcoal-900">{inr(o.finalTotal)}</div>
                    <div className="text-[11px] font-semibold text-emerald-700">Track & Receipt</div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-brand-500" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
