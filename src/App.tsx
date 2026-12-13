import { useState } from 'react';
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
    <div className="flex min-h-screen bg-[#0B0D12] text-slate-100">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenMobile={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <MainWorkspace />
    </AppProvider>
  );
}

export default App;
