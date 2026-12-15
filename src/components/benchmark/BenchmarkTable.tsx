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
        indexLabel="TABLE // NO MEASUREMENTS"
        title="Tabel Hasil Benchmark Masih Kosong"
        description="Pilih ukuran input di panel kontrol lalu jalankan benchmark untuk mengukur performa aktual Iterative LCS dan Recursive LCS."
      />
    );
  }

  return (
    <section className="space-y-3 border border-[#DCDAD3] bg-white p-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#DCDAD3] pb-3.5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
            Log Pengukuran Mentah
          </span>
          <h2 className="mt-0.5 font-display text-base font-bold tracking-[-0.015em] text-[#111214]">
            Tabel Hasil Pengujian Benchmark Aktual
          </h2>
          <p className="text-xs text-[#4B505B]">
            Skenario: {formatScenarioName(session.scenario)} · {session.trials} trial/ukuran ·{' '}
            {session.warmupRuns} warm-up · {formatTimestamp(session.timestamp)}
          </p>
        </div>
        <Badge variant="indigo">{session.rows.length} Baris Data</Badge>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b-2 border-[#111214] bg-[#FAF9F6] font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
              <th className="px-3 py-2.5 font-medium">Size (n=m)</th>
              <th className="px-3 py-2.5 text-right font-semibold text-[#163F9E]">
                Iterative (ms)
              </th>
              <th className="px-3 py-2.5 text-right font-semibold text-[#0E6B63]">
                Recursive (ms)
              </th>
              <th className="px-3 py-2.5 text-right font-medium">Rasio</th>
              <th className="px-3 py-2.5 text-right font-medium">LCS Iter</th>
              <th className="px-3 py-2.5 text-right font-medium">LCS Rec</th>
              <th className="px-3 py-2.5 text-center font-medium">Validasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCDAD3] font-mono tabular-nums">
            {session.rows.map((row) => (
              <tr
                key={row.id}
                className="transition-colors hover:bg-[#FAF9F6]"
              >
                <td className="px-3 py-2.5 font-semibold text-[#111214]">
                  {row.inputSize}
                  {row.batchSize > 1 && (
                    <span className="ml-1.5 font-sans text-[10px] font-normal text-[#747A86]">
                      (×{row.batchSize})
                    </span>
                  )}
                </td>
                <td className="px-3 py-2.5 text-right text-[#111214]">
                  <div>{formatMs(row.iterativeTimeMs)}</div>
                  <div className="text-[10px] text-[#747A86]">
                    min {formatMs(row.iterativeMinMs)}
                  </div>
                </td>
                <td className="px-3 py-2.5 text-right text-[#111214]">
                  {row.recursiveTimeMs !== null ? (
                    <>
                      <div>{formatMs(row.recursiveTimeMs)}</div>
                      <div className="text-[10px] text-[#747A86]">
                        min {formatMs(row.recursiveMinMs)}
                      </div>
                    </>
                  ) : (
                    <span className="font-sans text-[11px] font-medium text-[#B91C1C]">
                      Stack Overflow
                    </span>
                  )}
                </td>
                <td className="px-3 py-2.5 text-right text-[#4B505B]">
                  {row.speedupRatio !== null ? `${row.speedupRatio.toFixed(2)}×` : '—'}
                </td>
                <td className="px-3 py-2.5 text-right text-[#111214]">
                  {row.iterativeLCSLength}
                </td>
                <td className="px-3 py-2.5 text-right text-[#111214]">
                  {row.recursiveLCSLength ?? '—'}
                </td>
                <td className="px-3 py-2.5 text-center font-sans">
                  {row.validationPassed ? (
                    <Badge variant="emerald">
                      <CheckCircle2 className="h-3 w-3" />
                      Valid
                    </Badge>
                  ) : (
                    <span title={row.recursiveError}>
                      <Badge variant="rose">
                        <AlertCircle className="h-3 w-3" />
                        {row.recursiveError ? 'Stack Limit' : 'Gagal'}
                      </Badge>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="border-t border-[#DCDAD3] pt-2.5 text-[11px] leading-relaxed text-[#747A86]">
        Catatan: Untuk input berukuran kecil (≤ 100), engine menjalankan batching terkalibrasi (ditandai ×N) dan membagi total durasi dengan N untuk mengatasi batas resolusi timer browser.
      </p>
    </section>
  );
}
