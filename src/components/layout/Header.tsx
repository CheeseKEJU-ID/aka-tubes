import { Menu } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import type { PageId } from '../../types/lcs';
import { Badge } from '../common/Badge';

const PAGE_META: Record<PageId, { title: string; description: string }> = {
  dashboard: {
    title: 'LCS Social Sequence Analyzer',
    description:
      'Ringkasan sistem analisis pola urutan aktivitas media sosial berbasis Dynamic Programming.',
  },
  analyzer: {
    title: 'Sequence Analyzer & Algorithm Selection',
    description:
      'Masukkan sequence aktivitas User A dan User B, pilih algoritma, serta verifikasi keakuratan LCS.',
  },
  benchmark: {
    title: 'Benchmark Testing & Running Time Chart',
    description:
      'Pengukuran performa aktual pada berbagai ukuran input dengan warm-up dan validasi hasil.',
  },
  visualizer: {
    title: 'Algorithm Step-by-Step Visualizer',
    description:
      'Simulasi pengisian tabel DP iteratif, backtracking, serta call stack dan cache memoization rekursif.',
  },
  analysis: {
    title: 'Performance Analysis',
    description:
      'Pembahasan kompleksitas teoritis Big-O yang dipisahkan dari interpretasi hasil benchmark aktual.',
  },
  report: {
    title: 'Social Media Case Study & Report Builder',
    description:
      'Dokumentasi studi kasus Stanford SNAP ego-Facebook dan penyusunan draf laporan Tugas Besar.',
  },
};

interface HeaderProps {
  onOpenMobile: () => void;
}

export function Header({ onOpenMobile }: HeaderProps) {
  const { activePage, benchmarkSession } = useAppContext();
  const meta = PAGE_META[activePage];

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#242C3D] bg-[#12161F]/80 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg border border-[#242C3D] bg-[#161B26] p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
          aria-label="Buka navigasi"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-slate-100 sm:text-base">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-400 sm:block">
            {meta.description}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {benchmarkSession ? (
          <Badge variant="emerald">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {benchmarkSession.rows.length} Ukuran Teruji
          </Badge>
        ) : (
          <Badge variant="default">Benchmark Belum Dijalankan</Badge>
        )}
      </div>
    </header>
  );
}
