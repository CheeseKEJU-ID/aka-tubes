import Papa from 'papaparse';
import type { BenchmarkSession } from '../types/lcs';

/**
 * Normalizes raw user input text (comma-separated, arrow-separated, or whitespace-separated)
 * into a clean array of uppercase activity tokens.
 */
export function normalizeSequenceInput(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // Replace arrow separators with commas first so copied examples like "A -> B -> C" work cleanly
  const normalizedSeparators = trimmed.replace(/->|→/g, ',');
  const delimiter = normalizedSeparators.includes(',')
    ? /[,;\n\r]+/
    : /\s+/;

  return normalizedSeparators
    .split(delimiter)
    .map((token) => token.trim().toUpperCase())
    .filter((token) => token.length > 0);
}

export interface CSVSequenceParseResult {
  seqA: string[];
  seqB: string[];
  warnings: string[];
  error?: string;
}

/**
 * Parses CSV content into User A and User B activity sequences.
 * Supported formats:
 * 1) Two columns with optional header (user_a, user_b) where rows are sequential tokens.
 * 2) Row-labeled format: row 1 starts with "User A" / "user_a", row 2 starts with "User B" / "user_b".
 * 3) Headered (user, sequence) where column 2 contains comma/space separated tokens.
 */
export function parseSequencesCSV(fileContent: string): CSVSequenceParseResult {
  const trimmed = fileContent.trim();
  if (!trimmed) {
    return {
      seqA: [],
      seqB: [],
      warnings: [],
      error: 'File CSV kosong. Pastikan file berisi data sequence User A dan User B.',
    };
  }

  const parsed = Papa.parse<string[]>(trimmed, {
    skipEmptyLines: 'greedy',
  });

  if (parsed.errors.length > 0 && parsed.data.length === 0) {
    return {
      seqA: [],
      seqB: [],
      warnings: [],
      error: `Gagal membaca CSV: ${parsed.errors[0].message}`,
    };
  }

  const rows = parsed.data.map((r) => r.map((c) => (c ?? '').trim()));
  const warnings: string[] = [];

  if (rows.length === 0) {
    return {
      seqA: [],
      seqB: [],
      warnings,
      error: 'Tidak ada baris data yang ditemukan dalam CSV.',
    };
  }

  const firstRowLower = rows[0].map((c) => c.toLowerCase());

  // Case A: user, sequence format (e.g., user_a,"POST,LIKE,COMMENT")
  if (
    rows.length >= 2 &&
    (firstRowLower[0] === 'user' || firstRowLower[0] === 'pengguna') &&
    (firstRowLower[1]?.includes('seq') || firstRowLower[1]?.includes('activ'))
  ) {
    const dataRows = rows.slice(1);
    if (dataRows.length < 2) {
      return {
        seqA: [],
        seqB: [],
        warnings,
        error: 'Format (user, sequence) membutuhkan minimal 2 baris data untuk User A dan User B.',
      };
    }
    const seqA = normalizeSequenceInput(dataRows[0].slice(1).join(','));
    const seqB = normalizeSequenceInput(dataRows[1].slice(1).join(','));
    return { seqA, seqB, warnings };
  }

  // Case B: two-column format (user_a, user_b)
  const hasTwoColumnHeader =
    rows[0].length >= 2 &&
    (firstRowLower[0].includes('user_a') ||
      firstRowLower[0] === 'user a' ||
      firstRowLower[0] === 'a') &&
    (firstRowLower[1].includes('user_b') ||
      firstRowLower[1] === 'user b' ||
      firstRowLower[1] === 'b');

  if (hasTwoColumnHeader) {
    const seqA: string[] = [];
    const seqB: string[] = [];
    for (let i = 1; i < rows.length; i++) {
      const a = (rows[i][0] ?? '').trim().toUpperCase();
      const b = (rows[i][1] ?? '').trim().toUpperCase();
      if (a) seqA.push(a);
      if (b) seqB.push(b);
    }
    if (seqA.length === 0 && seqB.length === 0) {
      warnings.push('Header ditemukan tetapi tidak ada token aktivitas pada baris data.');
    }
    return { seqA, seqB, warnings };
  }

  // Case C: Row-oriented (e.g., "User A,POST,LIKE,COMMENT" on row 0 and "User B,LIKE,SHARE" on row 1)
  if (
    rows.length === 2 &&
    (firstRowLower[0].startsWith('user') || rows[0].length > 2 || rows[1].length > 2)
  ) {
    const row0Tokens = firstRowLower[0].startsWith('user') ? rows[0].slice(1) : rows[0];
    const row1Second = (rows[1][0] ?? '').toLowerCase();
    const row1Tokens = row1Second.startsWith('user') ? rows[1].slice(1) : rows[1];

    const seqA = normalizeSequenceInput(row0Tokens.join(','));
    const seqB = normalizeSequenceInput(row1Tokens.join(','));
    return { seqA, seqB, warnings };
  }

  // Fallback: treat column 0 as User A and column 1 as User B if >= 2 columns exist
  if (rows[0].length >= 2) {
    const seqA: string[] = [];
    const seqB: string[] = [];
    for (const row of rows) {
      const a = (row[0] ?? '').trim().toUpperCase();
      const b = (row[1] ?? '').trim().toUpperCase();
      if (a) seqA.push(a);
      if (b) seqB.push(b);
    }
    warnings.push(
      'CSV diproses sebagai format dua kolom (Kolom 1 = User A, Kolom 2 = User B) tanpa header standar.'
    );
    return { seqA, seqB, warnings };
  }

  return {
    seqA: [],
    seqB: [],
    warnings,
    error:
      'Format CSV tidak dikenali. Gunakan 2 kolom (user_a, user_b) atau 2 baris (User A / User B).',
  };
}

