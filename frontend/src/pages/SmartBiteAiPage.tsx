import React, { useEffect, useState } from 'react';
import { Sparkles, IndianRupee, Plus, Utensils, Info } from 'lucide-react';
import { api, inr } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { VegBadge } from '../components/VegBadge';
import type { AiResponse, GroupOrder } from '../types';

const CUISINES = ['ALL', 'South Indian', 'Biryani', 'Pizza', 'Burgers', 'North Indian', 'Snacks', 'Beverages'];

export const SmartBiteAiPage: React.FC = () => {
  const { activeGroupId } = useAuth();
  const { toast } = useToast();

  const [budget, setBudget] = useState(150);
  const [dietPreference, setDietPreference] = useState('NON_VEG');
  const [cuisine, setCuisine] = useState('South Indian');
  const [mealStyle, setMealStyle] = useState('BALANCED');
  const [result, setResult] = useState<AiResponse | null>(null);
  const [groups, setGroups] = useState<GroupOrder[]>([]);
  const [targetGroupId, setTargetGroupId] = useState<number | null>(activeGroupId);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getGroups().then((g) => {
      const open = g.filter((x) => x.status !== 'ORDER_PLACED' && x.status !== 'DELIVERED');
      setGroups(open);
      if (!targetGroupId && open[0]) setTargetGroupId(open[0].id);
    });
    runSearch();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const runSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const res = await api.getAiRecommendations({ budget, dietPreference, cuisine, mealStyle });
      setResult(res);
    } catch (err: any) {
      toast(err.message || 'SmartBite AI failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const addRecommendedItem = async (menuItemId: number, name: string) => {
    if (!targetGroupId) {
      toast('Create an active group first to add items!', 'info');
      return;
    }
    try {
      await api.addCartItem(targetGroupId, { menuItemId, quantity: 1 });
      toast(`Added ${name} to your active group cart!`);
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="rounded-3xl bg-gradient-to-r from-charcoal-900 via-[#2B2018] to-brand-700 p-6 text-white shadow-soft sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-brand-200">
            <Sparkles className="h-3.5 w-3.5" /> SmartBite AI
          </span>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
            Real Algorithm · Zero Fake AI
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Budget-Smart Food Recommendations</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-white/80">
          Tell SmartBite your individual budget, veg/non-veg choice, and preferred cuisine. It scores every item and builds best-value combos strictly within your ₹ limit.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={runSearch} className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-500">Your Budget (₹)</label>
          <div className="relative">
            <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
            <input
              type="number"
              min={30}
              max={2000}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="input-field pl-9 font-bold"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-500">Diet Preference</label>
          <select value={dietPreference} onChange={(e) => setDietPreference(e.target.value)} className="input-field">
            <option value="ANY">Any (Veg & Non-Veg)</option>
            <option value="VEG">Vegetarian Only</option>
            <option value="NON_VEG">Non-Vegetarian</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-500">Preferred Cuisine</label>
          <select value={cuisine} onChange={(e) => setCuisine(e.target.value)} className="input-field">
            {CUISINES.map((c) => <option key={c} value={c}>{c === 'ALL' ? 'All Cuisines' : c}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-500">Meal Style</label>
          <select value={mealStyle} onChange={(e) => setMealStyle(e.target.value)} className="input-field">
            <option value="BALANCED">Balanced Value</option>
            <option value="SOLO">Filling Solo Meal</option>
            <option value="LIGHT">Light Bite</option>
            <option value="COMBO">Best Combo</option>
          </select>
        </div>
        <div className="flex items-end">
          <button type="submit" disabled={loading} className="btn-primary w-full !py-2.5">
            <Sparkles className="h-4 w-4" /> {loading ? 'Scoring...' : 'Find Best Meals'}
          </button>
        </div>
      </form>

      {result && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="card border-brand-200 bg-brand-50/60 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex-1">
                <div className="text-xs font-bold uppercase tracking-wider text-brand-700">SmartBite Recommendation Summary</div>
                <p className="mt-1 text-sm font-semibold text-charcoal-900">{result.summary}</p>
              </div>
              <span className="rounded-full border border-brand-200 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-charcoal-700">
                {result.engine}
              </span>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-charcoal-500">
              <Info className="h-3.5 w-3.5 shrink-0" /> {result.disclaimer}
            </div>
          </div>

          {/* Best Value Combos */}
          {result.bestCombos.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-extrabold text-charcoal-900">Best-Value Meal Combos Under {inr(result.budget)}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {result.bestCombos.map((c) => (
                  <div key={c.title} className="card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">Combo Match</span>
                        <h3 className="mt-1.5 text-base font-extrabold text-charcoal-900">{c.title}</h3>
                        <p className="text-xs text-charcoal-500">{c.restaurantName}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-extrabold text-brand-600">{inr(c.totalCost)}</div>
                        <div className="text-[11px] font-semibold text-emerald-700">{inr(c.remainingBudget)} spare</div>
                      </div>
                    </div>
                    <p className="mt-2.5 text-xs text-charcoal-600">{c.reason}</p>
                    <p className="mt-1 text-[11px] font-medium text-brand-700">💡 {c.savingsTip}</p>
                    {groups.length > 0 && (
                      <button
                        onClick={async () => {
                          for (const it of c.items) {
                            await addRecommendedItem(it.id, it.name);
                          }
                        }}
                        className="btn-secondary mt-3 w-full !py-2 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Full Combo to Active Group
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Top Single Dishes */}
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-charcoal-900">Top Individual Matches</h2>
              {groups.length > 0 && (
                <select
                  value={targetGroupId || ''}
                  onChange={(e) => setTargetGroupId(Number(e.target.value))}
                  className="rounded-lg border border-[#E2DDD6] bg-white px-3 py-1.5 text-xs font-bold"
                >
                  {groups.map((g) => <option key={g.id} value={g.id}>Add to: {g.groupName}</option>)}
                </select>
              )}
            </div>
            {result.topItems.length === 0 ? (
              <div className="card p-8 text-center text-sm text-charcoal-500">
                No items matched this exact budget & filter. Try bumping the budget to ₹150 or selecting ANY diet.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {result.topItems.map((it) => (
                  <div key={it.id} className="card flex flex-col overflow-hidden">
                    <div className="relative h-36 bg-surface-warm">
                      <img src={it.imageUrl || '/images/hero-feast.jpg'} alt={it.name} className="h-full w-full object-cover" />
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-charcoal-900/85 px-2.5 py-0.5 text-xs font-extrabold text-brand-300">
                        {it.matchScore}% match
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center gap-2">
                        <VegBadge isVeg={it.isVeg} />
                        <h3 className="truncate text-sm font-extrabold text-charcoal-900">{it.name}</h3>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-charcoal-500">
                        <Utensils className="h-3 w-3" /> {it.restaurantName} · {it.category}
                      </div>
                      <p className="mt-2 flex-1 text-xs leading-relaxed text-charcoal-600">{it.reason}</p>
                      <div className="mt-3 flex items-center justify-between border-t border-[#EAE6E0] pt-3">
                        <span className="text-base font-extrabold text-charcoal-900">{inr(it.price)}</span>
                        <button onClick={() => addRecommendedItem(it.id, it.name)} className="btn-primary !px-3 !py-1.5 text-xs">
                          <Plus className="h-3.5 w-3.5" /> Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
