import React from 'react';
import { 
  Activity, 
  Cpu, 
  AlertTriangle, 
  ShieldCheck, 
  Info,
  Layers
} from 'lucide-react';

export default function Header({ activeTab, setActiveTab, backendHealthy }) {
  const navItems = [
    { id: 'overview', label: 'System Overview', icon: Activity },
    { id: 'telemetry', label: 'Environmental Telemetry', icon: Cpu },
    { id: 'test-bench', label: 'Emergency Test Bench', icon: AlertTriangle },
    { id: 'ai-classifier', label: 'AI Disease Classifier', icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-forest-100 shadow-soft">
      {/* Simulation Notice Disclaimer Banner */}
      <div className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 text-ivory-100 px-4 py-1.5 text-xs flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Info className="w-3.5 h-3.5 text-sage-300" />
          <span className="font-medium tracking-wide">
            SIMULATED DEMONSTRATION MODE &bull; PHYSICAL HARDWARE OFFLINE
          </span>
          <span className="hidden md:inline text-sage-300">
            &bull; Farm Environmental & Flock Health Intelligence
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5">
            <span className={`w-2 h-2 rounded-full ${backendHealthy ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <span className="text-[11px] text-sage-200">
              {backendHealthy ? 'FastAPI Backend Connected' : 'Connecting to Backend...'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('overview')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest-700 to-forest-900 text-white flex items-center justify-center shadow-md border border-forest-600/30">
              <Layers className="w-5 h-5 text-sage-200" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-base sm:text-lg font-bold text-forest-900 tracking-tight leading-tight">
                  Smart Poultry Monitoring System
                </h1>
              </div>
              <p className="text-[11px] text-stone-500 font-medium">
                IoT Telemetry &bull; PyTorch AI Diagnostics &bull; Automated Ventilation Control
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-forest-800 text-white shadow-sm'
                      : 'text-stone-600 hover:text-forest-900 hover:bg-forest-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-sage-300' : 'text-stone-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Mobile / Tablet Horizontal Navigation Scroll */}
        <div className="lg:hidden flex space-x-1 overflow-x-auto pb-2.5 pt-1 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-forest-800 text-white'
                    : 'text-stone-600 hover:bg-forest-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
