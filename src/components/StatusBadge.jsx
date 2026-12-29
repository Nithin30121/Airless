import React from 'react';

const VARIANT_STYLES = {
  nominal: {
    pill: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
    dot: 'bg-emerald-400 text-emerald-400 shadow-glow-green',
  },
  warning: {
    pill: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    dot: 'bg-amber-400 text-amber-400 shadow-glow-amber',
  },
  critical: {
    pill: 'border-red-500/45 bg-red-500/12 text-red-300',
    dot: 'bg-red-500 text-red-500 shadow-glow-red',
  },
  info: {
    pill: 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300',
    dot: 'bg-cyan-400 text-cyan-400 shadow-glow-cyan',
  },
  neutral: {
    pill: 'border-slate-600/50 bg-slate-800/60 text-slate-300',
    dot: 'bg-slate-400 text-slate-400',
  },
  violet: {
    pill: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
    dot: 'bg-violet-400 text-violet-400',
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
      ? 'px-2 py-0.5 text-[10px] tracking-[0.12em]'
      : size === 'lg'
      ? 'px-3.5 py-1.5 text-xs tracking-[0.12em]'
      : 'px-2.5 py-1 text-[11px] tracking-[0.1em]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-mono font-semibold uppercase whitespace-nowrap ${sizeClass} ${style.pill} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot} ${pulse ? 'pulse-dot' : ''}`} />
      <span>{label}</span>
    </span>
  );
}
