import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  indexLabel?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon: Icon,
  indexLabel = 'IDLE // NO DATA',
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="border-y border-[#DCDAD3] bg-[#FAF9F6] px-5 py-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="max-w-xl space-y-1.5">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
            {Icon && <Icon className="h-3.5 w-3.5 text-[#4B505B]" />}
            <span>{indexLabel}</span>
          </div>
          <h3 className="font-display text-sm font-bold tracking-[-0.01em] text-[#111214]">
            {title}
          </h3>
          <p className="text-xs leading-relaxed text-[#4B505B]">{description}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
