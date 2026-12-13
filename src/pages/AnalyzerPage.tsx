import { useState } from 'react';
import { CheckCircle2, FlaskConical, XCircle } from 'lucide-react';
import { lcsIterative } from '../algorithms/lcsIterative';
import { lcsNaiveRecursive } from '../algorithms/lcsNaiveRecursive';
import { lcsRecursiveMemo } from '../algorithms/lcsRecursive';
import {
  runAutomatedValidationSuite,
  validateComparison,
  validateLCSResult,
} from '../algorithms/validation';
import { LCSResultPanel } from '../components/analyzer/LCSResultPanel';
import { SequenceInputPanel } from '../components/analyzer/SequenceInputPanel';
import { Badge } from '../components/common/Badge';
import { useAppContext } from '../context/AppContext';
import { normalizeSequenceInput } from '../data/csvParser';
import type {
  AlgorithmMode,
  AutomatedTestCaseResult,
  DataOrigin,
  FullAnalysisRecord,
} from '../types/lcs';

export function AnalyzerPage() {
  const {
    sharedSequences,
    setSharedSequences,
    lastAnalysis,
    recordAnalysis,
    setActivePage,
  } = useAppContext();

  const [rawA, setRawA] = useState<string>(sharedSequences.seqA.join(', '));
  const [rawB, setRawB] = useState<string>(sharedSequences.seqB.join(', '));
  const [origin, setOrigin] = useState<DataOrigin>(sharedSequences.origin);
  const [label, setLabel] = useState<string>(sharedSequences.label);
  const [mode, setMode] = useState<AlgorithmMode>('both');
  const [includeNaive, setIncludeNaive] = useState<boolean>(false);

  const [validationCases, setValidationCases] = useState<
    AutomatedTestCaseResult[] | null
  >(null);

  const handleRunAnalysis = () => {
    const seqA = normalizeSequenceInput(rawA);
    const seqB = normalizeSequenceInput(rawB);

    setSharedSequences({ seqA, seqB, origin, label });

    const includeMatrix = seqA.length <= 40 && seqB.length <= 40;

    const iterativeResult =
      mode === 'iterative' || mode === 'both'
        ? lcsIterative(seqA, seqB, { includeTable: includeMatrix, trackStats: true })
        : undefined;

    const recursiveResult =
      mode === 'recursive' || mode === 'both'
        ? lcsRecursiveMemo(seqA, seqB, { includeMemo: includeMatrix, trackStats: true })
        : undefined;

    const naiveResult = includeNaive ? lcsNaiveRecursive(seqA, seqB) : undefined;

    const validation =
      iterativeResult && recursiveResult
        ? validateComparison(seqA, seqB, iterativeResult, recursiveResult)
        : undefined;

    const singleValidation = !validation
      ? validateLCSResult(seqA, seqB, (iterativeResult ?? recursiveResult)!)
      : undefined;

    const record: FullAnalysisRecord = {
      id: `analysis-${Date.now()}`,
      timestamp: new Date().toISOString(),
      mode,
      origin,
      label,
      seqA,
      seqB,
      iterativeResult,
      recursiveResult,
      naiveResult,
      validation,
      singleValidation,
    };

    recordAnalysis(record);
  };

  const handleSendToVisualizer = () => {
    const seqA = normalizeSequenceInput(rawA);
    const seqB = normalizeSequenceInput(rawB);
    setSharedSequences({ seqA, seqB, origin, label });
    setActivePage('visualizer');
  };

  const handleRunValidationSuite = () => {
    const results = runAutomatedValidationSuite();
    setValidationCases(results);
  };

  const passedCount =
    validationCases?.filter((c) => c.passed).length ?? 0;

  return (
    <div className="space-y-6">
      <SequenceInputPanel
        rawA={rawA}
        rawB={rawB}
        origin={origin}
        label={label}
        mode={mode}
        includeNaive={includeNaive}
        onChangeRawA={(val, nextOrigin, nextLabel) => {
          setRawA(val);
          if (nextOrigin) setOrigin(nextOrigin);
          if (nextLabel) setLabel(nextLabel);
        }}
        onChangeRawB={(val, nextOrigin, nextLabel) => {
          setRawB(val);
          if (nextOrigin) setOrigin(nextOrigin);
          if (nextLabel) setLabel(nextLabel);
        }}
        onSelectPresetOrImport={(nextA, nextB, nextOrigin, nextLabel) => {
          setRawA(nextA);
          setRawB(nextB);
          setOrigin(nextOrigin);
          setLabel(nextLabel);
        }}
        onChangeMode={setMode}
        onToggleNaive={setIncludeNaive}
        onRun={handleRunAnalysis}
      />

      {lastAnalysis && (
        <LCSResultPanel
          record={lastAnalysis}
          onSendToVisualizer={handleSendToVisualizer}
        />
      )}

      {/* Automated Edge-Case Validation Suite */}
      <section className="rounded-xl border border-[#242C3D] bg-[#161B26] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Pengujian Validasi Otomatis (Edge Cases &amp; Kesetaraan)
              </h3>
              {validationCases && (
                <Badge
                  variant={
                    passedCount === validationCases.length ? 'emerald' : 'rose'
                  }
                >
                  {passedCount}/{validationCases.length} Lulus
                </Badge>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Memverifikasi kasus kosong, satu elemen, identik, disjoint, serta kesetaraan hasil antara Iterative dan Recursive.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRunValidationSuite}
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Jalankan Suite Validasi
          </button>
        </div>

        {validationCases && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#242C3D] bg-[#12161F] text-slate-400">
                  <th className="px-3 py-2 font-medium">Kasus Uji</th>
                  <th className="px-3 py-2 font-medium">Deskripsi</th>
                  <th className="px-3 py-2 text-right font-medium">Iteratif</th>
                  <th className="px-3 py-2 text-right font-medium">Rekursif</th>
                  <th className="px-3 py-2 text-center font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242C3D]">
                {validationCases.map((tc) => (
                  <tr key={tc.id} className="hover:bg-[#12161F]/60">
                    <td className="px-3 py-2 font-medium text-slate-200">
                      {tc.name}
                    </td>
                    <td className="px-3 py-2 text-slate-400">{tc.description}</td>
                    <td className="px-3 py-2 text-right font-mono text-indigo-300 tabular-nums">
                      {tc.iterativeLength}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-cyan-300 tabular-nums">
                      {tc.recursiveLength}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {tc.passed ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Lulus
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-300">
                          <XCircle className="h-3 w-3" />
                          Gagal
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
