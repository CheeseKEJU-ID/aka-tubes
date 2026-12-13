import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Cpu,
  Download,
  Play,
  Shuffle,
  Trash2,
  Upload,
} from 'lucide-react';
import { generateBenchmarkPair } from '../../benchmark/generator';
import { normalizeSequenceInput, parseSequencesCSV } from '../../data/csvParser';
import { PRESET_SEQUENCES } from '../../data/presets';
import { ACTIVITY_TOKENS, getOriginLabel } from '../../data/snapReference';
import type { AlgorithmMode, DataOrigin } from '../../types/lcs';
import { getTokenBadgeStyle } from '../../utils/formatters';
import { Badge } from '../common/Badge';

interface SequenceInputPanelProps {
  rawA: string;
  rawB: string;
  origin: DataOrigin;
  label: string;
  mode: AlgorithmMode;
  includeNaive: boolean;
  onChangeRawA: (val: string, origin?: DataOrigin, label?: string) => void;
  onChangeRawB: (val: string, origin?: DataOrigin, label?: string) => void;
  onSelectPresetOrImport: (
    rawA: string,
    rawB: string,
    origin: DataOrigin,
    label: string
  ) => void;
  onChangeMode: (mode: AlgorithmMode) => void;
  onToggleNaive: (checked: boolean) => void;
  onRun: () => void;
}

