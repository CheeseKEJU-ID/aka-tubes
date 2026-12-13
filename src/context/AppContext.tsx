import React, { createContext, useContext, useEffect, useState } from 'react';
import { PRESET_SEQUENCES } from '../data/presets';
import type {
  AnalysisHistoryItem,
  BenchmarkSession,
  DataOrigin,
  FullAnalysisRecord,
  PageId,
  ReportGroupInfo,
} from '../types/lcs';

interface SharedSequencesState {
  seqA: string[];
  seqB: string[];
  origin: DataOrigin;
  label: string;
}

interface AppContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  sharedSequences: SharedSequencesState;
  setSharedSequences: (next: SharedSequencesState) => void;
  lastAnalysis: FullAnalysisRecord | null;
  recordAnalysis: (record: FullAnalysisRecord) => void;
  analysisHistory: AnalysisHistoryItem[];
  clearAnalysisHistory: () => void;
  benchmarkSession: BenchmarkSession | null;
  setBenchmarkSession: (session: BenchmarkSession | null) => void;
  benchmarkCount: number;
  clearBenchmarkData: () => void;
  reportGroupInfo: ReportGroupInfo;
  setReportGroupInfo: (info: ReportGroupInfo) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  analysisHistory: 'lcs_aka_analysis_history_v1',
  benchmarkSession: 'lcs_aka_benchmark_session_v1',
  benchmarkCount: 'lcs_aka_benchmark_count_v1',
  reportGroupInfo: 'lcs_aka_report_info_v1',
};

function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const DEFAULT_PRESET = PRESET_SEQUENCES[0];

const DEFAULT_REPORT_INFO: ReportGroupInfo = {
  title: 'Analisis Kompleksitas Algoritma Longest Common Subsequence (LCS) pada Pola Aktivitas Media Sosial',
  course: 'Analisis Kompleksitas Algoritma (AKA)',
  academicYear: '2026/2027',
  lecturer: '',
  members: [
    { name: '', nim: '' },
    { name: '', nim: '' },
  ],
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<PageId>('dashboard');

  const [sharedSequences, setSharedSequences] = useState<SharedSequencesState>({
    seqA: DEFAULT_PRESET.seqA,
    seqB: DEFAULT_PRESET.seqB,
    origin: DEFAULT_PRESET.origin,
    label: DEFAULT_PRESET.name,
  });

  const [lastAnalysis, setLastAnalysis] = useState<FullAnalysisRecord | null>(null);

  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistoryItem[]>(() =>
    safeReadStorage<AnalysisHistoryItem[]>(STORAGE_KEYS.analysisHistory, [])
  );

  // Never seed fake benchmark results on initial load; starts null until actually run
  const [benchmarkSession, setBenchmarkSessionState] = useState<BenchmarkSession | null>(() =>
    safeReadStorage<BenchmarkSession | null>(STORAGE_KEYS.benchmarkSession, null)
  );

  const [benchmarkCount, setBenchmarkCount] = useState<number>(() =>
    safeReadStorage<number>(STORAGE_KEYS.benchmarkCount, 0)
  );

  const [reportGroupInfo, setReportGroupInfo] = useState<ReportGroupInfo>(() =>
    safeReadStorage<ReportGroupInfo>(STORAGE_KEYS.reportGroupInfo, DEFAULT_REPORT_INFO)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.analysisHistory,
        JSON.stringify(analysisHistory.slice(0, 30))
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [analysisHistory]);

  useEffect(() => {
    try {
      if (benchmarkSession) {
        window.localStorage.setItem(
          STORAGE_KEYS.benchmarkSession,
          JSON.stringify(benchmarkSession)
        );
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.benchmarkSession);
      }
      window.localStorage.setItem(
        STORAGE_KEYS.benchmarkCount,
        JSON.stringify(benchmarkCount)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [benchmarkSession, benchmarkCount]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.reportGroupInfo,
        JSON.stringify(reportGroupInfo)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [reportGroupInfo]);

  const recordAnalysis = (record: FullAnalysisRecord) => {
    setLastAnalysis(record);
    const lcsLength =
      record.iterativeResult?.length ?? record.recursiveResult?.length ?? 0;
    const validationPassed = record.validation
      ? record.validation.overallValid
      : record.singleValidation?.isValid ?? false;

    const item: AnalysisHistoryItem = {
      id: record.id,
      timestamp: record.timestamp,
      mode: record.mode,
      origin: record.origin,
      label: record.label,
      lengthA: record.seqA.length,
      lengthB: record.seqB.length,
      lcsLength,
      iterativeTimeMs: record.iterativeResult?.executionTimeMs,
      recursiveTimeMs: record.recursiveResult?.executionTimeMs,
      validationPassed,
    };

    setAnalysisHistory((prev) => [item, ...prev].slice(0, 30));
  };

  const clearAnalysisHistory = () => {
    setAnalysisHistory([]);
    setLastAnalysis(null);
  };

  const setBenchmarkSession = (session: BenchmarkSession | null) => {
    setBenchmarkSessionState(session);
    if (session) {
      setBenchmarkCount((prev) => prev + 1);
    }
  };

  const clearBenchmarkData = () => {
    setBenchmarkSessionState(null);
  };

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        sharedSequences,
        setSharedSequences,
        lastAnalysis,
        recordAnalysis,
        analysisHistory,
        clearAnalysisHistory,
        benchmarkSession,
        setBenchmarkSession,
        benchmarkCount,
        clearBenchmarkData,
        reportGroupInfo,
        setReportGroupInfo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
