import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Users, Clock, Copy, Check, Plus, Minus, Trash2, Lock, ShieldCheck,
  Sparkles, CreditCard, CheckCircle2, ArrowRight, Tag, ShoppingBag
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { api, inr } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { VegBadge } from '../components/VegBadge';
import type { BillSplitResponse, GroupCartResponse, GroupOrder, MenuItem } from '../types';

const STATUS_FLOW = [
  { key: 'WAITING_FOR_MEMBERS', label: 'Waiting for members' },
  { key: 'ORDERING_IN_PROGRESS', label: 'Ordering in progress' },
  { key: 'PAYMENT_PENDING', label: 'Payment pending' },
  { key: 'ORDER_PLACED', label: 'Order placed' },
  { key: 'DELIVERED', label: 'Delivered' },
];

export const GroupRoomPage: React.FC = () => {
  const { id } = useParams();
  const groupId = Number(id);
  const { student, setActiveGroupId } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [group, setGroup] = useState<GroupOrder | null>(null);
  const [cart, setCart] = useState<GroupCartResponse | null>(null);
  const [bill, setBill] = useState<BillSplitResponse | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'cart' | 'menu' | 'bill'>('bill');
  const [timeLeft, setTimeLeft] = useState('');
  const [actingAsDemoId, setActingAsDemoId] = useState<number | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [g, c, b] = await Promise.all([
        api.getGroup(groupId),
        api.getCart(groupId),
        api.getBill(groupId),
      ]);
      setGroup(g);
      setCart(c);
      setBill(b);
      setActiveGroupId(groupId);
      const m = await api.getMenu(g.restaurant.id);
      setMenu(m);
    } catch (e: any) {
      toast(e.message || 'Failed to load group', 'error');
    } finally {
      setLoading(false);
    }
  }, [groupId, setActiveGroupId, toast]);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Countdown timer
  useEffect(() => {
    if (!group) return;
    const tick = () => {
      const diff = new Date(group.deadlineAt).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('Deadline reached');
        return;
      }
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')} left`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [group]);

  const handleAddItem = async (item: MenuItem) => {
    setBusy(true);
    try {
      await api.addCartItem(groupId, {
        menuItemId: item.id,
        quantity: 1,
        actingStudentId: actingAsDemoId || undefined,
      });
      await loadAll();
      toast(`Added ${item.name} to cart`);
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateQty = async (cartItemId: number, qty: number) => {
    setBusy(true);
    try {
      if (qty <= 0) await api.deleteCartItem(cartItemId);
      else await api.updateCartItem(cartItemId, { quantity: qty });
      await loadAll();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAddDemoFriends = async () => {
    setBusy(true);
    try {
      await api.addDemoFriends(groupId, true);
      await loadAll();
      toast('Added 4 demo friends & populated Campus Food Hub items!');
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCouponToggle = async (code: string) => {
    setBusy(true);
    try {
      await api.applyCoupon(groupId, code);
      await loadAll();
      toast(code ? `Applied demo coupon ${code}` : 'Switched to automatic tier discount');
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmPayment = async (sid: number) => {
    setBusy(true);
    try {
      await api.confirmPayment(groupId, sid, 'UPI_DEMO');
      await loadAll();
      toast('Simulated payment confirmed!');
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmAll = async () => {
    setBusy(true);
    try {
      await api.confirmAllPayments(groupId);
      await loadAll();
      toast('All member simulated payments confirmed!');
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCheckout = async () => {
    setBusy(true);
    try {
      const order = await api.checkout(groupId);
      toast(`Simulated group order #${order.orderNumber} placed! Rewards updated.`);
      navigate(`/orders/${order.id}`);
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white" />;
  }
  if (!group || !cart || !bill) {
    return <div className="card p-8 text-center">Group order not found.</div>;
  }

  const currentStageIdx = STATUS_FLOW.findIndex((s) => s.key === group.status);
  const myId = student?.id;
  const chartData = bill.splits.map((s) => ({
    name: s.studentName.split(' ')[0],
    Food: Number(s.foodSubtotal),
    Charges: Number(s.sharedCharges),
    Discount: Number(s.discountShare),
  }));
  const isClosed = group.status === 'ORDER_PLACED' || group.status === 'DELIVERED';

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header Card */}
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-charcoal-900">{group.groupName}</h1>
              <StatusBadge status={group.status} />
            </div>
            <p className="mt-1 text-sm text-charcoal-500">
              {group.restaurant.name} · {group.college.name} · Drop at <strong className="text-charcoal-800">{group.deliveryLocation}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal-900 px-3 py-2 text-xs font-bold text-white">
              <Clock className="h-3.5 w-3.5 text-brand-400" /> {timeLeft}
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(group.inviteCode);
                setCopied(true);
                toast(`Copied invite code ${group.inviteCode}`);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="btn-secondary !py-2 font-mono text-xs"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {group.inviteCode}
            </button>
            {!isClosed && group.memberCount < 5 && (
              <button onClick={handleAddDemoFriends} disabled={busy} className="btn-primary !py-2 text-xs">
                <Sparkles className="h-3.5 w-3.5" /> Simulate 4 Demo Friends
              </button>
            )}
          </div>
        </div>

        {/* Status Progress Stepper */}
        <div className="mt-6 grid grid-cols-5 gap-2">
          {STATUS_FLOW.map((step, i) => {
            const done = i <= currentStageIdx;
            return (
              <div key={step.key} className="flex flex-col items-center text-center">
                <div className={`h-1.5 w-full rounded-full ${done ? 'bg-brand-500' : 'bg-[#EAE6E0]'}`} />
                <span className={`mt-1.5 hidden text-[11px] font-semibold sm:block ${done ? 'text-brand-700' : 'text-charcoal-400'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Discount Tier Progress Bar */}
      <div className="card border-brand-200 bg-gradient-to-r from-brand-50 via-white to-amber-50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-charcoal-900">
                  {bill.discountProgress.progressMessage}
                </span>
                <span className="badge-demo">Hypothetical Offer</span>
              </div>
              <div className="text-xs text-charcoal-500">
                {bill.discountProgress.appliedRuleTitle
                  ? `Active: ${bill.discountProgress.appliedRuleCode} (−${inr(bill.groupDiscount)})`
                  : 'Tier rules: ₹500 → ₹20 off · ₹800 → ₹50 off · ₹1,200 → ₹100 off'}
              </div>
            </div>
          </div>

          {!isClosed && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleCouponToggle(group.appliedCouponCode === 'LUNCH50' ? '' : 'LUNCH50')}
                disabled={busy}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  group.appliedCouponCode === 'LUNCH50'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-brand-300 bg-white text-brand-700 hover:bg-brand-50'
                }`}
              >
                {group.appliedCouponCode === 'LUNCH50' ? '✓ LUNCH50 Applied (₹50 Off)' : 'Apply LUNCH50 (5+ Members)'}
              </button>
            </div>
          )}
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-brand-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${Math.min(100, bill.discountProgress.progressPercent)}%` }}
          />
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Tabs for Bill Split / Combined Cart / Quick Menu */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex gap-1.5 rounded-2xl border border-[#EAE6E0] bg-white p-1.5">
            {[
              { id: 'bill', label: 'Automatic Bill Split', icon: CreditCard },
              { id: 'cart', label: `Combined Cart (${cart.totalItems})`, icon: ShoppingBag },
              { id: 'menu', label: 'Add Food Items', icon: Plus },
            ].map(({ id: tabId, label, icon: Icon }) => (
              <button
                key={tabId}
                onClick={() => setActiveTab(tabId as any)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                  activeTab === tabId ? 'bg-charcoal-900 text-white shadow-sm' : 'text-charcoal-600 hover:bg-surface-warm'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{tabId === 'bill' ? 'Split' : tabId === 'cart' ? `Cart (${cart.totalItems})` : 'Menu'}</span>
              </button>
            ))}
          </div>

          {/* TAB 1: Automatic Bill Split */}
          {activeTab === 'bill' && (
            <div className="space-y-4">
              <div className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE6E0] px-5 py-4">
                  <div>
                    <h2 className="text-base font-extrabold text-charcoal-900">Transparent Proportional Split</h2>
                    <p className="text-xs text-charcoal-500">{bill.allocationMethod}</p>
                  </div>
                  {bill.exactMatchVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Exact Sum Verified ({inr(bill.sumOfIndividualPayables)})
                    </span>
                  )}
                </div>

                {bill.splits.length === 0 ? (
                  <div className="p-8 text-center text-sm text-charcoal-500">
                    No food items yet. Switch to <strong>Add Food Items</strong> or click <strong>Simulate 4 Demo Friends</strong>.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-surface-warm text-[11px] font-bold uppercase tracking-wider text-charcoal-500">
                        <tr>
                          <th className="px-5 py-3">Student</th>
                          <th className="px-4 py-3 text-right">Food</th>
                          <th className="px-4 py-3 text-right">Shared Fees</th>
                          <th className="px-4 py-3 text-right">Discount</th>
                          <th className="px-4 py-3 text-right">Final Payable</th>
                          <th className="px-5 py-3 text-right">Payment (Demo)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EAE6E0]">
                        {bill.splits.map((s) => (
                          <tr key={s.studentId} className="hover:bg-surface-warm/40">
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                                  style={{ backgroundColor: s.avatarColor }}
                                >
                                  {s.studentName.charAt(0)}
                                </div>
                                <div>
                                  <div className="font-bold text-charcoal-900">{s.studentName}</div>
                                  <div className="text-[11px] text-charcoal-400">
                                    {s.items.map((it) => `${it.itemName}×${it.quantity}`).join(', ')} ({s.sharePercent}%)
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-right font-semibold text-charcoal-800">{inr(s.foodSubtotal)}</td>
                            <td className="px-4 py-3.5 text-right text-charcoal-600">+{inr(s.sharedCharges)}</td>
                            <td className="px-4 py-3.5 text-right font-semibold text-emerald-600">−{inr(s.discountShare)}</td>
                            <td className="px-4 py-3.5 text-right font-extrabold text-charcoal-900">{inr(s.finalPayable)}</td>
                            <td className="px-5 py-3.5 text-right">
                              {s.paymentConfirmed ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Paid (Sim)
                                </span>
                              ) : (
                                <button
                                  disabled={busy || isClosed}
                                  onClick={() => handleConfirmPayment(s.studentId)}
                                  className="btn-secondary !px-3 !py-1.5 text-xs"
                                >
                                  Confirm Paid
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-charcoal-900 text-xs font-bold text-white">
                        <tr>
                          <td className="px-5 py-3">Group Total ({bill.splits.length} students)</td>
                          <td className="px-4 py-3 text-right">{inr(bill.foodSubtotal)}</td>
                          <td className="px-4 py-3 text-right">+{inr(bill.totalSharedCharges)}</td>
                          <td className="px-4 py-3 text-right text-emerald-300">−{inr(bill.groupDiscount)}</td>
                          <td className="px-4 py-3 text-right text-sm text-brand-300">{inr(bill.finalGroupBill)}</td>
                          <td className="px-5 py-3 text-right text-[11px] text-white/70">Simulated Only</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>

              {chartData.length > 0 && (
                <div className="card p-5">
                  <h3 className="mb-3 text-sm font-extrabold text-charcoal-900">Visual Split Breakdown per Student (₹)</h3>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(val: number) => `₹${val.toFixed(2)}`} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="Food" stackId="a" fill="#FC8019" radius={[0, 0, 0, 0]} />
                        <Bar dataKey="Charges" stackId="a" fill="#282C3F" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Discount" fill="#16A34A" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Combined Cart with Ownership Protection */}
          {activeTab === 'cart' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-blue-800">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Cart ownership protection is active: you can only modify or delete your own items ({student?.name || 'current user'}).
              </div>
              {cart.byStudent.map((sg) => {
                const isMine = myId === sg.studentId;
                return (
                  <div key={sg.studentId} className="card overflow-hidden">
                    <div className="flex items-center justify-between border-b border-[#EAE6E0] bg-surface-warm/60 px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: sg.avatarColor }}
                        >
                          {sg.studentName.charAt(0)}
                        </div>
                        <span className="text-sm font-bold text-charcoal-900">
                          {sg.studentName} {isMine && <span className="ml-1 rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">YOU</span>}
                        </span>
                      </div>
                      <span className="text-sm font-extrabold text-charcoal-900">{inr(sg.studentSubtotal)}</span>
                    </div>
                    <div className="divide-y divide-[#EAE6E0]">
                      {sg.items.map((item) => (
                        <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img src={item.imageUrl || '/images/hero-feast.jpg'} alt={item.itemName} className="h-12 w-12 rounded-xl object-cover" />
                            <div>
                              <div className="flex items-center gap-2 text-sm font-bold text-charcoal-900">
                                <VegBadge isVeg={item.isVeg} /> {item.itemName}
                              </div>
                              <div className="text-xs text-charcoal-400">{inr(item.unitPrice)} each {item.note ? `· "${item.note}"` : ''}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-charcoal-900">{inr(item.lineTotal)}</span>
                            {isMine && !isClosed ? (
                              <div className="flex items-center gap-1 rounded-lg border border-[#EAE6E0] bg-white p-0.5">
                                <button onClick={() => handleUpdateQty(item.id, item.quantity - 1)} className="rounded p-1 hover:bg-surface-warm" aria-label="Decrease quantity">
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                                <button onClick={() => handleUpdateQty(item.id, item.quantity + 1)} className="rounded p-1 hover:bg-surface-warm" aria-label="Increase quantity">
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                                <button onClick={() => handleUpdateQty(item.id, 0)} className="ml-1 rounded p-1 text-red-500 hover:bg-red-50" aria-label="Remove item">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-surface-warm px-2.5 py-1 text-[11px] font-semibold text-charcoal-400">
                                <Lock className="h-3 w-3" /> {isClosed ? 'Locked' : `Qty ${item.quantity}`}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: Quick Menu */}
          {activeTab === 'menu' && (
            <div className="space-y-4">
              <div className="card flex flex-wrap items-center justify-between gap-2 bg-surface-warm/80 px-4 py-3 text-xs">
                <span className="font-semibold text-charcoal-600">Adding items to {group.restaurant.name} as:</span>
                <select
                  value={actingAsDemoId || myId || ''}
                  onChange={(e) => setActingAsDemoId(Number(e.target.value))}
                  className="rounded-lg border border-[#E2DDD6] bg-white px-2.5 py-1 font-semibold text-charcoal-900"
                >
                  {group.members.map((m) => (
                    <option key={m.studentId} value={m.studentId}>
                      {m.name} {m.studentId === myId ? '(You)' : '(Demo)'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {menu.map((item) => (
                  <div key={item.id} className="card flex items-center gap-3 p-3">
                    <img src={item.imageUrl || '/images/hero-feast.jpg'} alt={item.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <VegBadge isVeg={item.isVeg} />
                        <span className="truncate text-sm font-bold text-charcoal-900">{item.name}</span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-charcoal-400">{item.description}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-extrabold text-charcoal-900">{inr(item.price)}</span>
                        <button disabled={busy || isClosed} onClick={() => handleAddItem(item)} className="btn-primary !px-3 !py-1.5 text-xs">
                          <Plus className="h-3.5 w-3.5" /> Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Summary & Checkout Panel */}
        <div className="space-y-4 lg:col-span-4">
          <div className="card p-5">
            <h3 className="text-base font-extrabold text-charcoal-900">Bill Summary</h3>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-charcoal-600">
                <span>Food Subtotal</span>
                <span className="font-semibold text-charcoal-900">{inr(bill.foodSubtotal)}</span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Delivery Fee (Shared)</span>
                <span>{inr(bill.deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Platform Fee (Shared)</span>
                <span>{inr(bill.platformFee)}</span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Taxes (Shared)</span>
                <span>{inr(bill.taxes)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Group Discount {bill.discountProgress.appliedRuleCode ? `(${bill.discountProgress.appliedRuleCode})` : ''}</span>
                <span className="font-bold">−{inr(bill.groupDiscount)}</span>
              </div>
              <div className="flex justify-between border-t border-dashed border-[#D8D2C9] pt-3 text-lg font-extrabold text-charcoal-900">
                <span>Final Group Bill</span>
                <span className="text-brand-600">{inr(bill.finalGroupBill)}</span>
              </div>
            </div>

            {!isClosed ? (
              <div className="mt-5 space-y-2.5">
                <button disabled={busy || bill.splits.length === 0} onClick={handleConfirmAll} className="btn-secondary w-full !py-2.5 text-xs">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Confirm All Payments (Demo Simulation)
                </button>
                <button disabled={busy || bill.splits.length === 0} onClick={handleCheckout} className="btn-primary w-full !py-3 text-sm">
                  Place Simulated Group Order <ArrowRight className="h-4 w-4" />
                </button>
                <p className="text-center text-[11px] text-charcoal-400">
                  Simulated prototype checkout. No real payment or Swiggy order is processed.
                </p>
              </div>
            ) : (
              <Link to="/orders" className="btn-dark mt-5 w-full text-xs">
                View Live Order Tracking <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          <div className="card p-5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900">
              <Users className="h-4 w-4 text-brand-500" /> Members ({group.memberCount}/{group.maxMembers})
            </h3>
            <div className="mt-3 space-y-2.5">
              {group.members.map((m) => (
                <div key={m.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
                      style={{ backgroundColor: m.avatarColor }}
                    >
                      {m.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-charcoal-900">
                        {m.name} {m.isHost && <span className="text-[10px] font-bold text-brand-600">· HOST</span>}
                      </div>
                      <div className="text-[11px] text-charcoal-400">{m.department}</div>
                    </div>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    m.paymentConfirmed ? 'bg-emerald-50 text-emerald-700' : 'bg-surface-warm text-charcoal-500'
                  }`}>
                    {m.paymentConfirmed ? 'Paid (Sim)' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
