import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  ShieldAlert,
} from 'lucide-react';
import type { FullAnalysisRecord, LCSResult } from '../../types/lcs';
import {
  formatMs,
  formatNumber,
  getTokenBadgeStyle,
} from '../../utils/formatters';
import { Badge } from '../common/Badge';

interface LCSResultPanelProps {
  record: FullAnalysisRecord;
  onSendToVisualizer: () => void;
}

function SequenceStrip({
  label,
  tokens,
  matchedIndices,
}: {
  label: string;
  tokens: string[];
  matchedIndices: number[];
}) {
  const matchedSet = new Set(matchedIndices);
  const displayLimit = 60;
  const visibleTokens = tokens.slice(0, displayLimit);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-300">{label}</span>
        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
          {tokens.length} elemen • {matchedIndices.length} cocok dalam LCS
        </span>
      </div>
      {tokens.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#242C3D] bg-[#0B0D12] px-3 py-2 text-xs italic text-slate-500">
          (Sequence kosong — n = 0)
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5 rounded-lg border border-[#242C3D] bg-[#0B0D12] p-2.5">
          {visibleTokens.map((tok, idx) => {
            const isMatched = matchedSet.has(idx);
            return (
              <span
                key={`${tok}-${idx}`}
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                  isMatched
                    ? 'border-emerald-500/60 bg-emerald-500/20 font-semibold text-emerald-200'
                    : `${getTokenBadgeStyle(tok)} opacity-55`
                }`}
              >
                <span className="text-[9px] text-slate-400">{idx + 1}</span>
                {tok}
              </span>
            );
          })}
          {tokens.length > displayLimit && (
            <span className="px-2 py-0.5 text-[11px] text-slate-500">
              +{tokens.length - displayLimit} token lainnya...
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function AlgorithmMetricsCard({
  title,
  result,
  accent,
}: {
  title: string;
  result: LCSResult;
  accent: 'indigo' | 'cyan' | 'amber';
}) {
  const borderAccent =
    accent === 'indigo'
      ? 'border-indigo-500/30'
      : accent === 'cyan'
        ? 'border-cyan-500/30'
        : 'border-amber-500/30';

  return (
    <div className={`rounded-xl border ${borderAccent} bg-[#12161F] p-4`}>
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold text-slate-100">{title}</h4>
        <Badge variant={accent === 'indigo' ? 'indigo' : accent === 'cyan' ? 'cyan' : 'amber'}>
          {result.timeComplexity}
        </Badge>
      </div>

      {result.error ? (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{result.error}</p>
        </div>
      ) : (
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
          <div>
            <dt className="text-[11px] text-slate-500">Waktu Eksekusi</dt>
            <dd className="font-mono font-semibold text-slate-100 tabular-nums">
              {formatMs(result.executionTimeMs)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500">Panjang LCS</dt>
            <dd className="font-mono font-semibold text-emerald-300 tabular-nums">
              {result.length}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500">Kompleksitas Ruang</dt>
            <dd className="font-mono text-slate-300">{result.spaceComplexity}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500">Subproblem Dihitung</dt>
            <dd className="font-mono text-slate-300 tabular-nums">
              {formatNumber(result.stats.subproblemsComputed)}
            </dd>
          </div>
          {result.algorithm !== 'iterative' && (
            <>
              <div>
                <dt className="text-[11px] text-slate-500">Total Panggilan Rekursif</dt>
                <dd className="font-mono text-slate-300 tabular-nums">
                  {formatNumber(result.stats.recursiveCalls)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-slate-500">Memo Cache Hits</dt>
                <dd className="font-mono text-cyan-300 tabular-nums">
                  {formatNumber(result.stats.cacheHits)}
                </dd>
              </div>
            </>
          )}
        </dl>
      )}
    </div>
  );
}

export function LCSResultPanel({
  record,
  onSendToVisualizer,
}: LCSResultPanelProps) {
  const primaryResult = record.iterativeResult ?? record.recursiveResult;
  if (!primaryResult) return null;

  const isOverallValid = record.validation
    ? record.validation.overallValid
    : record.singleValidation?.isValid ?? false;

  const similarityPct =
    record.seqA.length + record.seqB.length > 0
      ? ((2 * primaryResult.length) / (record.seqA.length + record.seqB.length)) * 100
      : 0;

  const canVisualize = record.seqA.length <= 12 && record.seqB.length <= 12;

  return (
    <div className="space-y-5 rounded-xl border border-[#242C3D] bg-[#161B26] p-5">
      {/* Header & Validation Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242C3D] pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-sm font-semibold text-slate-100">
            Hasil Komputasi Longest Common Subsequence
          </h3>
          {isOverallValid ? (
            <Badge variant="emerald">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {record.validation
                ? 'Valid: Iteratif & Rekursif Identik'
                : 'Valid: Subsequence Terverifikasi'}
            </Badge>
          ) : (
            <Badge variant="rose">
              <AlertTriangle className="h-3.5 w-3.5" />
              Validasi Gagal / Error
            </Badge>
          )}
        </div>

        <button
          type="button"
          onClick={onSendToVisualizer}
          disabled={!canVisualize}
          title={
            canVisualize
              ? 'Buka sequence ini di Algorithm Visualizer'
              : 'Visualisasi langkah dibatasi maks. 12 token per sequence'
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 transition-colors hover:bg-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <GitBranch className="h-3.5 w-3.5" />
          {canVisualize
            ? 'Visualisasikan Langkah DP'
            : 'Visualisasi (Maks. 12 Token)'}
        </button>
      </div>

      {/* Main Extracted LCS Summary */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#242C3D] bg-[#12161F] p-4 md:grid-cols-4">
        <div className="md:col-span-3">
          <p className="text-xs font-medium text-slate-400">
            Pola Aktivitas Sama Terpanjang (LCS Result)
          </p>
          {primaryResult.subsequence.length === 0 ? (
            <p className="mt-2 font-mono text-sm text-slate-500">
              Tidak ada subsequence yang cocok (LCS kosong, panjang = 0).
            </p>
          ) : (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {primaryResult.subsequence.slice(0, 40).map((tok, idx) => (
                <div key={`${tok}-${idx}`} className="flex items-center gap-1.5">
                  <span
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${getTokenBadgeStyle(
                      tok
                    )}`}
                  >
                    {tok}
                  </span>
                  {idx < Math.min(primaryResult.subsequence.length, 40) - 1 && (
                    <ArrowRight className="h-3 w-3 text-slate-600" />
                  )}
                </div>
              ))}
              {primaryResult.subsequence.length > 40 && (
                <span className="text-xs text-slate-400">
                  +{primaryResult.subsequence.length - 40} token lagi...
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center border-t border-[#242C3D] pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
          <span className="text-[11px] text-slate-400">Panjang LCS</span>
          <span className="font-mono text-2xl font-bold text-indigo-300 tabular-nums">
            {primaryResult.length}
          </span>
          <span className="mt-1 text-[11px] text-slate-500 tabular-nums">
            Kemiripan Sørensen–Dice: {similarityPct.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Sequence Strips Highlighted */}
      <div className="space-y-3">
        <SequenceStrip
          label="User A Sequence (elemen hijau merupakan bagian LCS)"
          tokens={record.seqA}
          matchedIndices={primaryResult.indicesA}
        />
        <SequenceStrip
          label="User B Sequence (elemen hijau merupakan bagian LCS)"
          tokens={record.seqB}
          matchedIndices={primaryResult.indicesB}
        />
      </div>

      {/* Algorithm Execution Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {record.iterativeResult && (
          <AlgorithmMetricsCard
            title="Iterative LCS (Bottom-Up DP)"
            result={record.iterativeResult}
            accent="indigo"
          />
        )}
        {record.recursiveResult && (
          <AlgorithmMetricsCard
            title="Recursive LCS (Top-Down Memoized)"
            result={record.recursiveResult}
            accent="cyan"
          />
        )}
        {record.naiveResult && (
          <AlgorithmMetricsCard
            title="Naive Recursive (Tanpa Memoization)"
            result={record.naiveResult}
            accent="amber"
          />
        )}
      </div>

      {/* Compact DP Table Preview for small inputs */}
      {record.iterativeResult?.dpTable &&
        record.seqA.length > 0 &&
        record.seqB.length > 0 &&
        record.seqA.length <= 14 &&
        record.seqB.length <= 14 && (
          <details className="rounded-lg border border-[#242C3D] bg-[#12161F] p-3">
            <summary className="cursor-pointer text-xs font-medium text-slate-300 select-none">
              Lihat Matriks Tabel DP ({record.seqA.length + 1} × {record.seqB.length + 1})
            </summary>
            <div className="mt-3 overflow-x-auto">
              <table className="border-collapse font-mono text-[11px] tabular-nums">
                <thead>
                  <tr>
                    <th className="border border-[#242C3D] bg-[#0B0D12] px-2 py-1 text-slate-500">
                      DP
                    </th>
                    <th className="border border-[#242C3D] bg-[#0B0D12] px-2 py-1 text-slate-500">
                      ∅
                    </th>
                    {record.seqB.map((tok, j) => (
                      <th
                        key={`b-${j}`}
                        className="border border-[#242C3D] bg-[#0B0D12] px-2 py-1 text-cyan-300"
                      >
                        {tok}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {record.iterativeResult.dpTable.map((row, i) => (
                    <tr key={`r-${i}`}>
                      <th className="border border-[#242C3D] bg-[#0B0D12] px-2 py-1 text-left text-indigo-300">
                        {i === 0 ? '∅' : record.seqA[i - 1]}
                      </th>
                      {row.map((cell, j) => {
                        const isCorner =
                          i === record.seqA.length && j === record.seqB.length;
                        return (
                          <td
                            key={`c-${i}-${j}`}
                            className={`border border-[#242C3D] px-2 py-1 text-center ${
                              isCorner
                                ? 'bg-indigo-500/25 font-bold text-indigo-200'
                                : 'text-slate-300'
                            }`}
                          >
                            {cell}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
    </div>
  );
}
