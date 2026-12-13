import { describe, expect, it } from 'vitest';
import { lcsIterative } from '../lcsIterative';
import { lcsNaiveRecursive } from '../lcsNaiveRecursive';
import { lcsRecursiveMemo } from '../lcsRecursive';
import {
  isSubsequence,
  runAutomatedValidationSuite,
  validateComparison,
  validateLCSResult,
} from '../validation';
import {
  generateIterativeSteps,
  generateRecursiveSteps,
} from '../visualizerSteps';
import { runBenchmarkSuite } from '../../benchmark/benchmarkEngine';
import { generateBenchmarkPair } from '../../benchmark/generator';
import {
  normalizeSequenceInput,
  parseSequencesCSV,
  parseSnapEdges,
} from '../../data/csvParser';
import {
  SNAP_SAMPLE_EDGES,
  transformEdgesToActivitySequences,
} from '../../data/snapReference';

describe('LCS Algorithms (Iterative, Recursive Memoized, Naive)', () => {
  it('solves the exact social media case study example from specification', () => {
    const seqA = ['POST', 'LIKE', 'COMMENT', 'SHARE', 'LIKE', 'FOLLOW'];
    const seqB = ['LIKE', 'COMMENT', 'SHARE', 'POST', 'FOLLOW'];

    const iter = lcsIterative(seqA, seqB, { includeTable: true });
    const rec = lcsRecursiveMemo(seqA, seqB, { includeMemo: true });
    const naive = lcsNaiveRecursive(seqA, seqB);

    expect(iter.length).toBe(4);
    expect(iter.subsequence).toEqual(['LIKE', 'COMMENT', 'SHARE', 'FOLLOW']);
    expect(rec.length).toBe(4);
    expect(rec.subsequence).toEqual(['LIKE', 'COMMENT', 'SHARE', 'FOLLOW']);
    expect(naive.length).toBe(4);
    expect(naive.subsequence).toEqual(['LIKE', 'COMMENT', 'SHARE', 'FOLLOW']);
    expect(iter.dpTable?.[6][5]).toBe(4);
  });

  it('handles empty sequences gracefully', () => {
    const iterBothEmpty = lcsIterative([], []);
    const recBothEmpty = lcsRecursiveMemo([], []);
    expect(iterBothEmpty.length).toBe(0);
    expect(iterBothEmpty.subsequence).toEqual([]);
    expect(recBothEmpty.length).toBe(0);
    expect(recBothEmpty.subsequence).toEqual([]);

    const iterOneEmpty = lcsIterative(['POST', 'LIKE'], []);
    const recOneEmpty = lcsRecursiveMemo([], ['FOLLOW', 'REACT']);
    expect(iterOneEmpty.length).toBe(0);
    expect(recOneEmpty.length).toBe(0);
  });

  it('handles single-element match and mismatch', () => {
    const iterMatch = lcsIterative(['POST'], ['POST']);
    const recMatch = lcsRecursiveMemo(['POST'], ['POST']);
    expect(iterMatch.length).toBe(1);
    expect(iterMatch.subsequence).toEqual(['POST']);
    expect(recMatch.length).toBe(1);
    expect(recMatch.subsequence).toEqual(['POST']);

    const iterMismatch = lcsIterative(['POST'], ['LIKE']);
    const recMismatch = lcsRecursiveMemo(['POST'], ['LIKE']);
    expect(iterMismatch.length).toBe(0);
    expect(recMismatch.length).toBe(0);
  });

  it('handles identical and completely disjoint sequences', () => {
    const tokens = ['POST', 'LIKE', 'COMMENT', 'SHARE', 'FOLLOW', 'REACT'];
    const iterId = lcsIterative(tokens, tokens);
    const recId = lcsRecursiveMemo(tokens, tokens);
    expect(iterId.length).toBe(tokens.length);
    expect(iterId.subsequence).toEqual(tokens);
    expect(recId.length).toBe(tokens.length);
    expect(recId.subsequence).toEqual(tokens);

    const iterDisjoint = lcsIterative(
      ['POST', 'LIKE', 'COMMENT'],
      ['SHARE', 'FOLLOW', 'REACT']
    );
    const recDisjoint = lcsRecursiveMemo(
      ['POST', 'LIKE', 'COMMENT'],
      ['SHARE', 'FOLLOW', 'REACT']
    );
    expect(iterDisjoint.length).toBe(0);
    expect(recDisjoint.length).toBe(0);
  });

  it('handles reversed sequences consistently', () => {
    const seqA = ['POST', 'LIKE', 'COMMENT', 'SHARE'];
    const seqB = [...seqA].reverse();
    const iter = lcsIterative(seqA, seqB);
    const rec = lcsRecursiveMemo(seqA, seqB);
    expect(iter.length).toBe(1);
    expect(rec.length).toBe(1);
    expect(validateComparison(seqA, seqB, iter, rec).overallValid).toBe(true);
  });

  it('enforces safety guard on Naive Recursive for length > 14', () => {
    const longSeq = Array(15).fill('POST');
    const res = lcsNaiveRecursive(longSeq, longSeq);
    expect(res.error).toBeDefined();
  });

  it('matches across randomized pairs of small and large sizes (up to n = 2000)', () => {
    for (const size of [12, 100, 500, 1000, 2000]) {
      const { seqA, seqB } = generateBenchmarkPair(size, 'random', 42);
      const iter = lcsIterative(seqA, seqB);
      const rec = lcsRecursiveMemo(seqA, seqB);

      expect(rec.error).toBeUndefined();
      expect(iter.length).toBe(rec.length);
      expect(validateLCSResult(seqA, seqB, iter).isValid).toBe(true);
      expect(validateLCSResult(seqA, seqB, rec).isValid).toBe(true);
      expect(isSubsequence(iter.subsequence, seqA)).toBe(true);
      expect(isSubsequence(rec.subsequence, seqB)).toBe(true);
    }
  });

  it('passes all cases in runAutomatedValidationSuite', () => {
    const suiteResults = runAutomatedValidationSuite();
    expect(suiteResults.length).toBeGreaterThanOrEqual(7);
    for (const tc of suiteResults) {
      expect(tc.passed).toBe(true);
    }
  });
});

