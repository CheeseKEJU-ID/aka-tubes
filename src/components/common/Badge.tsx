import React from 'react';
import { cn } from '../../lib/cn';

type BadgeVariant =
  | 'default'
  | 'indigo'
  | 'cyan'
  | 'emerald'
  | 'amber'
  | 'rose';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-[#EAE8E1] text-[#4B505B] border-[#D4D1C8]',
  indigo: 'bg-[#EEF3FC] text-[#163F9E] border-[#C6D6F5]',
  cyan: 'bg-[#EDF8F6] text-[#0E6B63] border-[#BBE2DC]',
  emerald: 'bg-[#EEF8F2] text-[#157347] border-[#BFE5CD]',
  amber: 'bg-[#FEF9EC] text-[#A16207] border-[#F3DFA6]',
  rose: 'bg-[#FEF2F2] text-[#B91C1C] border-[#F6C8C8]',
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
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] leading-tight',
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
