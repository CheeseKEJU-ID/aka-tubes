import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  helper?: string;
  icon: LucideIcon;
  accent?: 'indigo' | 'cyan' | 'emerald' | 'slate';
}

const ACCENT_ICON_CLASSES = {
  indigo: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
  cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  slate: 'text-slate-300 bg-slate-800/60 border-slate-700/60',
};

export function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  accent = 'indigo',
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-[#242C3D] bg-[#161B26] p-4 transition-colors hover:border-[#323D54]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{label}</p>
          <p className="mt-1.5 truncate text-xl font-semibold tracking-tight text-slate-100 tabular-nums">
            {value}
          </p>
          {helper && (
            <p className="mt-1 truncate text-[11px] text-slate-500">{helper}</p>
          )}
        </div>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${ACCENT_ICON_CLASSES[accent]}`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
