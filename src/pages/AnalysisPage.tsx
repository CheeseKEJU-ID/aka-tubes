import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Cpu,
  Gauge,
  Layers,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { useAppContext } from '../context/AppContext';
import { formatMs, formatScenarioName } from '../utils/formatters';
import { buildEmpiricalSummaryText } from '../utils/reportExport';

export function AnalysisPage() {
  const { benchmarkSession, setActivePage } = useAppContext();

  const empiricalSummary = buildEmpiricalSummaryText(benchmarkSession);
  const validRows =
    benchmarkSession?.rows.filter((r) => r.recursiveTimeMs !== null) ?? [];

  const smallestRow = validRows.length >= 2 ? validRows[0] : null;
  const largestRow =
    validRows.length >= 2 ? validRows[validRows.length - 1] : null;

  const sizeMultiplier =
    smallestRow && largestRow && smallestRow.inputSize > 0
      ? largestRow.inputSize / smallestRow.inputSize
      : null;

  const expectedQuadraticGrowth =
    sizeMultiplier !== null ? sizeMultiplier * sizeMultiplier : null;

  const actualIterGrowth =
    smallestRow && largestRow && smallestRow.iterativeTimeMs > 0
      ? largestRow.iterativeTimeMs / smallestRow.iterativeTimeMs
      : null;

  const actualRecGrowth =
    smallestRow &&
    largestRow &&
    smallestRow.recursiveTimeMs !== null &&
    largestRow.recursiveTimeMs !== null &&
    smallestRow.recursiveTimeMs > 0
      ? largestRow.recursiveTimeMs / smallestRow.recursiveTimeMs
      : null;

  return (
    <div className="space-y-6">
      {/* SECTION 1: THEORETICAL ANALYSIS */}
      <section className="space-y-4 rounded-xl border border-[#242C3D] bg-[#161B26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-indigo-400" />
            <h2 className="text-base font-semibold text-slate-100">
              Bagian 1 — Analisis Teoritis Kompleksitas &amp; Arsitektur Algoritma
            </h2>
          </div>
          <Badge variant="indigo">Teori Asimtotik Big-O</Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-2 rounded-lg border border-[#242C3D] bg-[#12161F] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
              <Layers className="h-4 w-4" />
              1. Pendekatan Iteratif (Bottom-Up DP)
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              Menyelesaikan seluruh subproblem mulai dari prefix terkecil{' '}
              <code className="text-indigo-200">(1, 1)</code> hingga{' '}
              <code className="text-indigo-200">(n, m)</code> dalam loop bersarang. Karena setiap sel{' '}
              <code className="text-indigo-200">dp[i][j]</code> bergantung hanya pada sel yang telah dihitung sebelumnya, seluruh{' '}
              <code className="text-indigo-200">n × m</code> sel pasti dievaluasi satu kali dengan pola akses memori yang berurutan (<em>cache-friendly</em>).
            </p>
            <ul className="space-y-1 pt-1 text-xs text-slate-400">
              <li>
                • <strong className="text-slate-200">Time Complexity:</strong>{' '}
                <span className="font-mono text-indigo-300">O(n × m)</span>
              </li>
              <li>
                • <strong className="text-slate-200">Space Complexity:</strong>{' '}
                <span className="font-mono text-indigo-300">O(n × m)</span> untuk matriks DP (dapat direduksi ke <code className="text-slate-300">O(min(n,m))</code> jika hanya panjangnya, namun penuh dibutuhkan untuk backtracking).
              </li>
            </ul>
          </div>

          <div className="space-y-2 rounded-lg border border-[#242C3D] bg-[#12161F] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <Cpu className="h-4 w-4" />
              2. Pendekatan Rekursif (Top-Down DP + Memoization)
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              Memulai evaluasi dari target utama{' '}
              <code className="text-cyan-200">solve(n, m)</code> dan hanya menelusuri subproblem yang dibutuhkan. Tanpa memoization, rekursi murni meledak secara eksponensial{' '}
              <span className="font-mono text-amber-300">O(2^(n+m))</span> karena subproblem yang sama dihitung berulang kali. Dengan array cache{' '}
              <code className="text-cyan-200">memo[i][j]</code>, setiap state dievaluasi maksimal satu kali.
            </p>
            <ul className="space-y-1 pt-1 text-xs text-slate-400">
              <li>
                • <strong className="text-slate-200">Time Complexity (Memoized):</strong>{' '}
                <span className="font-mono text-cyan-300">O(n × m)</span>
              </li>
              <li>
                • <strong className="text-slate-200">Space Complexity:</strong>{' '}
                <span className="font-mono text-cyan-300">O(n × m)</span> tabel cache +{' '}
                <span className="font-mono text-cyan-300">O(n + m)</span> call stack rekursi.
              </li>
            </ul>
          </div>
        </div>

        {/* Impact of Memoization & Input Size */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-[#242C3D] bg-[#12161F] p-4">
            <h3 className="text-xs font-semibold text-slate-100">
              3. Pengaruh Memoization &amp; Karakteristik Input
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Memoization memangkas kompleksitas waktu rekursi dari eksponensial{' '}
              <span className="font-mono text-slate-200">O(2^(n+m))</span> menjadi polinomial kuadratik{' '}
              <span className="font-mono text-slate-200">O(n × m)</span>. Pada skenario{' '}
              <strong className="text-slate-200">identik (best case top-down)</strong>, setiap pasangan cocok bergerak langsung secara diagonal sehingga hanya{' '}
              <code className="text-slate-300">O(n)</code> sel memo yang disentuh. Sebaliknya, pada skenario{' '}
              <strong className="text-slate-200">disjoint (worst case)</strong>, seluruh{' '}
              <code className="text-slate-300">n × m</code> sel dieksplorasi disertai overhead pemanggilan fungsi.
            </p>
          </div>

          <div className="rounded-lg border border-[#242C3D] bg-[#12161F] p-4">
            <h3 className="text-xs font-semibold text-slate-100">
              4. Mengapa Running Time Aktual Bisa Berbeda pada Big-O Sama?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Meskipun keduanya memiliki kompleksitas asimtotik{' '}
              <span className="font-mono text-slate-200">O(n × m)</span>, faktor konstan implementasi berbeda: pendekatan iteratif memanfaatkan loop sederhana dan lokalitas cache CPU sekuensial, sedangkan pendekatan rekursif membayar biaya alokasi <em>stack frame</em> per pemanggilan fungsi dan berisiko mencapai batas kedalaman stack runtime pada input sangat besar.
            </p>
          </div>
        </div>

        {/* Pros / Cons Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#242C3D] bg-[#12161F] text-slate-400">
                <th className="px-3 py-2.5 font-medium">Aspek Evaluasi</th>
                <th className="px-3 py-2.5 font-medium text-indigo-300">
                  Iterative LCS (Bottom-Up DP)
                </th>
                <th className="px-3 py-2.5 font-medium text-cyan-300">
                  Recursive LCS (Top-Down Memoization)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242C3D] text-slate-300">
              <tr>
                <td className="px-3 py-2.5 font-medium text-slate-200">Kompleksitas Waktu</td>
                <td className="px-3 py-2.5 font-mono">O(n × m) konsisten</td>
                <td className="px-3 py-2.5 font-mono">O(n × m) worst-case; O(n) jika identik</td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-medium text-slate-200">Kompleksitas Ruang</td>
                <td className="px-3 py-2.5 font-mono">O(n × m)</td>
                <td className="px-3 py-2.5 font-mono">O(n × m) + O(n + m) call stack</td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-medium text-slate-200">Kelebihan Utama</td>
                <td className="px-3 py-2.5">
                  Bebas risiko stack overflow, akses memori linear cepat, performa stabil pada semua skenario.
                </td>
                <td className="px-3 py-2.5">
                  Ekspresi langsung mengikuti definisi relasi rekurens matematis; menghindari subproblem tak terpakai pada kasus cocok penuh.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-medium text-slate-200">Kekurangan Utama</td>
                <td className="px-3 py-2.5">
                  Selalu mengisi 100% sel tabel bahkan ketika kedua sequence identik.
                </td>
                <td className="px-3 py-2.5">
                  Overhead pemanggilan fungsi rekursif dan rentan stack overflow pada input ribuan elemen yang tidak cocok.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 2: ACTUAL EXPERIMENTAL RESULTS */}
      <section className="space-y-4 rounded-xl border border-[#242C3D] bg-[#161B26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] pb-4">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-4 w-4 text-cyan-400" />
            <h2 className="text-base font-semibold text-slate-100">
              Bagian 2 — Analisis Berdasarkan Hasil Benchmark Aktual
            </h2>
          </div>
          {benchmarkSession ? (
            <Badge variant="emerald">Data Pengukuran Nyata</Badge>
          ) : (
            <Badge variant="default">Menunggu Benchmark</Badge>
          )}
        </div>

        {!benchmarkSession || benchmarkSession.rows.length === 0 ? (
          <EmptyState
            icon={Gauge}
            title="Belum Ada Data Eksperimen untuk Dianalisis"
            description="Analisis empiris tidak pernah mengarang kesimpulan tanpa pengukuran aktual. Jalankan benchmark terlebih dahulu agar sistem dapat mengevaluasi algoritma paling efisien berdasarkan data Anda."
            action={
              <button
                type="button"
                onClick={() => setActivePage('benchmark')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Jalankan Benchmark Sekarang
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            }
          />
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
              <p className="text-xs font-semibold text-indigo-200">
                Kesimpulan Empiris ({formatScenarioName(benchmarkSession.scenario)})
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-200">
                {empiricalSummary.details.map((line, i) => (
                  <li key={i}>• {line}</li>
                ))}
              </ul>
            </div>

            {smallestRow && largestRow && expectedQuadraticGrowth !== null && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-lg border border-[#242C3D] bg-[#12161F] p-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
                    Prediksi Pertumbuhan Teoritis O(n²)
                  </div>
                  <p className="mt-1.5 font-mono text-lg font-semibold text-slate-100 tabular-nums">
                    ~{expectedQuadraticGrowth.toFixed(1)}×
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Untuk kenaikan n dari {smallestRow.inputSize} → {largestRow.inputSize} (
                    {sizeMultiplier?.toFixed(1)}× ukuran)
                  </p>
                </div>

                <div className="rounded-lg border border-[#242C3D] bg-[#12161F] p-4">
                  <div className="text-xs text-indigo-300">
                    Pertumbuhan Aktual Iterative
                  </div>
                  <p className="mt-1.5 font-mono text-lg font-semibold text-indigo-200 tabular-nums">
                    {actualIterGrowth !== null ? `${actualIterGrowth.toFixed(1)}×` : '—'}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                    {formatMs(smallestRow.iterativeTimeMs)} →{' '}
                    {formatMs(largestRow.iterativeTimeMs)}
                  </p>
                </div>

                <div className="rounded-lg border border-[#242C3D] bg-[#12161F] p-4">
                  <div className="text-xs text-cyan-300">
                    Pertumbuhan Aktual Recursive
                  </div>
                  <p className="mt-1.5 font-mono text-lg font-semibold text-cyan-200 tabular-nums">
                    {actualRecGrowth !== null ? `${actualRecGrowth.toFixed(1)}×` : '—'}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                    {formatMs(smallestRow.recursiveTimeMs)} →{' '}
                    {formatMs(largestRow.recursiveTimeMs)}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
