import { SNAP_FACEBOOK_METADATA } from '../data/snapReference';
import type { BenchmarkSession, ReportGroupInfo } from '../types/lcs';
import { formatMs, formatScenarioName, formatTimestamp } from './formatters';

export const ITERATIVE_PSEUDOCODE = `FUNCTION LCS_Iterative(A[1..n], B[1..m]):
    Buat tabel DP[0..n][0..m] bernilai 0
    FOR i ← 1 TO n DO
        FOR j ← 1 TO m DO
            IF A[i] == B[j] THEN
                DP[i][j] ← DP[i - 1][j - 1] + 1
            ELSE
                DP[i][j] ← MAX(DP[i - 1][j], DP[i][j - 1])
            END IF
        END FOR
    END FOR

    // Backtracking dari (n, m)
    subseq ← []
    i ← n, j ← m
    WHILE i > 0 AND j > 0 DO
        IF A[i] == B[j] THEN
            Sisipkan A[i] di awal subseq
            i ← i - 1; j ← j - 1
        ELSE IF DP[i - 1][j] >= DP[i][j - 1] THEN
            i ← i - 1
        ELSE
            j ← j - 1
        END IF
    END WHILE
    RETURN (DP[n][m], subseq)
END FUNCTION`;

export const RECURSIVE_PSEUDOCODE = `FUNCTION LCS_Recursive_Memo(A[1..n], B[1..m]):
    Buat cache memo[0..n][0..m] diinisialisasi -1

    FUNCTION Solve(i, j):
        IF i == 0 OR j == 0 THEN
            RETURN 0
        END IF
        IF memo[i][j] != -1 THEN
            RETURN memo[i][j]   // Cache Hit
        END IF
        IF A[i] == B[j] THEN
            memo[i][j] ← 1 + Solve(i - 1, j - 1)
        ELSE
            memo[i][j] ← MAX(Solve(i - 1, j), Solve(i, j - 1))
        END IF
        RETURN memo[i][j]
    END FUNCTION

    panjang ← Solve(n, m)
    Rekonstruksi subseq dari memo[1..n][1..m]
    RETURN (panjang, subseq)
END FUNCTION`;

