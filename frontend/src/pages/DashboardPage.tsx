import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users, Wallet, Gift, Sparkles, ArrowRight, Clock, Star,
  Tag, Receipt, Store, MapPin, PlusCircle
} from 'lucide-react';
import { api, inr } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { SwiggyStatusCard } from '../components/SwiggyStatusCard';
import type { Coupon, GroupOrder, Order, Restaurant } from '../types';

export const DashboardPage: React.FC = () => {
  const { student, demoLogin, setActiveGroupId } = useAuth();
  const navigate = useNavigate();

  const [groups, setGroups] = useState<GroupOrder[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [offers, setOffers] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [g, r, o, c] = await Promise.all([
          api.getGroups(),
          api.getRestaurants(),
          api.getOrders(),
          api.getCoupons(),
        ]);
        setGroups(g);
        setRestaurants(r);
        setOrders(o);
        setOffers(c.filter((x) => x.active));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const activeGroups = groups.filter(
    (g) => g.status !== 'DELIVERED' && g.status !== 'CANCELLED' && g.status !== 'ORDER_PLACED'
  );

  const openGroup = (id: number) => {
    setActiveGroupId(id);
    navigate(`/groups/${id}`);
  };

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/80" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-charcoal-900 via-charcoal-800 to-[#2F2117] p-6 text-white shadow-soft sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-300">
              <MapPin className="h-3.5 w-3.5" />
              {student?.collegeName || 'ABC Engineering College'} · {student?.department || 'Demo Mode'}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Hey {student ? student.name.split(' ')[0] : 'Foodie'}! Ready to order together?
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-white/75">
              Pool orders with classmates, unlock demo group discounts, and split every rupee fairly without spreadsheet headaches.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/groups/create" className="btn-primary">
                <PlusCircle className="h-4 w-4" /> Create Group Order
              </Link>
              <Link to="/groups/join" className="btn-secondary !border-white/15 !bg-white/10 !text-white hover:!bg-white/20">
                Join with Code
              </Link>
              {!student && (
                <button
                  onClick={() => demoLogin('nithi@campusbites.demo')}
                  className="btn-secondary !border-brand-400/50 !bg-brand-500/20 !text-brand-200 hover:!bg-brand-500/30"
                >
                  Login as Nithi (Demo)
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[300px]">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white/70">
                <Wallet className="h-4 w-4 text-emerald-400" /> Total Saved
              </div>
              <div className="mt-1.5 text-2xl font-extrabold">{inr(student?.totalMoneySaved ?? 145)}</div>
              <div className="text-[11px] text-emerald-300">Simulated savings</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white/70">
                <Gift className="h-4 w-4 text-brand-400" /> Reward Points
              </div>
              <div className="mt-1.5 text-2xl font-extrabold">{student?.rewardPoints ?? 180}</div>
              <div className="text-[11px] text-brand-300">CampusBites pts</div>
            </div>
          </div>
        </div>
      </div>

      {/* Swiggy MCP Status Panel */}
      <SwiggyStatusCard compact />

      {/* Active Group Orders */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-charcoal-900">Active Group Orders</h2>
            <p className="text-xs text-charcoal-400">Jump straight into the live CSE Lunch Squad demo or start your own.</p>
          </div>
          <Link to="/groups/join" className="text-xs font-bold text-brand-600 hover:underline">Join another →</Link>
        </div>
        {activeGroups.length === 0 ? (
          <div className="card p-8 text-center">
            <Users className="mx-auto h-10 w-10 text-charcoal-300" />
            <h3 className="mt-3 text-base font-bold text-charcoal-900">No active group orders right now</h3>
            <p className="mt-1 text-sm text-charcoal-500">Create a squad order and invite friends to unlock savings.</p>
            <Link to="/groups/create" className="btn-primary mt-4">Create Group Order</Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {activeGroups.map((g) => (
              <div key={g.id} className="card flex flex-col justify-between p-5 transition hover:border-brand-300 hover:shadow-soft">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-charcoal-900">{g.groupName}</h3>
                        <span className="rounded-md bg-surface-warm px-2 py-0.5 font-mono text-xs font-bold text-charcoal-700">
                          {g.inviteCode}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-charcoal-500">
                        {g.restaurant.name} · {g.deliveryLocation}
                      </div>
                    </div>
                    <StatusBadge status={g.status} />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-charcoal-600">
                    <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5 text-brand-500" /> {g.memberCount}/{g.maxMembers} members</span>
                    <span className="inline-flex items-center gap-1"><Receipt className="h-3.5 w-3.5 text-brand-500" /> {g.itemCount} items ({inr(g.cartSubtotal)})</span>
                    <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-brand-500" /> Host: {g.host.name}</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#EAE6E0] pt-3.5">
                  <div className="flex -space-x-2">
                    {g.members.slice(0, 5).map((m) => (
                      <div
                        key={m.id}
                        title={m.name}
                        className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white"
                        style={{ backgroundColor: m.avatarColor }}
                      >
                        {m.name.charAt(0)}
                      </div>
                    ))}
                  </div>
                  <button onClick={() => openGroup(g.id)} className="btn-primary !px-4 !py-2 text-xs">
                    Open Group Room <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Offers + SmartBite CTA */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-charcoal-900">
              <Tag className="h-4 w-4 text-brand-500" /> Student Group Offers
            </h2>
            <span className="badge-demo">Hypothetical Offers</span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {offers.slice(0, 4).map((o) => (
              <div key={o.id} className="rounded-xl border border-dashed border-brand-300 bg-brand-50/50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-brand-500 px-2 py-0.5 font-mono text-[11px] font-bold text-white">{o.code}</span>
                  <span className="text-sm font-extrabold text-brand-700">₹{o.discountAmount} OFF</span>
                </div>
                <div className="mt-2 text-xs font-bold text-charcoal-900">{o.title}</div>
                <div className="mt-0.5 text-[11px] text-charcoal-500">Min order {inr(o.minOrderValue)} · {o.minMembers}+ member(s)</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card flex flex-col justify-between bg-gradient-to-br from-brand-500 to-brand-600 p-6 text-white lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold">
              <Sparkles className="h-3.5 w-3.5" /> SmartBite AI Engine
            </div>
            <h3 className="mt-3 text-xl font-extrabold">Strict budget? Let SmartBite pick your meal.</h3>
            <p className="mt-1.5 text-sm text-white/85">
              Enter your ₹ budget, veg/non-veg choice, and cuisine craving to discover best-value meals & combos under budget.
            </p>
          </div>
          <Link to="/ai" className="mt-5 inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-600 shadow transition hover:bg-brand-50">
            Launch SmartBite AI <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Recommended Restaurants */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-charcoal-900">
            <Store className="h-5 w-5 text-brand-500" /> Recommended Campus Restaurants
          </h2>
          <Link to="/restaurants" className="text-xs font-bold text-brand-600 hover:underline">View all ({restaurants.length}) →</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.slice(0, 3).map((r) => (
            <Link key={r.id} to={`/restaurants/${r.id}`} className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="relative h-40 overflow-hidden bg-surface-warm">
                <img src={r.imageUrl} alt={r.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                <span className="absolute left-3 top-3 rounded-full bg-charcoal-900/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white backdrop-blur-sm">
                  Demo Catalog
                </span>
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-xs font-bold text-charcoal-900 shadow-sm">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {r.rating}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-charcoal-900">{r.name}</h3>
                <p className="mt-0.5 truncate text-xs text-charcoal-500">{r.cuisines.join(' · ')}</p>
                <div className="mt-3 flex items-center justify-between text-xs font-semibold text-charcoal-600">
                  <span>{r.deliveryTimeMins} mins</span>
                  <span>{r.priceRange}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Orders */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#EAE6E0] px-5 py-4">
          <h2 className="text-base font-extrabold text-charcoal-900">Recent Group Orders</h2>
          <Link to="/orders" className="text-xs font-bold text-brand-600 hover:underline">All Orders →</Link>
        </div>
        <div className="divide-y divide-[#EAE6E0]">
          {orders.slice(0, 3).map((o) => (
            <Link key={o.id} to={`/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-surface-warm/60">
              <div className="flex items-center gap-3">
                <img src={o.restaurantImageUrl || '/images/hero-feast.jpg'} alt="" className="h-11 w-11 rounded-xl object-cover" />
                <div>
                  <div className="text-sm font-bold text-charcoal-900">{o.groupName} <span className="font-mono text-xs font-medium text-charcoal-400">#{o.orderNumber}</span></div>
                  <div className="text-xs text-charcoal-500">{o.restaurantName} · {o.payments.length} students · {o.deliveryLocation}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={o.trackingStage} />
                <span className="text-sm font-extrabold text-charcoal-900">{inr(o.finalTotal)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
