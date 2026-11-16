import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import OverviewPage from './pages/OverviewPage';
import TelemetryPage from './pages/TelemetryPage';
import EmergencyBenchPage from './pages/EmergencyBenchPage';
import AIDiagnosticsPage from './pages/AIDiagnosticsPage';

export default function App() {
  const getTabFromHash = () => {
    const hash = window.location.hash.replace('#', '').trim();
    const validTabs = ['overview', 'telemetry', 'test-bench', 'ai-classifier'];
    return validTabs.includes(hash) ? hash : 'overview';
  };

  const [activeTab, setActiveTabState] = useState(getTabFromHash);
  const [backendHealthy, setBackendHealthy] = useState(false);
  const [sensorSummary, setSensorSummary] = useState(null);
  const [aiMetrics, setAiMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  const setActiveTab = (tabId) => {
    setActiveTabState(tabId);
    window.location.hash = tabId;
  };

  useEffect(() => {
    const handleHashChange = () => {
      setActiveTabState(getTabFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Check health and initial metadata
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const healthRes = await fetch('/api/health');
        if (healthRes.ok) {
          setBackendHealthy(true);
        }

        const [summaryRes, metricsRes] = await Promise.all([
          fetch('/api/sensors/summary'),
          fetch('/api/ai/metrics')
        ]);

        if (summaryRes.ok) {
          const summaryData = await summaryRes.json();
          setSensorSummary(summaryData);
        }

        if (metricsRes.ok) {
          const metricsData = await metricsRes.json();
          setAiMetrics(metricsData);
        }
      } catch (err) {
        console.error('Error connecting to backend:', err);
        setBackendHealthy(false);
      } finally {
        setLoading(false);
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F8] text-stone-800">
      {/* Top Header & Navigation */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        backendHealthy={backendHealthy} 
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'overview' && (
          <OverviewPage 
            sensorSummary={sensorSummary} 
            aiMetrics={aiMetrics} 
            setActiveTab={setActiveTab} 
          />
        )}

        {activeTab === 'telemetry' && (
          <TelemetryPage 
            sensorSummary={sensorSummary} 
          />
        )}

        {activeTab === 'test-bench' && (
          <EmergencyBenchPage />
        )}

        {activeTab === 'ai-classifier' && (
          <AIDiagnosticsPage 
            aiMetrics={aiMetrics} 
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-forest-100 bg-white py-6 mt-12 text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-forest-900">
              Smart Poultry Monitoring System
            </p>
            <p className="text-[11px] text-stone-400">
              IoT Telemetry &bull; Automated Ventilation Control &bull; AI Health Screening
            </p>
          </div>

          <div className="text-right text-[11px] text-stone-400">
            <span>Simulated demonstration environment &bull; Original datasets preserved</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
