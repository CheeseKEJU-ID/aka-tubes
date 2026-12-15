import { useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { AppProvider, useAppContext } from './context/AppContext';
import { AnalysisPage } from './pages/AnalysisPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { BenchmarkPage } from './pages/BenchmarkPage';
import { DashboardPage } from './pages/DashboardPage';
import { ReportPage } from './pages/ReportPage';
import { VisualizerPage } from './pages/VisualizerPage';

function MainWorkspace() {
  const { activePage } = useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'analyzer':
        return <AnalyzerPage />;
      case 'benchmark':
        return <BenchmarkPage />;
      case 'visualizer':
        return <VisualizerPage />;
      case 'analysis':
        return <AnalysisPage />;
      case 'report':
        return <ReportPage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#F4F3EF] text-[#111214]">
      <Header onOpenMobile={() => setMobileOpen(true)} />
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="mx-auto w-full min-w-0 max-w-[1320px] flex-1 px-4 py-6 sm:px-8 sm:py-9">
        <motion.div
          key={activePage}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          {renderPage()}
        </motion.div>
      </main>

      <footer className="no-print border-t border-[#DCDAD3] bg-[#F4F3EF]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-[10px] uppercase tracking-[0.1em] text-[#747A86] sm:px-8">
          <span>LCS Social Sequence Analyzer · Tugas Besar AKA 2026/2027</span>
          <span>Bottom-Up DP · Top-Down Memoization · Stanford SNAP Reference</span>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <MainWorkspace />
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
