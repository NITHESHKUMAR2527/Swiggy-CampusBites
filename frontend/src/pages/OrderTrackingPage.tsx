import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle2, ChefHat, Package, Bike, MapPin, FastForward, ShieldAlert
} from 'lucide-react';
import { api, inr } from '../api/client';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import type { Order, OrderTrackingResponse } from '../types';

const STAGE_ICONS: Record<string, React.FC<{ className?: string }>> = {
  ORDER_CONFIRMED: CheckCircle2,
  RESTAURANT_PREPARING: ChefHat,
  FOOD_PICKED_UP: Package,
  ON_THE_WAY: Bike,
  DELIVERED: MapPin,
};

export const OrderTrackingPage: React.FC = () => {
  const { id } = useParams();
  const orderId = Number(id);
  const { toast } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [tracking, setTracking] = useState<OrderTrackingResponse | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [o, t] = await Promise.all([api.getOrder(orderId), api.getTracking(orderId)]);
    setOrder(o);
    setTracking(t);
  }, [orderId]);

  useEffect(() => { load(); }, [load]);

  const handleAdvance = async () => {
    setBusy(true);
    try {
      const next = await api.advanceTracking(orderId);
      setTracking(next);
      const o = await api.getOrder(orderId);
      setOrder(o);
      toast(`Simulated stage updated to: ${next.currentStage.replaceAll('_', ' ')}`);
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (!order || !tracking) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;

  return (
    <div className="space-y-6 animate-fade-up">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-bold text-charcoal-600 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Back to My Orders
      </Link>

      {/* Honest Simulation Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>{tracking.simulationNotice}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Progress Timeline */}
        <div className="card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-charcoal-900">{order.groupName}</h1>
                <StatusBadge status={tracking.currentStage} />
              </div>
              <p className="mt-1 text-xs text-charcoal-500">
                #{order.orderNumber} · {order.restaurantName} → {order.deliveryLocation}
              </p>
            </div>
            {tracking.currentStage !== 'DELIVERED' && (
              <button disabled={busy} onClick={handleAdvance} className="btn-primary !px-3.5 !py-2 text-xs">
                <FastForward className="h-3.5 w-3.5" /> Advance Stage (Demo)
              </button>
            )}
          </div>

          <div className="mt-7 space-y-0">
            {tracking.steps.map((step, i) => {
              const Icon = STAGE_ICONS[step.stage] || CheckCircle2;
              const isLast = i === tracking.steps.length - 1;
              return (
                <div key={step.stage} className="relative flex gap-4 pb-6">
                  {!isLast && (
                    <div className={`absolute left-5 top-10 h-full w-0.5 ${step.completed ? 'bg-brand-500' : 'bg-[#E5E0D8]'}`} />
                  )}
                  <div className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    step.current
                      ? 'border-brand-500 bg-brand-500 text-white shadow-glow'
                      : step.completed
                      ? 'border-brand-500 bg-brand-50 text-brand-600'
                      : 'border-[#E2DDD6] bg-white text-charcoal-300'
                  }`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="pt-1">
                    <div className="flex items-center gap-2">
                      <h3 className={`text-sm font-extrabold ${step.completed ? 'text-charcoal-900' : 'text-charcoal-400'}`}>
                        {step.label}
                      </h3>
                      {step.current && (
                        <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-700">CURRENT</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-charcoal-500">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Split Receipt */}
        <div className="card p-6 lg:col-span-5">
          <h2 className="text-base font-extrabold text-charcoal-900">Split Payment Receipt</h2>
          <div className="mt-4 space-y-2 text-xs text-charcoal-600">
            <div className="flex justify-between"><span>Food Subtotal</span><span className="font-bold text-charcoal-900">{inr(order.subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery + Platform + Taxes</span><span>+{inr(order.deliveryFee + order.platformFee + order.taxes)}</span></div>
            <div className="flex justify-between text-emerald-700"><span>Group Discount</span><span className="font-bold">−{inr(order.discountAmount)}</span></div>
            <div className="flex justify-between border-t border-[#EAE6E0] pt-2 text-base font-extrabold text-charcoal-900">
              <span>Final Group Total</span>
              <span className="text-brand-600">{inr(order.finalTotal)}</span>
            </div>
          </div>

          <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-charcoal-400">Per-Student Payments (Simulated)</h3>
          <div className="mt-2.5 divide-y divide-[#EAE6E0] rounded-xl border border-[#EAE6E0]">
            {order.payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                <div>
                  <div className="font-bold text-charcoal-900">{p.studentName}</div>
                  <div className="text-[11px] text-charcoal-400">
                    Food {inr(p.foodSubtotal)} + Fees {inr(p.sharedCharges)} − Disc {inr(p.discountShare)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold text-charcoal-900">{inr(p.finalAmount)}</div>
                  <div className="text-[10px] font-bold text-emerald-700">{p.referenceId}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
