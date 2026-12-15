import { Menu } from 'lucide-react';
import { motion } from 'motion/react';
import { useAppContext } from '../../context/AppContext';
import { cn } from '../../lib/cn';
import type { PageId } from '../../types/lcs';

export interface NavRoute {
  id: PageId;
  code: string;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
}

export const NAV_ROUTES: NavRoute[] = [
  {
    id: 'dashboard',
    code: '01',
    label: 'Overview',
    shortLabel: 'Overview',
    title: 'LCS Social Sequence Analyzer',
    description:
      'Ringkasan sistem analisis pola urutan aktivitas media sosial berbasis Dynamic Programming.',
  },
  {
    id: 'analyzer',
    code: '02',
    label: 'Analyzer',
    shortLabel: 'Analyzer',
    title: 'Sequence Analyzer & Alignment',
    description:
      'Masukkan sequence aktivitas User A dan User B, pilih pendekatan algoritma, serta verifikasi keakuratan LCS.',
  },
  {
    id: 'benchmark',
    code: '03',
    label: 'Benchmark',
    shortLabel: 'Benchmark',
    title: 'Empirical Benchmark Lab',
    description:
      'Pengukuran performa aktual pada berbagai ukuran input dengan warm-up, adaptive batching, dan validasi hasil.',
  },
  {
    id: 'visualizer',
    code: '04',
    label: 'Visualizer',
    shortLabel: 'Visualizer',
    title: 'Algorithm Execution Studio',
    description:
      'Simulasi pengisian tabel DP iteratif, backtracking, serta call stack dan cache memoization rekursif.',
  },
  {
    id: 'analysis',
    code: '05',
    label: 'Analysis',
    shortLabel: 'Analysis',
    title: 'Complexity & Empirical Analysis',
    description:
      'Pembahasan kompleksitas teoritis Big-O yang dipisahkan secara tegas dari interpretasi hasil benchmark aktual.',
  },
  {
    id: 'report',
    code: '06',
    label: 'Case & Report',
    shortLabel: 'Report',
    title: 'SNAP Case Study & Manuscript Builder',
    description:
      'Dokumentasi studi kasus Stanford SNAP ego-Facebook dan penyusunan draf laporan Tugas Besar.',
  },
];

interface HeaderProps {
  onOpenMobile: () => void;
}

export function Header({ onOpenMobile }: HeaderProps) {
  const { activePage, setActivePage, benchmarkSession, sharedSequences } =
    useAppContext();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#111214]/15 bg-[#F4F3EF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-8">
        {/* Editorial Masthead Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobile}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#D4D1C8] bg-white text-[#111214] hover:border-[#111214] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163F9E]/40 lg:hidden"
            aria-label="Buka navigasi"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className="group flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163F9E]/40 rounded-[2px]"
          >
            <span className="flex h-6 items-center border-l-2 border-[#111214] pl-2.5 font-mono text-xs font-semibold tracking-tight text-[#111214]">
              LCS<span className="text-[#163F9E]">.</span>LAB
            </span>
            <span className="hidden h-3.5 w-px bg-[#D4D1C8] sm:inline-block" />
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86] sm:inline">
              AKA · 26/27
            </span>
          </button>
        </div>

        {/* Desktop Numbered Navigation */}
        <nav
          aria-label="Navigasi utama"
          className="hidden h-full items-center gap-1 lg:flex"
        >
          {NAV_ROUTES.map((route) => {
            const isActive = activePage === route.id;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => setActivePage(route.id)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative flex h-full items-center gap-1.5 px-3 text-xs transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#163F9E]/40',
                  isActive
                    ? 'font-semibold text-[#111214]'
                    : 'font-medium text-[#4B505B] hover:text-[#111214]'
                )}
              >
                <span
                  className={cn(
                    'font-mono text-[10px] tabular-nums',
                    isActive ? 'text-[#163F9E]' : 'text-[#888D96]'
                  )}
                >
                  {route.code}
                </span>
                <span>{route.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-2 bottom-0 h-[2px] bg-[#111214]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Monospace Telemetry Readout (No Pill Clutter) */}
        <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] tabular-nums">
          <span className="hidden text-[#4B505B] xl:inline">
            SEQ <strong className="font-semibold text-[#111214]">{sharedSequences.seqA.length}</strong>×
            <strong className="font-semibold text-[#111214]">{sharedSequences.seqB.length}</strong>
          </span>
          <span className="hidden h-3 w-px bg-[#D4D1C8] xl:inline-block" />
          {benchmarkSession ? (
            <span className="flex items-center gap-1.5 text-[#157347]">
              <span className="h-1.5 w-1.5 bg-[#157347]" />
              <span>BENCH: {benchmarkSession.rows.length} N</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[#747A86]">
              <span className="h-1.5 w-1.5 bg-[#A16207]" />
              <span>BENCH: IDLE</span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
