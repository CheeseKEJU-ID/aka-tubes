import type { LCSResult } from '../types/lcs';

const MAX_NAIVE_LENGTH = 14;
const MAX_NAIVE_CALLS = 2_000_000;

/**
 * Naive Recursive LCS WITHOUT memoization.
 *
 * Included strictly as an academic demonstration of overlapping subproblem explosion
 * when Dynamic Programming cache is omitted.
 *
 * Time Complexity:  O(2^(n + m)) worst case
 * Space Complexity: O(n + m) call stack only
 */
export function lcsNaiveRecursive(seqA: string[], seqB: string[]): LCSResult {
  const n = seqA.length;
  const m = seqB.length;

  if (n > MAX_NAIVE_LENGTH || m > MAX_NAIVE_LENGTH) {
    return {
      algorithm: 'naive',
      length: 0,
      subsequence: [],
      indicesA: [],
      indicesB: [],
      executionTimeMs: 0,
      timeComplexity: 'O(2^(n + m))',
      spaceComplexity: 'O(n + m)',
      stats: {
        subproblemsComputed: 0,
        comparisons: 0,
        cacheHits: 0,
        recursiveCalls: 0,
        memoryCells: 0,
      },
      error: `Batas aman terlampaui: Mode Naive Recursive (tanpa memoization) dibatasi maksimum ${MAX_NAIVE_LENGTH} elemen per sequence (input Anda: ${n} × ${m}) agar browser tidak hang.`,
    };
  }

  let recursiveCalls = 0;
  let comparisons = 0;
  let aborted = false;

  const start = performance.now();

  function solveNaive(i: number, j: number): number {
    if (aborted) return 0;
    recursiveCalls++;
    if (recursiveCalls > MAX_NAIVE_CALLS) {
      aborted = true;
      return 0;
    }
    if (i === 0 || j === 0) return 0;

    comparisons++;
    if (seqA[i - 1] === seqB[j - 1]) {
      return 1 + solveNaive(i - 1, j - 1);
    }
    const up = solveNaive(i - 1, j);
    const left = solveNaive(i, j - 1);
    return up >= left ? up : left;
  }

  const length = solveNaive(n, m);

  if (aborted) {
    const executionTimeMs = performance.now() - start;
    return {
      algorithm: 'naive',
      length: 0,
      subsequence: [],
      indicesA: [],
      indicesB: [],
      executionTimeMs,
      timeComplexity: 'O(2^(n + m))',
      spaceComplexity: 'O(n + m)',
      stats: {
        subproblemsComputed: recursiveCalls,
        comparisons,
        cacheHits: 0,
        recursiveCalls,
        memoryCells: 0,
      },
      error: `Eksekusi dihentikan pada ${MAX_NAIVE_CALLS.toLocaleString('id-ID')} pemanggilan rekursif untuk mencegah freeze — membuktikan ledakan eksponensial O(2^(n+m)) tanpa memoization.`,
    };
  }

  // Reconstruct subsequence purely recursively without memoization cache
  const subsequence: string[] = [];
  const indicesA: number[] = [];
  const indicesB: number[] = [];

  if (length > 0) {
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
        const up = solveNaive(i - 1, j);
        const left = solveNaive(i, j - 1);
        if (aborted) break;
        if (up >= left) {
          i--;
        } else {
          j--;
        }
      }
    }
    subsequence.reverse();
    indicesA.reverse();
    indicesB.reverse();
  }

  const executionTimeMs = performance.now() - start;

  return {
    algorithm: 'naive',
    length,
    subsequence,
    indicesA,
    indicesB,
    executionTimeMs,
    timeComplexity: 'O(2^(n + m))',
    spaceComplexity: 'O(n + m)',
    stats: {
      subproblemsComputed: recursiveCalls,
      comparisons,
      cacheHits: 0,
      recursiveCalls,
      memoryCells: 0,
    },
  };
}
