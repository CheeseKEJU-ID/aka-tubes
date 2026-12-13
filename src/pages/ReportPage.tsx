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
import { Badge } from '../components/common/Badge';
import { useAppContext } from '../context/AppContext';
import { parseSnapEdges, triggerFileDownload } from '../data/csvParser';
import {
  SNAP_FACEBOOK_METADATA,
  SNAP_SAMPLE_EDGES,
  transformEdgesToActivitySequences,
} from '../data/snapReference';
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
    <div className="space-y-6">
      {/* Tabs */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#242C3D] bg-[#161B26] p-3">
        <div className="inline-flex rounded-lg border border-[#242C3D] bg-[#12161F] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('casestudy')}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'casestudy'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Network className="h-3.5 w-3.5" />
            Studi Kasus &amp; Dataset SNAP
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('report')}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'report'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Generator Laporan Tugas Besar
          </button>
        </div>

        {activeTab === 'report' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#242C3D] bg-[#12161F] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-600"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              Unduh Laporan (.md)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak / Simpan PDF
            </button>
          </div>
        )}
      </div>

      {activeTab === 'casestudy' ? (
        <div className="space-y-6">
          {/* Social Media Case Study Framing */}
          <section className="rounded-xl border border-[#242C3D] bg-[#161B26] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] pb-3">
              <h2 className="text-base font-semibold text-slate-100">
                Studi Kasus Media Sosial &amp; Batasan Ilmiah LCS
              </h2>
              <Badge variant="indigo">Social Activity Pattern Analysis</Badge>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              Pada platform media sosial, aktivitas pengguna membentuk rangkaian kronologis berupa{' '}
              <span className="font-mono text-indigo-300">
                POST, LIKE, COMMENT, SHARE, FOLLOW, REACT
              </span>
              . Algoritma <strong>Longest Common Subsequence (LCS)</strong> mencari rangkaian aksi terpanjang yang muncul pada urutan relatif sama di dua pengguna tanpa mengharuskan aksi terjadi berturut-turut secara langsung.
            </p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
                <h3 className="text-xs font-semibold text-emerald-300">
                  Kegunaan Analitik yang Valid
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  <li>• Membandingkan pola urutan aktivitas antar dua sesi pengguna.</li>
                  <li>• Menemukan kesamaan urutan interaksi (mis. pola eksplorasi konten).</li>
                  <li>• Mengukur kemiripan perilaku relatif berdasarkan token sequence yang tersedia.</li>
                </ul>
              </div>

              <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
                <h3 className="text-xs font-semibold text-amber-300">
                  Batasan Ilmiah (Tidak Boleh Diklaim)
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  <li>
                    • LCS <strong>tidak dapat membuktikan</strong> dua akun dimiliki oleh orang yang sama.
                  </li>
                  <li>
                    • LCS <strong>tidak membuktikan</strong> adanya hubungan pertemanan atau kausalitas sosial antar akun.
                  </li>
                  <li>
                    • Nilai kesamaan bergantung sepenuhnya pada representasi dan granularitas sequence input.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Stanford SNAP Transparency & Reference */}
          <section className="rounded-xl border border-[#242C3D] bg-[#161B26] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] pb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-100">
                  Dataset Referensi: {SNAP_FACEBOOK_METADATA.name}
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {SNAP_FACEBOOK_METADATA.citation}
                </p>
              </div>
              <a
                href={SNAP_FACEBOOK_METADATA.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20"
              >
                Buka Stanford SNAP
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-[#242C3D] bg-[#12161F] p-3">
                <span className="text-[11px] text-slate-500">Total Nodes</span>
                <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100">
                  {SNAP_FACEBOOK_METADATA.nodes.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="rounded-lg border border-[#242C3D] bg-[#12161F] p-3">
                <span className="text-[11px] text-slate-500">Total Edges</span>
                <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100">
                  {SNAP_FACEBOOK_METADATA.edges.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="rounded-lg border border-[#242C3D] bg-[#12161F] p-3">
                <span className="text-[11px] text-slate-500">Ego Networks</span>
                <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100">
                  {SNAP_FACEBOOK_METADATA.egoNetworks}
                </p>
              </div>
              <div className="rounded-lg border border-[#242C3D] bg-[#12161F] p-3">
                <span className="text-[11px] text-slate-500">Tipe Data Aktual</span>
                <p className="mt-0.5 text-xs font-medium text-cyan-300">
                  Graf Pertemanan (Edges)
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-semibold">Pernyataan Transparansi Dataset</p>
                <p className="mt-1 leading-relaxed text-amber-100/90">
                  {SNAP_FACEBOOK_METADATA.transparencyNotice}
                </p>
              </div>
            </div>
          </section>

          {/* Transparent Graph-to-Sequence Transformer */}
          <section className="rounded-xl border border-[#242C3D] bg-[#161B26] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242C3D] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-100">
                    Transformer Topologi Edge-List SNAP → Sequence Eksperimen
                  </h3>
                  <Badge variant="cyan">Transformasi Graf Terdokumentasi</Badge>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  Sumber graf aktif: <span className="text-slate-200">{edgeSourceLabel}</span>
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
                <button
                  type="button"
                  onClick={() => snapFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#242C3D] bg-[#12161F] px-3 py-1.5 text-xs text-slate-200 hover:border-slate-600"
                >
                  <Upload className="h-3.5 w-3.5 text-cyan-400" />
                  Unggah Edge List (.txt/.csv)
                </button>
                <a
                  href="/samples/snap_facebook_ego_sample_edges.csv"
                  download="snap_facebook_ego_sample_edges.csv"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#242C3D] bg-[#12161F] px-2.5 py-1.5 text-xs text-slate-400 hover:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  Sample Edges
                </a>
              </div>
            </div>

            {snapError && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                {snapError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Seed Node User A
                </label>
                <input
                  type="number"
                  value={seedA}
                  onChange={(e) => setSeedA(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Seed Node User B
                </label>
                <input
                  type="number"
                  value={seedB}
                  onChange={(e) => setSeedB(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Panjang Maksimum Walk
                </label>
                <input
                  type="number"
                  min={2}
                  max={50}
                  value={maxWalkLen}
                  onChange={(e) =>
                    setMaxWalkLen(Math.max(2, Math.min(50, Number(e.target.value))))
                  }
                  className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="rounded-lg border border-[#242C3D] bg-[#12161F] p-3.5 text-xs text-slate-400 space-y-2">
              <p>
                <strong className="text-slate-200">Metode Transformasi:</strong>{' '}
                <code className="text-cyan-300">{transformed.mappingFormula}</code> (
                {transformed.nodeCount} node unik, {transformed.edgeCount} edge unik).
              </p>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-slate-300">Sequence A:</span>
                  {transformed.seqA.map((tok, i) => (
                    <span
                      key={`ta-${i}`}
                      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${getTokenBadgeStyle(
                        tok
                      )}`}
                    >
                      {tok}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-slate-300">Sequence B:</span>
                  {transformed.seqB.map((tok, i) => (
                    <span
                      key={`tb-${i}`}
                      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${getTokenBadgeStyle(
                        tok
                      )}`}
                    >
                      {tok}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleUseTransformedInAnalyzer}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Analisis Sequence Transformasi Ini
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Editable Group Metadata (never fabricated) */}
          <section className="no-print rounded-xl border border-[#242C3D] bg-[#161B26] p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-100">
              Identitas Laporan &amp; Anggota Kelompok (Isi Sesuai Data Anda)
            </h2>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs text-slate-400">
                  Judul Laporan
                </label>
                <input
                  type="text"
                  value={reportGroupInfo.title}
                  onChange={(e) =>
                    setReportGroupInfo({ ...reportGroupInfo, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Mata Kuliah &amp; Tahun Akademik
                </label>
                <input
                  type="text"
                  value={`${reportGroupInfo.course} — ${reportGroupInfo.academicYear}`}
                  onChange={(e) =>
                    setReportGroupInfo({
                      ...reportGroupInfo,
                      course: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Dosen Pengampu (Opsional)
                </label>
                <input
                  type="text"
                  value={reportGroupInfo.lecturer}
                  placeholder="Masukkan nama dosen pengampu..."
                  onChange={(e) =>
                    setReportGroupInfo({
                      ...reportGroupInfo,
                      lecturer: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 placeholder-slate-600 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">
                  Anggota Kelompok
                </span>
                <button
                  type="button"
                  onClick={addMember}
                  className="inline-flex items-center gap-1 rounded border border-[#242C3D] bg-[#12161F] px-2.5 py-1 text-xs text-slate-300 hover:border-slate-600"
                >
                  <Plus className="h-3 w-3" />
                  Tambah Anggota
                </button>
              </div>
              {reportGroupInfo.members.map((member, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={member.name}
                    placeholder={`Nama Anggota ${idx + 1}`}
                    onChange={(e) => updateMember(idx, 'name', e.target.value)}
                    className="flex-1 rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-1.5 text-xs text-slate-100 placeholder-slate-600 outline-none focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    value={member.nim}
                    placeholder="NIM"
                    onChange={(e) => updateMember(idx, 'nim', e.target.value)}
                    className="w-36 rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-1.5 font-mono text-xs text-slate-100 placeholder-slate-600 outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => removeMember(idx)}
                    disabled={reportGroupInfo.members.length <= 1}
                    className="rounded-lg border border-[#242C3D] bg-[#12161F] p-1.5 text-slate-400 hover:text-rose-300 disabled:opacity-40"
                    aria-label="Hapus anggota"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Structured Academic Report Preview (Print-ready) */}
          <article className="print-surface space-y-6 rounded-xl border border-[#242C3D] bg-[#161B26] p-6 sm:p-8">
            <header className="border-b border-[#242C3D] pb-5">
              <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">
                {reportGroupInfo.course} • {reportGroupInfo.academicYear}
              </p>
              <h1 className="mt-1.5 text-xl font-bold text-slate-100">
                {reportGroupInfo.title}
              </h1>
              {reportGroupInfo.lecturer && (
                <p className="mt-1 text-xs text-slate-400">
                  Dosen Pengampu: {reportGroupInfo.lecturer}
                </p>
              )}

              <div className="mt-4">
                <p className="text-xs font-semibold text-slate-300">
                  Anggota Kelompok:
                </p>
                <ul className="mt-1 space-y-0.5 text-xs text-slate-400">
                  {reportGroupInfo.members.map((m, idx) => (
                    <li key={idx}>
                      {idx + 1}. {m.name.trim() || '[Nama Anggota Belum Diisi]'} —{' '}
                      <span className="font-mono">
                        {m.nim.trim() || '[NIM Belum Diisi]'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </header>

            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-slate-100">
                1. Deskripsi Studi Kasus &amp; Dataset
              </h2>
              <p className="text-xs leading-relaxed text-slate-300">
                Aplikasi <strong>LCS Social Sequence Analyzer</strong> membandingkan dua urutan aktivitas pengguna media sosial (token <code className="text-indigo-300">POST, LIKE, COMMENT, SHARE, FOLLOW, REACT</code>) untuk mencari pola interaksi terpanjang yang mempertahankan urutan relatifnya menggunakan Longest Common Subsequence. Sebagai referensi studi kasus jejaring sosial, sistem mengutip dataset <strong>{SNAP_FACEBOOK_METADATA.name}</strong> ({SNAP_FACEBOOK_METADATA.nodes.toLocaleString('id-ID')} nodes, {SNAP_FACEBOOK_METADATA.edges.toLocaleString('id-ID')} edges) yang berisi topologi graf pertemanan, bukan log riwayat aktivitas pengguna.
              </p>
            </section>

            <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-slate-100">
                  2. Algoritma Iteratif (Bottom-Up DP)
                </h2>
                <p className="text-xs text-slate-400">
                  Time Complexity: <code className="text-indigo-300">O(n × m)</code> | Space Complexity: <code className="text-indigo-300">O(n × m)</code>
                </p>
                <pre className="overflow-x-auto rounded-lg border border-[#242C3D] bg-[#0B0D12] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                  {ITERATIVE_PSEUDOCODE}
                </pre>
                <p className="text-[11px] text-slate-400">
                  Alur Flowchart: Inisialisasi DP[0..n][0..m] = 0 → Iterasi baris i=1..n, kolom j=1..m → Jika A[i]==B[j] isi diagonal+1, else max(atas, kiri) → Backtrack dari (n,m) hingga (0,0).
                </p>
              </div>

              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-slate-100">
                  3. Algoritma Rekursif (Top-Down Memoization)
                </h2>
                <p className="text-xs text-slate-400">
                  Time Complexity: <code className="text-cyan-300">O(n × m)</code> | Space: <code className="text-cyan-300">O(n × m) + Stack O(n + m)</code>
                </p>
                <pre className="overflow-x-auto rounded-lg border border-[#242C3D] bg-[#0B0D12] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                  {RECURSIVE_PSEUDOCODE}
                </pre>
                <p className="text-[11px] text-slate-400">
                  Alur Flowchart: Cek Base Case (i==0 atau j==0) → Cek Cache memo[i][j] != -1 → Jika match 1+Solve(i-1,j-1), else max(Solve(i-1,j), Solve(i,j-1)) → Simpan cache &amp; kembalikan.
                </p>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-100">
                4. Hasil Pengujian Aktual &amp; Grafik Perbandingan
              </h2>
              {benchmarkSession && benchmarkSession.rows.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400">
                    Skenario: <strong className="text-slate-200">{formatScenarioName(benchmarkSession.scenario)}</strong> • Pengukuran: {formatTimestamp(benchmarkSession.timestamp)}
                  </p>
                  <BenchmarkChart
                    rows={benchmarkSession.rows}
                    height={260}
                    readOnlyControls
                  />
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#242C3D] bg-[#12161F] text-slate-400">
                          <th className="px-3 py-2">Input Size</th>
                          <th className="px-3 py-2 text-right">Iterative (ms)</th>
                          <th className="px-3 py-2 text-right">Recursive (ms)</th>
                          <th className="px-3 py-2 text-right">LCS Iter</th>
                          <th className="px-3 py-2 text-right">LCS Rec</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#242C3D] font-mono tabular-nums">
                        {benchmarkSession.rows.map((r) => (
                          <tr key={r.id}>
                            <td className="px-3 py-1.5 text-slate-200">{r.inputSize}</td>
                            <td className="px-3 py-1.5 text-right text-slate-200">
                              {formatMs(r.iterativeTimeMs)}
                            </td>
                            <td className="px-3 py-1.5 text-right text-slate-200">
                              {r.recursiveTimeMs !== null
                                ? formatMs(r.recursiveTimeMs)
                                : 'Stack Error'}
                            </td>
                            <td className="px-3 py-1.5 text-right text-slate-300">
                              {r.iterativeLCSLength}
                            </td>
                            <td className="px-3 py-1.5 text-right text-slate-300">
                              {r.recursiveLCSLength ?? '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-[#242C3D] p-4 text-xs text-slate-400">
                  Belum ada hasil benchmark aktual yang dijalankan. Jalankan pengujian pada halaman Benchmark &amp; Grafik agar tabel dan grafik eksperimen terisi otomatis di laporan ini.
                </p>
              )}
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-slate-100">
                5. Analisis Perbandingan &amp; Kesimpulan
              </h2>
              <ul className="space-y-1 text-xs leading-relaxed text-slate-300">
                {empiricalSummary.details.map((d, i) => (
                  <li key={i}>• {d}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-1.5 border-t border-[#242C3D] pt-4">
              <h2 className="text-sm font-semibold text-slate-100">
                6. Referensi
              </h2>
              <ol className="list-decimal space-y-1 pl-4 text-xs text-slate-400">
                <li>
                  Cormen, T. H., Leiserson, C. E., Rivest, R. L., &amp; Stein, C. (2022).{' '}
                  <em>Introduction to Algorithms</em> (4th ed.). MIT Press. Chapter 14: Dynamic Programming.
                </li>
                <li>
                  McAuley, J., &amp; Leskovec, J. (2012).{' '}
                  <em>Learning to Discover Social Circles in Ego Networks</em>. NIPS. Stanford SNAP:{' '}
                  <span className="text-cyan-300">{SNAP_FACEBOOK_METADATA.sourceUrl}</span>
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
