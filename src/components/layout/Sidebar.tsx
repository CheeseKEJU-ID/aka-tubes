import {
  Activity,
  BarChart3,
  BookOpen,
  FileText,
  Gauge,
  GitBranch,
  LayoutDashboard,
  X,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import type { PageId } from '../../types/lcs';

interface NavItem {
  id: PageId;
  label: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    subtitle: 'Ringkasan & Status',
    icon: LayoutDashboard,
  },
  {
    id: 'analyzer',
    label: 'Sequence Analyzer',
    subtitle: 'Input & Uji LCS',
    icon: Activity,
  },
  {
    id: 'benchmark',
    label: 'Benchmark & Grafik',
    subtitle: 'Uji Skala & Tabel',
    icon: Gauge,
  },
  {
    id: 'visualizer',
    label: 'Algorithm Visualizer',
    subtitle: 'Tabel DP & Rekursi',
    icon: GitBranch,
  },
  {
    id: 'analysis',
    label: 'Performance Analysis',
    subtitle: 'Teori & Eksperimen',
    icon: BarChart3,
  },
  {
    id: 'report',
    label: 'Case Study & Report',
    subtitle: 'SNAP & Laporan AKA',
    icon: FileText,
  },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { activePage, setActivePage } = useAppContext();

  const handleSelect = (id: PageId) => {
    setActivePage(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#242C3D] bg-[#12161F] transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#242C3D] px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-slate-100">
                LCS Analyzer
              </p>
              <p className="text-[11px] text-slate-500">Tugas Besar AKA 2026/2027</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'border border-indigo-500/30 bg-indigo-500/15 text-indigo-200'
                    : 'border border-transparent text-slate-400 hover:bg-[#161B26] hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-indigo-400' : 'text-slate-500'
                  }`}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium leading-tight">
                    {item.label}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#242C3D] p-4">
          <div className="rounded-lg border border-[#242C3D] bg-[#0B0D12] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Target Kompleksitas</span>
              <span className="font-mono font-medium text-cyan-400">O(n × m)</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
              Bottom-Up DP Iteratif &amp; Top-Down DP Rekursif Memoized.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
