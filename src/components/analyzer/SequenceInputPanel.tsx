import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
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
import { cn } from '../../lib/cn';
import type { AlgorithmMode, DataOrigin } from '../../types/lcs';
import { getTokenBadgeStyle } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { Button } from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';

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
    <section className="border border-[#DCDAD3] border-t-2 border-t-[#111214] bg-white">
      {/* Top Dataset & Source Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCDAD3] bg-[#FAF9F6] px-5 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
            Sumber Aktif:
          </span>
          <span className="text-xs font-semibold text-[#111214]">{label}</span>
          <Badge variant={originBadgeVariant}>{getOriginLabel(origin)}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Pilih contoh preset sequence"
            onChange={(e) => {
              if (e.target.value) handlePresetChange(e.target.value);
              e.target.value = '';
            }}
            defaultValue=""
            className="h-8 w-auto min-w-[180px]"
          >
            <option value="" disabled>
              Muat Contoh Preset...
            </option>
            {PRESET_SEQUENCES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt"
            onChange={handleCsvUpload}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5 text-[#0E6B63]" />
            Impor CSV
          </Button>

          <a
            href="/samples/sample_social_sequences.csv"
            download="sample_social_sequences.csv"
            className="inline-flex h-8 items-center gap-1.5 rounded-[3px] border border-[#DCDAD3] bg-white px-2.5 text-xs text-[#4B505B] transition-colors hover:border-[#111214] hover:text-[#111214]"
            title="Unduh contoh file CSV sequence"
          >
            <Download className="h-3.5 w-3.5" />
            Contoh CSV
          </a>
        </div>
      </div>

      <div className="space-y-5 p-5">
        {csvFeedback && (
          <div
            role="status"
            className={cn(
              'border-l-2 px-3.5 py-2.5 text-xs',
              csvFeedback.type === 'error'
                ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]'
                : csvFeedback.type === 'warning'
                  ? 'border-[#A16207] bg-[#FEF9EC] text-[#A16207]'
                  : 'border-[#157347] bg-[#EEF8F2] text-[#157347]'
            )}
          >
            {csvFeedback.message}
          </div>
        )}

        {/* Execution Mode Segmented Bar + Naive Option */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#DCDAD3] pb-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#747A86]">
              Mode Eksekusi
            </span>
            <div
              role="group"
              aria-label="Mode Eksekusi Algoritma"
              className="inline-flex flex-wrap border border-[#D4D1C8] bg-[#F4F3EF] p-0.5"
            >
              {(
                [
                  { id: 'iterative', label: 'Iterative (Bottom-Up)' },
                  { id: 'recursive', label: 'Recursive (Memoized)' },
                  { id: 'both', label: 'Compare Both' },
                ] as const
              ).map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeMode(opt.id)}
                    aria-pressed={active}
                    className={cn(
                      'px-3 py-1.5 text-xs transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#163F9E]/40',
                      active
                        ? 'bg-[#111214] font-semibold text-white'
                        : 'font-medium text-[#4B505B] hover:text-[#111214]'
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#4B505B]">
            <input
              type="checkbox"
              checked={includeNaive}
              onChange={(e) => onToggleNaive(e.target.checked)}
              className="h-3.5 w-3.5 rounded-[2px] border-[#D4D1C8] text-[#111214] focus:ring-[#163F9E]"
            />
            <span>
              Sertakan{' '}
              <strong className="font-semibold text-[#111214]">
                Naive Recursive
              </strong>{' '}
              <span className="font-mono text-[11px] text-[#747A86]">
                (tanpa cache, maks. 14 token)
              </span>
            </span>
          </label>
        </div>

        {/* Side-by-Side Sequence Editors */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="seq-a-input"
                className="flex items-center gap-2 text-xs font-semibold text-[#111214]"
              >
                <span className="inline-block h-2 w-2 bg-[#163F9E]" />
                User A Sequence
              </label>
              <span className="font-mono text-[11px] text-[#4B505B] tabular-nums">
                n = {tokensA.length}
              </span>
            </div>
            <Textarea
              id="seq-a-input"
              rows={3}
              value={rawA}
              onFocus={() => setFocusedTarget('A')}
              onChange={(e) =>
                onChangeRawA(e.target.value, 'manual', 'Input Manual')
              }
              placeholder="POST, LIKE, COMMENT, SHARE, LIKE, FOLLOW"
              className={cn(
                'font-mono leading-relaxed',
                focusedTarget === 'A' && 'border-[#163F9E]'
              )}
            />
            <p className="text-[11px] text-[#747A86]">
              {tokensA.length === 0
                ? 'Kosong (n = 0) — valid untuk pengujian edge case.'
                : 'Pisahkan token dengan koma, spasi, atau panah (->).'}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="seq-b-input"
                className="flex items-center gap-2 text-xs font-semibold text-[#111214]"
              >
                <span className="inline-block h-2 w-2 bg-[#0E6B63]" />
                User B Sequence
              </label>
              <span className="font-mono text-[11px] text-[#4B505B] tabular-nums">
                m = {tokensB.length}
              </span>
            </div>
            <Textarea
              id="seq-b-input"
              rows={3}
              value={rawB}
              onFocus={() => setFocusedTarget('B')}
              onChange={(e) =>
                onChangeRawB(e.target.value, 'manual', 'Input Manual')
              }
              placeholder="LIKE, COMMENT, SHARE, POST, FOLLOW"
              className={cn(
                'font-mono leading-relaxed',
                focusedTarget === 'B' && 'border-[#0E6B63]'
              )}
            />
            <p className="text-[11px] text-[#747A86]">
              {tokensB.length === 0
                ? 'Kosong (m = 0) — valid untuk pengujian edge case.'
                : `Target sisipan token cepat: User ${focusedTarget}.`}
            </p>
          </div>
        </div>

        {/* Quick Token Insertion & Random Generator Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#DCDAD3] bg-[#FAF9F6] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
              Sisip → User {focusedTarget}:
            </span>
            {ACTIVITY_TOKENS.map((tok) => (
              <button
                key={tok}
                type="button"
                onClick={() => appendToken(tok)}
                className={cn(
                  'rounded-[2px] border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors hover:border-[#111214]',
                  getTokenBadgeStyle(tok)
                )}
              >
                + {tok}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label
              className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#747A86]"
              htmlFor="rand-len"
            >
              Acak (n=m):
            </label>
            <Input
              id="rand-len"
              type="number"
              min={1}
              max={1000}
              value={randomLength}
              onChange={(e) => setRandomLength(Number(e.target.value))}
              className="h-7 w-16 px-2 font-mono text-xs"
            />
            <Button
              variant="outline"
              size="sm"
              className="h-7"
              onClick={handleRandomGenerate}
            >
              <Shuffle className="h-3 w-3 text-[#0E6B63]" />
              Generate
            </Button>
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleSwap}>
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Tukar A ↔ B
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="hover:text-[#B91C1C]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Kosongkan (Edge Case)
            </Button>
          </div>

          <Button variant="primary" onClick={onRun}>
            <Play className="h-3.5 w-3.5 fill-current" />
            Jalankan Analisis LCS
          </Button>
        </div>
      </div>
    </section>
  );
}
