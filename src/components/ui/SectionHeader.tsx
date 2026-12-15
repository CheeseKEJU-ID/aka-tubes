import React from 'react';
import { cn } from '../../lib/cn';

interface SectionHeaderProps {
  index?: string;
  title: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  strongRule?: boolean;
}

export function SectionHeader({
  index,
  title,
  description,
  badge,
  actions,
  className,
  strongRule = false,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-end justify-between gap-3 pb-3.5',
        strongRule
          ? 'border-t-2 border-[#111214] pt-4 border-b border-b-[#DCDAD3]'
          : 'border-b border-[#DCDAD3]',
        className
      )}
    >
      <div className="min-w-0 space-y-1">
        {index && (
          <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#747A86]">
            {index}
          </span>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-display text-base font-bold tracking-[-0.02em] text-[#111214]">
            {title}
          </h2>
          {badge}
        </div>
        {description && (
          <p className="max-w-2xl text-xs leading-relaxed text-[#4B505B]">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
