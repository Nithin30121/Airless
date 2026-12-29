import React from 'react';

const VARIANT_STYLES = {
  nominal: {
    pill: 'border-emerald-600/35 bg-emerald-50 text-emerald-800',
    dot: 'bg-emerald-600 text-emerald-600',
  },
  warning: {
    pill: 'border-amber-600/35 bg-amber-50 text-amber-800',
    dot: 'bg-amber-600 text-amber-600',
  },
  critical: {
    pill: 'border-red-600/40 bg-red-50 text-red-700',
    dot: 'bg-red-600 text-red-600',
  },
  info: {
    pill: 'border-sky-600/35 bg-sky-50 text-sky-800',
    dot: 'bg-sky-600 text-sky-600',
  },
  neutral: {
    pill: 'border-slate-300 bg-slate-100 text-slate-700',
    dot: 'bg-slate-500 text-slate-500',
  },
  violet: {
    pill: 'border-violet-600/35 bg-violet-50 text-violet-800',
    dot: 'bg-violet-600 text-violet-600',
  },
};

export default function StatusBadge({
  label,
  variant = 'neutral',
  pulse = false,
  size = 'sm',
  className = '',
}) {
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.neutral;
  const sizeClass =
    size === 'xs'
      ? 'px-2.5 py-0.5 text-xs tracking-[0.06em]'
      : size === 'lg'
      ? 'px-4 py-1.5 text-sm tracking-[0.08em]'
      : 'px-3 py-1 text-xs tracking-[0.08em]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-mono font-semibold uppercase whitespace-nowrap ${sizeClass} ${style.pill} ${className}`}
    >
      <span className={`h-2 w-2 rounded-full ${style.dot} ${pulse ? 'pulse-dot' : ''}`} />
      <span>{label}</span>
    </span>
  );
}
