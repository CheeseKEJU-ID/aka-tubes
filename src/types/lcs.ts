export type ActivityToken = string;

export type AlgorithmMode = 'iterative' | 'recursive' | 'both';

export type DataOrigin = 'manual' | 'csv' | 'simulation' | 'snap_transformed';

export type PageId =
  | 'dashboard'
  | 'analyzer'
  | 'benchmark'
  | 'visualizer'
  | 'analysis'
  | 'report';

export interface AlgorithmExecutionStats {
  subproblemsComputed: number;
  comparisons: number;
  cacheHits: number;
  recursiveCalls: number;
  memoryCells: number;
}

export interface LCSResult {
  algorithm: 'iterative' | 'recursive' | 'naive';
  length: number;
  subsequence: string[];
  indicesA: number[];
  indicesB: number[];
  executionTimeMs: number;
  timeComplexity: string;
  spaceComplexity: string;
  dpTable?: number[][];
  memoTable?: number[][];
  stats: AlgorithmExecutionStats;
  error?: string;
}

export interface ValidationReport {
  isValid: boolean;
  lengthMatchesSequence: boolean;
  validInSeqA: boolean;
  validInSeqB: boolean;
  message: string;
}

export interface ComparisonValidation {
  iterativeValid: ValidationReport;
  recursiveValid: ValidationReport;
  lengthsMatch: boolean;
  exactSubsequenceMatch: boolean;
  overallValid: boolean;
}

export interface AutomatedTestCaseResult {
  id: string;
  name: string;
  description: string;
  seqA: string[];
  seqB: string[];
  expectedLength: number | null;
  iterativeLength: number;
  recursiveLength: number;
  iterativeSubsequence: string[];
  recursiveSubsequence: string[];
  passed: boolean;
  details: string;
}

export type BenchmarkScenario = 'random' | 'identical' | 'disjoint' | 'snap_derived';

export interface BenchmarkRow {
  id: string;
  inputSize: number;
  scenario: BenchmarkScenario;
  iterativeTimeMs: number;
  iterativeMinMs: number;
  iterativeMaxMs: number;
  recursiveTimeMs: number | null;
  recursiveMinMs: number | null;
  recursiveMaxMs: number | null;
  recursiveError?: string;
  iterativeLCSLength: number;
  recursiveLCSLength: number | null;
  validationPassed: boolean;
  trials: number;
  batchSize: number;
  speedupRatio: number | null;
}

export interface BenchmarkSession {
  id: string;
  timestamp: string;
  scenario: BenchmarkScenario;
  trials: number;
  warmupRuns: number;
  rows: BenchmarkRow[];
  environment: string;
}

export interface BenchmarkConfig {
  sizes: number[];
  scenario: BenchmarkScenario;
  trials: number;
  warmupRuns: number;
}

export interface IterativeStep {
  stepIndex: number;
  phase: 'init' | 'fill' | 'backtrack' | 'done';
  i: number;
  j: number;
  dp: number[][];
  compareFrom?: Array<{ i: number; j: number; role: 'diag' | 'up' | 'left' }>;
  direction?: 'diag' | 'up' | 'left' | 'none';
  matchedToken?: string;
  backtrackPath: Array<{ i: number; j: number; matched: boolean }>;
  currentSubsequence: string[];
  explanation: string;
}

export interface CallStackFrame {
  id: number;
  i: number;
  j: number;
  tokenA: string;
  tokenB: string;
}

export interface CallLogEntry {
  id: number;
  depth: number;
  i: number;
  j: number;
  event: 'call' | 'base_case' | 'cache_hit' | 'compute_match' | 'compute_mismatch' | 'return';
  value?: number;
  note: string;
}

export interface RecursiveStep {
  stepIndex: number;
  phase: 'call' | 'base_case' | 'cache_hit' | 'compute' | 'return' | 'reconstruct' | 'done';
  activeI: number;
  activeJ: number;
  eventNote: string;
  memo: number[][];
  callStack: CallStackFrame[];
  recentLog: CallLogEntry[];
  cacheHitCell?: { i: number; j: number };
  computedCell?: { i: number; j: number };
  totalCalls: number;
  uniqueComputed: number;
  cacheHits: number;
  currentSubsequence: string[];
}

export interface AnalysisHistoryItem {
  id: string;
  timestamp: string;
  mode: AlgorithmMode;
  origin: DataOrigin;
  label: string;
  lengthA: number;
  lengthB: number;
  lcsLength: number;
  iterativeTimeMs?: number;
  recursiveTimeMs?: number;
  validationPassed: boolean;
}

export interface FullAnalysisRecord {
  id: string;
  timestamp: string;
  mode: AlgorithmMode;
  origin: DataOrigin;
  label: string;
  seqA: string[];
  seqB: string[];
  iterativeResult?: LCSResult;
  recursiveResult?: LCSResult;
  naiveResult?: LCSResult;
  validation?: ComparisonValidation;
  singleValidation?: ValidationReport;
}

export interface ReportMember {
  name: string;
  nim: string;
}

export interface ReportGroupInfo {
  title: string;
  course: string;
  academicYear: string;
  lecturer: string;
  members: ReportMember[];
}
