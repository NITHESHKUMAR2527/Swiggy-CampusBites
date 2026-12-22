import React, { useEffect, useState } from 'react';
import {
  Users, ShoppingBag, CreditCard, TrendingUp, Wallet, Tag, Plus
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from 'recharts';
import { api, inr } from '../api/client';
import { useToast } from '../context/ToastContext';
import { SwiggyStatusCard } from '../components/SwiggyStatusCard';
import type { AnalyticsData, Coupon } from '../types';

const COLORS = ['#FC8019', '#282C3F', '#16A34A', '#2563EB', '#9333EA', '#D97706'];

export const AdminAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [newRule, setNewRule] = useState({ code: '', title: '', description: '', minOrderValue: 600, discountAmount: 35, minMembers: 2 });
  const { toast } = useToast();

  const load = async () => {
    const [a, c] = await Promise.all([api.getAnalytics(), api.getCoupons()]);
    setData(a);
    setCoupons(c);
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async (id: number) => {
    try {
      await api.toggleCoupon(id);
      await load();
      toast('Discount rule updated.');
    } catch (e: any) {
      toast(e.message, 'error');
    }
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCoupon({ ...newRule, autoTier: true, active: true });
      setNewRule({ code: '', title: '', description: '', minOrderValue: 600, discountAmount: 35, minMembers: 2 });
      await load();
      toast('Added new configurable demo discount rule!');
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  if (!data) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;

  const kpis = [
    { label: 'Registered Students', value: data.totalStudents, icon: Users, color: 'text-blue-600 bg-blue-50' },
    { label: 'Total Group Orders', value: data.totalGroupOrders, icon: ShoppingBag, color: 'text-brand-600 bg-brand-50' },
    { label: 'Split Transactions', value: data.totalTransactions, icon: CreditCard, color: 'text-purple-600 bg-purple-50' },
    { label: 'Avg Group Order', value: inr(data.avgGroupOrderValue), icon: TrendingUp, color: 'text-charcoal-800 bg-surface-warm' },
    { label: 'Simulated Savings', value: inr(data.totalSimulatedSavings), icon: Wallet, color: 'text-emerald-700 bg-emerald-50' },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-charcoal-900">Admin Analytics & Rules</h1>
            <span className="badge-demo">Sample + Live Prototype Data</span>
          </div>
          <p className="mt-1 text-xs text-charcoal-500">{data.disclaimer}</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="mt-3 text-2xl font-extrabold text-charcoal-900">{value}</div>
            <div className="text-xs font-medium text-charcoal-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Swiggy MCP full status panel */}
      <SwiggyStatusCard />

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-8">
          <h2 className="mb-4 text-sm font-extrabold text-charcoal-900">Weekly Group Orders & Student Savings Trend (Demo Baseline)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.ordersTrend}>
                <defs>
                  <linearGradient id="savGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FC8019" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#FC8019" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE7" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="savings" name="Savings (₹)" stroke="#FC8019" strokeWidth={2.5} fill="url(#savGrad)" />
                <Area type="monotone" dataKey="orders" name="Group Orders" stroke="#282C3F" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 lg:col-span-4">
          <h2 className="mb-4 text-sm font-extrabold text-charcoal-900">Category Mix</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.categoryMix} dataKey="value" nameKey="name" cx="50%" cy="46%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {data.categoryMix.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 lg:col-span-6">
          <h2 className="mb-4 text-sm font-extrabold text-charcoal-900">Most Popular Restaurants</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.popularRestaurants}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE7" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="orders" name="Orders" fill="#FC8019" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 lg:col-span-6">
          <h2 className="mb-4 text-sm font-extrabold text-charcoal-900">Most Popular Food Items</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.popularItems} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE7" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={135} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="quantity" name="Units Ordered" fill="#282C3F" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Configurable Group Discount Rules */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#EAE6E0] px-5 py-4">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900">
              <Tag className="h-4 w-4 text-brand-500" /> Configurable Group Discount Rules
            </h2>
            <span className="badge-demo">Demo Offers</span>
          </div>
          <div className="divide-y divide-[#EAE6E0]">
            {coupons.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-charcoal-900 px-2 py-0.5 font-mono font-bold text-white">{c.code}</span>
                    <span className="font-bold text-charcoal-900">{c.title}</span>
                    <span className="text-emerald-700 font-bold">₹{c.discountAmount} off</span>
                  </div>
                  <div className="mt-0.5 text-charcoal-500">Min {inr(c.minOrderValue)} · {c.minMembers}+ member(s) · {c.autoTier ? 'Auto Tier' : 'Coupon'}</div>
                </div>
                <button
                  onClick={() => handleToggle(c.id)}
                  className={`rounded-full px-3 py-1 font-bold transition ${
                    c.active ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-gray-100 text-charcoal-500 hover:bg-gray-200'
                  }`}
                >
                  {c.active ? 'Active' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleAddRule} className="card space-y-3 p-5 lg:col-span-5">
          <h3 className="text-sm font-extrabold text-charcoal-900">Add New Discount Rule</h3>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="CODE (e.g., EXAM35)" value={newRule.code} onChange={(e) => setNewRule({ ...newRule, code: e.target.value.toUpperCase() })} className="input-field font-mono text-xs" />
            <input required placeholder="Title" value={newRule.title} onChange={(e) => setNewRule({ ...newRule, title: e.target.value })} className="input-field text-xs" />
          </div>
          <input required placeholder="Short description" value={newRule.description} onChange={(e) => setNewRule({ ...newRule, description: e.target.value })} className="input-field text-xs" />
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] font-bold text-charcoal-400">Min Order (₹)</label>
              <input type="number" min={100} value={newRule.minOrderValue} onChange={(e) => setNewRule({ ...newRule, minOrderValue: Number(e.target.value) })} className="input-field text-xs" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-charcoal-400">Discount (₹)</label>
              <input type="number" min={10} value={newRule.discountAmount} onChange={(e) => setNewRule({ ...newRule, discountAmount: Number(e.target.value) })} className="input-field text-xs" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-charcoal-400">Min Members</label>
              <input type="number" min={1} value={newRule.minMembers} onChange={(e) => setNewRule({ ...newRule, minMembers: Number(e.target.value) })} className="input-field text-xs" />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full !py-2 text-xs"><Plus className="h-3.5 w-3.5" /> Add Discount Rule</button>
        </form>
      </div>
    </div>
  );
};
