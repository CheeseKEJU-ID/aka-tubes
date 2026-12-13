import type {
  CallLogEntry,
  CallStackFrame,
  IterativeStep,
  RecursiveStep,
} from '../types/lcs';

function cloneMatrix(matrix: number[][]): number[][] {
  return matrix.map((row) => [...row]);
}

/**
 * Generates step-by-step playback snapshots for Iterative Bottom-Up DP LCS.
 */
export function generateIterativeSteps(seqA: string[], seqB: string[]): IterativeStep[] {
  const n = seqA.length;
  const m = seqB.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  const steps: IterativeStep[] = [];

  steps.push({
    stepIndex: 0,
    phase: 'init',
    i: 0,
    j: 0,
    dp: cloneMatrix(dp),
    direction: 'none',
    backtrackPath: [],
    currentSubsequence: [],
    explanation: `Inisialisasi tabel DP berukuran (${n + 1}) × (${m + 1}). Seluruh baris ke-0 dan kolom ke-0 bernilai 0 sebagai base case.`,
  });

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const tokA = seqA[i - 1];
      const tokB = seqB[j - 1];

      if (tokA === tokB) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
        steps.push({
          stepIndex: steps.length,
          phase: 'fill',
          i,
          j,
          dp: cloneMatrix(dp),
          compareFrom: [{ i: i - 1, j: j - 1, role: 'diag' }],
          direction: 'diag',
          matchedToken: tokA,
          backtrackPath: [],
          currentSubsequence: [],
          explanation: `Cocok! User A[${i}] (${tokA}) == User B[${j}] (${tokB}). Ambil nilai diagonal dp[${i - 1}][${j - 1}] + 1 = ${dp[i - 1][j - 1]} + 1 = ${dp[i][j]}.`,
        });
      } else {
        const up = dp[i - 1][j];
        const left = dp[i][j - 1];
        const dir = up >= left ? 'up' : 'left';
        dp[i][j] = Math.max(up, left);
        steps.push({
          stepIndex: steps.length,
          phase: 'fill',
          i,
          j,
          dp: cloneMatrix(dp),
          compareFrom: [
            { i: i - 1, j, role: 'up' },
            { i, j: j - 1, role: 'left' },
          ],
          direction: dir,
          backtrackPath: [],
          currentSubsequence: [],
          explanation: `Berbeda: User A[${i}] (${tokA}) ≠ User B[${j}] (${tokB}). Ambil max(atas dp[${i - 1}][${j}]=${up}, kiri dp[${i}][${j - 1}]=${left}) = ${dp[i][j]} (dari ${dir === 'up' ? 'atas' : 'kiri'}).`,
        });
      }
    }
  }

  // Backtracking phase
  let i = n;
  let j = m;
  const backtrackPath: Array<{ i: number; j: number; matched: boolean }> = [];
  const collected: string[] = [];

  while (i > 0 && j > 0) {
    if (seqA[i - 1] === seqB[j - 1]) {
      backtrackPath.push({ i, j, matched: true });
      collected.unshift(seqA[i - 1]);
      steps.push({
        stepIndex: steps.length,
        phase: 'backtrack',
        i,
        j,
        dp: cloneMatrix(dp),
        compareFrom: [{ i: i - 1, j: j - 1, role: 'diag' }],
        direction: 'diag',
        matchedToken: seqA[i - 1],
        backtrackPath: [...backtrackPath],
        currentSubsequence: [...collected],
        explanation: `Backtrack (${i}, ${j}): Token cocok (${seqA[i - 1]}). Tambahkan "${seqA[i - 1]}" ke LCS dan bergerak diagonal ke (${i - 1}, ${j - 1}).`,
      });
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      backtrackPath.push({ i, j, matched: false });
      steps.push({
        stepIndex: steps.length,
        phase: 'backtrack',
        i,
        j,
        dp: cloneMatrix(dp),
        compareFrom: [{ i: i - 1, j, role: 'up' }],
        direction: 'up',
        backtrackPath: [...backtrackPath],
        currentSubsequence: [...collected],
        explanation: `Backtrack (${i}, ${j}): dp[${i - 1}][${j}] (${dp[i - 1][j]}) >= dp[${i}][${j - 1}] (${dp[i][j - 1]}). Bergerak ke atas ke (${i - 1}, ${j}).`,
      });
      i--;
    } else {
      backtrackPath.push({ i, j, matched: false });
      steps.push({
        stepIndex: steps.length,
        phase: 'backtrack',
        i,
        j,
        dp: cloneMatrix(dp),
        compareFrom: [{ i, j: j - 1, role: 'left' }],
        direction: 'left',
        backtrackPath: [...backtrackPath],
        currentSubsequence: [...collected],
        explanation: `Backtrack (${i}, ${j}): dp[${i}][${j - 1}] (${dp[i][j - 1]}) > dp[${i - 1}][${j}] (${dp[i - 1][j]}). Bergerak ke kiri ke (${i}, ${j - 1}).`,
      });
      j--;
    }
  }

  steps.push({
    stepIndex: steps.length,
    phase: 'done',
    i: 0,
    j: 0,
    dp: cloneMatrix(dp),
    direction: 'none',
    backtrackPath: [...backtrackPath],
    currentSubsequence: [...collected],
    explanation: `Selesai! Panjang LCS = ${dp[n][m]}. Subsequence terpanjang: ${collected.length > 0 ? collected.join(' → ') : '(kosong)'}.`,
  });

  return steps;
}

