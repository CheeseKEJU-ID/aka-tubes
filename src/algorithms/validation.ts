import { lcsIterative } from './lcsIterative';
import { lcsRecursiveMemo } from './lcsRecursive';
import type {
  AutomatedTestCaseResult,
  ComparisonValidation,
  LCSResult,
  ValidationReport,
} from '../types/lcs';

/**
 * Checks whether `sub` is a valid subsequence of `full` (preserving relative order).
 */
export function isSubsequence(sub: string[], full: string[]): boolean {
  if (sub.length === 0) return true;
  let j = 0;
  for (let i = 0; i < full.length && j < sub.length; i++) {
    if (full[i] === sub[j]) {
      j++;
    }
  }
  return j === sub.length;
}

/**
 * Validates a single LCS algorithm result against both input sequences.
 */
export function validateLCSResult(
  seqA: string[],
  seqB: string[],
  result: LCSResult
): ValidationReport {
  if (result.error) {
    return {
      isValid: false,
      lengthMatchesSequence: false,
      validInSeqA: false,
      validInSeqB: false,
      message: result.error,
    };
  }

  const lengthMatchesSequence = result.length === result.subsequence.length;
  const validInSeqA = isSubsequence(result.subsequence, seqA);
  const validInSeqB = isSubsequence(result.subsequence, seqB);
  const isValid = lengthMatchesSequence && validInSeqA && validInSeqB;

  let message = 'Hasil valid: panjang sesuai dan subsequence ditemukan berurutan pada kedua sequence.';
  if (!lengthMatchesSequence) {
    message = `Ketidaksesuaian panjang: dilaporkan ${result.length}, panjang subsequence ${result.subsequence.length}.`;
  } else if (!validInSeqA || !validInSeqB) {
    message = 'Subsequence hasil tidak muncul secara berurutan pada kedua input.';
  }

  return {
    isValid,
    lengthMatchesSequence,
    validInSeqA,
    validInSeqB,
    message,
  };
}

/**
 * Validates that Iterative and Recursive LCS produce mathematically consistent and equal-length results.
 */
export function validateComparison(
  seqA: string[],
  seqB: string[],
  iterResult: LCSResult,
  recResult: LCSResult
): ComparisonValidation {
  const iterativeValid = validateLCSResult(seqA, seqB, iterResult);
  const recursiveValid = validateLCSResult(seqA, seqB, recResult);
  const lengthsMatch =
    !iterResult.error &&
    !recResult.error &&
    iterResult.length === recResult.length;
  const exactSubsequenceMatch =
    lengthsMatch &&
    iterResult.subsequence.length === recResult.subsequence.length &&
    iterResult.subsequence.every((tok, idx) => tok === recResult.subsequence[idx]);

  return {
    iterativeValid,
    recursiveValid,
    lengthsMatch,
    exactSubsequenceMatch,
    overallValid: iterativeValid.isValid && recursiveValid.isValid && lengthsMatch,
  };
}

/**
 * Runs the comprehensive built-in automated validation suite verifying edge cases
 * and algorithmic equivalence between Iterative DP and Recursive Memoized DP.
 */
