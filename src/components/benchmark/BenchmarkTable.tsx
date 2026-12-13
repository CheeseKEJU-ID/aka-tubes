import { AlertCircle, CheckCircle2, Table2 } from 'lucide-react';
import type { BenchmarkSession } from '../../types/lcs';
import {
  formatMs,
  formatScenarioName,
  formatTimestamp,
} from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';

interface BenchmarkTableProps {
  session: BenchmarkSession | null;
}

export function BenchmarkTable({ session }: BenchmarkTableProps) {
  if (!session || session.rows.length === 0) {
    return (
      <EmptyState
        icon={Table2}
        title="Tabel Hasil Benchmark Masih Kosong"
        description="Pilih ukuran input di atas lalu klik Jalankan Benchmark untuk mengukur performa aktual Iterative LCS dan Recursive LCS."
      />
    );
  }

  return (
    <div className="rounded-xl border border-[#242C3D] bg-[#161B26] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Tabel Hasil Pengujian Benchmark Aktual
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Skenario: <span className="text-slate-200">{formatScenarioName(session.scenario)}</span>{' '}
            • {session.trials} trial/ukuran • {session.warmupRuns} warm-up •{' '}
            {formatTimestamp(session.timestamp)}
          </p>
        </div>
        <Badge variant="indigo">{session.rows.length} Baris Data</Badge>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#242C3D] bg-[#12161F] text-slate-400">
              <th className="px-3 py-2.5 font-medium">Input Size (n=m)</th>
              <th className="px-3 py-2.5 text-right font-medium text-indigo-300">
                Iterative Time (ms)
              </th>
              <th className="px-3 py-2.5 text-right font-medium text-cyan-300">
                Recursive Time (ms)
              </th>
              <th className="px-3 py-2.5 text-right font-medium">Rasio (Rec/Iter)</th>
              <th className="px-3 py-2.5 text-right font-medium">Iterative LCS</th>
              <th className="px-3 py-2.5 text-right font-medium">Recursive LCS</th>
              <th className="px-3 py-2.5 text-center font-medium">Validasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242C3D] font-mono tabular-nums">
            {session.rows.map((row) => (
              <tr
                key={row.id}
                className="transition-colors hover:bg-[#12161F]/70"
              >
                <td className="px-3 py-2.5 font-semibold text-slate-100">
                  {row.inputSize}
                  {row.batchSize > 1 && (
                    <span className="ml-1.5 font-sans text-[10px] font-normal text-slate-500">
                      (×{row.batchSize})
                    </span>
                  )}
                </td>
                <td className="px-3 py-2.5 text-right text-slate-200">
                  <div>{formatMs(row.iterativeTimeMs)}</div>
                  <div className="text-[10px] text-slate-500">
                    min {formatMs(row.iterativeMinMs)}
                  </div>
                </td>
                <td className="px-3 py-2.5 text-right text-slate-200">
                  {row.recursiveTimeMs !== null ? (
                    <>
                      <div>{formatMs(row.recursiveTimeMs)}</div>
                      <div className="text-[10px] text-slate-500">
                        min {formatMs(row.recursiveMinMs)}
                      </div>
                    </>
                  ) : (
                    <span className="font-sans text-[11px] text-rose-400">
                      Stack Overflow
                    </span>
                  )}
                </td>
                <td className="px-3 py-2.5 text-right text-slate-300">
                  {row.speedupRatio !== null ? `${row.speedupRatio.toFixed(2)}×` : '—'}
                </td>
                <td className="px-3 py-2.5 text-right text-slate-200">
                  {row.iterativeLCSLength}
                </td>
                <td className="px-3 py-2.5 text-right text-slate-200">
                  {row.recursiveLCSLength ?? '—'}
                </td>
                <td className="px-3 py-2.5 text-center font-sans">
                  {row.validationPassed ? (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Valid
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1 rounded bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-300"
                      title={row.recursiveError}
                    >
                      <AlertCircle className="h-3 w-3" />
                      {row.recursiveError ? 'Stack Limit' : 'Gagal'}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] text-slate-500">
        Catatan: Untuk input berukuran kecil (≤ 100), engine menjalankan batching terkalibrasi (ditandai ×N) dan membagi total durasi dengan N agar terhindar dari limitasi resolusi timer browser (0.1 ms).
      </p>
    </div>
  );
}
