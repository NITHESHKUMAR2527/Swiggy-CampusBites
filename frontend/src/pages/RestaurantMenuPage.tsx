import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Star, Clock, Plus, Search, Leaf, Users } from 'lucide-react';
import { api, inr } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { VegBadge } from '../components/VegBadge';
import type { GroupOrder, MenuItem, Restaurant } from '../types';

export const RestaurantMenuPage: React.FC = () => {
  const { id } = useParams();
  const restId = Number(id);
  const { activeGroupId, setActiveGroupId } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [groups, setGroups] = useState<GroupOrder[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(activeGroupId);
  const [vegOnly, setVegOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [addingId, setAddingId] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      api.getRestaurant(restId),
      api.getMenu(restId),
      api.getGroups(),
    ]).then(([r, m, g]) => {
      setRestaurant(r);
      setMenu(m);
      const openGroups = g.filter((x) => x.status !== 'ORDER_PLACED' && x.status !== 'DELIVERED' && x.status !== 'CANCELLED');
      setGroups(openGroups);
      if (!selectedGroupId && openGroups[0]) {
        setSelectedGroupId(openGroups[0].id);
        setActiveGroupId(openGroups[0].id);
      }
    });
  }, [restId]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = menu.filter((m) => {
    if (vegOnly && !m.isVeg) return false;
    if (query.trim()) {
      const n = query.toLowerCase();
      return m.name.toLowerCase().includes(n) || (m.description || '').toLowerCase().includes(n);
    }
    return true;
  });

  const handleAdd = async (item: MenuItem) => {
    if (!selectedGroupId) {
      toast('Create a group order first to add items!', 'info');
      navigate('/groups/create');
      return;
    }
    setAddingId(item.id);
    try {
      await api.addCartItem(selectedGroupId, { menuItemId: item.id, quantity: 1 });
      toast(`Added ${item.name} (${inr(item.price)}) to group cart!`);
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setAddingId(null);
    }
  };

  if (!restaurant) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;

  return (
    <div className="space-y-6 animate-fade-up">
      <Link to="/restaurants" className="inline-flex items-center gap-1.5 text-sm font-bold text-charcoal-600 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> All Restaurants
      </Link>

      {/* Banner */}
      <div className="card overflow-hidden">
        <div className="grid md:grid-cols-12">
          <div className="h-52 md:col-span-4 md:h-auto">
            <img src={restaurant.imageUrl} alt={restaurant.name} className="h-full w-full object-cover" />
          </div>
          <div className="flex flex-col justify-between p-6 md:col-span-8">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-charcoal-900">{restaurant.name}</h1>
                <span className="badge-demo">Demo Catalog</span>
              </div>
              <p className="mt-1.5 text-sm text-charcoal-500">{restaurant.description}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold text-charcoal-700">
                <span className="inline-flex items-center gap-1"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {restaurant.rating} ({restaurant.reviewCount} reviews)</span>
                <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4 text-brand-500" /> {restaurant.deliveryTimeMins} mins</span>
                <span>{restaurant.priceRange}</span>
                <span>Shared fee: {inr(restaurant.deliveryFee + restaurant.platformFee + restaurant.taxFlat)}</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-surface-warm p-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-charcoal-600">
                <Users className="h-4 w-4 text-brand-500" /> Adding to group:
              </span>
              <select
                value={selectedGroupId || ''}
                onChange={(e) => {
                  const idNum = Number(e.target.value);
                  setSelectedGroupId(idNum);
                  setActiveGroupId(idNum);
                }}
                className="flex-1 rounded-lg border border-[#E2DDD6] bg-white px-3 py-1.5 text-xs font-bold text-charcoal-900"
              >
                {groups.length === 0 ? (
                  <option value="">No active group yet</option>
                ) : (
                  groups.map((g) => (
                    <option key={g.id} value={g.id}>{g.groupName} ({g.inviteCode})</option>
                  ))
                )}
              </select>
              {selectedGroupId && (
                <Link to={`/groups/${selectedGroupId}`} className="btn-dark !px-3.5 !py-1.5 text-xs">
                  Open Cart & Split
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Menu search */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search menu items..." className="input-field pl-10" />
        </div>
        <button
          onClick={() => setVegOnly((v) => !v)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold ${
            vegOnly ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-[#E2DDD6] bg-white text-charcoal-600'
          }`}
        >
          <Leaf className="h-4 w-4" /> Veg Only
        </button>
      </div>

      {/* Menu grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item) => (
          <div key={item.id} className="card flex gap-4 p-4">
            <img src={item.imageUrl} alt={item.name} className="h-24 w-24 shrink-0 rounded-xl object-cover" />
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <VegBadge isVeg={item.isVeg} />
                  <h3 className="truncate text-base font-extrabold text-charcoal-900">{item.name}</h3>
                  {item.isPopular && (
                    <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">POPULAR</span>
                  )}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-charcoal-500">{item.description}</p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-base font-extrabold text-charcoal-900">{inr(item.price)}</span>
                <button disabled={addingId === item.id} onClick={() => handleAdd(item)} className="btn-primary !px-4 !py-1.5 text-xs">
                  <Plus className="h-3.5 w-3.5" /> {addingId === item.id ? 'Adding...' : 'Add to Group'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