/**
 * Generates step-by-step playback snapshots for Recursive Top-Down Memoized LCS.
 */
export function generateRecursiveSteps(seqA: string[], seqB: string[]): RecursiveStep[] {
  const n = seqA.length;
  const m = seqB.length;
  const memo: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(-1));
  const steps: RecursiveStep[] = [];
  const callStack: CallStackFrame[] = [];
  const logs: CallLogEntry[] = [];

  let frameCounter = 0;
  let logCounter = 0;
  let totalCalls = 0;
  let uniqueComputed = 0;
  let cacheHits = 0;

  function pushStep(
    phase: RecursiveStep['phase'],
    activeI: number,
    activeJ: number,
    eventNote: string,
    extras?: {
      cacheHitCell?: { i: number; j: number };
      computedCell?: { i: number; j: number };
      currentSubsequence?: string[];
    }
  ) {
    steps.push({
      stepIndex: steps.length,
      phase,
      activeI,
      activeJ,
      eventNote,
      memo: cloneMatrix(memo),
      callStack: callStack.map((f) => ({ ...f })),
      recentLog: logs.slice(-14).map((l) => ({ ...l })),
      cacheHitCell: extras?.cacheHitCell,
      computedCell: extras?.computedCell,
      totalCalls,
      uniqueComputed,
      cacheHits,
      currentSubsequence: extras?.currentSubsequence ?? [],
    });
  }

  function addLog(
    depth: number,
    i: number,
    j: number,
    event: CallLogEntry['event'],
    note: string,
    value?: number
  ) {
    logs.push({
      id: ++logCounter,
      depth,
      i,
      j,
      event,
      value,
      note,
    });
  }

  function solve(i: number, j: number): number {
    totalCalls++;
    const frame: CallStackFrame = {
      id: ++frameCounter,
      i,
      j,
      tokenA: i > 0 ? seqA[i - 1] : '∅',
      tokenB: j > 0 ? seqB[j - 1] : '∅',
    };
    callStack.push(frame);
    const depth = callStack.length - 1;

    addLog(depth, i, j, 'call', `Panggil LCS(${i}, ${j})`);
    pushStep('call', i, j, `Memanggil fungsi rekursif LCS(${i}, ${j}).`);

    if (i === 0 || j === 0) {
      memo[i][j] = 0;
      addLog(depth, i, j, 'base_case', `Base case (${i}, ${j}) → kembalikan 0`, 0);
      pushStep('base_case', i, j, `Base case tercapai pada (${i}, ${j}): salah satu prefix kosong → nilai 0.`);
      callStack.pop();
      return 0;
    }

    if (memo[i][j] !== -1) {
      cacheHits++;
      const cached = memo[i][j];
      addLog(
        depth,
        i,
        j,
        'cache_hit',
        `Cache Hit! memo[${i}][${j}] = ${cached}`,
        cached
      );
      pushStep(
        'cache_hit',
        i,
        j,
        `Cache Hit pada memo[${i}][${j}] = ${cached}! Subproblem ini tidak dihitung ulang.`,
        { cacheHitCell: { i, j } }
      );
      callStack.pop();
      return cached;
    }

    const tokA = seqA[i - 1];
    const tokB = seqB[j - 1];
    let result: number;

    if (tokA === tokB) {
      addLog(
        depth,
        i,
        j,
        'compute_match',
        `${tokA} == ${tokB}: hitung 1 + LCS(${i - 1}, ${j - 1})`
      );
      result = 1 + solve(i - 1, j - 1);
    } else {
      addLog(
        depth,
        i,
        j,
        'compute_mismatch',
        `${tokA} ≠ ${tokB}: hitung max(LCS(${i - 1},${j}), LCS(${i},${j - 1}))`
      );
      const up = solve(i - 1, j);
      const left = solve(i, j - 1);
      result = Math.max(up, left);
    }

    memo[i][j] = result;
    uniqueComputed++;
    addLog(
      depth,
      i,
      j,
      'return',
      `Simpan memo[${i}][${j}] = ${result} & kembali`,
      result
    );
    pushStep(
      'return',
      i,
      j,
      `Subproblem (${i}, ${j}) selesai dihitung: simpan memo[${i}][${j}] = ${result} dan kembalikan nilai.`,
      { computedCell: { i, j } }
    );

    callStack.pop();
    return result;
  }

  const finalLen = solve(n, m);

  // Reconstruct subsequence from memo cache
  const subsequence: string[] = [];
  let ri = n;
  let rj = m;
  while (ri > 0 && rj > 0) {
    if (seqA[ri - 1] === seqB[rj - 1]) {
      subsequence.unshift(seqA[ri - 1]);
      ri--;
      rj--;
    } else {
      const up = ri - 1 === 0 ? 0 : memo[ri - 1][rj];
      const left = rj - 1 === 0 ? 0 : memo[ri][rj - 1];
      if (up >= left) {
        ri--;
      } else {
        rj--;
      }
    }
  }

  pushStep(
    'done',
    n,
    m,
    `Rekursi selesai! Panjang LCS = ${finalLen}. Total panggilan: ${totalCalls}, subproblem dihitung: ${uniqueComputed}, cache hits: ${cacheHits}. Subsequence: ${subsequence.length > 0 ? subsequence.join(' → ') : '(kosong)'}.`,
    { currentSubsequence: subsequence }
  );

  return steps;
}
