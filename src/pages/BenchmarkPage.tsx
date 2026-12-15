import { useRef, useState } from 'react';
import {
  Download,
  Play,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import {
  type BenchmarkProgress,
  runBenchmarkSuite,
} from '../benchmark/benchmarkEngine';
import { BenchmarkChart } from '../components/benchmark/BenchmarkChart';
import { BenchmarkTable } from '../components/benchmark/BenchmarkTable';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { useAppContext } from '../context/AppContext';
import { exportBenchmarkToCSV, triggerFileDownload } from '../data/csvParser';
import { cn } from '../lib/cn';
import type { BenchmarkScenario } from '../types/lcs';
import { formatMs, formatScenarioName } from '../utils/formatters';

const DEFAULT_PRESET_SIZES = [10, 20, 50, 100, 200, 500, 1000, 2000];

export function BenchmarkPage() {
  const { benchmarkSession, setBenchmarkSession, clearBenchmarkData } =
    useAppContext();

  const [selectedSizes, setSelectedSizes] = useState<number[]>(DEFAULT_PRESET_SIZES);
  const [customSizeInput, setCustomSizeInput] = useState<string>('');
  const [scenario, setScenario] = useState<BenchmarkScenario>('random');
  const [trials, setTrials] = useState<number>(5);
  const [warmupRuns, setWarmupRuns] = useState<number>(2);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [progress, setProgress] = useState<BenchmarkProgress | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const toggleSize = (size: number) => {
    setSelectedSizes((prev) =>
      prev.includes(size)
        ? prev.filter((s) => s !== size)
        : [...prev, size].sort((a, b) => a - b)
    );
  };

  const handleAddCustomSize = () => {
    const parsed = Number(customSizeInput);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 3000) {
      setErrorMsg('Ukuran input kustom harus berupa bilangan bulat antara 1 dan 3000.');
      return;
    }
    setErrorMsg(null);
    if (!selectedSizes.includes(parsed)) {
      setSelectedSizes((prev) => [...prev, parsed].sort((a, b) => a - b));
    }
    setCustomSizeInput('');
  };

  const handleRunBenchmark = async () => {
    if (selectedSizes.length === 0) {
      setErrorMsg('Pilih minimal satu ukuran input untuk diuji.');
      return;
    }

    setErrorMsg(null);
    setIsRunning(true);
    setProgress({
      completedCount: 0,
      totalCount: selectedSizes.length,
      currentSize: selectedSizes[0],
      statusMessage: 'Mempersiapkan pengujian benchmark...',
    });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const session = await runBenchmarkSuite(
        {
          sizes: selectedSizes,
          scenario,
          trials,
          warmupRuns,
        },
        (p) => setProgress(p),
        controller.signal
      );
      setBenchmarkSession(session);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMsg('Pengujian benchmark dihentikan oleh pengguna.');
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat menjalankan benchmark.'
        );
      }
    } finally {
      setIsRunning(false);
      abortRef.current = null;
    }
  };

  const handleAbort = () => {
    abortRef.current?.abort();
  };

  const handleExportCSV = () => {
    if (!benchmarkSession) return;
    const csv = exportBenchmarkToCSV(benchmarkSession);
    triggerFileDownload(
      `lcs-benchmark-${benchmarkSession.scenario}-${Date.now()}.csv`,
      csv
    );
  };

  const progressPct =
    progress && progress.totalCount > 0
      ? Math.round((progress.completedCount / progress.totalCount) * 100)
      : 0;

  const largestRow =
    benchmarkSession && benchmarkSession.rows.length > 0
      ? benchmarkSession.rows[benchmarkSession.rows.length - 1]
      : null;

  const stackLimitRow = benchmarkSession?.rows.find((r) => r.recursiveTimeMs === null);

  return (
    <div className="space-y-8">
      {/* Lab Masthead */}
      <header className="flex flex-col justify-between gap-4 border-b border-[#DCDAD3] pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#747A86]">
            03 // Laboratorium Pengukuran Performa
          </span>
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#111214] sm:text-3xl">
            Empirical Benchmark Lab
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-[#4B505B] sm:text-sm">
            Mengukur waktu eksekusi aktual Iterative Bottom-Up DP dan Recursive Top-Down Memoization pada pasangan sequence identik menggunakan <code className="font-mono text-[#111214]">performance.now()</code>.
          </p>
        </div>

        {benchmarkSession && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              disabled={isRunning}
            >
              <Download className="h-3.5 w-3.5 text-[#157347]" />
              Export CSV
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearBenchmarkData}
              disabled={isRunning}
              className="hover:text-[#B91C1C]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus Hasil
            </Button>
          </div>
        )}
      </header>

      {/* Asymmetric Lab Split: Left Sticky Control Rail (4 cols) + Right Telemetry Stage (8 cols) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Control Rail */}
        <aside className="min-w-0 border border-[#DCDAD3] border-t-2 border-t-[#111214] bg-white p-5 lg:sticky lg:top-20 lg:col-span-4">
          <div className="space-y-5">
            <div className="border-b border-[#DCDAD3] pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                Konfigurasi Suite
              </span>
              <h2 className="mt-0.5 font-display text-base font-bold text-[#111214]">
                Parameter Eksperimen
              </h2>
            </div>

            {/* Sizes Grid */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#111214]">
                  Ukuran Input (n = m)
                </span>
                <span className="font-mono text-[11px] text-[#747A86] tabular-nums">
                  {selectedSizes.length} terpilih
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {Array.from(new Set([...DEFAULT_PRESET_SIZES, ...selectedSizes]))
                  .sort((a, b) => a - b)
                  .map((size) => {
                    const active = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={isRunning}
                        aria-pressed={active}
                        onClick={() => toggleSize(size)}
                        className={cn(
                          'h-8 rounded-[2px] border font-mono text-xs font-medium transition-colors tabular-nums',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163F9E]/40',
                          active
                            ? 'border-[#111214] bg-[#111214] text-white'
                            : 'border-[#DCDAD3] bg-[#FAF9F6] text-[#4B505B] hover:border-[#111214] hover:text-[#111214]'
                        )}
                      >
                        {size}
                      </button>
                    );
                  })}
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <Input
                  type="number"
                  min={1}
                  max={3000}
                  value={customSizeInput}
                  disabled={isRunning}
                  onChange={(e) => setCustomSizeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddCustomSize();
                  }}
                  placeholder="Ukuran kustom (1–3000)"
                  className="h-8 flex-1 font-mono"
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isRunning}
                  onClick={handleAddCustomSize}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah
                </Button>
              </div>
            </div>

            {/* Scenario */}
            <div className="space-y-1.5">
              <label
                htmlFor="bench-scenario"
                className="block text-xs font-semibold text-[#111214]"
              >
                Skenario Data Uji
              </label>
              <Select
                id="bench-scenario"
                value={scenario}
                disabled={isRunning}
                onChange={(e) => setScenario(e.target.value as BenchmarkScenario)}
              >
                {(['random', 'identical', 'disjoint', 'snap_derived'] as const).map(
                  (sc) => (
                    <option key={sc} value={sc}>
                      {formatScenarioName(sc)}
                    </option>
                  )
                )}
              </Select>
            </div>

            {/* Trials & Warmup */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="bench-trials"
                  className="mb-1.5 block text-xs font-semibold text-[#111214]"
                >
                  Trials
                </label>
                <Select
                  id="bench-trials"
                  value={trials}
                  disabled={isRunning}
                  onChange={(e) => setTrials(Number(e.target.value))}
                  className="font-mono"
                >
                  <option value={3}>3× (Cepat)</option>
                  <option value={5}>5× (Standar)</option>
                  <option value={10}>10× (Presisi)</option>
                </Select>
              </div>

              <div>
                <label
                  htmlFor="bench-warmup"
                  className="mb-1.5 block text-xs font-semibold text-[#111214]"
                >
                  Warm-up
                </label>
                <Select
                  id="bench-warmup"
                  value={warmupRuns}
                  disabled={isRunning}
                  onChange={(e) => setWarmupRuns(Number(e.target.value))}
                  className="font-mono"
                >
                  <option value={1}>1× warm-up</option>
                  <option value={2}>2× warm-up</option>
                  <option value={3}>3× warm-up</option>
                </Select>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="border-l-2 border-[#B91C1C] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
              >
                {errorMsg}
              </div>
            )}

            {/* Progress & Primary Trigger */}
            <div className="space-y-3 border-t border-[#DCDAD3] pt-4">
              {isRunning && progress && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0E6B63]">
                      {progress.statusMessage}
                    </span>
                    <span className="font-mono text-[#4B505B] tabular-nums">
                      {progressPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden bg-[#EAE8E1]">
                    <div
                      className="h-full bg-[#163F9E] transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {!isRunning ? (
                <Button
                  variant="primary"
                  onClick={handleRunBenchmark}
                  className="w-full"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {benchmarkSession ? 'Uji Ulang Benchmark' : 'Jalankan Benchmark'}
                </Button>
              ) : (
                <Button
                  variant="destructive"
                  onClick={handleAbort}
                  className="w-full"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Hentikan Benchmark
                </Button>
              )}
            </div>
          </div>
        </aside>

        {/* Right Telemetry Stage */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {benchmarkSession && benchmarkSession.rows.length > 0 ? (
            <>
              {/* Compact Session Summary Ledger */}
              <div className="grid grid-cols-1 divide-y divide-[#DCDAD3] border-y border-[#DCDAD3] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="py-3 sm:pr-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                    Ukuran Maksimum
                  </span>
                  <p className="mt-1 font-display text-xl font-bold text-[#111214] tabular-nums">
                    n = {largestRow?.inputSize}
                  </p>
                  <p className="font-mono text-[11px] text-[#4B505B]">
                    Iter: {formatMs(largestRow?.iterativeTimeMs)}
                  </p>
                </div>

                <div className="py-3 sm:px-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                    Batas Stack Rekursif
                  </span>
                  <p className="mt-1 font-display text-xl font-bold text-[#111214] tabular-nums">
                    {stackLimitRow ? `n = ${stackLimitRow.inputSize}` : 'Aman'}
                  </p>
                  <p className="text-[11px] text-[#4B505B]">
                    {stackLimitRow
                      ? 'RangeError terdeteksi pada rekursi'
                      : 'Semua ukuran selesai tanpa overflow'}
                  </p>
                </div>

                <div className="py-3 sm:pl-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                    Validasi Kesetaraan
                  </span>
                  <p className="mt-1 font-display text-xl font-bold text-[#157347] tabular-nums">
                    {
                      benchmarkSession.rows.filter((r) => r.validationPassed)
                        .length
                    }
                    /{benchmarkSession.rows.length} Lulus
                  </p>
                  <p className="text-[11px] text-[#4B505B]">
                    Panjang &amp; subsequence terverifikasi
                  </p>
                </div>
              </div>

              <BenchmarkChart rows={benchmarkSession.rows} />
              <BenchmarkTable session={benchmarkSession} />
            </>
          ) : (
            /* Informative Experimental Protocol Readiness (Replaces Dual Empty Cards) */
            <div className="space-y-6 border border-[#DCDAD3] bg-white p-6">
              <div className="border-b border-[#DCDAD3] pb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#747A86]">
                  Protokol Pengukuran Empiris
                </span>
                <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-[#111214]">
                  Siap Mengukur Skala Kompleksitas O(n × m)
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B505B]">
                  Setiap ukuran input dijalankan terhadap pasangan sequence deterministik yang persis sama bagi kedua algoritma. Engine melakukan pemanasan JIT (warm-up), pergantian urutan eksekusi antar-trial, serta adaptive batching pada ukuran kecil agar pengukuran bebas dari bias timer.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="border-l-2 border-[#163F9E] pl-3.5">
                  <p className="font-mono text-[11px] font-semibold text-[#163F9E]">
                    01 · Random &amp; SNAP-Derived
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B505B]">
                    Menguji campuran 6 token aktivitas sosial atau urutan yang diturunkan dari derajat graf ego-Facebook.
                  </p>
                </div>
                <div className="border-l-2 border-[#0E6B63] pl-3.5">
                  <p className="font-mono text-[11px] font-semibold text-[#0E6B63]">
                    02 · Identical vs Disjoint
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B505B]">
                    Memperlihatkan kontras tajam top-down memoization: O(n) pada sequence identik vs O(n×m) penuh plus risiko stack overflow pada sequence disjoint.
                  </p>
                </div>
              </div>

              <div className="border-t border-[#DCDAD3] pt-4 font-mono text-[11px] text-[#747A86]">
                Pilih parameter di panel kiri lalu tekan{' '}
                <strong className="text-[#111214]">Jalankan Benchmark</strong> untuk menghasilkan kurva grafik dan tabel pengukuran.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
