import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  Gauge,
  GitBranch,
  Layers,
} from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { StatCard } from '../components/common/StatCard';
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
  } = useAppContext();

  const lastValidBenchRows =
    benchmarkSession?.rows.filter((r) => r.validationPassed).length ?? 0;

  const latestBenchSummary = benchmarkSession
    ? `${benchmarkSession.rows.length} ukuran (${
        benchmarkSession.rows[benchmarkSession.rows.length - 1]?.inputSize ?? 0
      } maks)`
    : 'Belum Diuji';

  return (
    <div className="space-y-6">
      {/* Concise Intro Banner */}
      <section className="rounded-xl border border-[#242C3D] bg-[#161B26] p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="indigo">Analisis Kompleksitas Algoritma</Badge>
              <Badge variant="cyan">Kompleksitas O(n × m)</Badge>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-100">
              LCS Social Sequence Analyzer
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Platform analisis dan benchmarking untuk membandingkan pola urutan aktivitas media sosial (
              <span className="font-mono text-xs text-slate-300">
                POST, LIKE, COMMENT, SHARE, FOLLOW, REACT
              </span>
              ) menggunakan algoritma <strong className="font-medium text-slate-200">Longest Common Subsequence (LCS)</strong> pendekatan{' '}
              <strong className="font-medium text-slate-200">Iteratif Bottom-Up DP</strong> dan{' '}
              <strong className="font-medium text-slate-200">Rekursif Top-Down Memoization</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setActivePage('analyzer')}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              <Activity className="h-4 w-4" />
              Mulai Uji Sequence
            </button>
            <button
              type="button"
              onClick={() => setActivePage('benchmark')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#242C3D] bg-[#12161F] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
            >
              <Gauge className="h-4 w-4 text-cyan-400" />
              Jalankan Benchmark
            </button>
          </div>
        </div>
      </section>

      {/* KPI Metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Pengujian Sequence"
          value={String(analysisHistory.length)}
          helper={
            lastAnalysis
              ? `Terakhir: LCS = ${
                  lastAnalysis.iterativeResult?.length ??
                  lastAnalysis.recursiveResult?.length ??
                  0
                }`
              : 'Belum ada analisis dijalankan'
          }
          icon={Activity}
          accent="indigo"
        />
        <StatCard
          label="Sesi Benchmark Dijalankan"
          value={String(benchmarkCount)}
          helper={
            benchmarkSession
              ? `Skenario: ${benchmarkSession.scenario}`
              : 'Jalankan di menu Benchmark'
          }
          icon={Gauge}
          accent="cyan"
        />
        <StatCard
          label="Ringkasan Benchmark Terakhir"
          value={latestBenchSummary}
          helper={
            benchmarkSession
              ? `${lastValidBenchRows}/${benchmarkSession.rows.length} ukuran tervalidasi`
              : 'Menunggu eksekusi aktual'
          }
          icon={BarChart3}
          accent="slate"
        />
        <StatCard
          label="Status Validasi Algoritma"
          value={
            benchmarkSession && lastValidBenchRows === benchmarkSession.rows.length
              ? '100% Konsisten'
              : lastAnalysis
                ? 'Terverifikasi'
                : 'Siap Diuji'
          }
          helper="Iteratif & Rekursif menghasilkan LCS identik"
          icon={CheckCircle2}
          accent="emerald"
        />
      </section>

      {/* Algorithm Comparison Overview Cards */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[#242C3D] bg-[#161B26] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Iterative LCS (Bottom-Up DP)
                </h3>
                <p className="text-xs text-slate-400">Tabel Matriks 2D + Backtracking</p>
              </div>
            </div>
            <Badge variant="indigo">O(n × m)</Badge>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Mengisi seluruh tabel <code className="text-slate-300">dp[0..n][0..m]</code> secara berurutan baris demi baris tanpa pemanggilan fungsi rekursif, lalu menelusuri balik dari <code className="text-slate-300">(n, m)</code> untuk memperoleh subsequence terpanjang.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#242C3D] pt-3 text-xs">
            <div>
              <span className="text-slate-500">Time Complexity</span>
              <p className="font-mono font-medium text-slate-200">O(n × m)</p>
            </div>
            <div>
              <span className="text-slate-500">Space Complexity</span>
              <p className="font-mono font-medium text-slate-200">O(n × m) tabel DP</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#242C3D] bg-[#161B26] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/15 text-cyan-400">
                <Cpu className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Recursive LCS (Top-Down + Memoization)
                </h3>
                <p className="text-xs text-slate-400">Rekursi Nyata + Cache Subproblem</p>
              </div>
            </div>
            <Badge variant="cyan">O(n × m)</Badge>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Menyelesaikan <code className="text-slate-300">solve(n, m)</code> secara top-down dengan menyimpan hasil subproblem pada cache <code className="text-slate-300">memo[i][j]</code> sehingga subproblem tumpang-tindih tidak dihitung ulang (menghindari ledakan <code className="text-slate-300">O(2^(n+m))</code>).
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#242C3D] pt-3 text-xs">
            <div>
              <span className="text-slate-500">Time Complexity</span>
              <p className="font-mono font-medium text-slate-200">O(n × m) memoized</p>
            </div>
            <div>
              <span className="text-slate-500">Space Complexity</span>
              <p className="font-mono font-medium text-slate-200">O(n × m) + Stack O(n+m)</p>
            </div>
          </div>
        </div>
      </section>

      {/* Last Benchmark Summary or Recent Analyses */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-[#242C3D] bg-[#161B26] p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Ringkasan Hasil Benchmark Terakhir
              </h3>
              <p className="text-xs text-slate-400">
                {benchmarkSession
                  ? `${formatScenarioName(benchmarkSession.scenario)} • ${formatTimestamp(
                      benchmarkSession.timestamp
                    )}`
                  : 'Data berasal langsung dari eksekusi benchmark aktual'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('benchmark')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
            >
              Buka Benchmark
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {!benchmarkSession ? (
            <EmptyState
              icon={Gauge}
              title="Belum Ada Pengukuran Benchmark"
              description="Jalankan suite benchmark (misalnya ukuran 10 hingga 2000) untuk melihat tabel perbandingan waktu eksekusi aktual di sini."
              action={
                <button
                  type="button"
                  onClick={() => setActivePage('benchmark')}
                  className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Ke Halaman Benchmark
                </button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#242C3D] text-slate-400">
                    <th className="py-2 pr-3 font-medium">Size</th>
                    <th className="py-2 px-3 text-right font-medium text-indigo-300">
                      Iterative (ms)
                    </th>
                    <th className="py-2 px-3 text-right font-medium text-cyan-300">
                      Recursive (ms)
                    </th>
                    <th className="py-2 pl-3 text-right font-medium">LCS Len</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#242C3D] font-mono tabular-nums">
                  {benchmarkSession.rows.slice(0, 6).map((row) => (
                    <tr key={row.id}>
                      <td className="py-2 pr-3 text-slate-200">{row.inputSize}</td>
                      <td className="py-2 px-3 text-right text-slate-200">
                        {formatMs(row.iterativeTimeMs)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-200">
                        {row.recursiveTimeMs !== null
                          ? formatMs(row.recursiveTimeMs)
                          : 'Stack Limit'}
                      </td>
                      <td className="py-2 pl-3 text-right text-emerald-300">
                        {row.iterativeLCSLength}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Navigation & Recent Runs */}
        <div className="flex flex-col justify-between space-y-4 rounded-xl border border-[#242C3D] bg-[#161B26] p-5 lg:col-span-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Navigasi Modul Analisis
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Akses fitur utama aplikasi sesuai alur pengujian Tugas Besar.
            </p>
            <div className="mt-4 space-y-2">
              {[
                {
                  page: 'visualizer' as const,
                  title: 'Algorithm Visualizer',
                  desc: 'Simulasi langkah pengisian tabel DP & memoization',
                  icon: GitBranch,
                },
                {
                  page: 'analysis' as const,
                  title: 'Performance Analysis',
                  desc: 'Analisis Big-O teoritis & interpretasi hasil empiris',
                  icon: BarChart3,
                },
                {
                  page: 'report' as const,
                  title: 'Studi Kasus SNAP & Laporan',
                  desc: 'Referensi Stanford SNAP dan generator laporan PDF/MD',
                  icon: Activity,
                },
              ].map((nav) => {
                const Icon = nav.icon;
                return (
                  <button
                    key={nav.page}
                    type="button"
                    onClick={() => setActivePage(nav.page)}
                    className="flex w-full items-center justify-between rounded-lg border border-[#242C3D] bg-[#12161F] p-3 text-left transition-colors hover:border-indigo-500/40 hover:bg-[#1a202d]"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4 text-indigo-400" />
                      <div>
                        <p className="text-xs font-semibold text-slate-200">
                          {nav.title}
                        </p>
                        <p className="text-[11px] text-slate-500">{nav.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                  </button>
                );
              })}
            </div>
          </div>

          {analysisHistory.length > 0 && (
            <div className="border-t border-[#242C3D] pt-3">
              <p className="mb-1.5 text-[11px] font-medium text-slate-400">
                Analisis Sequence Terakhir
              </p>
              <p className="truncate text-xs text-slate-200">
                {analysisHistory[0].label} — {analysisHistory[0].lengthA} ×{' '}
                {analysisHistory[0].lengthB} → LCS {analysisHistory[0].lcsLength}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
