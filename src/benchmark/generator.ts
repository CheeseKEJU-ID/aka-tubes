import { ACTIVITY_TOKENS, SNAP_SAMPLE_EDGES } from '../data/snapReference';
import type { BenchmarkScenario } from '../types/lcs';

/**
 * Deterministic Mulberry32 PRNG so benchmark test inputs are 100% reproducible.
 */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WEIGHTED_SOCIAL_TOKENS: Array<{ token: string; cumulative: number }> = [
  { token: 'LIKE', cumulative: 0.3 },
  { token: 'COMMENT', cumulative: 0.5 },
  { token: 'POST', cumulative: 0.65 },
  { token: 'REACT', cumulative: 0.78 },
  { token: 'SHARE', cumulative: 0.9 },
  { token: 'FOLLOW', cumulative: 1.0 },
];

function pickWeightedToken(rng: () => number): string {
  const r = rng();
  for (const item of WEIGHTED_SOCIAL_TOKENS) {
    if (r <= item.cumulative) return item.token;
  }
  return 'LIKE';
}

/**
 * Generates an identical pair of test sequences (seqA, seqB) of length `size`
 * according to the selected benchmark scenario.
 */
export function generateBenchmarkPair(
  size: number,
  scenario: BenchmarkScenario,
  seed = 20260401
): { seqA: string[]; seqB: string[] } {
  const rng = createSeededRng(seed + size * 97);

  if (size <= 0) {
    return { seqA: [], seqB: [] };
  }

  if (scenario === 'identical') {
    const seqA = Array.from({ length: size }, () => pickWeightedToken(rng));
    return { seqA, seqB: [...seqA] };
  }

  if (scenario === 'disjoint') {
    const groupA = ['POST', 'LIKE', 'COMMENT'];
    const groupB = ['SHARE', 'FOLLOW', 'REACT'];
    const seqA = Array.from(
      { length: size },
      () => groupA[Math.floor(rng() * groupA.length)]
    );
    const seqB = Array.from(
      { length: size },
      () => groupB[Math.floor(rng() * groupB.length)]
    );
    return { seqA, seqB };
  }

  if (scenario === 'snap_derived') {
    // Build degree-weighted walks over a scaled ego-network graph derived from SNAP sample topology
    const adj = new Map<number, number[]>();
    for (const [u, v] of SNAP_SAMPLE_EDGES) {
      if (!adj.has(u)) adj.set(u, []);
      if (!adj.has(v)) adj.set(v, []);
      adj.get(u)!.push(v);
      adj.get(v)!.push(u);
    }

    const walk = (startNode: number): string[] => {
      const result: string[] = [];
      let curr = startNode;
      for (let step = 0; step < size; step++) {
        const neighbors = adj.get(curr) ?? [0];
        const deg = neighbors.length;
        result.push(ACTIVITY_TOKENS[(deg + step) % ACTIVITY_TOKENS.length]);
        curr = neighbors[Math.floor(rng() * neighbors.length)];
      }
      return result;
    };

    return {
      seqA: walk(0),
      seqB: walk(3),
    };
  }

  // Default: 'random' realistic social media token distribution
  const seqA = Array.from({ length: size }, () => pickWeightedToken(rng));
  const seqB = Array.from({ length: size }, () => pickWeightedToken(rng));
  return { seqA, seqB };
}
