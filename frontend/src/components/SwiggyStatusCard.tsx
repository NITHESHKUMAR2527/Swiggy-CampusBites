import React, { useEffect, useState } from 'react';
import { PlugZap, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';
import { api } from '../api/client';
import type { IntegrationStatus } from '../types';

export const SwiggyStatusCard: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    try {
      setStatus(await api.getIntegrationStatus());
    } catch {
      setStatus(null);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (!status) return null;

  return (
    <div className="card overflow-hidden border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-orange-50/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            status.mcpConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
          }`}>
            {status.mcpConnected ? <PlugZap className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-charcoal-900">Swiggy MCP Integration Status</h3>
              <span className="badge-demo">{status.mcpConnected ? 'LIVE MCP' : 'DEMO / MOCK MODE'}</span>
            </div>
            <p className="mt-0.5 text-xs text-charcoal-500">{status.statusMessage}</p>
          </div>
        </div>
        <button onClick={load} className="btn-secondary !px-3 !py-1.5 text-xs" disabled={refreshing}>
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {!compact && (
        <div className="mt-4 grid gap-3 border-t border-amber-200/60 pt-3.5 sm:grid-cols-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">Adapter & Last Op</div>
            <div className="mt-1 text-xs font-semibold text-charcoal-800">{status.adapterName}</div>
            <div className="mt-0.5 text-xs text-charcoal-500">{status.lastOperation}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">Available Capabilities</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {status.availableCapabilities.map((cap) => (
                <span key={cap} className="inline-flex items-center gap-1 rounded-md border border-[#EAE6E0] bg-white px-2 py-0.5 text-[11px] font-medium text-charcoal-700">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  {cap}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