describe('Visualizer Step Generators', () => {
  it('produces valid iterative and recursive step traces matching LCS length', () => {
    const seqA = ['POST', 'LIKE', 'COMMENT', 'SHARE', 'LIKE', 'FOLLOW'];
    const seqB = ['LIKE', 'COMMENT', 'SHARE', 'POST', 'FOLLOW'];

    const iterSteps = generateIterativeSteps(seqA, seqB);
    const lastIter = iterSteps[iterSteps.length - 1];
    expect(lastIter.phase).toBe('done');
    expect(lastIter.currentSubsequence).toEqual(['LIKE', 'COMMENT', 'SHARE', 'FOLLOW']);

    const recSteps = generateRecursiveSteps(seqA, seqB);
    const lastRec = recSteps[recSteps.length - 1];
    expect(lastRec.phase).toBe('done');
    expect(lastRec.currentSubsequence).toEqual(['LIKE', 'COMMENT', 'SHARE', 'FOLLOW']);
    expect(lastRec.cacheHits).toBeGreaterThan(0);
  });
});

describe('Benchmark Engine, CSV Parser & SNAP Transformer', () => {
  it('runs real benchmark suite on [10, 20, 50] with positive timings and valid checks', async () => {
    const session = await runBenchmarkSuite({
      sizes: [10, 20, 50],
      scenario: 'random',
      trials: 3,
      warmupRuns: 1,
    });

    expect(session.rows).toHaveLength(3);
    for (const row of session.rows) {
      expect(row.iterativeTimeMs).toBeGreaterThan(0);
      expect(row.recursiveTimeMs).not.toBeNull();
      expect(row.recursiveTimeMs!).toBeGreaterThan(0);
      expect(row.iterativeLCSLength).toBe(row.recursiveLCSLength);
      expect(row.validationPassed).toBe(true);
    }
  });

  it('parses two-column CSV and normalizes sequence inputs', () => {
    expect(normalizeSequenceInput('post -> like -> comment')).toEqual([
      'POST',
      'LIKE',
      'COMMENT',
    ]);

    const csv = `user_a,user_b\nPOST,LIKE\nLIKE,COMMENT\nCOMMENT,SHARE`;
    const parsed = parseSequencesCSV(csv);
    expect(parsed.error).toBeUndefined();
    expect(parsed.seqA).toEqual(['POST', 'LIKE', 'COMMENT']);
    expect(parsed.seqB).toEqual(['LIKE', 'COMMENT', 'SHARE']);
  });

  it('parses SNAP edges and transforms topology deterministically', () => {
    const rawEdges = `source,target\n0,1\n0,2\n1,2\n2,3`;
    const parsed = parseSnapEdges(rawEdges);
    expect(parsed.error).toBeUndefined();
    expect(parsed.edges).toHaveLength(4);

    const out = transformEdgesToActivitySequences(SNAP_SAMPLE_EDGES, 0, 3, 10);
    expect(out.seqA).toHaveLength(10);
    expect(out.seqB).toHaveLength(10);
    expect(out.nodeCount).toBe(18);
  });
});
