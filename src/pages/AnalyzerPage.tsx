import { useState } from 'react';
import { CheckCircle2, FlaskConical, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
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
import { Button } from '../components/ui/Button';
import { SectionHeader } from '../components/ui/SectionHeader';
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
    <div className="space-y-9">
      {/* Editorial Workbench Masthead */}
      <header className="flex flex-col justify-between gap-4 border-b border-[#DCDAD3] pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#747A86]">
            02 // Workbench Analisis Sequence
          </span>
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#111214] sm:text-3xl">
            Sequence Analyzer &amp; Alignment
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-[#4B505B] sm:text-sm">
            Bandingkan dua sequence aktivitas pengguna, uji kesetaraan Iterative DP dan Recursive Memoization, serta validasi kasus tepi.
          </p>
        </div>
        <div className="font-mono text-[11px] text-[#747A86]">
          Validasi: <span className="text-[#111214]">Subsequence &amp; Length Match</span>
        </div>
      </header>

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
        <motion.div
          key={lastAnalysis.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          <LCSResultPanel
            record={lastAnalysis}
            onSendToVisualizer={handleSendToVisualizer}
          />
        </motion.div>
      )}

      {/* Automated Edge-Case Validation Suite (Open Editorial Table) */}
      <section className="space-y-4">
        <SectionHeader
          index="Suite Verifikasi"
          strongRule
          title="Pengujian Validasi Otomatis (Edge Cases & Kesetaraan)"
          description="Memverifikasi kasus kosong, satu elemen, identik, disjoint, serta kesetaraan hasil antara Iterative dan Recursive."
          badge={
            validationCases && (
              <Badge
                variant={
                  passedCount === validationCases.length ? 'emerald' : 'rose'
                }
              >
                {passedCount}/{validationCases.length} Lulus
              </Badge>
            )
          }
          actions={
            <Button
              variant="outline"
              size="sm"
              onClick={handleRunValidationSuite}
            >
              <FlaskConical className="h-3.5 w-3.5 text-[#0E6B63]" />
              Jalankan Suite Validasi
            </Button>
          }
        />

        {validationCases ? (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-x-auto border border-[#DCDAD3] bg-white"
          >
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCDAD3] bg-[#FAF9F6] font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86]">
                  <th className="px-4 py-2.5 font-medium">Kasus Uji</th>
                  <th className="px-4 py-2.5 font-medium">Deskripsi</th>
                  <th className="px-4 py-2.5 text-right font-medium text-[#163F9E]">
                    Iteratif
                  </th>
                  <th className="px-4 py-2.5 text-right font-medium text-[#0E6B63]">
                    Rekursif
                  </th>
                  <th className="px-4 py-2.5 text-center font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCDAD3]">
                {validationCases.map((tc) => (
                  <tr key={tc.id} className="hover:bg-[#FAF9F6]">
                    <td className="px-4 py-2.5 font-semibold text-[#111214]">
                      {tc.name}
                    </td>
                    <td className="px-4 py-2.5 text-[#4B505B]">{tc.description}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-medium text-[#163F9E] tabular-nums">
                      {tc.iterativeLength}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-medium text-[#0E6B63] tabular-nums">
                      {tc.recursiveLength}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {tc.passed ? (
                        <Badge variant="emerald">
                          <CheckCircle2 className="h-3 w-3" />
                          Lulus
                        </Badge>
                      ) : (
                        <Badge variant="rose">
                          <XCircle className="h-3 w-3" />
                          Gagal
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        ) : (
          <p className="text-xs text-[#747A86]">
            Klik <strong className="font-medium text-[#111214]">Jalankan Suite Validasi</strong> untuk mengeksekusi 8 skenario edge case dan menguji konsistensi kedua algoritma secara otomatis.
          </p>
        )}
      </section>
    </div>
  );
}
