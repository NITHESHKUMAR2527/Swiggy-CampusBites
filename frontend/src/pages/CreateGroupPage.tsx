import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Copy, Check, ArrowRight, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { College, GroupOrder, Restaurant } from '../types';

export const CreateGroupPage: React.FC = () => {
  const { student, setActiveGroupId } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [colleges, setColleges] = useState<College[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [created, setCreated] = useState<GroupOrder | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    groupName: '',
    collegeId: student?.collegeId || 1,
    restaurantId: 1,
    deliveryLocation: 'Main College Gate',
    maxMembers: 10,
    minOrderValue: 500,
    deadlineMinutes: 15,
    appliedCouponCode: 'LUNCH50',
  });

  useEffect(() => {
    Promise.all([api.getColleges(), api.getRestaurants()]).then(([c, r]) => {
      setColleges(c);
      setRestaurants(r);
      const selectedCollege = c.find((x) => x.id === (student?.collegeId || 1)) || c[0];
      if (selectedCollege) {
        setForm((f) => ({
          ...f,
          collegeId: selectedCollege.id,
          deliveryLocation: selectedCollege.deliveryLocations[0] || 'Main College Gate',
        }));
      }
      if (r[0]) setForm((f) => ({ ...f, restaurantId: r[0].id }));
    });
  }, [student]);

  const currentCollege = colleges.find((c) => c.id === form.collegeId);

  const fillDemoPreset = () => {
    const hub = restaurants.find((r) => r.name.includes('Campus Food Hub')) || restaurants[0];
    setForm({
      groupName: 'CSE Lunch Squad',
      collegeId: colleges[0]?.id || 1,
      restaurantId: hub?.id || 1,
      deliveryLocation: 'Main College Gate',
      maxMembers: 10,
      minOrderValue: 500,
      deadlineMinutes: 15,
      appliedCouponCode: 'LUNCH50',
    });
    toast('Loaded the Hackathon Demo Squad preset!', 'info');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.groupName.trim()) {
      toast('Please enter a group name.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const group = await api.createGroup(form);
      setCreated(group);
      setActiveGroupId(group.id);
      toast(`Group "${group.groupName}" created! Code: ${group.inviteCode}`);
    } catch (err: any) {
      toast(err.message || 'Could not create group order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (created) {
    return (
      <div className="mx-auto max-w-2xl animate-fade-up">
        <div className="card p-6 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Check className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-charcoal-900">Your Group Order is Live!</h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Share the invitation code below with your friends at {created.college.name}.
          </p>

          <div className="mt-6 rounded-2xl border border-dashed border-brand-300 bg-brand-50/70 p-6">
            <div className="text-xs font-bold uppercase tracking-widest text-brand-700">Unique Invitation Code</div>
            <div className="mt-2 font-mono text-4xl font-extrabold tracking-widest text-charcoal-900">
              {created.inviteCode}
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button onClick={() => copyText(created.inviteCode)} className="btn-secondary text-xs">
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                Copy Code
              </button>
              <button onClick={() => copyText(created.shareLink)} className="btn-secondary text-xs">
                <Copy className="h-3.5 w-3.5" /> Copy Shareable Link
              </button>
            </div>
            <div className="mt-3 truncate rounded-lg bg-white px-3 py-1.5 font-mono text-xs text-charcoal-500">
              {created.shareLink}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 text-left text-xs sm:grid-cols-4">
            <div className="rounded-xl bg-surface-warm p-3">
              <div className="text-charcoal-400">Group</div>
              <div className="font-bold text-charcoal-900">{created.groupName}</div>
            </div>
            <div className="rounded-xl bg-surface-warm p-3">
              <div className="text-charcoal-400">Restaurant</div>
              <div className="font-bold text-charcoal-900">{created.restaurant.name}</div>
            </div>
            <div className="rounded-xl bg-surface-warm p-3">
              <div className="text-charcoal-400">Drop Point</div>
              <div className="font-bold text-charcoal-900">{created.deliveryLocation}</div>
            </div>
            <div className="rounded-xl bg-surface-warm p-3">
              <div className="text-charcoal-400">Max / Min</div>
              <div className="font-bold text-charcoal-900">{created.maxMembers} / ₹{created.minOrderValue}</div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button onClick={() => navigate(`/groups/${created.id}`)} className="btn-primary !px-6 !py-3">
              Open Group Room <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={async () => {
                try {
                  await api.addDemoFriends(created.id, true);
                  toast('Added 4 demo friends + Campus Food Hub demo items!');
                  navigate(`/groups/${created.id}`);
                } catch (e: any) {
                  toast(e.message, 'error');
                }
              }}
              className="btn-dark !px-5 !py-3"
            >
              <Sparkles className="h-4 w-4 text-brand-400" /> Auto-Populate 4 Demo Friends
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900">Create Group Order</h1>
          <p className="text-sm text-charcoal-500">Set up a shared campus food cart and invite your squad.</p>
        </div>
        <button onClick={fillDemoPreset} className="btn-secondary text-xs">
          <Sparkles className="h-3.5 w-3.5 text-brand-500" /> Fill CSE Lunch Squad Preset
        </button>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5 p-6 sm:p-8">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Group Name</label>
          <input
            required
            value={form.groupName}
            onChange={(e) => setForm({ ...form, groupName: e.target.value })}
            placeholder="e.g., CSE Lunch Squad"
            className="input-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">College</label>
            <select
              value={form.collegeId}
              onChange={(e) => {
                const id = Number(e.target.value);
                const col = colleges.find((c) => c.id === id);
                setForm({ ...form, collegeId: id, deliveryLocation: col?.deliveryLocations[0] || 'Main College Gate' });
              }}
              className="input-field"
            >
              {colleges.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Campus Delivery Location</label>
            <select
              value={form.deliveryLocation}
              onChange={(e) => setForm({ ...form, deliveryLocation: e.target.value })}
              className="input-field"
            >
              {(currentCollege?.deliveryLocations || ['Main College Gate']).map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Restaurant (Demo Catalog)</label>
          <select
            value={form.restaurantId}
            onChange={(e) => setForm({ ...form, restaurantId: Number(e.target.value) })}
            className="input-field"
          >
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} · ★{r.rating} · {r.deliveryTimeMins} mins · {r.priceRange}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Max Members</label>
            <input
              type="number"
              min={2}
              max={50}
              value={form.maxMembers}
              onChange={(e) => setForm({ ...form, maxMembers: Number(e.target.value) })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Min Group Value (₹)</label>
            <input
              type="number"
              min={100}
              step={50}
              value={form.minOrderValue}
              onChange={(e) => setForm({ ...form, minOrderValue: Number(e.target.value) })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Deadline (Minutes)</label>
            <input
              type="number"
              min={5}
              max={180}
              value={form.deadlineMinutes}
              onChange={(e) => setForm({ ...form, deadlineMinutes: Number(e.target.value) })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Optional Demo Coupon</label>
          <select
            value={form.appliedCouponCode}
            onChange={(e) => setForm({ ...form, appliedCouponCode: e.target.value })}
            className="input-field"
          >
            <option value="">Auto-apply best tier discount</option>
            <option value="LUNCH50">LUNCH50 — Flat ₹50 off (5+ members & ₹500+ order)</option>
          </select>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full !py-3 text-base">
          <Users className="h-5 w-5" />
          {submitting ? 'Creating Group...' : 'Create Group & Generate Invite Code'}
        </button>
      </form>
    </div>
  );
};
