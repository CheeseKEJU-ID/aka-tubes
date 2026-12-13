import type { DataOrigin } from '../types/lcs';
import {
  SNAP_SAMPLE_EDGES,
  transformEdgesToActivitySequences,
} from './snapReference';

export interface PresetSequence {
  id: string;
  name: string;
  description: string;
  origin: DataOrigin;
  seqA: string[];
  seqB: string[];
}

const snapTransformedExample = transformEdgesToActivitySequences(
  SNAP_SAMPLE_EDGES,
  0,
  3,
  12
);

export const PRESET_SEQUENCES: PresetSequence[] = [
  {
    id: 'prompt-case',
    name: 'Studi Kasus Utama (Contoh Tugas)',
    description:
      'Contoh sequence standar dari spesifikasi: User A (6 token) vs User B (5 token), menghasilkan LCS panjang 4.',
    origin: 'simulation',
    seqA: ['POST', 'LIKE', 'COMMENT', 'SHARE', 'LIKE', 'FOLLOW'],
    seqB: ['LIKE', 'COMMENT', 'SHARE', 'POST', 'FOLLOW'],
  },
  {
    id: 'high-similarity',
    name: 'Pola Aktivitas Pengguna Aktif (12 Token)',
    description:
      'Simulasi dua pengguna dengan kebiasaan interaksi serupa namun diselingi aktivitas berbeda.',
    origin: 'simulation',
    seqA: [
      'POST', 'LIKE', 'REACT', 'COMMENT', 'SHARE', 'LIKE',
      'FOLLOW', 'POST', 'COMMENT', 'REACT', 'SHARE', 'LIKE',
    ],
    seqB: [
      'LIKE', 'POST', 'COMMENT', 'SHARE', 'FOLLOW', 'LIKE',
      'REACT', 'COMMENT', 'SHARE', 'FOLLOW', 'LIKE', 'POST',
    ],
  },
  {
    id: 'identical-best',
    name: 'Skenario Identik (Best Case Rekursif)',
    description:
      'Kedua pengguna memiliki urutan identik 100%, meminimalkan cabang mismatch pada rekursi top-down.',
    origin: 'simulation',
    seqA: ['POST', 'LIKE', 'COMMENT', 'SHARE', 'FOLLOW', 'REACT', 'POST', 'LIKE', 'SHARE', 'FOLLOW'],
    seqB: ['POST', 'LIKE', 'COMMENT', 'SHARE', 'FOLLOW', 'REACT', 'POST', 'LIKE', 'SHARE', 'FOLLOW'],
  },
  {
    id: 'disjoint-worst',
    name: 'Skenario Disjoint (Worst Case Rekursif)',
    description:
      'Tidak ada aktivitas yang sama antara User A dan User B (LCS = 0), mengeksplorasi seluruh tabel subproblem.',
    origin: 'simulation',
    seqA: ['POST', 'LIKE', 'COMMENT', 'POST', 'LIKE', 'COMMENT', 'POST', 'LIKE'],
    seqB: ['SHARE', 'FOLLOW', 'REACT', 'SHARE', 'FOLLOW', 'REACT', 'SHARE', 'FOLLOW'],
  },
  {
    id: 'snap-bfs-sample',
    name: 'Transformasi Topologi SNAP Ego Subgraph',
    description:
      'Sequence hasil transformasi deterministik BFS dari subsampel graf pertemanan SNAP (degree mod 6).',
    origin: 'snap_transformed',
    seqA: snapTransformedExample.seqA,
    seqB: snapTransformedExample.seqB,
  },
];
