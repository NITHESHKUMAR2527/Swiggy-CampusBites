import React from 'react';
import { UtensilsCrossed } from 'lucide-react';

export const Logo: React.FC<{ dark?: boolean; compact?: boolean }> = ({ dark = false, compact = false }) => (
  <div className="inline-flex items-center gap-2.5 select-none">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-glow">
      <UtensilsCrossed className="h-5 w-5" />
    </div>
    {!compact && (
      <div className="leading-tight">
        <div className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-charcoal-900'}`}>
          Campus<span className="text-brand-500">Bites</span>
        </div>
        <div className={`text-[10px] font-semibold uppercase tracking-wider ${dark ? 'text-white/60' : 'text-charcoal-400'}`}>
          Swiggy Ecosystem Ready
        </div>
      </div>
    )}
  </div>
);
