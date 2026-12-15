import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Download,
  ExternalLink,
  FileText,
  Network,
  Plus,
  Printer,
  Trash2,
  Upload,
} from 'lucide-react';
import { BenchmarkChart } from '../components/benchmark/BenchmarkChart';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAppContext } from '../context/AppContext';
import { parseSnapEdges, triggerFileDownload } from '../data/csvParser';
import {
  SNAP_FACEBOOK_METADATA,
  SNAP_SAMPLE_EDGES,
  transformEdgesToActivitySequences,
} from '../data/snapReference';
import { cn } from '../lib/cn';
import {
  formatMs,
  formatScenarioName,
  formatTimestamp,
  getTokenBadgeStyle,
} from '../utils/formatters';
import {
  buildEmpiricalSummaryText,
  generateMarkdownReport,
  ITERATIVE_PSEUDOCODE,
  RECURSIVE_PSEUDOCODE,
} from '../utils/reportExport';

export function ReportPage() {
  const {
    benchmarkSession,
    reportGroupInfo,
    setReportGroupInfo,
    setSharedSequences,
    setActivePage,
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<'casestudy' | 'report'>('casestudy');

  // SNAP transformer state
  const [edges, setEdges] = useState<Array<[number, number]>>(SNAP_SAMPLE_EDGES);
  const [edgeSourceLabel, setEdgeSourceLabel] = useState<string>(
    'Subsampel Topologi Ego-Network (36 edges)'
  );
  const [seedA, setSeedA] = useState<number>(0);
  const [seedB, setSeedB] = useState<number>(3);
  const [maxWalkLen, setMaxWalkLen] = useState<number>(12);
  const [snapError, setSnapError] = useState<string | null>(null);
  const snapFileRef = useRef<HTMLInputElement>(null);

  const transformed = transformEdgesToActivitySequences(
    edges,
    seedA,
    seedB,
    maxWalkLen
  );

  const handleSnapUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseSnapEdges(String(reader.result ?? ''));
      if (parsed.error) {
        setSnapError(parsed.error);
      } else {
        setSnapError(null);
        setEdges(parsed.edges);
        setEdgeSourceLabel(`File diunggah: ${file.name} (${parsed.edges.length} edges)`);
      }
      if (snapFileRef.current) snapFileRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleUseTransformedInAnalyzer = () => {
    setSharedSequences({
      seqA: transformed.seqA,
      seqB: transformed.seqB,
      origin: 'snap_transformed',
      label: `Transformasi SNAP (Seed ${seedA} vs ${seedB})`,
    });
    setActivePage('analyzer');
  };

  const handleDownloadMarkdown = () => {
    const md = generateMarkdownReport(reportGroupInfo, benchmarkSession);
    triggerFileDownload(
      `Laporan-Tugas-Besar-AKA-LCS-${Date.now()}.md`,
      md,
      'text/markdown;charset=utf-8;'
    );
  };

  const updateMember = (
    idx: number,
    field: 'name' | 'nim',
    value: string
  ) => {
    const updated = reportGroupInfo.members.map((m, i) =>
      i === idx ? { ...m, [field]: value } : m
    );
    setReportGroupInfo({ ...reportGroupInfo, members: updated });
  };

  const addMember = () => {
    setReportGroupInfo({
      ...reportGroupInfo,
      members: [...reportGroupInfo.members, { name: '', nim: '' }],
    });
  };

  const removeMember = (idx: number) => {
    if (reportGroupInfo.members.length <= 1) return;
    setReportGroupInfo({
      ...reportGroupInfo,
      members: reportGroupInfo.members.filter((_, i) => i !== idx),
    });
  };

  const empiricalSummary = buildEmpiricalSummaryText(benchmarkSession);

  return (
    <div className="space-y-8">
      {/* Masthead & Sub-Navigation */}
      <header className="no-print flex flex-col justify-between gap-4 border-b border-[#111214] pb-5 lg:flex-row lg:items-end">
        <div className="space-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#747A86]">
            06 // Dokumentasi Studi Kasus &amp; Manuskrip Akademik
          </span>
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#111214] sm:text-3xl">
            SNAP Case Study &amp; Report Builder
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-[#4B505B]">
            Referensi dataset Stanford SNAP ego-Facebook, transformator graf-ke-sequence terdokumentasi, dan penyusunan draf laporan siap cetak.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex border border-[#D4D1C8] bg-[#EAE8E1] p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('casestudy')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs transition-colors',
                activeTab === 'casestudy'
                  ? 'bg-[#111214] font-semibold text-white'
                  : 'font-medium text-[#4B505B] hover:text-[#111214]'
              )}
            >
              <Network className="h-3.5 w-3.5" />
              Studi Kasus &amp; SNAP
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('report')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs transition-colors',
                activeTab === 'report'
                  ? 'bg-[#111214] font-semibold text-white'
                  : 'font-medium text-[#4B505B] hover:text-[#111214]'
              )}
            >
              <FileText className="h-3.5 w-3.5" />
              Draf Laporan
            </button>
          </div>

          {activeTab === 'report' && (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleDownloadMarkdown}>
                <Download className="h-3.5 w-3.5 text-[#157347]" />
                Unduh (.md)
              </Button>
              <Button variant="primary" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" />
                Cetak / PDF
              </Button>
            </div>
          )}
        </div>
      </header>

      {activeTab === 'casestudy' ? (
        <div className="space-y-10">
          {/* § 1.1 Social Media Case Study Framing & Scientific Boundaries (Open Editorial Prose) */}
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="min-w-0 space-y-2 lg:col-span-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#163F9E]">
                § 1.1 · Ruang Lingkup Ilmiah
              </span>
              <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#111214]">
                Batasan Analitik LCS pada Aktivitas Sosial
              </h2>
              <p className="text-xs leading-relaxed text-[#4B505B]">
                Pada platform media sosial, interaksi pengguna membentuk rangkaian kronologis{' '}
                <code className="font-mono text-[#111214]">
                  POST, LIKE, COMMENT, SHARE, FOLLOW, REACT
                </code>
                . LCS mengukur kesamaan urutan relatif tanpa menuntut kejadian bersebelahan.
              </p>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 lg:col-span-8">
              <div className="border-l-2 border-[#157347] pl-4">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#157347]">
                  Kegunaan Analitik yang Valid
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#272A30]">
                  <li>• Membandingkan pola urutan aktivitas antar dua sesi pengguna.</li>
                  <li>• Menemukan kesamaan urutan interaksi (mis. pola eksplorasi konten).</li>
                  <li>• Mengukur kemiripan perilaku relatif berdasarkan token sequence yang tersedia.</li>
                </ul>
              </div>

              <div className="border-l-2 border-[#A16207] pl-4">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A16207]">
                  Batasan Ilmiah (Tidak Boleh Diklaim)
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#272A30]">
                  <li>
                    • LCS <strong className="font-semibold text-[#111214]">tidak dapat membuktikan</strong> dua akun dimiliki oleh orang yang sama.
                  </li>
                  <li>
                    • LCS <strong className="font-semibold text-[#111214]">tidak membuktikan</strong> hubungan pertemanan atau kausalitas sosial antar akun.
                  </li>
                  <li>
                    • Nilai kesamaan bergantung sepenuhnya pada representasi dan granularitas input.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* § 1.2 Stanford SNAP Reference & Transparency Ledger */}
          <section className="space-y-5 border-t border-[#DCDAD3] pt-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0E6B63]">
                  § 1.2 · Dataset Referensi Akademik
                </span>
                <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#111214]">
                  {SNAP_FACEBOOK_METADATA.name}
                </h2>
                <p className="text-xs text-[#4B505B]">
                  {SNAP_FACEBOOK_METADATA.citation}
                </p>
              </div>
              <a
                href={SNAP_FACEBOOK_METADATA.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-[3px] border border-[#0E6B63] bg-white px-3 text-xs font-medium text-[#0E6B63] transition-colors hover:bg-[#EDF8F6]"
              >
                Buka Stanford SNAP
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-px border-y border-[#DCDAD3] bg-[#DCDAD3] sm:grid-cols-4">
              <div className="bg-[#F4F3EF] py-3.5 pr-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                  Total Nodes
                </span>
                <p className="mt-1 font-display text-xl font-bold text-[#111214] tabular-nums">
                  {SNAP_FACEBOOK_METADATA.nodes.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="bg-[#F4F3EF] py-3.5 pl-4 sm:px-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                  Total Edges
                </span>
                <p className="mt-1 font-display text-xl font-bold text-[#111214] tabular-nums">
                  {SNAP_FACEBOOK_METADATA.edges.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="bg-[#F4F3EF] py-3.5 pr-4 sm:px-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                  Ego Networks
                </span>
                <p className="mt-1 font-display text-xl font-bold text-[#111214] tabular-nums">
                  {SNAP_FACEBOOK_METADATA.egoNetworks}
                </p>
              </div>
              <div className="bg-[#F4F3EF] py-3.5 pl-4 sm:pl-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                  Tipe Data Aktual
                </span>
                <p className="mt-1 font-mono text-xs font-semibold text-[#0E6B63]">
                  Graf Pertemanan (Edges)
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-l-2 border-[#A16207] bg-[#FEF9EC] p-4 text-xs text-[#78350F]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#A16207]" />
              <div>
                <p className="font-semibold text-[#111214]">
                  Pernyataan Transparansi Dataset
                </p>
                <p className="mt-1 leading-relaxed text-[#4B505B]">
                  {SNAP_FACEBOOK_METADATA.transparencyNotice}
                </p>
              </div>
            </div>
          </section>

          {/* § 1.3 Graph-to-Sequence Transformer Workbench */}
          <section className="border border-[#DCDAD3] border-t-2 border-t-[#111214] bg-white p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-[#DCDAD3] pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#0E6B63]">
                  § 1.3 · Transformasi Graf Terdokumentasi
                </span>
                <h2 className="mt-0.5 font-display text-lg font-bold tracking-[-0.015em] text-[#111214]">
                  Transformer Edge-List SNAP → Sequence Eksperimen
                </h2>
                <p className="text-xs text-[#4B505B]">
                  Sumber graf aktif: <strong className="text-[#111214]">{edgeSourceLabel}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={snapFileRef}
                  type="file"
                  accept=".txt,.csv,.edges"
                  onChange={handleSnapUpload}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => snapFileRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5 text-[#0E6B63]" />
                  Unggah Edge List (.txt/.csv)
                </Button>
                <a
                  href="/samples/snap_facebook_ego_sample_edges.csv"
                  download="snap_facebook_ego_sample_edges.csv"
                  className="inline-flex h-8 items-center gap-1.5 rounded-[3px] border border-[#DCDAD3] bg-white px-2.5 text-xs text-[#4B505B] hover:border-[#111214] hover:text-[#111214]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Sample Edges
                </a>
              </div>
            </div>

            {snapError && (
              <div
                role="alert"
                className="mb-4 border-l-2 border-[#B91C1C] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]"
              >
                {snapError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111214]">
                  Seed Node User A
                </label>
                <Input
                  type="number"
                  value={seedA}
                  onChange={(e) => setSeedA(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111214]">
                  Seed Node User B
                </label>
                <Input
                  type="number"
                  value={seedB}
                  onChange={(e) => setSeedB(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111214]">
                  Panjang Maksimum Walk
                </label>
                <Input
                  type="number"
                  min={2}
                  max={50}
                  value={maxWalkLen}
                  onChange={(e) =>
                    setMaxWalkLen(Math.max(2, Math.min(50, Number(e.target.value))))
                  }
                  className="font-mono"
                />
              </div>
            </div>

            <div className="mt-4 space-y-3 border border-[#DCDAD3] bg-[#FAF9F6] p-4 text-xs text-[#4B505B]">
              <p>
                <strong className="text-[#111214]">Metode Transformasi:</strong>{' '}
                <code className="font-mono text-[#0E6B63]">
                  {transformed.mappingFormula}
                </code>{' '}
                ({transformed.nodeCount} node unik, {transformed.edgeCount} edge unik).
              </p>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[11px] font-semibold text-[#163F9E]">
                    SEQ A:
                  </span>
                  {transformed.seqA.map((tok, i) => (
                    <span
                      key={`ta-${i}`}
                      className={cn(
                        'rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px]',
                        getTokenBadgeStyle(tok)
                      )}
                    >
                      {tok}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[11px] font-semibold text-[#0E6B63]">
                    SEQ B:
                  </span>
                  {transformed.seqB.map((tok, i) => (
                    <span
                      key={`tb-${i}`}
                      className={cn(
                        'rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px]',
                        getTokenBadgeStyle(tok)
                      )}
                    >
                      {tok}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button variant="primary" onClick={handleUseTransformedInAnalyzer}>
                Analisis Sequence Transformasi Ini
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Editable Group Metadata (no-print) */}
          <section className="no-print space-y-4 border border-[#DCDAD3] bg-white p-5">
            <div className="border-b border-[#DCDAD3] pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
                Konfigurasi Penulis
              </span>
              <h2 className="mt-0.5 font-display text-base font-bold text-[#111214]">
                Identitas Laporan &amp; Anggota Kelompok
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#111214]">
                  Judul Laporan
                </label>
                <Input
                  type="text"
                  value={reportGroupInfo.title}
                  onChange={(e) =>
                    setReportGroupInfo({ ...reportGroupInfo, title: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111214]">
                  Mata Kuliah &amp; Tahun Akademik
                </label>
                <Input
                  type="text"
                  value={`${reportGroupInfo.course} — ${reportGroupInfo.academicYear}`}
                  onChange={(e) =>
                    setReportGroupInfo({
                      ...reportGroupInfo,
                      course: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111214]">
                  Dosen Pengampu (Opsional)
                </label>
                <Input
                  type="text"
                  value={reportGroupInfo.lecturer}
                  placeholder="Masukkan nama dosen pengampu..."
                  onChange={(e) =>
                    setReportGroupInfo({
                      ...reportGroupInfo,
                      lecturer: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-[#DCDAD3] pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#111214]">
                  Anggota Kelompok
                </span>
                <Button variant="outline" size="sm" onClick={addMember}>
                  <Plus className="h-3 w-3" />
                  Tambah Anggota
                </Button>
              </div>
              {reportGroupInfo.members.map((member, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    type="text"
                    value={member.name}
                    placeholder={`Nama Anggota ${idx + 1}`}
                    onChange={(e) => updateMember(idx, 'name', e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="text"
                    value={member.nim}
                    placeholder="NIM"
                    onChange={(e) => updateMember(idx, 'nim', e.target.value)}
                    className="w-36 font-mono"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeMember(idx)}
                    disabled={reportGroupInfo.members.length <= 1}
                    className="h-9 w-9 p-0 text-[#4B505B] hover:text-[#B91C1C]"
                    aria-label="Hapus anggota"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </section>

          {/* Academic Manuscript Preview (Print-ready) */}
          <article className="print-surface mx-auto max-w-4xl space-y-7 overflow-x-hidden border border-[#DCDAD3] bg-white p-5 sm:p-10">
            <header className="border-b-2 border-[#111214] pb-6">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#163F9E]">
                {reportGroupInfo.course} · {reportGroupInfo.academicYear}
              </p>
              <h1 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-[-0.025em] text-[#111214]">
                {reportGroupInfo.title}
              </h1>
              {reportGroupInfo.lecturer && (
                <p className="mt-1.5 text-xs text-[#4B505B]">
                  Dosen Pengampu: {reportGroupInfo.lecturer}
                </p>
              )}

              <div className="mt-4 border-t border-[#DCDAD3] pt-3">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#747A86]">
                  Disusun Oleh:
                </p>
                <ul className="mt-1.5 grid grid-cols-1 gap-1 text-xs text-[#111214] sm:grid-cols-2">
                  {reportGroupInfo.members.map((m, idx) => (
                    <li key={idx}>
                      {idx + 1}. {m.name.trim() || '[Nama Anggota Belum Diisi]'} —{' '}
                      <span className="font-mono text-[#4B505B]">
                        {m.nim.trim() || '[NIM Belum Diisi]'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </header>

            <section className="space-y-2">
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.04em] text-[#111214]">
                1. Deskripsi Studi Kasus &amp; Dataset
              </h2>
              <p className="text-xs leading-[1.7] text-[#272A30]">
                Aplikasi <strong>LCS Social Sequence Analyzer</strong> membandingkan dua urutan aktivitas pengguna media sosial (token <code className="font-mono text-[#163F9E]">POST, LIKE, COMMENT, SHARE, FOLLOW, REACT</code>) untuk mencari pola interaksi terpanjang yang mempertahankan urutan relatifnya menggunakan Longest Common Subsequence. Sebagai referensi studi kasus jejaring sosial, sistem mengutip dataset <strong>{SNAP_FACEBOOK_METADATA.name}</strong> ({SNAP_FACEBOOK_METADATA.nodes.toLocaleString('id-ID')} nodes, {SNAP_FACEBOOK_METADATA.edges.toLocaleString('id-ID')} edges) yang berisi topologi graf pertemanan, bukan log riwayat aktivitas pengguna.
              </p>
            </section>

            <section className="grid grid-cols-1 gap-6 border-t border-[#DCDAD3] pt-6 lg:grid-cols-2">
              <div className="space-y-2">
                <h2 className="font-display text-sm font-bold uppercase tracking-[0.04em] text-[#111214]">
                  2. Algoritma Iteratif (Bottom-Up DP)
                </h2>
                <p className="font-mono text-[11px] text-[#4B505B]">
                  Time: <span className="text-[#163F9E]">O(n × m)</span> · Space:{' '}
                  <span className="text-[#163F9E]">O(n × m)</span>
                </p>
                <pre className="overflow-x-auto border border-[#DCDAD3] bg-[#FAF9F6] p-3 font-mono text-[11px] leading-relaxed text-[#111214]">
                  {ITERATIVE_PSEUDOCODE}
                </pre>
                <p className="text-[11px] leading-relaxed text-[#4B505B]">
                  Alur Flowchart: Inisialisasi DP[0..n][0..m] = 0 → Iterasi baris i=1..n, kolom j=1..m → Jika A[i]==B[j] isi diagonal+1, else max(atas, kiri) → Backtrack dari (n,m) hingga (0,0).
                </p>
              </div>

              <div className="space-y-2">
                <h2 className="font-display text-sm font-bold uppercase tracking-[0.04em] text-[#111214]">
                  3. Algoritma Rekursif (Top-Down Memoization)
                </h2>
                <p className="font-mono text-[11px] text-[#4B505B]">
                  Time: <span className="text-[#0E6B63]">O(n × m)</span> · Space:{' '}
                  <span className="text-[#0E6B63]">O(n × m) + Stack O(n + m)</span>
                </p>
                <pre className="overflow-x-auto border border-[#DCDAD3] bg-[#FAF9F6] p-3 font-mono text-[11px] leading-relaxed text-[#111214]">
                  {RECURSIVE_PSEUDOCODE}
                </pre>
                <p className="text-[11px] leading-relaxed text-[#4B505B]">
                  Alur Flowchart: Cek Base Case (i==0 atau j==0) → Cek Cache memo[i][j] != -1 → Jika match 1+Solve(i-1,j-1), else max(Solve(i-1,j), Solve(i,j-1)) → Simpan cache &amp; kembalikan.
                </p>
              </div>
            </section>

            <section className="space-y-3 border-t border-[#DCDAD3] pt-6">
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.04em] text-[#111214]">
                4. Hasil Pengujian Aktual &amp; Grafik Perbandingan
              </h2>
              {benchmarkSession && benchmarkSession.rows.length > 0 ? (
                <div className="space-y-4">
                  <p className="font-mono text-[11px] text-[#4B505B]">
                    Skenario:{' '}
                    <strong className="text-[#111214]">
                      {formatScenarioName(benchmarkSession.scenario)}
                    </strong>{' '}
                    · Pengukuran: {formatTimestamp(benchmarkSession.timestamp)}
                  </p>
                  <BenchmarkChart
                    rows={benchmarkSession.rows}
                    height={260}
                    readOnlyControls
                  />
                  <div className="overflow-x-auto border border-[#DCDAD3]">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#111214] bg-[#FAF9F6] font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
                          <th className="px-3 py-2">Input Size</th>
                          <th className="px-3 py-2 text-right">Iterative (ms)</th>
                          <th className="px-3 py-2 text-right">Recursive (ms)</th>
                          <th className="px-3 py-2 text-right">LCS Iter</th>
                          <th className="px-3 py-2 text-right">LCS Rec</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCDAD3] font-mono tabular-nums">
                        {benchmarkSession.rows.map((r) => (
                          <tr key={r.id}>
                            <td className="px-3 py-1.5 text-[#111214]">{r.inputSize}</td>
                            <td className="px-3 py-1.5 text-right text-[#111214]">
                              {formatMs(r.iterativeTimeMs)}
                            </td>
                            <td className="px-3 py-1.5 text-right text-[#111214]">
                              {r.recursiveTimeMs !== null
                                ? formatMs(r.recursiveTimeMs)
                                : 'Stack Error'}
                            </td>
                            <td className="px-3 py-1.5 text-right text-[#4B505B]">
                              {r.iterativeLCSLength}
                            </td>
                            <td className="px-3 py-1.5 text-right text-[#4B505B]">
                              {r.recursiveLCSLength ?? '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <p className="border border-dashed border-[#D4D1C8] bg-[#FAF9F6] p-4 text-xs text-[#4B505B]">
                  Belum ada hasil benchmark aktual yang dijalankan. Jalankan pengujian pada halaman Benchmark Lab agar tabel dan grafik eksperimen terisi otomatis di laporan ini.
                </p>
              )}
            </section>

            <section className="space-y-2 border-t border-[#DCDAD3] pt-6">
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.04em] text-[#111214]">
                5. Analisis Perbandingan &amp; Kesimpulan
              </h2>
              <ul className="space-y-1.5 text-xs leading-[1.7] text-[#272A30]">
                {empiricalSummary.details.map((d, i) => (
                  <li key={i}>• {d}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-2 border-t-2 border-[#111214] pt-5">
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.04em] text-[#111214]">
                6. Referensi
              </h2>
              <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#4B505B]">
                <li>
                  Cormen, T. H., Leiserson, C. E., Rivest, R. L., &amp; Stein, C. (2022).{' '}
                  <em>Introduction to Algorithms</em> (4th ed.). MIT Press. Chapter 14: Dynamic Programming.
                </li>
                <li>
                  McAuley, J., &amp; Leskovec, J. (2012).{' '}
                  <em>Learning to Discover Social Circles in Ego Networks</em>. NIPS. Stanford SNAP:{' '}
                  <span className="font-mono text-[#0E6B63]">
                    {SNAP_FACEBOOK_METADATA.sourceUrl}
                  </span>
                </li>
                <li>
                  Hirschberg, D. S. (1975). A linear space algorithm for computing maximal common subsequences.{' '}
                  <em>Communications of the ACM</em>, 18(6), 341–343.
                </li>
              </ol>
            </section>
          </article>
        </div>
      )}
    </div>
  );
}
