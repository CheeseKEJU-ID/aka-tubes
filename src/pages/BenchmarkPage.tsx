import { useRef, useState } from 'react';
import {
  Download,
  Gauge,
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
import { Badge } from '../components/common/Badge';
import { useAppContext } from '../context/AppContext';
import { exportBenchmarkToCSV, triggerFileDownload } from '../data/csvParser';
import type { BenchmarkScenario } from '../types/lcs';
import { formatScenarioName } from '../utils/formatters';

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

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <section className="space-y-5 rounded-xl border border-[#242C3D] bg-[#161B26] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242C3D] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                Konfigurasi Benchmark Engine
              </h2>
              <Badge variant="cyan">performance.now()</Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Setiap ukuran input diuji pada sequence yang identik untuk Iterative &amp; Recursive dengan warm-up dan pengulangan rata-rata.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {benchmarkSession && (
              <>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  disabled={isRunning}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#242C3D] bg-[#12161F] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-600 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-400" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={clearBenchmarkData}
                  disabled={isRunning}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#242C3D] bg-[#12161F] px-3 py-1.5 text-xs font-medium text-slate-400 hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus Hasil
                </button>
              </>
            )}
          </div>
        </div>

        {/* Input Size Chips */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-300">
            Ukuran Input Pengujian (n = m)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {Array.from(new Set([...DEFAULT_PRESET_SIZES, ...selectedSizes]))
              .sort((a, b) => a - b)
              .map((size) => {
                const active = selectedSizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={isRunning}
                    onClick={() => toggleSize(size)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors tabular-nums ${
                      active
                        ? 'border-indigo-500/60 bg-indigo-500/20 text-indigo-200'
                        : 'border-[#242C3D] bg-[#12161F] text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}

            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={3000}
                value={customSizeInput}
                disabled={isRunning}
                onChange={(e) => setCustomSizeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddCustomSize();
                }}
                placeholder="Ukuran lain..."
                className="w-28 rounded-lg border border-[#242C3D] bg-[#0B0D12] px-2.5 py-1.5 font-mono text-xs text-slate-200 placeholder-slate-600 outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                disabled={isRunning}
                onClick={handleAddCustomSize}
                className="inline-flex items-center gap-1 rounded-lg border border-[#242C3D] bg-[#12161F] px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-600"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah
              </button>
            </div>
          </div>
        </div>

        {/* Scenario, Trials, Warmup */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <label
              htmlFor="bench-scenario"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Skenario Data Uji
            </label>
            <select
              id="bench-scenario"
              value={scenario}
              disabled={isRunning}
              onChange={(e) => setScenario(e.target.value as BenchmarkScenario)}
              className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
            >
              {(['random', 'identical', 'disjoint', 'snap_derived'] as const).map(
                (sc) => (
                  <option key={sc} value={sc}>
                    {formatScenarioName(sc)}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="bench-trials"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Jumlah Pengulangan (Trials)
            </label>
            <select
              id="bench-trials"
              value={trials}
              disabled={isRunning}
              onChange={(e) => setTrials(Number(e.target.value))}
              className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-2 font-mono text-xs text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value={3}>3 kali (Cepat)</option>
              <option value={5}>5 kali (Standar)</option>
              <option value={10}>10 kali (Presisi Tinggi)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="bench-warmup"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Warm-up Runs
            </label>
            <select
              id="bench-warmup"
              value={warmupRuns}
              disabled={isRunning}
              onChange={(e) => setWarmupRuns(Number(e.target.value))}
              className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-2 font-mono text-xs text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value={1}>1 warm-up</option>
              <option value={2}>2 warm-up</option>
              <option value={3}>3 warm-up</option>
            </select>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* Run / Stop & Progress */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#242C3D] pt-4">
          <div className="flex-1 min-w-[200px]">
            {isRunning && progress ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-cyan-300">{progress.statusMessage}</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {progressPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B0D12]">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Terpilih {selectedSizes.length} ukuran input:{' '}
                <span className="font-mono text-slate-300">
                  [{selectedSizes.join(', ')}]
                </span>
              </p>
            )}
          </div>

          {!isRunning ? (
            <button
              type="button"
              onClick={handleRunBenchmark}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {benchmarkSession ? 'Uji Ulang Benchmark' : 'Jalankan Benchmark'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAbort}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-500/50 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Hentikan Benchmark
            </button>
          )}
        </div>
      </section>

      {/* Chart & Table */}
      <BenchmarkChart rows={benchmarkSession?.rows ?? []} />
      <BenchmarkTable session={benchmarkSession} />
    </div>
  );
}
