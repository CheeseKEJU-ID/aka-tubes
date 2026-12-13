import { useEffect, useMemo, useState } from 'react';
import {
  FastForward,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  generateIterativeSteps,
  generateRecursiveSteps,
} from '../algorithms/visualizerSteps';
import { Badge } from '../components/common/Badge';
import { IterativeDPView } from '../components/visualizer/IterativeDPView';
import { RecursiveMemoView } from '../components/visualizer/RecursiveMemoView';
import { useAppContext } from '../context/AppContext';
import { normalizeSequenceInput } from '../data/csvParser';

const MAX_VISUALIZER_TOKENS = 12;

export function VisualizerPage() {
  const { sharedSequences } = useAppContext();

  const [rawA, setRawA] = useState<string>(() =>
    sharedSequences.seqA.slice(0, MAX_VISUALIZER_TOKENS).join(', ')
  );
  const [rawB, setRawB] = useState<string>(() =>
    sharedSequences.seqB.slice(0, MAX_VISUALIZER_TOKENS).join(', ')
  );
  const [vizMode, setVizMode] = useState<'iterative' | 'recursive'>('iterative');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(550);

  // Sync if user clicked "Visualisasikan Langkah DP" from Analyzer
  useEffect(() => {
    setRawA(sharedSequences.seqA.slice(0, MAX_VISUALIZER_TOKENS).join(', '));
    setRawB(sharedSequences.seqB.slice(0, MAX_VISUALIZER_TOKENS).join(', '));
    setStepIdx(0);
    setIsPlaying(false);
  }, [sharedSequences]);

  const parsedA = useMemo(() => normalizeSequenceInput(rawA), [rawA]);
  const parsedB = useMemo(() => normalizeSequenceInput(rawB), [rawB]);

  const isTruncated =
    parsedA.length > MAX_VISUALIZER_TOKENS || parsedB.length > MAX_VISUALIZER_TOKENS;
  const seqA = useMemo(
    () => parsedA.slice(0, MAX_VISUALIZER_TOKENS),
    [parsedA]
  );
  const seqB = useMemo(
    () => parsedB.slice(0, MAX_VISUALIZER_TOKENS),
    [parsedB]
  );

  const iterSteps = useMemo(
    () => generateIterativeSteps(seqA, seqB),
    [seqA, seqB]
  );
  const recSteps = useMemo(
    () => generateRecursiveSteps(seqA, seqB),
    [seqA, seqB]
  );

  const totalSteps = vizMode === 'iterative' ? iterSteps.length : recSteps.length;
  const clampedStep = Math.min(stepIdx, Math.max(0, totalSteps - 1));

  useEffect(() => {
    if (!isPlaying) return;
    if (clampedStep >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1));
    }, speedMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, clampedStep, totalSteps, speedMs]);

  const handleModeSwitch = (nextMode: 'iterative' | 'recursive') => {
    setIsPlaying(false);
    setStepIdx(0);
    setVizMode(nextMode);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIdx(0);
  };

  const handleJumpEnd = () => {
    setIsPlaying(false);
    setStepIdx(Math.max(0, totalSteps - 1));
  };

  return (
    <div className="space-y-5">
      {/* Compact Sequence Editor & Playback Controls */}
      <section className="space-y-4 rounded-xl border border-[#242C3D] bg-[#161B26] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242C3D] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-100">
                Kontrol Simulasi Algoritma LCS
              </h2>
              <Badge variant="indigo">Maks. {MAX_VISUALIZER_TOKENS} Token</Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Amati setiap transisi sel DP, jalur backtracking, atau call stack dan memoization secara bertahap.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-[#242C3D] bg-[#12161F] p-1">
            <button
              type="button"
              onClick={() => handleModeSwitch('iterative')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                vizMode === 'iterative'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Iterative (Tabel DP)
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('recursive')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                vizMode === 'recursive'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Recursive (Call Stack &amp; Memo)
            </button>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label
              htmlFor="viz-seq-a"
              className="mb-1 block text-xs font-medium text-slate-300"
            >
              User A ({seqA.length} token)
            </label>
            <input
              id="viz-seq-a"
              type="text"
              value={rawA}
              onChange={(e) => {
                setRawA(e.target.value);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label
              htmlFor="viz-seq-b"
              className="mb-1 block text-xs font-medium text-slate-300"
            >
              User B ({seqB.length} token)
            </label>
            <input
              id="viz-seq-b"
              type="text"
              value={rawB}
              onChange={(e) => {
                setRawB(e.target.value);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {isTruncated && (
          <p className="text-[11px] text-amber-300">
            Catatan: Visualisasi membatasi tampilan hingga {MAX_VISUALIZER_TOKENS} token pertama agar matriks tetap mudah dibaca.
          </p>
        )}

        {/* Playback Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#242C3D] bg-[#12161F] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (clampedStep >= totalSteps - 1) setStepIdx(0);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Start
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.max(0, p - 1));
              }}
              disabled={clampedStep === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-[#242C3D] bg-[#161B26] px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-600 disabled:opacity-40"
            >
              <SkipBack className="h-3.5 w-3.5" />
              Prev
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.min(totalSteps - 1, p + 1));
              }}
              disabled={clampedStep >= totalSteps - 1}
              className="inline-flex items-center gap-1 rounded-lg border border-[#242C3D] bg-[#161B26] px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-600 disabled:opacity-40"
            >
              <SkipForward className="h-3.5 w-3.5" />
              Next Step
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-[#242C3D] bg-[#161B26] px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={handleJumpEnd}
              className="inline-flex items-center gap-1 rounded-lg border border-[#242C3D] bg-[#161B26] px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-600"
            >
              <FastForward className="h-3.5 w-3.5" />
              Akhir
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <span>Kecepatan:</span>
              <select
                value={speedMs}
                onChange={(e) => setSpeedMs(Number(e.target.value))}
                className="rounded border border-[#242C3D] bg-[#0B0D12] px-2 py-1 font-mono text-xs text-slate-200 outline-none"
              >
                <option value={1000}>0.5×</option>
                <option value={550}>1×</option>
                <option value={250}>2×</option>
                <option value={100}>4×</option>
              </select>
            </div>

            <span className="font-mono text-xs text-slate-300 tabular-nums">
              Langkah {clampedStep + 1} / {totalSteps}
            </span>
          </div>
        </div>
      </section>

      {vizMode === 'iterative' ? (
        <IterativeDPView
          seqA={seqA}
          seqB={seqB}
          step={iterSteps[clampedStep]}
        />
      ) : (
        <RecursiveMemoView
          seqA={seqA}
          seqB={seqB}
          step={recSteps[clampedStep]}
        />
      )}
    </div>
  );
}
