import React from 'react';

type BadgeVariant =
  | 'default'
  | 'indigo'
  | 'cyan'
  | 'emerald'
  | 'amber'
  | 'rose';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-slate-800/80 text-slate-300 border-slate-700/70',
  indigo: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({
  children,
  variant = 'default',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
