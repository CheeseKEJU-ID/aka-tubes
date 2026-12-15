import { ArrowUpRight, Play } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAppContext } from '../context/AppContext';
import {
  formatMs,
  formatScenarioName,
  formatTimestamp,
} from '../utils/formatters';

export function DashboardPage() {
  const {
    setActivePage,
    analysisHistory,
    lastAnalysis,
    benchmarkSession,
    benchmarkCount,
    sharedSequences,
  } = useAppContext();

  const lastValidBenchRows =
    benchmarkSession?.rows.filter((r) => r.validationPassed).length ?? 0;

  const latestBenchSummary = benchmarkSession
    ? `${benchmarkSession.rows.length} ukuran (${
        benchmarkSession.rows[benchmarkSession.rows.length - 1]?.inputSize ?? 0
      } maks)`
    : 'Belum Diuji';

  const consistencyValue =
    benchmarkSession && lastValidBenchRows === benchmarkSession.rows.length
      ? '100% Identik'
      : lastAnalysis
        ? 'Terverifikasi'
        : 'Siap Diuji';

  return (
    <div className="space-y-10">
      {/* 01 // EDITORIAL MONOGRAPH HERO */}
      <section className="grid grid-cols-1 gap-8 border-b border-[#111214] pb-8 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 space-y-5 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#747A86]">
            <span>Modul Riset AKA · 2026/2027</span>
            <span className="text-[#D4D1C8]">/</span>
            <span className="text-[#163F9E]">Dynamic Programming</span>
            <span className="text-[#D4D1C8]">/</span>
            <span>LCS Sequence Lab</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold leading-[1.1] tracking-[-0.035em] text-[#111214] sm:text-[42px]">
            LCS Social Sequence Analyzer
          </h1>

          <p className="max-w-2xl text-[15px] leading-[1.65] text-[#4B505B]">
            Instrumen komputasi akademik untuk mengekstrak{' '}
            <strong className="font-semibold text-[#111214]">
              Longest Common Subsequence (LCS)
            </strong>{' '}
            dari urutan interaksi pengguna media sosial dan mengukur performa empiris antara pendekatan{' '}
            <span className="font-medium text-[#163F9E]">
              Iterative Bottom-Up DP
            </span>{' '}
            dan{' '}
            <span className="font-medium text-[#0E6B63]">
              Recursive Top-Down Memoization
            </span>
            .
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              variant="primary"
              onClick={() => setActivePage('analyzer')}
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Buka Sequence Analyzer
            </Button>
            <Button
              variant="outline"
              onClick={() => setActivePage('benchmark')}
            >
              Jalankan Benchmark Empiris
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Specification & Workspace Sidebar Rail */}
        <aside className="flex min-w-0 flex-col justify-between gap-5 border-t border-[#DCDAD3] pt-5 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="space-y-3">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#747A86]">
              Parameter Sistem Aktif
            </p>
            <dl className="divide-y divide-[#DCDAD3] border-y border-[#DCDAD3] text-xs">
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#4B505B]">Sequence Terpasang</dt>
                <dd className="font-mono font-semibold text-[#111214] tabular-nums">
                  {sharedSequences.seqA.length} × {sharedSequences.seqB.length} token
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#4B505B]">Kompleksitas Asimtotik</dt>
                <dd className="font-mono font-semibold text-[#163F9E]">
                  O(n × m)
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#4B505B]">Referensi Dataset</dt>
                <dd className="font-mono text-[#0E6B63]">SNAP ego-Facebook</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#747A86]">
              Alfabet Aktivitas Sosial (Σ)
            </p>
            <p className="font-mono text-[11px] leading-relaxed text-[#111214]">
              POST · LIKE · COMMENT · SHARE · FOLLOW · REACT
            </p>
          </div>
        </aside>
      </section>

      {/* 02 // COMPACT TELEMETRY LEDGER (UNBOXED HAIRLINE STRIP) */}
      <section aria-label="Ringkasan telemetri pengujian">
        <div className="grid grid-cols-1 gap-px border-b border-[#DCDAD3] bg-[#DCDAD3] sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-[#F4F3EF] py-3.5 sm:pr-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
              01 · Pengujian Sequence
            </span>
            <p className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-[#111214] tabular-nums">
              {analysisHistory.length}
            </p>
            <p className="mt-1 truncate text-xs text-[#4B505B]">
              {lastAnalysis
                ? `Terakhir: LCS = ${
                    lastAnalysis.iterativeResult?.length ??
                    lastAnalysis.recursiveResult?.length ??
                    0
                  }`
                : 'Belum ada sequence dianalisis'}
            </p>
          </div>

          <div className="bg-[#F4F3EF] py-3.5 sm:pl-6 lg:px-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
              02 · Sesi Benchmark
            </span>
            <p className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-[#111214] tabular-nums">
              {benchmarkCount}
            </p>
            <p className="mt-1 truncate text-xs text-[#4B505B]">
              {benchmarkSession
                ? `Skenario: ${benchmarkSession.scenario}`
                : 'Siap dijalankan di Benchmark Lab'}
            </p>
          </div>

          <div className="bg-[#F4F3EF] py-3.5 sm:pr-6 lg:px-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
              03 · Cakupan Pengukuran
            </span>
            <p className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-[#111214] tabular-nums">
              {latestBenchSummary}
            </p>
            <p className="mt-1 truncate text-xs text-[#4B505B]">
              {benchmarkSession
                ? `${lastValidBenchRows}/${benchmarkSession.rows.length} ukuran tervalidasi`
                : 'Menunggu eksekusi benchmark'}
            </p>
          </div>

          <div className="bg-[#F4F3EF] py-3.5 sm:pl-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
              04 · Konsistensi Output
            </span>
            <p className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-[#157347] tabular-nums">
              {consistencyValue}
            </p>
            <p className="mt-1 truncate text-xs text-[#4B505B]">
              Kesetaraan Iteratif &amp; Rekursif
            </p>
          </div>
        </div>
      </section>

      {/* 03 // TECHNICAL ALGORITHM SPECIFICATION MATRIX (ASYMMETRIC, NO IDENTICAL CARDS) */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#747A86]">
              01 // Spesifikasi Algoritma
            </span>
            <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-[#111214]">
              Perbandingan Dua Pendekatan Dynamic Programming
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#4B505B]">
              Kedua implementasi memecahkan relasi rekurens LCS yang sama, namun berbeda pada urutan evaluasi state, lokalitas memori, dan overhead stack.
            </p>
          </div>

          <div className="border-l-2 border-[#111214] bg-[#EAE8E1]/70 px-4 py-3 font-mono text-[11px] leading-relaxed text-[#111214]">
            <p className="mb-1 text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
              Relasi Rekurens LCS(i, j)
            </p>
            <p>0, jika i = 0 atau j = 0</p>
            <p className="text-[#157347]">
              1 + LCS(i−1, j−1), jika A[i] = B[j]
            </p>
            <p className="text-[#4B505B]">
              max(LCS(i−1, j), LCS(i, j−1)), lainnya
            </p>
          </div>
        </div>

        <div className="min-w-0 overflow-x-auto lg:col-span-8">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#111214] text-[10px] font-mono uppercase tracking-[0.12em] text-[#747A86]">
                <th className="py-2.5 pr-4 font-medium">Dimensi</th>
                <th className="px-4 py-2.5 font-semibold text-[#163F9E]">
                  Iterative Bottom-Up DP
                </th>
                <th className="py-2.5 pl-4 font-semibold text-[#0E6B63]">
                  Recursive Top-Down + Memo
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCDAD3]">
              <tr>
                <th className="py-3 pr-4 font-medium text-[#111214] align-top">
                  Pendekatan Eksekusi
                </th>
                <td className="px-4 py-3 leading-relaxed text-[#4B505B]">
                  Mengisi matriks <code className="font-mono text-[#111214]">dp[0..n][0..m]</code> secara sekuensial baris demi baris dalam loop bersarang, lalu melakukan backtracking dari <code className="font-mono text-[#111214]">(n, m)</code>.
                </td>
                <td className="py-3 pl-4 leading-relaxed text-[#4B505B]">
                  Memanggil fungsi rekursif <code className="font-mono text-[#111214]">solve(i, j)</code> dari target <code className="font-mono text-[#111214]">(n, m)</code> dengan cache <code className="font-mono text-[#111214]">memo[i][j]</code> agar tiap state dihitung maksimal sekali.
                </td>
              </tr>
              <tr>
                <th className="py-3 pr-4 font-medium text-[#111214]">
                  Time Complexity
                </th>
                <td className="px-4 py-3 font-mono font-medium text-[#163F9E]">
                  O(n × m) konsisten
                </td>
                <td className="py-3 pl-4 font-mono font-medium text-[#0E6B63]">
                  O(n × m) worst · O(n) identik
                </td>
              </tr>
              <tr>
                <th className="py-3 pr-4 font-medium text-[#111214]">
                  Space Complexity
                </th>
                <td className="px-4 py-3 font-mono text-[#111214]">
                  O(n × m) tabel flat Int32Array
                </td>
                <td className="py-3 pl-4 font-mono text-[#111214]">
                  O(n × m) memo + O(n + m) call stack
                </td>
              </tr>
              <tr>
                <th className="py-3 pr-4 font-medium text-[#111214]">
                  Karakteristik Praktis
                </th>
                <td className="px-4 py-3 text-[#4B505B]">
                  Bebas batas kedalaman stack; akses memori linear yang ramah cache CPU.
                </td>
                <td className="py-3 pl-4 text-[#4B505B]">
                  Melewati subproblem tak terpakai saat mirip, tetapi dibatasi kapasitas call stack runtime.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 04 // ASYMMETRIC LOWER BAND: BENCHMARK LEDGER + INTEGRATED MODULE INDEX */}
      <section className="grid grid-cols-1 gap-8 border-t-2 border-[#111214] pt-7 lg:grid-cols-12 lg:gap-10">
        {/* Benchmark Empirical Summary */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#DCDAD3] pb-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#747A86]">
                02 // Telemetri Benchmark Terakhir
              </span>
              <h2 className="mt-0.5 font-display text-lg font-bold tracking-[-0.02em] text-[#111214]">
                {benchmarkSession
                  ? formatScenarioName(benchmarkSession.scenario)
                  : 'Pengukuran Performa Aktual'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('benchmark')}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#163F9E] hover:underline"
            >
              {benchmarkSession ? 'Lihat Detail Lengkap' : 'Buka Benchmark Lab'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {!benchmarkSession ? (
            <div className="space-y-4 bg-white p-5 border border-[#DCDAD3]">
              <div className="space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A16207]">
                  Status · Belum Ada Data Eksekusi
                </p>
                <p className="text-xs leading-relaxed text-[#4B505B]">
                  Aplikasi tidak pernah menampilkan angka benchmark sintetis sebelum pengukuran dijalankan langsung pada mesin Anda. Jalankan benchmark untuk membandingkan waktu eksekusi Iterative vs Recursive dari ukuran <code className="font-mono text-[#111214]">n = 10</code> hingga <code className="font-mono text-[#111214]">2000</code> dengan warm-up dan validasi otomatis.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCDAD3] pt-3">
                <span className="font-mono text-[11px] text-[#747A86]">
                  Skenario tersedia: Random · Identical · Disjoint · SNAP
                </span>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setActivePage('benchmark')}
                >
                  Mulai Pengukuran
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="font-mono text-[11px] text-[#747A86]">
                Diukur pada {formatTimestamp(benchmarkSession.timestamp)} ·{' '}
                {benchmarkSession.trials} trials · {benchmarkSession.warmupRuns} warm-up
              </p>
              <div className="overflow-x-auto border border-[#DCDAD3] bg-white">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DCDAD3] bg-[#FAF9F6] font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
                      <th className="px-3.5 py-2.5 font-medium">Input (n=m)</th>
                      <th className="px-3.5 py-2.5 text-right font-medium text-[#163F9E]">
                        Iterative
                      </th>
                      <th className="px-3.5 py-2.5 text-right font-medium text-[#0E6B63]">
                        Recursive
                      </th>
                      <th className="px-3.5 py-2.5 text-right font-medium">Rasio</th>
                      <th className="px-3.5 py-2.5 text-right font-medium">LCS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCDAD3] font-mono tabular-nums">
                    {benchmarkSession.rows.slice(0, 6).map((row) => (
                      <tr key={row.id} className="hover:bg-[#FAF9F6]">
                        <td className="px-3.5 py-2 font-semibold text-[#111214]">
                          {row.inputSize}
                        </td>
                        <td className="px-3.5 py-2 text-right text-[#111214]">
                          {formatMs(row.iterativeTimeMs)}
                        </td>
                        <td className="px-3.5 py-2 text-right text-[#111214]">
                          {row.recursiveTimeMs !== null ? (
                            formatMs(row.recursiveTimeMs)
                          ) : (
                            <span className="text-[#B91C1C]">Stack Limit</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2 text-right text-[#4B505B]">
                          {row.speedupRatio !== null
                            ? `${row.speedupRatio.toFixed(2)}×`
                            : '—'}
                        </td>
                        <td className="px-3.5 py-2 text-right font-semibold text-[#157347]">
                          {row.iterativeLCSLength}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Integrated Module Directory */}
        <div className="min-w-0 space-y-4 border-t border-[#DCDAD3] pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="border-b border-[#DCDAD3] pb-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#747A86]">
              03 // Direktori Modul
            </span>
            <h2 className="mt-0.5 font-display text-lg font-bold tracking-[-0.02em] text-[#111214]">
              Alur Kerja Eksperimen
            </h2>
          </div>

          <nav aria-label="Navigasi modul analisis" className="divide-y divide-[#DCDAD3]">
            {[
              {
                num: '02',
                page: 'analyzer' as const,
                title: 'Sequence Analyzer',
                desc: 'Input sequence manual/CSV, perbandingan hasil & validasi otomatis',
              },
              {
                num: '03',
                page: 'benchmark' as const,
                title: 'Benchmark Lab',
                desc: 'Uji skala n=10..2000, grafik linear/log & ekspor CSV',
              },
              {
                num: '04',
                page: 'visualizer' as const,
                title: 'Algorithm Visualizer',
                desc: 'Inspeksi sel DP bottom-up, backtracking & call stack rekursif',
              },
              {
                num: '05',
                page: 'analysis' as const,
                title: 'Complexity Analysis',
                desc: 'Pembahasan asimtotik Big-O & pertumbuhan empiris aktual',
              },
              {
                num: '06',
                page: 'report' as const,
                title: 'SNAP Case Study & Report',
                desc: 'Transformator graf ego-Facebook & generator draf PDF/Markdown',
              },
            ].map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => setActivePage(item.page)}
                className="group flex w-full items-baseline justify-between gap-4 py-3 text-left transition-colors hover:bg-[#EAE8E1]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#163F9E]/40"
              >
                <div className="flex items-baseline gap-3 min-w-0">
                  <span className="font-mono text-[11px] font-semibold text-[#747A86] transition-colors group-hover:text-[#163F9E]">
                    {item.num}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111214] group-hover:text-[#163F9E]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#4B505B]">
                      {item.desc}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#888D96] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#163F9E]" />
              </button>
            ))}
          </nav>

          {analysisHistory.length > 0 && (
            <div className="border-t border-[#DCDAD3] pt-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                Riwayat Analisis Terakhir
              </span>
              <p className="mt-1 truncate font-mono text-xs text-[#111214]">
                {analysisHistory[0].label} · {analysisHistory[0].lengthA}×
                {analysisHistory[0].lengthB} → LCS {analysisHistory[0].lcsLength}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