export function buildEmpiricalSummaryText(session: BenchmarkSession | null): {
  headline: string;
  details: string[];
} {
  if (!session || session.rows.length === 0) {
    return {
      headline: 'Belum tersedia data eksperimen benchmark aktual.',
      details: [
        'Silakan jalankan benchmark terlebih dahulu pada halaman Benchmark Testing untuk memperoleh kesimpulan empiris yang objektif.',
      ],
    };
  }

  const validRows = session.rows.filter((r) => r.recursiveTimeMs !== null);
  if (validRows.length === 0) {
    return {
      headline: 'Data benchmark tersedia hanya untuk algoritma iteratif karena rekursif mengalami batas call stack.',
      details: [
        'Pada ukuran input yang terlalu besar, pendekatan rekursif mengalami RangeError (Stack Overflow) sedangkan pendekatan iteratif tetap berjalan stabil.',
      ],
    };
  }

  let iterFasterCount = 0;
  let recFasterCount = 0;
  let sumRatio = 0;

  for (const row of validRows) {
    const rec = row.recursiveTimeMs!;
    if (row.iterativeTimeMs <= rec) iterFasterCount++;
    else recFasterCount++;
    sumRatio += rec / Math.max(row.iterativeTimeMs, 1e-6);
  }

  const avgRatio = sumRatio / validRows.length;
  const largest = validRows[validRows.length - 1];
  const smallest = validRows[0];

  const winnerNote =
    iterFasterCount > recFasterCount
      ? `Berdasarkan pengujian aktual pada skenario "${formatScenarioName(session.scenario)}", algoritma Iteratif (Bottom-Up DP) mencatat waktu eksekusi lebih cepat pada ${iterFasterCount} dari ${validRows.length} ukuran input (rata-rata rasio Rekursif/Iteratif = ${avgRatio.toFixed(2)}×).`
      : recFasterCount > iterFasterCount
        ? `Berdasarkan pengujian aktual pada skenario "${formatScenarioName(session.scenario)}", algoritma Rekursif Memoized lebih cepat pada ${recFasterCount} dari ${validRows.length} ukuran input (rata-rata rasio Rekursif/Iteratif = ${avgRatio.toFixed(2)}×) karena pruning subproblem yang tidak perlu dievaluasi.`
        : `Kedua algoritma mencatat performa seimbang (${iterFasterCount} vs ${recFasterCount}) pada skenario "${formatScenarioName(session.scenario)}".`;

  const scalingDetails: string[] = [winnerNote];

  if (validRows.length >= 2 && smallest.inputSize > 0 && largest.inputSize > smallest.inputSize) {
    const sizeRatio = largest.inputSize / smallest.inputSize;
    const theoreticalQuadratic = sizeRatio * sizeRatio;
    const actualIterGrowth = largest.iterativeTimeMs / Math.max(smallest.iterativeTimeMs, 1e-6);
    const actualRecGrowth =
      largest.recursiveTimeMs! / Math.max(smallest.recursiveTimeMs!, 1e-6);

    scalingDetails.push(
      `Pertumbuhan ukuran input dari n = ${smallest.inputSize} ke n = ${largest.inputSize} (${sizeRatio.toFixed(1)}×) secara teoritis meningkatkan beban kerja O(n²) sebesar ~${theoreticalQuadratic.toFixed(1)}×. Pada pengukuran aktual, waktu Iteratif meningkat ${actualIterGrowth.toFixed(1)}× dan Rekursif meningkat ${actualRecGrowth.toFixed(1)}×.`
    );
  }

  scalingDetails.push(
    `Pada ukuran terbesar yang tervalidasi (n = ${largest.inputSize}), Iteratif membutuhkan ${formatMs(largest.iterativeTimeMs)} sedangkan Rekursif Memoized membutuhkan ${formatMs(largest.recursiveTimeMs)}.`
  );

  return {
    headline: winnerNote,
    details: scalingDetails,
  };
}

