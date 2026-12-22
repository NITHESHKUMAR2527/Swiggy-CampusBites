import React, { useEffect, useState } from 'react';
import { Gift, Award, Copy, Check, Wallet, Tag, Sparkles } from 'lucide-react';
import { api, inr } from '../api/client';
import { useToast } from '../context/ToastContext';
import type { RewardsSummary } from '../types';

export const RewardsPage: React.FC = () => {
  const [data, setData] = useState<RewardsSummary | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    api.getRewards().then(setData).catch(() => {});
  }, []);

  if (!data) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;

  const copyRef = () => {
    navigator.clipboard.writeText(data.referralCode);
    setCopied(true);
    toast(`Referral code ${data.referralCode} copied!`);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900">CampusBites Rewards</h1>
          <p className="text-sm text-charcoal-500">Track points, group achievements, referral perks, and money saved.</p>
        </div>
        <span className="badge-demo">Simulated Demo Rewards</span>
      </div>

      {/* Hero Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card bg-gradient-to-br from-brand-500 to-brand-600 p-6 text-white">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-white/80"><Gift className="h-4 w-4" /> Points Balance</div>
          <div className="mt-2 text-4xl font-extrabold">{data.totalPoints}</div>
          <div className="mt-1 text-xs text-white/80">Simulated CampusBites pts</div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-charcoal-400"><Wallet className="h-4 w-4 text-emerald-600" /> Total Money Saved</div>
          <div className="mt-2 text-4xl font-extrabold text-charcoal-900">{inr(data.totalMoneySaved)}</div>
          <div className="mt-1 text-xs text-emerald-700">Across {data.completedGroupOrders} group order(s)</div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-charcoal-400"><Sparkles className="h-4 w-4 text-brand-500" /> Invite & Earn</div>
          <div className="mt-2 flex items-center justify-between rounded-xl border border-dashed border-brand-300 bg-brand-50 px-3 py-2">
            <span className="font-mono text-lg font-extrabold text-brand-700">{data.referralCode}</span>
            <button onClick={copyRef} className="rounded-lg bg-white p-1.5 text-brand-600 shadow-sm" aria-label="Copy referral code">
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
          <div className="mt-1.5 text-xs text-charcoal-500">Share with friends for +30 simulated pts</div>
        </div>
      </div>

      {/* Achievements */}
      <section className="card p-6">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-charcoal-900">
          <Award className="h-5 w-5 text-brand-500" /> Group Ordering Achievements
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {data.achievements.map((a) => (
            <div
              key={a.code}
              className={`rounded-2xl border p-4 transition ${
                a.unlocked
                  ? 'border-emerald-200 bg-emerald-50/50'
                  : 'border-[#EAE6E0] bg-surface-warm/60 opacity-80'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  a.unlocked ? 'bg-emerald-600 text-white' : 'bg-charcoal-200 bg-gray-200 text-charcoal-500'
                }`}>
                  {a.unlocked ? 'Unlocked' : 'Locked'}
                </span>
                <span className="text-sm font-extrabold text-brand-600">+{a.points} pts</span>
              </div>
              <h3 className="mt-3 text-sm font-extrabold text-charcoal-900">{a.title}</h3>
              <p className="mt-1 text-xs text-charcoal-500">{a.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Offers + Ledger */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-charcoal-900">
            <Tag className="h-4 w-4 text-brand-500" /> Active Demo Student Offers
          </h2>
          <div className="mt-4 space-y-3">
            {data.studentOffers.map((o) => (
              <div key={o.id} className="rounded-xl border border-dashed border-brand-300 bg-brand-50/40 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-charcoal-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white">{o.code}</span>
                  <span className="text-sm font-extrabold text-brand-700">₹{o.discountAmount} OFF</span>
                </div>
                <div className="mt-1.5 text-xs font-bold text-charcoal-900">{o.title}</div>
                <div className="mt-0.5 text-[11px] text-charcoal-500">{o.description}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden lg:col-span-7">
          <div className="border-b border-[#EAE6E0] px-6 py-4">
            <h2 className="text-base font-extrabold text-charcoal-900">Points History Ledger</h2>
          </div>
          {data.history.length === 0 ? (
            <div className="p-8 text-center text-sm text-charcoal-500">Complete a group order to start earning reward points.</div>
          ) : (
            <div className="divide-y divide-[#EAE6E0]">
              {data.history.map((h) => (
                <div key={h.id} className="flex items-center justify-between gap-3 px-6 py-3.5">
                  <div>
                    <div className="text-sm font-bold text-charcoal-900">{h.title}</div>
                    <div className="text-xs text-charcoal-500">{h.description}</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
                    +{h.points} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