export function SequenceInputPanel({
  rawA,
  rawB,
  origin,
  label,
  mode,
  includeNaive,
  onChangeRawA,
  onChangeRawB,
  onSelectPresetOrImport,
  onChangeMode,
  onToggleNaive,
  onRun,
}: SequenceInputPanelProps) {
  const [focusedTarget, setFocusedTarget] = useState<'A' | 'B'>('A');
  const [randomLength, setRandomLength] = useState<number>(15);
  const [csvFeedback, setCsvFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const tokensA = normalizeSequenceInput(rawA);
  const tokensB = normalizeSequenceInput(rawB);

  const appendToken = (token: string) => {
    if (focusedTarget === 'A') {
      const next = tokensA.length > 0 ? `${tokensA.join(', ')}, ${token}` : token;
      onChangeRawA(next, 'manual', 'Input Manual');
    } else {
      const next = tokensB.length > 0 ? `${tokensB.join(', ')}, ${token}` : token;
      onChangeRawB(next, 'manual', 'Input Manual');
    }
  };

  const handlePresetChange = (presetId: string) => {
    const preset = PRESET_SEQUENCES.find((p) => p.id === presetId);
    if (!preset) return;
    setCsvFeedback(null);
    onSelectPresetOrImport(
      preset.seqA.join(', '),
      preset.seqB.join(', '),
      preset.origin,
      preset.name
    );
  };

  const handleRandomGenerate = () => {
    const clampedLen = Math.max(1, Math.min(1000, randomLength || 10));
    const seed = Math.floor(Math.random() * 100000);
    const { seqA, seqB } = generateBenchmarkPair(clampedLen, 'random', seed);
    setCsvFeedback(null);
    onSelectPresetOrImport(
      seqA.join(', '),
      seqB.join(', '),
      'simulation',
      `Simulasi Acak (${clampedLen} Token)`
    );
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const parsed = parseSequencesCSV(content);
      if (parsed.error) {
        setCsvFeedback({ type: 'error', message: parsed.error });
      } else {
        onSelectPresetOrImport(
          parsed.seqA.join(', '),
          parsed.seqB.join(', '),
          'csv',
          `CSV: ${file.name}`
        );
        setCsvFeedback({
          type: parsed.warnings.length > 0 ? 'warning' : 'success',
          message:
            parsed.warnings[0] ??
            `Berhasil mengimpor ${parsed.seqA.length} token User A dan ${parsed.seqB.length} token User B dari ${file.name}.`,
        });
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleSwap = () => {
    onSelectPresetOrImport(rawB, rawA, origin, label);
  };

  const handleClear = () => {
    setCsvFeedback(null);
    onSelectPresetOrImport('', '', 'manual', 'Input Kosong (Edge Case)');
  };

  const originBadgeVariant =
    origin === 'snap_transformed'
      ? 'cyan'
      : origin === 'simulation'
        ? 'indigo'
        : origin === 'csv'
          ? 'emerald'
          : 'default';

  return (
    <div className="space-y-5 rounded-xl border border-[#242C3D] bg-[#161B26] p-5">
      {/* Header & Data Origin */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242C3D] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-100">
              Konfigurasi Input Sequence &amp; Algoritma
            </h2>
            <Badge variant={originBadgeVariant}>{getOriginLabel(origin)}</Badge>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Sumber aktif: <span className="text-slate-300">{label}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Pilih contoh preset sequence"
            onChange={(e) => {
              if (e.target.value) handlePresetChange(e.target.value);
              e.target.value = '';
            }}
            defaultValue=""
            className="rounded-lg border border-[#242C3D] bg-[#0B0D12] px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500"
          >
            <option value="" disabled>
              Muat Contoh Data...
            </option>
            {PRESET_SEQUENCES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt"
            onChange={handleCsvUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#242C3D] bg-[#12161F] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5 text-cyan-400" />
            Impor CSV
          </button>

          <a
            href="/samples/sample_social_sequences.csv"
            download="sample_social_sequences.csv"
            className="inline-flex items-center gap-1 rounded-lg border border-[#242C3D] bg-[#12161F] px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:text-slate-200"
            title="Unduh contoh file CSV sequence"
          >
            <Download className="h-3.5 w-3.5" />
            Contoh CSV
          </a>
        </div>
      </div>

      {csvFeedback && (
        <div
          className={`rounded-lg border px-3.5 py-2.5 text-xs ${
            csvFeedback.type === 'error'
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              : csvFeedback.type === 'warning'
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          }`}
        >
          {csvFeedback.message}
        </div>
      )}

      {/* Algorithm Selection */}
      <div className="space-y-2.5">
        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
          <Cpu className="h-3.5 w-3.5 text-indigo-400" />
          Pemilihan Algoritma Eksekusi
        </label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(
            [
              {
                id: 'iterative',
                title: 'Iterative LCS',
                desc: 'Bottom-Up DP 2D Table',
              },
              {
                id: 'recursive',
                title: 'Recursive LCS',
                desc: 'Top-Down DP + Memoization',
              },
              {
                id: 'both',
                title: 'Compare Both',
                desc: 'Jalankan & validasi keduanya',
              },
            ] as const
          ).map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeMode(opt.id)}
                className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-indigo-500/60 bg-indigo-500/15 text-slate-100'
                    : 'border-[#242C3D] bg-[#12161F] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{opt.title}</span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      active ? 'bg-indigo-400' : 'bg-slate-700'
                    }`}
                  />
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">{opt.desc}</p>
              </button>
            );
          })}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-xs text-slate-400">
          <input
            type="checkbox"
            checked={includeNaive}
            onChange={(e) => onToggleNaive(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-600 bg-[#0B0D12] text-indigo-500 focus:ring-indigo-500"
          />
          <span>
            Sertakan demonstrasi{' '}
            <strong className="font-medium text-slate-300">
              Naive Recursive (tanpa memoization)
            </strong>{' '}
            — otomatis dibatasi maks. 14 token per sequence.
          </span>
        </label>
      </div>

      {/* User A & User B Inputs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="seq-a-input"
              className="text-xs font-medium text-slate-300"
            >
              User A Sequence
            </label>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {tokensA.length} token
            </span>
          </div>
          <textarea
            id="seq-a-input"
            rows={3}
            value={rawA}
            onFocus={() => setFocusedTarget('A')}
            onChange={(e) => onChangeRawA(e.target.value, 'manual', 'Input Manual')}
            placeholder="POST, LIKE, COMMENT, SHARE, LIKE, FOLLOW"
            className={`w-full rounded-lg border bg-[#0B0D12] px-3 py-2 font-mono text-xs text-slate-100 placeholder-slate-600 outline-none transition-colors ${
              focusedTarget === 'A'
                ? 'border-indigo-500/60'
                : 'border-[#242C3D] focus:border-indigo-500/60'
            }`}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="seq-b-input"
              className="text-xs font-medium text-slate-300"
            >
              User B Sequence
            </label>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {tokensB.length} token
            </span>
          </div>
          <textarea
            id="seq-b-input"
            rows={3}
            value={rawB}
            onFocus={() => setFocusedTarget('B')}
            onChange={(e) => onChangeRawB(e.target.value, 'manual', 'Input Manual')}
            placeholder="LIKE, COMMENT, SHARE, POST, FOLLOW"
            className={`w-full rounded-lg border bg-[#0B0D12] px-3 py-2 font-mono text-xs text-slate-100 placeholder-slate-600 outline-none transition-colors ${
              focusedTarget === 'B'
                ? 'border-indigo-500/60'
                : 'border-[#242C3D] focus:border-indigo-500/60'
            }`}
          />
        </div>
      </div>

      {/* Quick Token Insertion & Random Generator */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#242C3D] bg-[#12161F] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] text-slate-400">
            Sisip ke{' '}
            <strong className="text-indigo-300">User {focusedTarget}</strong>:
          </span>
          {ACTIVITY_TOKENS.map((tok) => (
            <button
              key={tok}
              type="button"
              onClick={() => appendToken(tok)}
              className={`rounded border px-2 py-0.5 font-mono text-[11px] font-medium transition-opacity hover:opacity-85 ${getTokenBadgeStyle(
                tok
              )}`}
            >
              + {tok}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[11px] text-slate-400" htmlFor="rand-len">
            Panjang acak:
          </label>
          <input
            id="rand-len"
            type="number"
            min={1}
            max={1000}
            value={randomLength}
            onChange={(e) => setRandomLength(Number(e.target.value))}
            className="w-16 rounded border border-[#242C3D] bg-[#0B0D12] px-2 py-1 font-mono text-xs text-slate-200 outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={handleRandomGenerate}
            className="inline-flex items-center gap-1 rounded border border-[#242C3D] bg-[#161B26] px-2.5 py-1 text-xs text-slate-300 hover:border-slate-600 hover:text-white"
          >
            <Shuffle className="h-3 w-3 text-cyan-400" />
            Generate
          </button>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#242C3D] bg-[#12161F] px-3 py-2 text-xs text-slate-300 hover:border-slate-600 hover:text-white"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Tukar A ↔ B
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#242C3D] bg-[#12161F] px-3 py-2 text-xs text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Kosongkan (Edge Case)
          </button>
        </div>

        <button
          type="button"
          onClick={onRun}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          Jalankan Analisis LCS
        </button>
      </div>
    </div>
  );
}
