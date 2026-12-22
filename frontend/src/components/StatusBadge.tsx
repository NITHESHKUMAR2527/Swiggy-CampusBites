import React from 'react';

const LABELS: Record<string, { label: string; cls: string }> = {
  WAITING_FOR_MEMBERS: { label: 'Waiting for members', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  ORDERING_IN_PROGRESS: { label: 'Ordering in progress', cls: 'bg-brand-50 text-brand-700 border-brand-200' },
  PAYMENT_PENDING: { label: 'Payment pending', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  ORDER_PLACED: { label: 'Order placed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ORDER_CONFIRMED: { label: 'Order confirmed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  RESTAURANT_PREPARING: { label: 'Restaurant preparing', cls: 'bg-brand-50 text-brand-700 border-brand-200' },
  FOOD_PICKED_UP: { label: 'Food picked up', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  ON_THE_WAY: { label: 'On the way', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
  DELIVERED: { label: 'Delivered', cls: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  CANCELLED: { label: 'Cancelled', cls: 'bg-red-50 text-red-700 border-red-200' },
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cfg = LABELS[status] || { label: status.replaceAll('_', ' '), cls: 'bg-gray-100 text-gray-700 border-gray-200' };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
};
