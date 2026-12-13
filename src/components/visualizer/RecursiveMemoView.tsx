import { ArrowRight, Database, Layers } from 'lucide-react';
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
    <div className="space-y-4">
      {/* Explanation & Counters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#242C3D] bg-[#12161F] p-4">
        <div className="flex items-start gap-3">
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
                  ? 'Cache Hit!'
                  : step.phase === 'return'
                    ? 'Simpan & Return'
                    : 'Selesai'}
          </Badge>
          <p className="text-xs leading-relaxed text-slate-200">{step.eventNote}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums">
          <span className="rounded border border-[#242C3D] bg-[#161B26] px-2.5 py-1 text-slate-300">
            Calls: <strong className="text-white">{step.totalCalls}</strong>
          </span>
          <span className="rounded border border-[#242C3D] bg-[#161B26] px-2.5 py-1 text-slate-300">
            Computed: <strong className="text-indigo-300">{step.uniqueComputed}</strong>
          </span>
          <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-cyan-300">
            Cache Hits: <strong>{step.cacheHits}</strong>
          </span>
        </div>
      </div>

      {/* Main Split: Call Stack + Log on left, Memoization Cache Grid on right */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Call Stack & Trace */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-[#242C3D] bg-[#161B26] p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                <Layers className="h-3.5 w-3.5 text-indigo-400" />
                Call Stack Aktif
              </h4>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                Depth: {step.callStack.length}
              </span>
            </div>

            {step.callStack.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#242C3D] bg-[#0B0D12] px-3 py-4 text-center text-xs text-slate-500">
                Call stack kosong (seluruh panggilan telah kembali).
              </p>
            ) : (
              <div className="flex max-h-56 flex-col-reverse gap-1.5 overflow-y-auto pr-1">
                {step.callStack.map((frame, idx) => {
                  const isTop = idx === step.callStack.length - 1;
                  return (
                    <div
                      key={frame.id}
                      className={`flex items-center justify-between rounded-lg border px-3 py-1.5 font-mono text-xs ${
                        isTop
                          ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-100'
                          : 'border-[#242C3D] bg-[#12161F] text-slate-400'
                      }`}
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

          <div className="rounded-xl border border-[#242C3D] bg-[#161B26] p-4">
            <h4 className="mb-2.5 text-xs font-semibold text-slate-100">
              Riwayat Pemanggilan Fungsi (Terbaru)
            </h4>
            <div className="max-h-56 space-y-1 overflow-y-auto pr-1 font-mono text-[11px]">
              {step.recentLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded border border-[#242C3D]/70 bg-[#0B0D12] px-2.5 py-1"
                  style={{ marginLeft: `${Math.min(entry.depth, 6) * 8}px` }}
                >
                  <span
                    className={
                      entry.event === 'cache_hit'
                        ? 'text-cyan-300'
                        : entry.event === 'return'
                          ? 'text-emerald-300'
                          : entry.event === 'base_case'
                            ? 'text-amber-300'
                            : 'text-slate-300'
                    }
                  >
                    {entry.note}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Memoization Cache Matrix */}
        <div className="rounded-xl border border-[#242C3D] bg-[#161B26] p-4 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
              <Database className="h-3.5 w-3.5 text-cyan-400" />
              Cache Memoization memo[i][j]
            </h4>
            <span className="text-[11px] text-slate-400">
              <code className="text-slate-300">-</code> = belum dihitung
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="border-collapse font-mono text-xs tabular-nums">
              <thead>
                <tr>
                  <th className="min-w-[58px] border border-[#242C3D] bg-[#0B0D12] px-2 py-1.5 text-slate-500">
                    memo
                  </th>
                  <th className="min-w-[40px] border border-[#242C3D] bg-[#0B0D12] px-2 py-1.5 text-slate-500">
                    ∅
                  </th>
                  {seqB.map((tok, j) => (
                    <th
                      key={`mcol-${j}`}
                      className="min-w-[60px] border border-[#242C3D] bg-[#0B0D12] px-2 py-1.5 text-slate-300"
                    >
                      <div className="text-[10px] text-slate-500">j={j + 1}</div>
                      <div className="truncate">{tok}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {step.memo.map((row, i) => (
                  <tr key={`mrow-${i}`}>
                    <th className="border border-[#242C3D] bg-[#0B0D12] px-2 py-1.5 text-left text-slate-300">
                      <span className="text-[10px] text-slate-500 mr-1">{i}</span>
                      {i === 0 ? '∅' : seqA[i - 1]}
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
                        'border border-[#242C3D] bg-[#12161F] text-slate-500';
                      if (isHit) {
                        cls =
                          'border-cyan-400 bg-cyan-500/30 font-bold text-cyan-100 ring-2 ring-inset ring-cyan-400';
                      } else if (isActive) {
                        cls =
                          'border-indigo-400 bg-indigo-500/30 font-bold text-white ring-2 ring-inset ring-indigo-400';
                      } else if (isComputed) {
                        cls =
                          'border-emerald-500/60 bg-emerald-500/20 font-bold text-emerald-200';
                      } else if (val !== -1) {
                        cls =
                          'border-[#242C3D] bg-[#12161F] font-medium text-slate-200';
                      }

                      return (
                        <td
                          key={`mc-${i}-${j}`}
                          className={`px-2 py-1.5 text-center transition-colors ${cls}`}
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
            <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
              <span className="text-xs font-medium text-emerald-200">
                Hasil Rekonstruksi LCS:
              </span>
              {step.currentSubsequence.length === 0 ? (
                <span className="font-mono text-xs text-slate-400">(kosong)</span>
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
                      <ArrowRight className="h-3 w-3 text-slate-500" />
                    )}
                  </span>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
