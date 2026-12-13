import { ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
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

  return (
    <div className="space-y-4">
      {/* Step explanation banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#242C3D] bg-[#12161F] p-4">
        <div className="flex items-start gap-3">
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
          <p className="text-xs leading-relaxed text-slate-200">{step.explanation}</p>
        </div>

        {step.direction && step.direction !== 'none' && (
          <span className="inline-flex items-center gap-1 rounded border border-[#242C3D] bg-[#161B26] px-2.5 py-1 font-mono text-[11px] text-cyan-300">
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

      {/* DP Matrix */}
      <div className="overflow-x-auto rounded-xl border border-[#242C3D] bg-[#161B26] p-4">
        <table className="border-collapse font-mono text-xs tabular-nums">
          <thead>
            <tr>
              <th className="min-w-[64px] border border-[#242C3D] bg-[#0B0D12] px-2.5 py-2 text-slate-500">
                DP[i][j]
              </th>
              <th className="min-w-[44px] border border-[#242C3D] bg-[#0B0D12] px-2.5 py-2 text-slate-500">
                ∅ (0)
              </th>
              {seqB.map((tok, j) => {
                const isColActive = step.j === j + 1 && step.phase !== 'init';
                return (
                  <th
                    key={`col-${j}`}
                    className={`min-w-[68px] border border-[#242C3D] px-2 py-2 text-center transition-colors ${
                      isColActive
                        ? 'bg-cyan-500/20 text-cyan-200'
                        : 'bg-[#0B0D12] text-slate-300'
                    }`}
                  >
                    <div className="text-[10px] text-slate-500">j={j + 1}</div>
                    <div className="truncate">{tok}</div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {step.dp.map((row, i) => {
              const isRowActive = step.i === i && step.phase !== 'init';
              return (
                <tr key={`row-${i}`}>
                  <th
                    className={`border border-[#242C3D] px-2.5 py-2 text-left transition-colors ${
                      isRowActive
                        ? 'bg-indigo-500/20 text-indigo-200'
                        : 'bg-[#0B0D12] text-slate-300'
                    }`}
                  >
                    <div className="text-[10px] text-slate-500">i={i}</div>
                    <div>{i === 0 ? '∅' : seqA[i - 1]}</div>
                  </th>
                  {row.map((val, j) => {
                    const key = `${i}-${j}`;
                    const isActiveCell =
                      step.i === i && step.j === j && step.phase !== 'done';
                    const compareRole = compareMap.get(key);
                    const backtrackMatched = backtrackMap.get(key);

                    let cellClasses =
                      'border border-[#242C3D] bg-[#12161F] text-slate-300';
                    if (isActiveCell) {
                      cellClasses =
                        'border-indigo-400 bg-indigo-500/30 font-bold text-white ring-2 ring-inset ring-indigo-400';
                    } else if (backtrackMatched === true) {
                      cellClasses =
                        'border-emerald-500/60 bg-emerald-500/25 font-bold text-emerald-200';
                    } else if (backtrackMatched === false) {
                      cellClasses =
                        'border-cyan-500/40 bg-cyan-500/15 font-medium text-cyan-200';
                    } else if (compareRole) {
                      cellClasses =
                        'border-amber-500/50 bg-amber-500/15 font-semibold text-amber-200';
                    } else if (i === 0 || j === 0) {
                      cellClasses =
                        'border border-[#242C3D] bg-[#0B0D12]/60 text-slate-500';
                    }

                    return (
                      <td
                        key={key}
                        className={`px-2.5 py-2 text-center transition-colors ${cellClasses}`}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legend + Current Subsequence */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#242C3D] bg-[#161B26] px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-indigo-400 bg-indigo-500/30" />
            Sel Aktif
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-amber-500/50 bg-amber-500/15" />
            Sel Referensi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-emerald-500/60 bg-emerald-500/25" />
            Jalur Backtrack Cocok
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-cyan-500/40 bg-cyan-500/15" />
            Jalur Backtrack Lewat
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-400">Subsequence Terkumpul:</span>
          {step.currentSubsequence.length === 0 ? (
            <span className="font-mono text-xs text-slate-500">(belum ada)</span>
          ) : (
            step.currentSubsequence.map((tok, idx) => (
              <span key={`${tok}-${idx}`} className="inline-flex items-center gap-1">
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${getTokenBadgeStyle(
                    tok
                  )}`}
                >
                  {tok}
                </span>
                {idx < step.currentSubsequence.length - 1 && (
                  <ArrowRight className="h-3 w-3 text-slate-600" />
                )}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
