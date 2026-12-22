import React from 'react';

export const VegBadge: React.FC<{ isVeg: boolean; showLabel?: boolean }> = ({ isVeg, showLabel = false }) => (
  <span className="inline-flex items-center gap-1.5" title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}>
    <span
      className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border-[1.5px] ${
        isVeg ? 'border-emerald-600' : 'border-red-600'
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-red-600'}`} />
    </span>
    {showLabel && (
      <span className={`text-xs font-medium ${isVeg ? 'text-emerald-700' : 'text-red-700'}`}>
        {isVeg ? 'Veg' : 'Non-Veg'}
      </span>
    )}
  </span>
);
