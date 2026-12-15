import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

interface StatCardProps {
  index?: string;
  label: string;
  value: string;
  helper?: string;
  icon?: LucideIcon;
  accent?: 'indigo' | 'cyan' | 'emerald' | 'slate';
  className?: string;
}

const ACCENT_BAR_CLASSES = {
  indigo: 'bg-[#163F9E]',
  cyan: 'bg-[#0E6B63]',
  emerald: 'bg-[#157347]',
  slate: 'bg-[#747A86]',
};

export function StatCard({
  index,
  label,
  value,
  helper,
  accent = 'slate',
  className,
}: StatCardProps) {
  return (
    <div className={cn('py-3 sm:px-5 first:sm:pl-0 last:sm:pr-0', className)}>
      <div className="flex items-center gap-2">
        <span
          className={cn('h-2 w-0.5 shrink-0', ACCENT_BAR_CLASSES[accent])}
          aria-hidden="true"
        />
        <p className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#747A86]">
          {index ? `${index} · ${label}` : label}
        </p>
      </div>
      <p className="mt-1.5 truncate font-display text-xl font-bold tracking-[-0.025em] text-[#111214] tabular-nums">
        {value}
      </p>
      {helper && (
        <p className="mt-0.5 truncate text-xs text-[#4B505B]">{helper}</p>
      )}
    </div>
  );
}
