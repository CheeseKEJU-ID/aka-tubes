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
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { IterativeDPView } from '../components/visualizer/IterativeDPView';
import { RecursiveMemoView } from '../components/visualizer/RecursiveMemoView';
import { useAppContext } from '../context/AppContext';
import { normalizeSequenceInput } from '../data/csvParser';
import { cn } from '../lib/cn';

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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIdx((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIdx((p) => Math.min(totalSteps - 1, p + 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        if (clampedStep >= totalSteps - 1) setStepIdx(0);
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [totalSteps, clampedStep]);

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
    <div className="space-y-6">
      {/* Studio Masthead + Mode Toggle */}
      <header className="flex flex-col justify-between gap-4 border-b border-[#DCDAD3] pb-5 lg:flex-row lg:items-end">
        <div className="space-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#747A86]">
            04 // Studio Eksekusi Algoritma (Maks. {MAX_VISUALIZER_TOKENS} Token)
          </span>
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#111214] sm:text-3xl">
            Algorithm Execution Studio
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-[#4B505B]">
            Telusuri setiap transisi sel DP, arah backtracking, atau call stack dan memoization cache secara bertahap.
          </p>
        </div>

        <div className="inline-flex border border-[#D4D1C8] bg-[#EAE8E1] p-0.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => handleModeSwitch('iterative')}
            className={cn(
              'px-3.5 py-1.5 text-xs transition-colors',
              vizMode === 'iterative'
                ? 'bg-[#111214] font-semibold text-white'
                : 'font-medium text-[#4B505B] hover:text-[#111214]'
            )}
          >
            Iterative (Tabel DP)
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('recursive')}
            className={cn(
              'px-3.5 py-1.5 text-xs transition-colors',
              vizMode === 'recursive'
                ? 'bg-[#111214] font-semibold text-white'
                : 'font-medium text-[#4B505B] hover:text-[#111214]'
            )}
          >
            Recursive (Call Stack &amp; Memo)
          </button>
        </div>
      </header>

      {/* Compact Studio Instrument Bar (Inputs + Transport + Scrubber) */}
      <section className="space-y-3 border border-[#DCDAD3] bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label
              htmlFor="viz-seq-a"
              className="mb-1 flex items-center justify-between text-xs font-semibold text-[#111214]"
            >
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 bg-[#163F9E]" />
                User A (Baris i)
              </span>
              <span className="font-mono text-[11px] font-normal text-[#747A86] tabular-nums">
                {seqA.length} token
              </span>
            </label>
            <Input
              id="viz-seq-a"
              type="text"
              value={rawA}
              onChange={(e) => {
                setRawA(e.target.value);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="h-8 font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="viz-seq-b"
              className="mb-1 flex items-center justify-between text-xs font-semibold text-[#111214]"
            >
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 bg-[#0E6B63]" />
                User B (Kolom j)
              </span>
              <span className="font-mono text-[11px] font-normal text-[#747A86] tabular-nums">
                {seqB.length} token
              </span>
            </label>
            <Input
              id="viz-seq-b"
              type="text"
              value={rawB}
              onChange={(e) => {
                setRawB(e.target.value);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="h-8 font-mono"
            />
          </div>
        </div>

        {isTruncated && (
          <p className="border-l-2 border-[#A16207] bg-[#FEF9EC] px-3 py-1.5 text-[11px] text-[#A16207]">
            Catatan: Visualisasi membatasi tampilan hingga {MAX_VISUALIZER_TOKENS} token pertama agar matriks tetap mudah dibaca.
          </p>
        )}

        {/* Playback Transport + Scrubber */}
        <div className="flex flex-col gap-3 border-t border-[#DCDAD3] pt-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (clampedStep >= totalSteps - 1) setStepIdx(0);
                setIsPlaying((p) => !p);
              }}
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
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.max(0, p - 1));
              }}
              disabled={clampedStep === 0}
            >
              <SkipBack className="h-3.5 w-3.5" />
              Prev
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.min(totalSteps - 1, p + 1));
              }}
              disabled={clampedStep >= totalSteps - 1}
            >
              <SkipForward className="h-3.5 w-3.5" />
              Next
            </Button>

            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>

            <Button variant="outline" size="sm" onClick={handleJumpEnd}>
              <FastForward className="h-3.5 w-3.5" />
              Akhir
            </Button>
          </div>

          <div className="flex flex-1 items-center gap-3 lg:max-w-md">
            <input
              type="range"
              aria-label="Geser langkah simulasi"
              min={0}
              max={Math.max(0, totalSteps - 1)}
              value={clampedStep}
              onChange={(e) => {
                setIsPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              className="h-1.5 flex-1 cursor-pointer accent-[#111214]"
            />
            <Select
              aria-label="Kecepatan simulasi"
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              className="h-8 w-20 font-mono"
            >
              <option value={1000}>0.5×</option>
              <option value={550}>1×</option>
              <option value={250}>2×</option>
              <option value={100}>4×</option>
            </Select>
            <span className="shrink-0 font-mono text-xs font-semibold text-[#111214] tabular-nums">
              {clampedStep + 1}/{totalSteps}
            </span>
          </div>
        </div>
      </section>

      {/* Centerpiece Visualization Stage */}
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
