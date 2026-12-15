import { useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppContext } from '../../context/AppContext';
import { cn } from '../../lib/cn';
import type { PageId } from '../../types/lcs';
import { NAV_ROUTES } from './Header';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { activePage, setActivePage, sharedSequences } = useAppContext();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  const handleSelect = (id: PageId) => {
    setActivePage(id);
    onCloseMobile();
  };

  return (
    <AnimatePresence>
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-[#111214]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: -290 }}
            animate={{ x: 0 }}
            exit={{ x: -290 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Navigasi seluler"
            className="fixed inset-y-0 left-0 flex w-72 flex-col border-r border-[#DCDAD3] bg-[#F4F3EF]"
          >
            <div className="flex h-14 items-center justify-between border-b border-[#111214]/15 px-4">
              <div className="border-l-2 border-[#111214] pl-2.5">
                <p className="font-mono text-xs font-semibold text-[#111214]">
                  LCS<span className="text-[#163F9E]">.</span>LAB
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                  Tugas Besar AKA
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-[3px] border border-[#D4D1C8] bg-white p-1.5 text-[#4B505B] hover:border-[#111214] hover:text-[#111214]"
                aria-label="Tutup menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex-1 divide-y divide-[#DCDAD3] overflow-y-auto px-4 py-2">
              {NAV_ROUTES.map((route) => {
                const isActive = activePage === route.id;
                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => handleSelect(route.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'flex w-full items-start gap-3 py-3 text-left transition-colors',
                      isActive
                        ? 'text-[#111214]'
                        : 'text-[#4B505B] hover:text-[#111214]'
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 font-mono text-[11px] font-semibold tabular-nums',
                        isActive ? 'text-[#163F9E]' : 'text-[#888D96]'
                      )}
                    >
                      {route.code}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          'text-xs',
                          isActive ? 'font-bold text-[#111214]' : 'font-medium'
                        )}
                      >
                        {route.label}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[#747A86]">
                        {route.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-[#DCDAD3] bg-[#EAE8E1] px-4 py-3 font-mono text-[11px] text-[#4B505B]">
              <div className="flex items-center justify-between">
                <span>ACTIVE SEQ</span>
                <span className="font-semibold text-[#111214]">
                  {sharedSequences.seqA.length} × {sharedSequences.seqB.length}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span>BOUND</span>
                <span className="font-semibold text-[#163F9E]">O(n × m)</span>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
