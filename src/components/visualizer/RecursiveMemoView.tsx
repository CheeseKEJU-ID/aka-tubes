import { ArrowRight, Database, Layers } from 'lucide-react';
import { cn } from '../../lib/cn';
import type { RecursiveStep } from '../../types/lcs';
import { getTokenBadgeStyle } from '../../utils/formatters';
import { Badge } from '../common/Badge';

interface RecursiveMemoViewProps {
  seqA: string[];
  seqB: string[];
  step: RecursiveStep;
}

export function RecursiveMemoView({
  seqA,
  seqB,
  step,
}: RecursiveMemoViewProps) {
  return (
    <div className="space-y-5">
      {/* Explanation & Live Counters Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#DCDAD3] border-t-2 border-t-[#111214] bg-white px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <Badge
            variant={
              step.phase === 'cache_hit'
                ? 'cyan'
                : step.phase === 'done'
                  ? 'emerald'
                  : 'indigo'
            }
          >
            {step.phase === 'call'
              ? 'Call'
              : step.phase === 'base_case'
                ? 'Base Case'
                : step.phase === 'cache_hit'
                  ? 'Cache Hit'
                  : step.phase === 'return'
                    ? 'Simpan & Return'
                    : 'Selesai'}
          </Badge>
          <p className="text-xs font-medium leading-relaxed text-[#111214]">
            {step.eventNote}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] tabular-nums">
          <span className="text-[#4B505B]">
            CALLS <strong className="text-[#111214]">{step.totalCalls}</strong>
          </span>
          <span className="text-[#4B505B]">
            COMPUTED{' '}
            <strong className="text-[#163F9E]">{step.uniqueComputed}</strong>
          </span>
          <span className="text-[#0E6B63]">
            CACHE HITS <strong>{step.cacheHits}</strong>
          </span>
        </div>
      </div>

      {/* Matrix-First Split: Memoization Cache Matrix (7 cols) + Call Stack & Trace (5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Memoization Cache Matrix (Centerpiece) */}
        <div className="min-w-0 border border-[#DCDAD3] bg-white p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between border-b border-[#DCDAD3] pb-2.5">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111214]">
              <Database className="h-3.5 w-3.5 text-[#0E6B63]" />
              Cache Memoization memo[i][j]
            </h4>
            <span className="font-mono text-[11px] text-[#747A86]">
              — = belum dihitung
            </span>
          </div>

          <div className="overflow-auto">
            <table className="mx-auto border-collapse font-mono text-xs tabular-nums">
              <thead>
                <tr>
                  <th className="sticky left-0 top-0 z-20 min-w-[60px] border border-[#D4D1C8] bg-[#EAE8E1] px-2.5 py-2 text-left text-[11px] text-[#4B505B]">
                    memo
                  </th>
                  <th className="sticky top-0 z-10 min-w-[44px] border border-[#D4D1C8] bg-[#EAE8E1] px-2 py-2 text-[#747A86]">
                    ∅
                  </th>
                  {seqB.map((tok, j) => (
                    <th
                      key={`mcol-${j}`}
                      className="sticky top-0 z-10 min-w-[62px] border border-[#D4D1C8] bg-[#EAE8E1] px-2 py-2 text-[#111214]"
                    >
                      <div className="text-[10px] font-normal text-[#747A86]">
                        j={j + 1}
                      </div>
                      <div className="truncate font-semibold">{tok}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {step.memo.map((row, i) => (
                  <tr key={`mrow-${i}`}>
                    <th className="sticky left-0 z-10 border border-[#D4D1C8] bg-[#EAE8E1] px-2.5 py-2 text-left text-[#111214]">
                      <span className="mr-1 text-[10px] font-normal text-[#747A86]">
                        {i}
                      </span>
                      <span className="font-semibold">
                        {i === 0 ? '∅' : seqA[i - 1]}
                      </span>
                    </th>
                    {row.map((val, j) => {
                      const isActive =
                        step.activeI === i &&
                        step.activeJ === j &&
                        step.phase !== 'done';
                      const isHit =
                        step.cacheHitCell?.i === i && step.cacheHitCell?.j === j;
                      const isComputed =
                        step.computedCell?.i === i && step.computedCell?.j === j;

                      let cls =
                        'border border-[#DCDAD3] bg-[#FAF9F6] text-[#9CA3AF]';
                      if (isHit) {
                        cls =
                          'border-[#0E6B63] bg-[#EDF8F6] font-bold text-[#0E6B63] ring-2 ring-inset ring-[#0E6B63]';
                      } else if (isActive) {
                        cls =
                          'border-[#163F9E] bg-[#EEF3FC] font-bold text-[#163F9E] ring-2 ring-inset ring-[#163F9E]';
                      } else if (isComputed) {
                        cls =
                          'border-[#157347] bg-[#EEF8F2] font-bold text-[#157347]';
                      } else if (val !== -1) {
                        cls =
                          'border-[#DCDAD3] bg-white font-medium text-[#111214]';
                      }

                      return (
                        <td
                          key={`mc-${i}-${j}`}
                          className={cn(
                            'px-2.5 py-2 text-center transition-colors duration-150',
                            cls
                          )}
                        >
                          {val === -1 ? '—' : val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {step.phase === 'done' && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#DCDAD3] pt-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#157347]">
                LCS Terkonstruksi:
              </span>
              {step.currentSubsequence.length === 0 ? (
                <span className="font-mono text-xs text-[#4B505B]">(kosong)</span>
              ) : (
                step.currentSubsequence.map((tok, idx) => (
                  <span key={`${tok}-${idx}`} className="inline-flex items-center gap-1">
                    <span
                      className={cn(
                        'rounded-[2px] border px-2 py-0.5 font-mono text-[11px] font-semibold',
                        getTokenBadgeStyle(tok)
                      )}
                    >
                      {tok}
                    </span>
                    {idx < step.currentSubsequence.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-[#157347]/70" />
                    )}
                  </span>
                ))
              )}
            </div>
          )}
        </div>

        {/* Call Stack & Execution Log */}
        <div className="min-w-0 space-y-4 lg:col-span-5">
          <div className="border border-[#DCDAD3] bg-white p-4">
            <div className="mb-2.5 flex items-center justify-between border-b border-[#DCDAD3] pb-2">
              <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111214]">
                <Layers className="h-3.5 w-3.5 text-[#163F9E]" />
                Call Stack Aktif
              </h4>
              <span className="font-mono text-[11px] text-[#4B505B] tabular-nums">
                Depth: {step.callStack.length}
              </span>
            </div>

            {step.callStack.length === 0 ? (
              <p className="border border-dashed border-[#D4D1C8] bg-[#FAF9F6] px-3 py-4 text-center text-xs text-[#747A86]">
                Call stack kosong (seluruh panggilan telah kembali).
              </p>
            ) : (
              <div className="flex max-h-56 flex-col-reverse gap-1.5 overflow-y-auto pr-1">
                {step.callStack.map((frame, idx) => {
                  const isTop = idx === step.callStack.length - 1;
                  return (
                    <div
                      key={frame.id}
                      className={cn(
                        'flex items-center justify-between border px-3 py-1.5 font-mono text-xs',
                        isTop
                          ? 'border-[#163F9E] bg-[#EEF3FC] font-semibold text-[#163F9E]'
                          : 'border-[#DCDAD3] bg-[#FAF9F6] text-[#4B505B]'
                      )}
                    >
                      <span>
                        LCS({frame.i}, {frame.j})
                      </span>
                      <span className="text-[11px]">
                        {frame.tokenA} vs {frame.tokenB}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border border-[#DCDAD3] bg-white p-4">
            <h4 className="mb-2.5 border-b border-[#DCDAD3] pb-2 text-xs font-semibold text-[#111214]">
              Trace Pemanggilan Fungsi (Terbaru)
            </h4>
            <div className="max-h-56 space-y-1 overflow-y-auto pr-1 font-mono text-[11px]">
              {step.recentLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 border border-[#DCDAD3] bg-[#FAF9F6] px-2.5 py-1"
                  style={{ marginLeft: `${Math.min(entry.depth, 6) * 8}px` }}
                >
                  <span
                    className={
                      entry.event === 'cache_hit'
                        ? 'font-medium text-[#0E6B63]'
                        : entry.event === 'return'
                          ? 'font-medium text-[#157347]'
                          : entry.event === 'base_case'
                            ? 'font-medium text-[#A16207]'
                            : 'text-[#4B505B]'
                    }
                  >
                    {entry.note}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