export interface SnapEdgeParseResult {
  edges: Array<[number, number]>;
  error?: string;
}

/**
 * Parses SNAP edge list files (.txt whitespace-separated or .csv comma-separated).
 */
export function parseSnapEdges(fileContent: string): SnapEdgeParseResult {
  const lines = fileContent
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  if (lines.length === 0) {
    return { edges: [], error: 'File edge list kosong.' };
  }

  const edges: Array<[number, number]> = [];
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split(/[\s,;]+/).filter(Boolean);
    if (parts.length < 2) continue;
    const u = Number(parts[0]);
    const v = Number(parts[1]);
    // Skip non-numeric header row like "source,target"
    if (i === 0 && (Number.isNaN(u) || Number.isNaN(v))) {
      continue;
    }
    if (Number.isInteger(u) && Number.isInteger(v)) {
      edges.push([u, v]);
    }
  }

  if (edges.length === 0) {
    return {
      edges: [],
      error: 'Tidak ditemukan pasangan node integer yang valid (contoh: "0 1" atau "0,1").',
    };
  }

  return { edges };
}

/**
 * Serializes a BenchmarkSession to RFC-4180 CSV string using PapaParse.
 */
export function exportBenchmarkToCSV(session: BenchmarkSession): string {
  const records = session.rows.map((row) => ({
    input_size: row.inputSize,
    scenario: row.scenario,
    iterative_time_ms: Number(row.iterativeTimeMs.toFixed(6)),
    iterative_min_ms: Number(row.iterativeMinMs.toFixed(6)),
    iterative_max_ms: Number(row.iterativeMaxMs.toFixed(6)),
    recursive_time_ms:
      row.recursiveTimeMs !== null ? Number(row.recursiveTimeMs.toFixed(6)) : 'ERROR',
    recursive_min_ms:
      row.recursiveMinMs !== null ? Number(row.recursiveMinMs.toFixed(6)) : 'ERROR',
    recursive_max_ms:
      row.recursiveMaxMs !== null ? Number(row.recursiveMaxMs.toFixed(6)) : 'ERROR',
    speedup_rec_over_iter:
      row.speedupRatio !== null ? Number(row.speedupRatio.toFixed(4)) : 'N/A',
    iterative_lcs_length: row.iterativeLCSLength,
    recursive_lcs_length: row.recursiveLCSLength ?? 'ERROR',
    validation_passed: row.validationPassed ? 'VALID' : 'FAILED',
    trials: row.trials,
    batch_size: row.batchSize,
    timestamp: session.timestamp,
  }));

  return Papa.unparse(records);
}

export function triggerFileDownload(
  filename: string,
  content: string,
  mimeType = 'text/csv;charset=utf-8;'
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