export function generateMarkdownReport(
  groupInfo: ReportGroupInfo,
  session: BenchmarkSession | null
): string {
  const membersText = groupInfo.members.some((m) => m.name.trim() || m.nim.trim())
    ? groupInfo.members
        .filter((m) => m.name.trim() || m.nim.trim())
        .map((m, idx) => `${idx + 1}. ${m.name || '[Nama belum diisi]'} (${m.nim || 'NIM belum diisi'})`)
        .join('\n')
    : '- [Belum diisi — lengkapi nama dan NIM anggota kelompok]';

  const summary = buildEmpiricalSummaryText(session);

  let benchmarkTableMd =
    '> Belum ada hasil benchmark aktual yang dijalankan pada sesi ini.';
  if (session && session.rows.length > 0) {
    const header =
      '| Input Size (n=m) | Iterative Time (ms) | Recursive Time (ms) | Rasio (Rec/Iter) | Iterative LCS | Recursive LCS | Validasi |\n|---:|---:|---:|---:|---:|---:|:---:|';
    const body = session.rows
      .map(
        (r) =>
          `| ${r.inputSize} | ${formatMs(r.iterativeTimeMs)} | ${r.recursiveTimeMs !== null ? formatMs(r.recursiveTimeMs) : 'Stack Error'} | ${r.speedupRatio !== null ? `${r.speedupRatio.toFixed(2)}×` : '—'} | ${r.iterativeLCSLength} | ${r.recursiveLCSLength ?? '—'} | ${r.validationPassed ? 'Valid' : 'Gagal'} |`
      )
      .join('\n');
    benchmarkTableMd = `Skenario: **${formatScenarioName(session.scenario)}** | Trials: ${session.trials} | Warmup: ${session.warmupRuns} | Waktu: ${formatTimestamp(session.timestamp)}\n\n${header}\n${body}`;
  }

  return `# ${groupInfo.title || 'Laporan Tugas Besar: Analisis Kompleksitas Algoritma LCS pada Sequence Aktivitas Media Sosial'}

**Mata Kuliah:** ${groupInfo.course || 'Analisis Kompleksitas Algoritma (AKA)'}  
**Tahun Akademik:** ${groupInfo.academicYear || '2026/2027'}  
${groupInfo.lecturer ? `**Dosen Pengampu:** ${groupInfo.lecturer}\n` : ''}
## 1. Anggota Kelompok
${membersText}

---

## 2. Deskripsi Studi Kasus & Dataset
Aplikasi **LCS Social Sequence Analyzer** membandingkan urutan aktivitas dua pengguna media sosial (token: \`POST\`, \`LIKE\`, \`COMMENT\`, \`SHARE\`, \`FOLLOW\`, \`REACT\`) untuk menemukan pola interaksi terpanjang yang muncul dengan urutan relatif sama menggunakan algoritma **Longest Common Subsequence (LCS)**.

### Transparansi Dataset Referensi (Stanford SNAP)
- **Sumber:** ${SNAP_FACEBOOK_METADATA.name} (${SNAP_FACEBOOK_METADATA.sourceUrl})
- **Statistik Graf:** ${SNAP_FACEBOOK_METADATA.nodes.toLocaleString('id-ID')} nodes, ${SNAP_FACEBOOK_METADATA.edges.toLocaleString('id-ID')} edges, ${SNAP_FACEBOOK_METADATA.egoNetworks} ego-networks.
- **Catatan Penting:** ${SNAP_FACEBOOK_METADATA.transparencyNotice}

---

## 3. Algoritma Iteratif (Bottom-Up Dynamic Programming)
- **Kompleksitas Waktu:** $O(n \\times m)$
- **Kompleksitas Ruang:** $O(n \\times m)$ untuk tabel DP 2D

\`\`\`text
${ITERATIVE_PSEUDOCODE}
\`\`\`

---

## 4. Algoritma Rekursif (Top-Down Dynamic Programming + Memoization)
- **Kompleksitas Waktu:** $O(n \\times m)$ dengan memoization (dibandingkan $O(2^{n+m})$ tanpa cache)
- **Kompleksitas Ruang:** $O(n \\times m)$ tabel memoization + $O(n + m)$ stack rekursi

\`\`\`text
${RECURSIVE_PSEUDOCODE}
\`\`\`

---

## 5. Tabel Hasil Benchmark Aktual
${benchmarkTableMd}

---

## 6. Analisis Perbandingan & Kesimpulan
- Secara asimtotik, baik pendekatan **Iteratif (Bottom-Up DP)** maupun **Rekursif dengan Memoization (Top-Down DP)** memiliki kompleksitas waktu **$O(n \\times m)$**.
- Perbedaan waktu eksekusi aktual muncul akibat overhead pemanggilan fungsi rekursif dan manajemen call stack pada pendekatan top-down versus pola akses memori sekuensial pada pendekatan iteratif, serta sensitivitas skenario (misalnya skenario identik yang menghindari banyak cabang pada top-down).

### Ringkasan Hasil Pengujian Aktual
${summary.details.map((d) => `- ${d}`).join('\n')}

---

## 7. Referensi
1. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). MIT Press. (Chapter 14: Dynamic Programming — Longest Common Subsequence).
2. McAuley, J., & Leskovec, J. (2012). *Learning to Discover Social Circles in Ego Networks*. Advances in Neural Information Processing Systems (NIPS). Dataset: ${SNAP_FACEBOOK_METADATA.sourceUrl}
3. Hirschberg, D. S. (1975). A linear space algorithm for computing maximal common subsequences. *Communications of the ACM*, 18(6), 341–343.
`;
}
