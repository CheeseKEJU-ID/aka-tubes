import type { LCSResult } from '../types/lcs';

export interface RecursiveOptions {
  includeMemo?: boolean;
  trackStats?: boolean;
}

/**
 * Recursive Longest Common Subsequence using Top-Down Dynamic Programming with Memoization.
 *
 * Uses a real self-calling recursive function solve(i, j) backed by a flat Int32Array memo cache
 * initialized to -1 so each distinct (i, j) state is evaluated at most once.
 *
 * Time Complexity:  O(n * m) with memoization
 * Space Complexity: O(n * m) for memoization cache + O(n + m) recursion call stack
 */
export function lcsRecursiveMemo(
  seqA: string[],
  seqB: string[],
  options: RecursiveOptions = {}
): LCSResult {
  const { includeMemo = false, trackStats = true } = options;
  const n = seqA.length;
  const m = seqB.length;
  const cols = m + 1;
  const totalCells = (n + 1) * cols;

  let recursiveCalls = 0;
  let cacheHits = 0;
  let subproblemsComputed = 0;
  let comparisons = 0;

  const start = performance.now();

  const memo = new Int32Array(totalCells);
  memo.fill(-1);

  // Separate tracked and untracked recursive functions keep hot benchmark stack frames minimal.
  function solveTracked(i: number, j: number): number {
    recursiveCalls++;
    if (i === 0 || j === 0) {
      return 0;
    }
    const idx = i * cols + j;
    const cached = memo[idx];
    if (cached !== -1) {
      cacheHits++;
      return cached;
    }

    comparisons++;
    subproblemsComputed++;
    let res: number;
    if (seqA[i - 1] === seqB[j - 1]) {
      res = 1 + solveTracked(i - 1, j - 1);
    } else {
      const up = solveTracked(i - 1, j);
      const left = solveTracked(i, j - 1);
      res = up >= left ? up : left;
    }
    memo[idx] = res;
    return res;
  }

  function solveFast(i: number, j: number): number {
    if (i === 0 || j === 0) return 0;
    const idx = i * cols + j;
    const cached = memo[idx];
    if (cached !== -1) return cached;

    let res: number;
    if (seqA[i - 1] === seqB[j - 1]) {
      res = 1 + solveFast(i - 1, j - 1);
    } else {
      const up = solveFast(i - 1, j);
      const left = solveFast(i, j - 1);
      res = up >= left ? up : left;
    }
    memo[idx] = res;
    return res;
  }

  let length = 0;
  try {
    length = trackStats ? solveTracked(n, m) : solveFast(n, m);
  } catch (err) {
    const executionTimeMs = performance.now() - start;
    const isStackError =
      err instanceof RangeError ||
      (err instanceof Error && err.message.toLowerCase().includes('stack'));

    return {
      algorithm: 'recursive',
      length: 0,
      subsequence: [],
      indicesA: [],
      indicesB: [],
      executionTimeMs,
      timeComplexity: 'O(n × m)',
      spaceComplexity: 'O(n × m)',
      stats: {
        subproblemsComputed,
        comparisons,
        cacheHits,
        recursiveCalls,
        memoryCells: totalCells,
      },
      error: isStackError
        ? `Stack Overflow (RangeError): kedalaman rekursi (${n + m} level) melebihi batas call stack JavaScript runtime.`
        : err instanceof Error
          ? err.message
          : 'Kesalahan runtime saat menjalankan algoritma rekursif.',
    };
  }

  // Reconstruct subsequence from populated memo states.
  // Checking token equality first ensures we only inspect memo states guaranteed to be evaluated.
  const subsequence: string[] = [];
  const indicesA: number[] = [];
  const indicesB: number[] = [];

  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    if (seqA[i - 1] === seqB[j - 1]) {
      subsequence.push(seqA[i - 1]);
      indicesA.push(i - 1);
      indicesB.push(j - 1);
      i--;
      j--;
    } else {
      const valUp = i - 1 === 0 ? 0 : memo[(i - 1) * cols + j];
      const valLeft = j - 1 === 0 ? 0 : memo[i * cols + (j - 1)];
      if (valUp >= valLeft) {
        i--;
      } else {
        j--;
      }
    }
  }

  subsequence.reverse();
  indicesA.reverse();
  indicesB.reverse();

  const executionTimeMs = performance.now() - start;

  let memoTable: number[][] | undefined;
  if (includeMemo && n <= 40 && m <= 40) {
    memoTable = [];
    for (let r = 0; r <= n; r++) {
      const row: number[] = [];
      const offset = r * cols;
      for (let c = 0; c <= m; c++) {
        row.push(r === 0 || c === 0 ? 0 : memo[offset + c]);
      }
      memoTable.push(row);
    }
  }

  return {
    algorithm: 'recursive',
    length,
    subsequence,
    indicesA,
    indicesB,
    executionTimeMs,
    timeComplexity: 'O(n × m)',
    spaceComplexity: 'O(n × m)',
    memoTable,
    stats: {
      subproblemsComputed,
      comparisons,
      cacheHits,
      recursiveCalls,
      memoryCells: totalCells,
    },
  };
}
