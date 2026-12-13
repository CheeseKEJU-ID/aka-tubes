import type { LCSResult } from '../types/lcs';

export interface IterativeOptions {
  includeTable?: boolean;
  trackStats?: boolean;
}

/**
 * Iterative Longest Common Subsequence using Bottom-Up Dynamic Programming.
 *
 * Recurrence:
 * - dp[i][j] = dp[i-1][j-1] + 1                  if seqA[i-1] === seqB[j-1]
 * - dp[i][j] = max(dp[i-1][j], dp[i][j-1])       otherwise
 *
 * Time Complexity:  O(n * m)
 * Space Complexity: O(n * m)
 */
export function lcsIterative(
  seqA: string[],
  seqB: string[],
  options: IterativeOptions = {}
): LCSResult {
  const { includeTable = false, trackStats = true } = options;
  const n = seqA.length;
  const m = seqB.length;
  const cols = m + 1;
  const totalCells = (n + 1) * cols;

  let comparisons = 0;
  let subproblemsComputed = 0;

  const start = performance.now();

  // Flat Int32Array avoids JS 2D array pointer indirection while maintaining exact O(n * m) space.
  const dp = new Int32Array(totalCells);

  if (trackStats) {
    for (let i = 1; i <= n; i++) {
      const tokenA = seqA[i - 1];
      const rowOffset = i * cols;
      const prevRowOffset = (i - 1) * cols;

      for (let j = 1; j <= m; j++) {
        comparisons++;
        subproblemsComputed++;
        if (tokenA === seqB[j - 1]) {
          dp[rowOffset + j] = dp[prevRowOffset + (j - 1)] + 1;
        } else {
          const up = dp[prevRowOffset + j];
          const left = dp[rowOffset + (j - 1)];
          dp[rowOffset + j] = up >= left ? up : left;
        }
      }
    }
  } else {
    for (let i = 1; i <= n; i++) {
      const tokenA = seqA[i - 1];
      const rowOffset = i * cols;
      const prevRowOffset = (i - 1) * cols;

      for (let j = 1; j <= m; j++) {
        if (tokenA === seqB[j - 1]) {
          dp[rowOffset + j] = dp[prevRowOffset + (j - 1)] + 1;
        } else {
          const up = dp[prevRowOffset + j];
          const left = dp[rowOffset + (j - 1)];
          dp[rowOffset + j] = up >= left ? up : left;
        }
      }
    }
  }

  // Backtrack from (n, m) to reconstruct the actual LCS subsequence and matched indices.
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
    } else if (dp[(i - 1) * cols + j] >= dp[i * cols + (j - 1)]) {
      i--;
    } else {
      j--;
    }
  }

  subsequence.reverse();
  indicesA.reverse();
  indicesB.reverse();

  const executionTimeMs = performance.now() - start;

  let dpTable: number[][] | undefined;
  if (includeTable && n <= 40 && m <= 40) {
    dpTable = [];
    for (let r = 0; r <= n; r++) {
      const row: number[] = [];
      const offset = r * cols;
      for (let c = 0; c <= m; c++) {
        row.push(dp[offset + c]);
      }
      dpTable.push(row);
    }
  }

  return {
    algorithm: 'iterative',
    length: dp[n * cols + m],
    subsequence,
    indicesA,
    indicesB,
    executionTimeMs,
    timeComplexity: 'O(n × m)',
    spaceComplexity: 'O(n × m)',
    dpTable,
    stats: {
      subproblemsComputed: trackStats ? subproblemsComputed : n * m,
      comparisons: trackStats ? comparisons : n * m,
      cacheHits: 0,
      recursiveCalls: 0,
      memoryCells: totalCells,
    },
  };
}
