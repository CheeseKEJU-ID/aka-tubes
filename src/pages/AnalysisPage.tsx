import { ArrowUpRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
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
    <div className="space-y-10">
      {/* Masthead */}
      <header className="border-b border-[#111214] pb-5">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#747A86]">
          05 // Monograf Kompleksitas Algoritma
        </span>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] text-[#111214] sm:text-3xl">
          Complexity &amp; Empirical Performance Analysis
        </h1>
        <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[#4B505B] sm:text-sm">
          Pemisahan tegas antara batas asimtotik teoritis (Big-O) dan perilaku eksekusi empiris pada runtime JavaScript V8.
        </p>
      </header>

      {/* PART 1: THEORETICAL ANALYSIS (ASYMMETRIC EDITORIAL LAYOUT) */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Marginalia & Summary Ledger */}
        <aside className="min-w-0 space-y-5 lg:col-span-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#163F9E]">
              Bagian I · Teori Asimtotik
            </span>
            <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-[#111214]">
              Arsitektur &amp; Kompleksitas Big-O
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#4B505B]">
              Evaluasi matematis mengenai kebutuhan waktu, alokasi memori, serta efek memoization dalam mereduksi ledakan pohon rekursi eksponensial.
            </p>
          </div>

          <dl className="divide-y divide-[#DCDAD3] border-y border-[#DCDAD3] text-xs">
            <div className="py-2.5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
                Iteratif Bottom-Up
              </dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#163F9E]">
                Time O(n × m) · Space O(n × m)
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
                Rekursif Top-Down (Memo)
              </dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#0E6B63]">
                Time O(n × m) · Space O(n×m) + O(n+m)
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
                Rekursi Naif (Tanpa Cache)
              </dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#A16207]">
                Time O(2^(n + m)) · Eksponensial
              </dd>
            </div>
          </dl>
        </aside>

        {/* Right Academic Prose + Comparison Matrix */}
        <div className="min-w-0 space-y-7 lg:col-span-8">
          <div className="divide-y divide-[#DCDAD3] border-t border-[#DCDAD3]">
            <article className="py-5 first:pt-0">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#163F9E]">
                1.1 · Pendekatan Iteratif (Bottom-Up DP)
              </h3>
              <p className="mt-2 text-xs leading-[1.7] text-[#272A30] sm:text-[13px]">
                Menyelesaikan seluruh subproblem mulai dari prefix terkecil{' '}
                <code className="bg-[#EAE8E1] px-1 py-0.5 font-mono text-[11px] text-[#111214]">
                  (1, 1)
                </code>{' '}
                hingga{' '}
                <code className="bg-[#EAE8E1] px-1 py-0.5 font-mono text-[11px] text-[#111214]">
                  (n, m)
                </code>{' '}
                dalam loop bersarang. Karena setiap sel{' '}
                <code className="bg-[#EAE8E1] px-1 py-0.5 font-mono text-[11px] text-[#111214]">
                  dp[i][j]
                </code>{' '}
                bergantung hanya pada sel yang telah dihitung sebelumnya, seluruh{' '}
                <code className="bg-[#EAE8E1] px-1 py-0.5 font-mono text-[11px] text-[#111214]">
                  n × m
                </code>{' '}
                sel pasti dievaluasi satu kali dengan pola akses memori linear (<em>cache-friendly</em>). Meskipun memori panjang LCS dapat direduksi ke{' '}
                <code className="font-mono text-[#111214]">O(min(n, m))</code>, tabel penuh{' '}
                <code className="font-mono text-[#111214]">O(n × m)</code> dipertahankan guna merekonstruksi subsequence lewat backtracking.
              </p>
            </article>

            <article className="py-5">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#0E6B63]">
                1.2 · Pendekatan Rekursif (Top-Down DP + Memoization)
              </h3>
              <p className="mt-2 text-xs leading-[1.7] text-[#272A30] sm:text-[13px]">
                Memulai evaluasi dari target utama{' '}
                <code className="bg-[#EAE8E1] px-1 py-0.5 font-mono text-[11px] text-[#111214]">
                  solve(n, m)
                </code>{' '}
                dan hanya menelusuri subproblem yang dibutuhkan. Tanpa memoization, rekursi murni meledak secara eksponensial{' '}
                <span className="font-mono font-semibold text-[#A16207]">O(2^(n+m))</span>{' '}
                akibat evaluasi ulang state yang tumpang tindih. Dengan array cache{' '}
                <code className="bg-[#EAE8E1] px-1 py-0.5 font-mono text-[11px] text-[#111214]">
                  memo[i][j]
                </code>
                , setiap state dievaluasi maksimal sekali dengan tambahan ruang{' '}
                <span className="font-mono text-[#0E6B63]">O(n + m)</span> untuk call stack rekursi.
              </p>
            </article>

            <article className="py-5">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#111214]">
                1.3 · Pengaruh Karakteristik Input &amp; Faktor Konstan
              </h3>
              <p className="mt-2 text-xs leading-[1.7] text-[#272A30] sm:text-[13px]">
                Pada skenario <strong className="font-semibold text-[#111214]">identik (best case top-down)</strong>, setiap pasangan token cocok langsung bergerak diagonal sehingga hanya{' '}
                <code className="font-mono text-[#111214]">O(n)</code> sel memo yang disentuh. Sebaliknya, pada skenario{' '}
                <strong className="font-semibold text-[#111214]">disjoint (worst case)</strong>, seluruh{' '}
                <code className="font-mono text-[#111214]">n × m</code> sel dieksplorasi disertai biaya alokasi <em>stack frame</em> per pemanggilan fungsi—yang menjelaskan mengapa pada Big-O sama, waktu aktual iteratif umumnya lebih cepat dan terhindar dari risiko <em>stack overflow</em>.
              </p>
            </article>
          </div>

          {/* Comparative Evaluation Table */}
          <div className="overflow-x-auto border border-[#DCDAD3] bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b-2 border-[#111214] bg-[#FAF9F6] font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
                  <th className="px-4 py-2.5 font-medium">Aspek Evaluasi</th>
                  <th className="px-4 py-2.5 font-semibold text-[#163F9E]">
                    Iterative LCS (Bottom-Up DP)
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-[#0E6B63]">
                    Recursive LCS (Top-Down Memo)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCDAD3] text-[#272A30]">
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#111214]">
                    Kompleksitas Waktu
                  </td>
                  <td className="px-4 py-3 font-mono">O(n × m) konsisten</td>
                  <td className="px-4 py-3 font-mono">
                    O(n × m) worst-case; O(n) jika identik
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#111214]">
                    Kompleksitas Ruang
                  </td>
                  <td className="px-4 py-3 font-mono">O(n × m)</td>
                  <td className="px-4 py-3 font-mono">
                    O(n × m) + O(n + m) call stack
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#111214]">
                    Kelebihan Utama
                  </td>
                  <td className="px-4 py-3">
                    Bebas risiko stack overflow, akses memori linear cepat, performa stabil pada semua skenario.
                  </td>
                  <td className="px-4 py-3">
                    Ekspresi langsung mengikuti definisi relasi rekurens matematis; melewati subproblem tak terpakai saat cocok penuh.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#111214]">
                    Kekurangan Utama
                  </td>
                  <td className="px-4 py-3">
                    Selalu mengisi 100% sel tabel bahkan ketika kedua sequence identik.
                  </td>
                  <td className="px-4 py-3">
                    Overhead pemanggilan fungsi rekursif dan rentan stack overflow pada input ribuan elemen yang tidak cocok.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* PART 2: ACTUAL EXPERIMENTAL RESULTS */}
      <section className="space-y-6 border-t-2 border-[#111214] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#DCDAD3] pb-3.5">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0E6B63]">
              Bagian II · Interpretasi Empiris
            </span>
            <h2 className="mt-0.5 font-display text-xl font-bold tracking-[-0.02em] text-[#111214]">
              Analisis Berdasarkan Hasil Benchmark Aktual
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#747A86]">
            {benchmarkSession
              ? `SUMBER: ${formatScenarioName(benchmarkSession.scenario)}`
              : 'STATUS: MENUNGGU PENGUKURAN'}
          </span>
        </div>

        {!benchmarkSession || benchmarkSession.rows.length === 0 ? (
          <div className="flex flex-col justify-between gap-4 border border-[#DCDAD3] bg-white p-6 sm:flex-row sm:items-center">
            <div className="max-w-2xl space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A16207]">
                Data Empiris Belum Tersedia
              </p>
              <p className="text-xs leading-relaxed text-[#4B505B]">
                Analisis empiris tidak pernah mengarang kesimpulan tanpa pengukuran aktual. Jalankan benchmark terlebih dahulu agar sistem dapat membandingkan rasio pertumbuhan kuadratik aktual terhadap prediksi teoritis O(n²).
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setActivePage('benchmark')}
            >
              Ke Benchmark Lab
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {smallestRow && largestRow && expectedQuadraticGrowth !== null && (
              <div className="grid grid-cols-1 divide-y divide-[#DCDAD3] border-y border-[#DCDAD3] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
                <div className="p-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                    Prediksi Pertumbuhan O(n²)
                  </span>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#111214] tabular-nums">
                    ~{expectedQuadraticGrowth.toFixed(1)}×
                  </p>
                  <p className="mt-1 text-xs text-[#4B505B]">
                    Kenaikan n: {smallestRow.inputSize} → {largestRow.inputSize} (
                    {sizeMultiplier?.toFixed(1)}× ukuran)
                  </p>
                </div>

                <div className="p-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#163F9E]">
                    Pertumbuhan Aktual Iterative
                  </span>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#111214] tabular-nums">
                    {actualIterGrowth !== null
                      ? `${actualIterGrowth.toFixed(1)}×`
                      : '—'}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#4B505B] tabular-nums">
                    {formatMs(smallestRow.iterativeTimeMs)} →{' '}
                    {formatMs(largestRow.iterativeTimeMs)}
                  </p>
                </div>

                <div className="p-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#0E6B63]">
                    Pertumbuhan Aktual Recursive
                  </span>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#111214] tabular-nums">
                    {actualRecGrowth !== null
                      ? `${actualRecGrowth.toFixed(1)}×`
                      : '—'}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#4B505B] tabular-nums">
                    {formatMs(smallestRow.recursiveTimeMs)} →{' '}
                    {formatMs(largestRow.recursiveTimeMs)}
                  </p>
                </div>
              </div>
            )}

            <div className="border-l-2 border-[#163F9E] bg-white p-5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#163F9E]">
                Kesimpulan Empiris ({formatScenarioName(benchmarkSession.scenario)})
              </p>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#272A30]">
                {empiricalSummary.details.map((line, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-[#747A86]">0{i + 1}.</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