export function runAutomatedValidationSuite(): AutomatedTestCaseResult[] {
  const randomA = Array.from({ length: 60 }, (_, idx) => {
    const tokens = ['POST', 'LIKE', 'COMMENT', 'SHARE', 'FOLLOW', 'REACT'];
    return tokens[(idx * 7 + 3) % tokens.length];
  });
  const randomB = Array.from({ length: 55 }, (_, idx) => {
    const tokens = ['POST', 'LIKE', 'COMMENT', 'SHARE', 'FOLLOW', 'REACT'];
    return tokens[(idx * 5 + 1) % tokens.length];
  });

  const cases: Array<{
    id: string;
    name: string;
    description: string;
    seqA: string[];
    seqB: string[];
    expectedLength: number | null;
    expectedSubsequence?: string[];
  }> = [
    {
      id: 'case-prompt',
      name: 'Contoh Studi Kasus Utama',
      description: 'Verifikasi kasus contoh aktivitas media sosial pada spesifikasi tugas.',
      seqA: ['POST', 'LIKE', 'COMMENT', 'SHARE', 'LIKE', 'FOLLOW'],
      seqB: ['LIKE', 'COMMENT', 'SHARE', 'POST', 'FOLLOW'],
      expectedLength: 4,
      expectedSubsequence: ['LIKE', 'COMMENT', 'SHARE', 'FOLLOW'],
    },
    {
      id: 'case-empty-both',
      name: 'Kedua Input Kosong',
      description: 'Menangani edge case n = 0 dan m = 0 tanpa error.',
      seqA: [],
      seqB: [],
      expectedLength: 0,
      expectedSubsequence: [],
    },
    {
      id: 'case-empty-one',
      name: 'Salah Satu Input Kosong',
      description: 'Menangani edge case n > 0 dan m = 0 (harus menghasilkan panjang 0).',
      seqA: ['POST', 'LIKE', 'COMMENT'],
      seqB: [],
      expectedLength: 0,
      expectedSubsequence: [],
    },
    {
      id: 'case-single-match',
      name: 'Satu Elemen Sama',
      description: 'Sequence dengan satu token identik menghasilkan panjang 1.',
      seqA: ['FOLLOW'],
      seqB: ['FOLLOW'],
      expectedLength: 1,
      expectedSubsequence: ['FOLLOW'],
    },
    {
      id: 'case-single-mismatch',
      name: 'Satu Elemen Berbeda',
      description: 'Sequence dengan satu token berbeda menghasilkan panjang 0.',
      seqA: ['POST'],
      seqB: ['REACT'],
      expectedLength: 0,
      expectedSubsequence: [],
    },
    {
      id: 'case-identical',
      name: 'Input Identik Penuh',
      description: 'Dua sequence identik menghasilkan LCS yang persis sama dengan input.',
      seqA: ['POST', 'LIKE', 'COMMENT', 'SHARE', 'FOLLOW', 'REACT'],
      seqB: ['POST', 'LIKE', 'COMMENT', 'SHARE', 'FOLLOW', 'REACT'],
      expectedLength: 6,
      expectedSubsequence: ['POST', 'LIKE', 'COMMENT', 'SHARE', 'FOLLOW', 'REACT'],
    },
    {
      id: 'case-disjoint',
      name: 'Tanpa Elemen yang Cocok (Disjoint)',
      description: 'Dua himpunan token saling asing menghasilkan panjang LCS 0.',
      seqA: ['POST', 'LIKE', 'COMMENT'],
      seqB: ['SHARE', 'FOLLOW', 'REACT'],
      expectedLength: 0,
      expectedSubsequence: [],
    },
    {
      id: 'case-equivalence-large',
      name: 'Kesetaraan Panjang Menengah (60 × 55)',
      description: 'Memastikan Iterative dan Recursive menghasilkan panjang sama & subsequence valid.',
      seqA: randomA,
      seqB: randomB,
      expectedLength: null,
    },
  ];

  return cases.map((tc) => {
    const iterRes = lcsIterative(tc.seqA, tc.seqB);
    const recRes = lcsRecursiveMemo(tc.seqA, tc.seqB);
    const cmp = validateComparison(tc.seqA, tc.seqB, iterRes, recRes);

    const matchesExpectedLength =
      tc.expectedLength === null ||
      (iterRes.length === tc.expectedLength && recRes.length === tc.expectedLength);

    const matchesExpectedSub =
      !tc.expectedSubsequence ||
      (iterRes.subsequence.length === tc.expectedSubsequence.length &&
        iterRes.subsequence.every((t, idx) => t === tc.expectedSubsequence![idx]));

    const passed = cmp.overallValid && matchesExpectedLength && matchesExpectedSub;

    return {
      id: tc.id,
      name: tc.name,
      description: tc.description,
      seqA: tc.seqA,
      seqB: tc.seqB,
      expectedLength: tc.expectedLength,
      iterativeLength: iterRes.length,
      recursiveLength: recRes.length,
      iterativeSubsequence: iterRes.subsequence,
      recursiveSubsequence: recRes.subsequence,
      passed,
      details: passed
        ? `Lulus (LCS = ${iterRes.length}${tc.expectedLength !== null ? `, ekspektasi ${tc.expectedLength}` : ''})`
        : `Gagal: Iter=${iterRes.length}, Rec=${recRes.length}`,
    };
  });
}
