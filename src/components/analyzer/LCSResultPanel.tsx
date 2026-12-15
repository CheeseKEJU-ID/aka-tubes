import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '../../lib/cn';
import type { FullAnalysisRecord, LCSResult } from '../../types/lcs';
import {
  formatMs,
  formatNumber,
  getTokenBadgeStyle,
} from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { Button } from '../ui/Button';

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
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[#111214]">{label}</span>
        <span className="font-mono text-[11px] text-[#4B505B] tabular-nums">
          {tokens.length} elemen ·{' '}
          <strong className="text-[#157347]">{matchedIndices.length}</strong> cocok
        </span>
      </div>
      {tokens.length === 0 ? (
        <div className="border border-dashed border-[#D4D1C8] bg-[#FAF9F6] px-3 py-2 font-mono text-xs italic text-[#747A86]">
          (Sequence kosong — n = 0)
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5 border border-[#DCDAD3] bg-[#FAF9F6] p-2.5">
          {visibleTokens.map((tok, idx) => {
            const isMatched = matchedSet.has(idx);
            return (
              <span
                key={`${tok}-${idx}`}
                className={cn(
                  'inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 font-mono text-[11px]',
                  isMatched
                    ? 'border-[#157347] bg-[#EEF8F2] font-semibold text-[#157347]'
                    : `${getTokenBadgeStyle(tok)} opacity-55`
                )}
              >
                <span
                  className={cn(
                    'text-[9px]',
                    isMatched ? 'text-[#157347]' : 'text-[#747A86]'
                  )}
                >
                  {idx + 1}
                </span>
                {tok}
              </span>
            );
          })}
          {tokens.length > displayLimit && (
            <span className="px-2 py-0.5 font-mono text-[11px] text-[#747A86]">
              +{tokens.length - displayLimit} token lainnya...
            </span>
          )}
        </div>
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
      ? ((2 * primaryResult.length) / (record.seqA.length + record.seqB.length)) *
        100
      : 0;

  const canVisualize = record.seqA.length <= 12 && record.seqB.length <= 12;

  const executionRows: Array<{
    title: string;
    accentClass: string;
    result: LCSResult;
  }> = [];

  if (record.iterativeResult) {
    executionRows.push({
      title: 'Iterative LCS (Bottom-Up DP)',
      accentClass: 'text-[#163F9E]',
      result: record.iterativeResult,
    });
  }
  if (record.recursiveResult) {
    executionRows.push({
      title: 'Recursive LCS (Top-Down Memo)',
      accentClass: 'text-[#0E6B63]',
      result: record.recursiveResult,
    });
  }
  if (record.naiveResult) {
    executionRows.push({
      title: 'Naive Recursive (Tanpa Cache)',
      accentClass: 'text-[#A16207]',
      result: record.naiveResult,
    });
  }

  return (
    <section className="space-y-6 border-t-2 border-[#111214] pt-6">
      {/* Output Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#DCDAD3] pb-3.5">
        <div className="space-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#747A86]">
            Output Komputasi LCS
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[#111214]">
              Hasil Ekstraksi &amp; Penyelarasan Sequence
            </h2>
            {isOverallValid ? (
              <Badge variant="emerald">
                <CheckCircle2 className="h-3 w-3" />
                {record.validation
                  ? 'Valid · Iteratif & Rekursif Identik'
                  : 'Valid · Subsequence Terverifikasi'}
              </Badge>
            ) : (
              <Badge variant="rose">
                <AlertTriangle className="h-3 w-3" />
                Validasi Gagal / Error
              </Badge>
            )}
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onSendToVisualizer}
          disabled={!canVisualize}
          title={
            canVisualize
              ? 'Buka sequence ini di Algorithm Visualizer'
              : 'Visualisasi langkah dibatasi maks. 12 token per sequence'
          }
        >
          <GitBranch className="h-3.5 w-3.5 text-[#163F9E]" />
          {canVisualize
            ? 'Visualisasikan Langkah DP'
            : 'Visualisasi (Maks. 12 Token)'}
        </Button>
      </div>

      {/* Primary LCS Readout: Asymmetric Ledger + Token Chain */}
      <div className="grid grid-cols-1 border border-[#DCDAD3] bg-white md:grid-cols-12">
        <div className="flex min-w-0 flex-col justify-center border-b border-[#DCDAD3] bg-[#FAF9F6] p-5 md:col-span-3 md:border-b-0 md:border-r">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
            Panjang LCS
          </span>
          <span className="mt-1 font-display text-4xl font-extrabold tracking-[-0.04em] text-[#111214] tabular-nums">
            {primaryResult.length}
          </span>
          <span className="mt-1 font-mono text-[11px] text-[#4B505B] tabular-nums">
            Sørensen–Dice:{' '}
            <strong className="text-[#157347]">{similarityPct.toFixed(1)}%</strong>
          </span>
        </div>

        <div className="min-w-0 p-5 md:col-span-9">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
            Pola Aktivitas Sama Terpanjang (LCS Subsequence)
          </p>
          {primaryResult.subsequence.length === 0 ? (
            <p className="mt-2.5 font-mono text-xs text-[#747A86]">
              Tidak ada subsequence yang cocok (LCS kosong, panjang = 0).
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {primaryResult.subsequence.slice(0, 40).map((tok, idx) => (
                <div key={`${tok}-${idx}`} className="flex items-center gap-1.5">
                  <span className="rounded-[2px] border border-[#157347] bg-[#EEF8F2] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#157347]">
                    {tok}
                  </span>
                  {idx < Math.min(primaryResult.subsequence.length, 40) - 1 && (
                    <ArrowRight className="h-3 w-3 text-[#888D96]" />
                  )}
                </div>
              ))}
              {primaryResult.subsequence.length > 40 && (
                <span className="font-mono text-xs text-[#4B505B]">
                  +{primaryResult.subsequence.length - 40} token lagi...
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Alignment Strips */}
      <div className="space-y-3">
        <SequenceStrip
          label="User A Sequence (hijau = elemen terpilih dalam LCS)"
          tokens={record.seqA}
          matchedIndices={primaryResult.indicesA}
        />
        <SequenceStrip
          label="User B Sequence (hijau = elemen terpilih dalam LCS)"
          tokens={record.seqB}
          matchedIndices={primaryResult.indicesB}
        />
      </div>

      {/* Comparative Execution Telemetry Table (Replaces 3 Repetitive Cards) */}
      <div className="space-y-2.5">
        <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
          Telemetri Eksekusi per Algoritma
        </span>
        <div className="overflow-x-auto border border-[#DCDAD3] bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#DCDAD3] bg-[#FAF9F6] font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
                <th className="px-4 py-2.5 font-medium">Pendekatan Algoritma</th>
                <th className="px-4 py-2.5 font-medium">Kompleksitas</th>
                <th className="px-4 py-2.5 text-right font-medium">Waktu</th>
                <th className="px-4 py-2.5 text-right font-medium">LCS</th>
                <th className="px-4 py-2.5 text-right font-medium">Subproblem</th>
                <th className="px-4 py-2.5 text-right font-medium">Rekursi</th>
                <th className="px-4 py-2.5 text-right font-medium">Cache Hit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCDAD3] font-mono tabular-nums">
              {executionRows.map(({ title, accentClass, result }) => (
                <tr key={title} className="hover:bg-[#FAF9F6]">
                  <td className={cn('px-4 py-2.5 font-sans font-semibold', accentClass)}>
                    {title}
                    {result.error && (
                      <div className="mt-1 flex items-start gap-1.5 font-sans text-[11px] font-normal text-[#B91C1C]">
                        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{result.error}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-[#4B505B]">
                    {result.timeComplexity} · {result.spaceComplexity}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#111214]">
                    {result.error ? '—' : formatMs(result.executionTimeMs)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#157347]">
                    {result.error ? '—' : result.length}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#4B505B]">
                    {formatNumber(result.stats.subproblemsComputed)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#4B505B]">
                    {result.algorithm === 'iterative'
                      ? '0'
                      : formatNumber(result.stats.recursiveCalls)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-medium text-[#0E6B63]">
                    {result.algorithm === 'iterative'
                      ? '—'
                      : formatNumber(result.stats.cacheHits)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collapsible DP Matrix Preview */}
      {record.iterativeResult?.dpTable &&
        record.seqA.length > 0 &&
        record.seqB.length > 0 &&
        record.seqA.length <= 14 &&
        record.seqB.length <= 14 && (
          <details className="border border-[#DCDAD3] bg-white p-3.5">
            <summary className="cursor-pointer font-mono text-xs font-medium text-[#111214] select-none">
              Inspeksi Matriks Tabel DP ({record.seqA.length + 1} ×{' '}
              {record.seqB.length + 1})
            </summary>
            <div className="mt-3 overflow-x-auto">
              <table className="border-collapse bg-white font-mono text-[11px] tabular-nums">
                <thead>
                  <tr>
                    <th className="border border-[#DCDAD3] bg-[#EAE8E1] px-2.5 py-1.5 text-[#747A86]">
                      DP
                    </th>
                    <th className="border border-[#DCDAD3] bg-[#EAE8E1] px-2.5 py-1.5 text-[#747A86]">
                      ∅
                    </th>
                    {record.seqB.map((tok, j) => (
                      <th
                        key={`b-${j}`}
                        className="border border-[#DCDAD3] bg-[#EAE8E1] px-2.5 py-1.5 font-semibold text-[#0E6B63]"
                      >
                        {tok}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {record.iterativeResult.dpTable.map((row, i) => (
                    <tr key={`r-${i}`}>
                      <th className="border border-[#DCDAD3] bg-[#EAE8E1] px-2.5 py-1.5 text-left font-semibold text-[#163F9E]">
                        {i === 0 ? '∅' : record.seqA[i - 1]}
                      </th>
                      {row.map((cell, j) => {
                        const isCorner =
                          i === record.seqA.length && j === record.seqB.length;
                        return (
                          <td
                            key={`c-${i}-${j}`}
                            className={cn(
                              'border border-[#DCDAD3] px-2.5 py-1.5 text-center',
                              isCorner
                                ? 'bg-[#EEF3FC] font-bold text-[#163F9E]'
                                : 'text-[#4B505B]'
                            )}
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
    </section>
  );
}
