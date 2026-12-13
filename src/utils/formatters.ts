import type { BenchmarkScenario } from '../types/lcs';

/**
 * Formats execution durations in milliseconds cleanly across microsecond-to-second scales.
 */
export function formatMs(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return '—';
  if (ms === 0) return '0.0000 ms';
  if (ms < 0.01) return `${ms.toFixed(5)} ms`;
  if (ms < 1) return `${ms.toFixed(4)} ms`;
  if (ms < 10) return `${ms.toFixed(3)} ms`;
  if (ms < 1000) return `${ms.toFixed(2)} ms`;
  return `${ms.toFixed(1)} ms`;
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return value.toLocaleString('id-ID');
}

export function formatScenarioName(scenario: BenchmarkScenario): string {
  switch (scenario) {
    case 'random':
      return 'Aktivitas Media Sosial Acak (Realistic Mix)';
    case 'identical':
      return 'Identik Penuh (Best Case Rekursif)';
    case 'disjoint':
      return 'Disjoint / Tanpa Kecocokan (Worst Case Rekursif)';
    case 'snap_derived':
      return 'Simulasi Berbasis Topologi SNAP Ego-Network';
  }
}

export function formatTimestamp(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return isoString;
  }
}

export function getTokenBadgeStyle(token: string): string {
  switch (token) {
    case 'POST':
      return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';
    case 'LIKE':
      return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
    case 'COMMENT':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'SHARE':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'FOLLOW':
      return 'bg-violet-500/15 text-violet-300 border-violet-500/30';
    case 'REACT':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    default:
      return 'bg-slate-700/40 text-slate-200 border-slate-600/50';
  }
}
