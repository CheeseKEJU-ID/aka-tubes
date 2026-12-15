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

/**
 * Editorial monochrome-first token chips so matched LCS tokens in forest ink green
 * carry immediate visual hierarchy without pastel rainbow clutter.
 */
export function getTokenBadgeStyle(token: string): string {
  switch (token) {
    case 'POST':
      return 'bg-[#F8F7F4] text-[#163F9E] border-[#CBD5E8]';
    case 'LIKE':
      return 'bg-[#F8F7F4] text-[#0E6B63] border-[#C3DEDB]';
    case 'COMMENT':
      return 'bg-[#F8F7F4] text-[#111214] border-[#D0CEC6]';
    case 'SHARE':
      return 'bg-[#F8F7F4] text-[#854D0E] border-[#E3D5B8]';
    case 'FOLLOW':
      return 'bg-[#F8F7F4] text-[#374151] border-[#D0CEC6]';
    case 'REACT':
      return 'bg-[#F8F7F4] text-[#991B1B] border-[#E6CACA]';
    default:
      return 'bg-[#F4F3EF] text-[#374151] border-[#DCDAD3]';
  }
}
