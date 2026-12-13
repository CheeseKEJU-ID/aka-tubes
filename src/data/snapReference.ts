import type { DataOrigin } from '../types/lcs';

export const ACTIVITY_TOKENS = [
  'POST',
  'LIKE',
  'COMMENT',
  'SHARE',
  'FOLLOW',
  'REACT',
] as const;

export interface SnapGraphMetadata {
  name: string;
  shortName: string;
  sourceUrl: string;
  citation: string;
  nodes: number;
  edges: number;
  egoNetworks: number;
  graphType: string;
  transparencyNotice: string;
}

export const SNAP_FACEBOOK_METADATA: SnapGraphMetadata = {
  name: 'Stanford SNAP — Social circles: Facebook (ego-Facebook)',
  shortName: 'SNAP ego-Facebook',
  sourceUrl: 'https://snap.stanford.edu/data/ego-Facebook.html',
  citation:
    'J. McAuley and J. Leskovec. Learning to Discover Social Circles in Ego Networks. Advances in Neural Information Processing Systems (NIPS), 2012.',
  nodes: 4039,
  edges: 88234,
  egoNetworks: 10,
  graphType: 'Undirected, Anonymized Friendship Ego-Network',
  transparencyNotice:
    'Dataset ego-Facebook dari Stanford SNAP hanya berisi struktur graf pertemanan (nodes, edges, dan social circles yang dianonimkan), bukan riwayat log aktivitas seperti posting, like, comment, atau share. Oleh karena itu, dalam eksperimen LCS ini, dataset SNAP digunakan sebagai referensi topologi jaringan sosial dan setiap konversi ke urutan aktivitas diberi label eksplisit sebagai Data Transformasi / Simulasi.',
};

/**
 * Compact 34-edge anonymized subgraph modeled after an ego-network neighborhood
 * (nodes 0..17 with hub ego node 0 and triadic closures) for interactive in-browser demonstration.
 */
export const SNAP_SAMPLE_EDGES: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [0, 10],
  [1, 2], [1, 3], [1, 11], [2, 3], [2, 4], [2, 12], [3, 5], [3, 13],
  [4, 5], [4, 6], [4, 14], [5, 7], [6, 7], [6, 8], [6, 15],
  [7, 9], [8, 9], [8, 10], [8, 16], [9, 10], [10, 17],
  [11, 12], [12, 13], [14, 15], [15, 16], [16, 17],
];

export interface SnapTransformationOutput {
  seqA: string[];
  seqB: string[];
  visitedNodesA: number[];
  visitedNodesB: number[];
  nodeCount: number;
  edgeCount: number;
  mappingFormula: string;
}

/**
 * Transparently transforms an undirected edge list into two synthetic activity sequences:
 * 1. Build sorted adjacency lists for every node in the graph.
 * 2. Run deterministic Breadth-First Search (BFS) from `seedNodeA` and `seedNodeB` up to `maxLength`.
 * 3. Map each visited node's degree `deg(v)` to `ACTIVITY_TOKENS[deg(v) % 6]`.
 *
 * Assumption: Neighbor traversal captures local topological structure; degree modulo 6 is a
 * purely synthetic encoding to test LCS over graph-derived sequences and does not represent
 * real historical user actions.
 */
export function transformEdgesToActivitySequences(
  edges: Array<[number, number]>,
  seedNodeA?: number,
  seedNodeB?: number,
  maxLength = 16
): SnapTransformationOutput {
  const adj = new Map<number, number[]>();

  for (const [u, v] of edges) {
    if (!Number.isFinite(u) || !Number.isFinite(v) || u === v) continue;
    if (!adj.has(u)) adj.set(u, []);
    if (!adj.has(v)) adj.set(v, []);
    const listU = adj.get(u)!;
    const listV = adj.get(v)!;
    if (!listU.includes(v)) listU.push(v);
    if (!listV.includes(u)) listV.push(u);
  }

  const allNodes = Array.from(adj.keys()).sort((a, b) => a - b);
  for (const node of allNodes) {
    adj.get(node)!.sort((a, b) => a - b);
  }

  if (allNodes.length === 0) {
    return {
      seqA: [],
      seqB: [],
      visitedNodesA: [],
      visitedNodesB: [],
      nodeCount: 0,
      edgeCount: 0,
      mappingFormula: 'ACTIVITY_TOKENS[deg(v) mod 6]',
    };
  }

  const startA = seedNodeA !== undefined && adj.has(seedNodeA) ? seedNodeA : allNodes[0];
  const fallbackB = allNodes.length > 1 ? allNodes[Math.min(2, allNodes.length - 1)] : allNodes[0];
  const startB = seedNodeB !== undefined && adj.has(seedNodeB) ? seedNodeB : fallbackB;

  function bfsVisit(start: number): number[] {
    const visited = new Set<number>([start]);
    const queue: number[] = [start];
    const order: number[] = [];

    while (queue.length > 0 && order.length < maxLength) {
      const curr = queue.shift()!;
      order.push(curr);
      const neighbors = adj.get(curr) ?? [];
      for (const nxt of neighbors) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    return order;
  }

  const visitedNodesA = bfsVisit(startA);
  const visitedNodesB = bfsVisit(startB);

  const mapNodeToToken = (node: number): string => {
    const deg = (adj.get(node) ?? []).length;
    return ACTIVITY_TOKENS[deg % ACTIVITY_TOKENS.length];
  };

  const seqA = visitedNodesA.map(mapNodeToToken);
  const seqB = visitedNodesB.map(mapNodeToToken);

  const uniqueEdgeSet = new Set<string>();
  for (const [u, v] of edges) {
    if (u === v) continue;
    const a = Math.min(u, v);
    const b = Math.max(u, v);
    uniqueEdgeSet.add(`${a}-${b}`);
  }

  return {
    seqA,
    seqB,
    visitedNodesA,
    visitedNodesB,
    nodeCount: allNodes.length,
    edgeCount: uniqueEdgeSet.size,
    mappingFormula: 'BFS(startNode) -> Token = ACTIVITY_TOKENS[degree(node) mod 6]',
  };
}

export function getOriginLabel(origin: DataOrigin): string {
  switch (origin) {
    case 'manual':
      return 'Input Manual';
    case 'csv':
      return 'Impor CSV Pengguna';
    case 'simulation':
      return 'Data Simulasi';
    case 'snap_transformed':
      return 'Transformasi Graf SNAP';
  }
}
