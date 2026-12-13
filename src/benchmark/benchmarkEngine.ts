import { lcsIterative } from '../algorithms/lcsIterative';
import { lcsRecursiveMemo } from '../algorithms/lcsRecursive';
import { validateComparison } from '../algorithms/validation';
import { generateBenchmarkPair } from './generator';
import type {
  BenchmarkConfig,
  BenchmarkRow,
  BenchmarkSession,
} from '../types/lcs';

export interface BenchmarkProgress {
  completedCount: number;
  totalCount: number;
  currentSize: number;
  statusMessage: string;
}

/**
 * Calibrates a batch iteration count for small inputs so each measured block exceeds
 * ~4ms, avoiding timer-granularity zeros on fast JS engines (e.g. 0.1ms browser clamping).
 */
function determineBatchSize(seqA: string[], seqB: string[]): number {
  const t0 = performance.now();
  lcsIterative(seqA, seqB, { includeTable: false, trackStats: false });
  const singleMs = performance.now() - t0;

  if (singleMs >= 2.0) return 1;
  if (singleMs <= 0.01) return 200;
  const targetBatch = Math.ceil(4.0 / singleMs);
  return Math.max(1, Math.min(200, targetBatch));
}

function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Executes a fair, controlled benchmark suite comparing Iterative Bottom-Up DP
 * and Recursive Top-Down Memoization across multiple input sizes.
 *
 * Fairness guarantees:
 * - Both algorithms receive the exact same pre-generated sequences per input size.
 * - Warm-up iterations execute before timing begins.
 * - Sub-millisecond inputs use calibrated batch repetition with fresh allocations inside each call.
 * - Trial ordering alternates (Iter-then-Rec vs Rec-then-Iter) to eliminate ordering bias.
 * - Every result is validated before committing to the result table.
 */
export async function runBenchmarkSuite(
  config: BenchmarkConfig,
  onProgress?: (progress: BenchmarkProgress) => void,
  abortSignal?: AbortSignal
): Promise<BenchmarkSession> {
  const uniqueSortedSizes = Array.from(
    new Set(config.sizes.filter((s) => Number.isInteger(s) && s >= 0))
  ).sort((a, b) => a - b);

  const trials = Math.max(1, config.trials);
  const warmupRuns = Math.max(0, config.warmupRuns);
  const rows: BenchmarkRow[] = [];

  for (let idx = 0; idx < uniqueSortedSizes.length; idx++) {
    if (abortSignal?.aborted) {
      throw new DOMException('Benchmark dibatalkan oleh pengguna.', 'AbortError');
    }

    const size = uniqueSortedSizes[idx];
    onProgress?.({
      completedCount: idx,
      totalCount: uniqueSortedSizes.length,
      currentSize: size,
      statusMessage: `Menguji ukuran input n = m = ${size} (${idx + 1}/${uniqueSortedSizes.length})...`,
    });

    // Yield before heavy computation so the UI updates progress smoothly
    await yieldToEventLoop();

    if (abortSignal?.aborted) {
      throw new DOMException('Benchmark dibatalkan oleh pengguna.', 'AbortError');
    }

    const { seqA, seqB } = generateBenchmarkPair(size, config.scenario);

    // Warm-up both algorithms equally (also checks if recursive hits call-stack limits)
    let recursiveError: string | undefined;
    for (let w = 0; w < warmupRuns; w++) {
      lcsIterative(seqA, seqB, { includeTable: false, trackStats: false });
      if (!recursiveError) {
        const warmRec = lcsRecursiveMemo(seqA, seqB, {
          includeMemo: false,
          trackStats: false,
        });
        if (warmRec.error) {
          recursiveError = warmRec.error;
        }
      }
    }

    const batchSize = determineBatchSize(seqA, seqB);
    const iterTimings: number[] = [];
    const recTimings: number[] = [];

    let lastIterRes = lcsIterative(seqA, seqB, {
      includeTable: false,
      trackStats: false,
    });
    let lastRecRes = recursiveError
      ? null
      : lcsRecursiveMemo(seqA, seqB, {
          includeMemo: false,
          trackStats: false,
        });
    if (lastRecRes?.error) {
      recursiveError = lastRecRes.error;
    }

    for (let t = 0; t < trials; t++) {
      const runIterBlock = () => {
        const start = performance.now();
        for (let b = 0; b < batchSize; b++) {
          lastIterRes = lcsIterative(seqA, seqB, {
            includeTable: false,
            trackStats: false,
          });
        }
        const elapsed = (performance.now() - start) / batchSize;
        iterTimings.push(elapsed);
      };

      const runRecBlock = () => {
        if (recursiveError) return;
        const start = performance.now();
        for (let b = 0; b < batchSize; b++) {
          lastRecRes = lcsRecursiveMemo(seqA, seqB, {
            includeMemo: false,
            trackStats: false,
          });
          if (lastRecRes.error) {
            recursiveError = lastRecRes.error;
            return;
          }
        }
        const elapsed = (performance.now() - start) / batchSize;
        recTimings.push(elapsed);
      };

      // Alternate order across trials to mitigate JIT/CPU cache warmup asymmetry
      if (t % 2 === 0) {
        runIterBlock();
        runRecBlock();
      } else {
        runRecBlock();
        runIterBlock();
      }
    }

    const avg = (arr: number[]) =>
      arr.reduce((sum, val) => sum + val, 0) / Math.max(1, arr.length);

    const iterativeTimeMs = avg(iterTimings);
    const iterativeMinMs = Math.min(...iterTimings);
    const iterativeMaxMs = Math.max(...iterTimings);

    const hasValidRec = !recursiveError && recTimings.length > 0 && lastRecRes !== null;
    const recursiveTimeMs = hasValidRec ? avg(recTimings) : null;
    const recursiveMinMs = hasValidRec ? Math.min(...recTimings) : null;
    const recursiveMaxMs = hasValidRec ? Math.max(...recTimings) : null;

    let validationPassed = false;
    if (hasValidRec && lastRecRes) {
      const cmp = validateComparison(seqA, seqB, lastIterRes, lastRecRes);
      validationPassed = cmp.overallValid;
    }

    const speedupRatio =
      recursiveTimeMs !== null && iterativeTimeMs > 0
        ? recursiveTimeMs / iterativeTimeMs
        : null;

    rows.push({
      id: `row-${size}-${Date.now()}`,
      inputSize: size,
      scenario: config.scenario,
      iterativeTimeMs,
      iterativeMinMs,
      iterativeMaxMs,
      recursiveTimeMs,
      recursiveMinMs,
      recursiveMaxMs,
      recursiveError,
      iterativeLCSLength: lastIterRes.length,
      recursiveLCSLength: hasValidRec && lastRecRes ? lastRecRes.length : null,
      validationPassed,
      trials,
      batchSize,
      speedupRatio,
    });
  }

  onProgress?.({
    completedCount: uniqueSortedSizes.length,
    totalCount: uniqueSortedSizes.length,
    currentSize: uniqueSortedSizes[uniqueSortedSizes.length - 1] ?? 0,
    statusMessage: 'Pengujian benchmark selesai.',
  });

  const envLabel =
    typeof navigator !== 'undefined'
      ? `${navigator.platform || 'Web'} • High-Res performance.now()`
      : 'Node/Vitest Runtime';

  return {
    id: `bench-${Date.now()}`,
    timestamp: new Date().toISOString(),
    scenario: config.scenario,
    trials,
    warmupRuns,
    rows,
    environment: envLabel,
  };
}
