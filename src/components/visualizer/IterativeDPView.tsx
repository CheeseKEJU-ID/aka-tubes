import { ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { cn } from '../../lib/cn';
import type { IterativeStep } from '../../types/lcs';
import { getTokenBadgeStyle } from '../../utils/formatters';
import { Badge } from '../common/Badge';

interface IterativeDPViewProps {
  seqA: string[];
  seqB: string[];
  step: IterativeStep;
}

export function IterativeDPView({ seqA, seqB, step }: IterativeDPViewProps) {
  const backtrackMap = new Map<string, boolean>();
  for (const b of step.backtrackPath) {
    backtrackMap.set(`${b.i}-${b.j}`, b.matched);
  }

  const compareMap = new Map<string, 'diag' | 'up' | 'left'>();
  for (const c of step.compareFrom ?? []) {
    compareMap.set(`${c.i}-${c.j}`, c.role);
  }

  const hasActiveTokens =
    step.phase !== 'init' &&
    step.phase !== 'done' &&
    step.i >= 1 &&
    step.j >= 1 &&
    step.i <= seqA.length &&
    step.j <= seqB.length;

  const activeTokenA = hasActiveTokens ? seqA[step.i - 1] : null;
  const activeTokenB = hasActiveTokens ? seqB[step.j - 1] : null;
  const tokensEqual =
    activeTokenA !== null && activeTokenB !== null && activeTokenA === activeTokenB;

  return (
    <div className="border border-[#DCDAD3] border-t-2 border-t-[#111214] bg-white">
      {/* Step Narrative Header Attached to Matrix */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCDAD3] bg-[#FAF9F6] px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <Badge
            variant={
              step.phase === 'done'
                ? 'emerald'
                : step.phase === 'backtrack'
                  ? 'cyan'
                  : 'indigo'
            }
          >
            {step.phase === 'init'
              ? 'Inisialisasi'
              : step.phase === 'fill'
                ? 'Pengisian DP'
                : step.phase === 'backtrack'
                  ? 'Backtracking'
                  : 'Selesai'}
          </Badge>
          <p className="text-xs font-medium leading-relaxed text-[#111214]">
            {step.explanation}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasActiveTokens && (
            <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#DCDAD3] bg-white px-2.5 py-1 font-mono text-[11px]">
              <span className="font-semibold text-[#163F9E]">{activeTokenA}</span>
              <span className={tokensEqual ? 'font-bold text-[#157347]' : 'text-[#747A86]'}>
                {tokensEqual ? '==' : '!='}
              </span>
              <span className="font-semibold text-[#0E6B63]">{activeTokenB}</span>
            </span>
          )}

          {step.direction && step.direction !== 'none' && (
            <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#BBE2DC] bg-[#EDF8F6] px-2.5 py-1 font-mono text-[11px] font-medium text-[#0E6B63]">
              {step.direction === 'diag' && (
                <>
                  <ArrowDownLeft className="h-3.5 w-3.5 rotate-180" />
                  Diagonal (+1)
                </>
              )}
              {step.direction === 'up' && (
                <>
                  <ArrowUp className="h-3.5 w-3.5" />
                  Dari Atas
                </>
              )}
              {step.direction === 'left' && (
                <>
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Dari Kiri
                </>
              )}
            </span>
          )}
        </div>
      </div>

      {/* Centerpiece DP Matrix */}
      <div className="overflow-auto p-5">
        <table className="mx-auto border-collapse font-mono text-xs tabular-nums">
          <thead>
            <tr>
              <th className="sticky left-0 top-0 z-20 min-w-[72px] border border-[#D4D1C8] bg-[#EAE8E1] px-3 py-2.5 text-left text-[11px] font-semibold text-[#4B505B]">
                DP[i][j]
              </th>
              <th className="sticky top-0 z-10 min-w-[52px] border border-[#D4D1C8] bg-[#EAE8E1] px-3 py-2.5 text-center text-[11px] font-medium text-[#747A86]">
                <div>j=0</div>
                <div>∅</div>
              </th>
              {seqB.map((tok, j) => {
                const isColActive =
                  step.j === j + 1 && step.phase !== 'init' && step.phase !== 'done';
                return (
                  <th
                    key={`col-${j}`}
                    className={cn(
                      'sticky top-0 z-10 min-w-[72px] border border-[#D4D1C8] px-2.5 py-2.5 text-center transition-colors',
                      isColActive
                        ? 'bg-[#EDF8F6] text-[#0E6B63]'
                        : 'bg-[#EAE8E1] text-[#111214]'
                    )}
                  >
                    <div className="text-[10px] font-normal text-[#747A86]">
                      j={j + 1}
                    </div>
                    <div className="truncate font-semibold">{tok}</div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {step.dp.map((row, i) => {
              const isRowActive =
                step.i === i && step.phase !== 'init' && step.phase !== 'done';
              return (
                <tr key={`row-${i}`}>
                  <th
                    className={cn(
                      'sticky left-0 z-10 border border-[#D4D1C8] px-3 py-2.5 text-left transition-colors',
                      isRowActive
                        ? 'bg-[#EEF3FC] text-[#163F9E]'
                        : 'bg-[#EAE8E1] text-[#111214]'
                    )}
                  >
                    <div className="text-[10px] font-normal text-[#747A86]">
                      i={i}
                    </div>
                    <div className="font-semibold">
                      {i === 0 ? '∅' : seqA[i - 1]}
                    </div>
                  </th>
                  {row.map((val, j) => {
                    const key = `${i}-${j}`;
                    const isActiveCell =
                      step.i === i && step.j === j && step.phase !== 'done';
                    const compareRole = compareMap.get(key);
                    const backtrackMatched = backtrackMap.get(key);

                    let cellClasses = 'border border-[#DCDAD3] bg-white text-[#4B505B]';
                    if (isActiveCell) {
                      cellClasses =
                        'border-[#163F9E] bg-[#EEF3FC] font-bold text-[#163F9E] ring-2 ring-inset ring-[#163F9E]';
                    } else if (backtrackMatched === true) {
                      cellClasses =
                        'border-[#157347] bg-[#EEF8F2] font-bold text-[#157347]';
                    } else if (backtrackMatched === false) {
                      cellClasses =
                        'border-[#BBE2DC] bg-[#EDF8F6] font-medium text-[#0E6B63]';
                    } else if (compareRole) {
                      cellClasses =
                        'border-[#D97706] bg-[#FEF9EC] font-semibold text-[#A16207]';
                    } else if (i === 0 || j === 0) {
                      cellClasses =
                        'border border-[#DCDAD3] bg-[#FAF9F6] text-[#747A86]';
                    }

                    const roleIndicator =
                      compareRole === 'diag'
                        ? '↖'
                        : compareRole === 'up'
                          ? '↑'
                          : compareRole === 'left'
                            ? '←'
                            : null;

                    return (
                      <td
                        key={key}
                        className={cn(
                          'relative px-3 py-2.5 text-center transition-colors duration-150',
                          cellClasses
                        )}
                      >
                        <span>{val}</span>
                        {roleIndicator && (
                          <span className="ml-1 text-[10px] opacity-80">
                            {roleIndicator}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Anchored Footer: Legend + Reconstructed Subsequence */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DCDAD3] bg-[#FAF9F6] px-5 py-3">
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#4B505B]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 border-2 border-[#163F9E] bg-[#EEF3FC]" />
            Sel Aktif
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 border border-[#D97706] bg-[#FEF9EC]" />
            Sel Referensi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 border border-[#157347] bg-[#EEF8F2]" />
            Backtrack Cocok
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 border border-[#BBE2DC] bg-[#EDF8F6]" />
            Backtrack Lewat
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
            Subsequence:
          </span>
          {step.currentSubsequence.length === 0 ? (
            <span className="font-mono text-xs text-[#747A86]">(belum ada)</span>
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
                  <ArrowRight className="h-3 w-3 text-[#888D96]" />
                )}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
