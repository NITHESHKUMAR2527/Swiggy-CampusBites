import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Clock, Leaf, ArrowRight } from 'lucide-react';
import { api } from '../api/client';
import type { Restaurant } from '../types';

const CATEGORIES = ['All', 'Biryani', 'Pizza', 'Burgers', 'South Indian', 'North Indian', 'Snacks', 'Beverages'];

export const RestaurantsPage: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getRestaurants({ q: query || undefined, category, vegOnly: vegOnly || undefined })
      .then(setRestaurants)
      .finally(() => setLoading(false));
  }, [query, category, vegOnly]);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-charcoal-900">Campus Restaurants</h1>
            <span className="badge-demo">Demo Catalog</span>
          </div>
          <p className="mt-1 text-sm text-charcoal-500">Curated student-friendly restaurants sourced via CampusBites' mock Swiggy adapter.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card space-y-4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search restaurants, biryani, dosa, burgers..."
              className="input-field pl-10"
            />
          </div>
          <button
            onClick={() => setVegOnly((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
              vegOnly ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-[#E2DDD6] bg-white text-charcoal-600 hover:bg-surface-warm'
            }`}
          >
            <Leaf className="h-4 w-4" /> Pure Veg Only
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === cat ? 'bg-brand-500 text-white shadow-sm' : 'bg-surface-warm text-charcoal-600 hover:bg-brand-50 hover:text-brand-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-white" />)}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="card p-10 text-center text-sm text-charcoal-500">
          No demo restaurants matched your filters. Try clearing search or category.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => (
            <Link key={r.id} to={`/restaurants/${r.id}`} className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-soft">
              <div className="relative h-48 overflow-hidden bg-surface-warm">
                <img src={r.imageUrl} alt={r.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                <div className="absolute left-3 top-3 flex gap-1.5">
                  {r.pureVeg && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      <Leaf className="h-3 w-3" /> PURE VEG
                    </span>
                  )}
                  <span className="rounded-full bg-charcoal-900/75 px-2 py-0.5 text-[10px] font-bold uppercase text-white">DEMO</span>
                </div>
                <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-xs font-bold text-charcoal-900 shadow-sm">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {r.rating} ({r.reviewCount})
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-extrabold text-charcoal-900 group-hover:text-brand-600">{r.name}</h2>
                <p className="mt-1 line-clamp-2 text-xs text-charcoal-500">{r.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {r.cuisines.map((c) => (
                    <span key={c} className="rounded-md bg-surface-warm px-2 py-0.5 text-[11px] font-semibold text-charcoal-600">{c}</span>
                  ))}
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-[#EAE6E0] pt-3.5 text-xs font-bold text-charcoal-700 mt-4">
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-brand-500" /> {r.deliveryTimeMins} mins</span>
                  <span>{r.priceRange}</span>
                  <span className="inline-flex items-center gap-1 text-brand-600">Menu <ArrowRight className="h-3.5 w-3.5" /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
