import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, Users, ArrowRight, Receipt, MapPin } from 'lucide-react';
import { api, inr } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import type { GroupOrder } from '../types';

export const JoinGroupPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [groups, setGroups] = useState<GroupOrder[]>([]);
  const [joining, setJoining] = useState(false);
  const { setActiveGroupId } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.getGroups().then(setGroups).catch(() => {});
  }, []);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast('Please enter a valid invite code.', 'error');
      return;
    }
    setJoining(true);
    try {
      const group = await api.joinGroup(code.trim().toUpperCase());
      setActiveGroupId(group.id);
      toast(`Joined "${group.groupName}"!`);
      navigate(`/groups/${group.id}`);
    } catch (err: any) {
      toast(err.message || 'Could not join group', 'error');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-up">
      <div className="card p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <UserPlus className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-charcoal-900">Join a Group Order</h1>
            <p className="text-sm text-charcoal-500">Enter the invitation code shared by your friend (try <code className="rounded bg-brand-50 px-1.5 py-0.5 font-mono font-bold text-brand-700">CB-CSE580</code>).</p>
          </div>
        </div>

        <form onSubmit={handleJoin} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="CB-XXXXXX"
            className="input-field flex-1 font-mono text-lg font-bold uppercase tracking-widest"
          />
          <button type="submit" disabled={joining} className="btn-primary !px-8 !py-3 text-sm">
            {joining ? 'Joining...' : 'Join Group'} <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-extrabold text-charcoal-900">Active Campus Groups</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((g) => (
            <div key={g.id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-charcoal-900">{g.groupName}</h3>
                    <div className="mt-0.5 flex items-center gap-1 text-xs text-charcoal-500">
                      <MapPin className="h-3.5 w-3.5 text-brand-500" /> {g.restaurant.name} · {g.deliveryLocation}
                    </div>
                  </div>
                  <StatusBadge status={g.status} />
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-charcoal-600">
                  <span className="rounded bg-surface-warm px-2 py-0.5 font-mono">{g.inviteCode}</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {g.memberCount}/{g.maxMembers}</span>
                  <span className="inline-flex items-center gap-1"><Receipt className="h-3.5 w-3.5" /> {inr(g.cartSubtotal)}</span>
                </div>
              </div>
              <div className="mt-4 flex justify-end border-t border-[#EAE6E0] pt-3">
                <button
                  onClick={() => {
                    setActiveGroupId(g.id);
                    navigate(`/groups/${g.id}`);
                  }}
                  className="btn-secondary !py-1.5 text-xs"
                >
                  Open Room <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
