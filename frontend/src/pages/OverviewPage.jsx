import React from 'react';
import { 
  Thermometer, 
  Droplets, 
  Wind, 
  Fan, 
  BellOff, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Sliders,
  Sparkles,
  Calendar,
  Clock,
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';

export default function OverviewPage({ sensorSummary, aiMetrics, setActiveTab }) {
  const metrics = sensorSummary?.metrics || {};
  const actuators = sensorSummary?.actuators || {};
  const testMetrics = aiMetrics?.test_metrics || {};

  return (
    <div className="space-y-6">
      {/* Top Banner Hero */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-white via-ivory-50 to-sage-50 border border-forest-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-forest-100/80 text-forest-900 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-forest-700" />
              <span>Poultry House Telemetry & Flock Health Management</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-950 tracking-tight">
              Integrated Poultry Environmental & AI Health Suite
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Real-time monitoring of simulated poultry-house environmental conditions (temperature, humidity, ammonia index), automated exhaust ventilation control, and PyTorch deep-learning poultry health screening.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-col gap-2.5 sm:min-w-[220px]">
            <button
              onClick={() => setActiveTab('telemetry')}
              className="flex-1 flex items-center justify-between px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold shadow-sm transition-all group"
            >
              <span>Explore 7-Day Telemetry</span>
              <ChevronRight className="w-4 h-4 text-sage-300 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => setActiveTab('ai-classifier')}
              className="flex-1 flex items-center justify-between px-4 py-2.5 rounded-xl bg-white hover:bg-sage-50 text-forest-900 border border-forest-200 text-xs font-semibold shadow-soft transition-all group"
            >
              <span>AI Disease Classifier</span>
              <ChevronRight className="w-4 h-4 text-forest-600 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => setActiveTab('test-bench')}
              className="flex-1 flex items-center justify-between px-4 py-2.5 rounded-xl bg-amber-50/80 hover:bg-amber-100/80 text-amber-900 border border-amber-200 text-xs font-semibold shadow-soft transition-all group"
            >
              <span>Emergency Alarm Bench</span>
              <ChevronRight className="w-4 h-4 text-amber-700 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Primary Key Performance Snapshot Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Temperature Card */}
        <div className="glass-card rounded-xl p-5 hover:border-forest-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Temperature
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Thermometer className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-forest-950">
              {metrics.temperature?.latest ?? 26.6}°C
            </span>
            <span className="text-xs text-stone-500">
              Avg: {metrics.temperature?.mean ?? 28.09}°C
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-forest-50 flex items-center justify-between text-xs text-stone-500">
            <span>Range: {metrics.temperature?.min ?? 24.9}° - {metrics.temperature?.max ?? 32.9}°C</span>
            <span className="text-emerald-700 font-medium">DHT11 Style</span>
          </div>
        </div>

        {/* Humidity Card */}
        <div className="glass-card rounded-xl p-5 hover:border-forest-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Relative Humidity
            </span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-forest-950">
              {metrics.humidity?.latest ?? 70.0}%
            </span>
            <span className="text-xs text-stone-500">
              Avg: {metrics.humidity?.mean ?? 66.23}%
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-forest-50 flex items-center justify-between text-xs text-stone-500">
            <span>Demo Band: 50% - 70% RH</span>
            <span className="text-teal-700 font-medium">Reference</span>
          </div>
        </div>

        {/* Gas Index Card */}
        <div className="glass-card rounded-xl p-5 hover:border-forest-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Air Quality (MQ-135)
            </span>
            <div className="w-8 h-8 rounded-lg bg-sage-100 text-forest-800 flex items-center justify-center">
              <Wind className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-forest-950">
              {metrics.mq135_gas?.relative_index?.latest ?? 40.6}
            </span>
            <span className="text-xs text-stone-500">
              Index (ADC / 10)
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-forest-50 flex items-center justify-between text-xs text-stone-500">
            <span>Raw ADC Avg: {metrics.mq135_gas?.raw_adc?.mean ?? 435.8}</span>
            <span className="text-forest-700 font-medium">Relative Scale</span>
          </div>
        </div>

        {/* Actuators Card */}
        <div className="glass-card rounded-xl p-5 hover:border-forest-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Ventilation & Alarms
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Fan className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-center space-x-2">
            <span className="subtle-badge bg-emerald-100 text-emerald-800 border border-emerald-200">
              Fan: OFF
            </span>
            <span className="subtle-badge bg-emerald-100 text-emerald-800 border border-emerald-200">
              Relay: OFF
            </span>
            <span className="subtle-badge bg-stone-100 text-stone-700 border border-stone-200">
              Buzzer: OFF
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-forest-50 flex items-center justify-between text-xs text-stone-500">
            <span>330 Fan ON events logged</span>
            <span className="text-forest-700 font-medium">Hysteresis</span>
          </div>
        </div>
      </div>

      {/* Two-Column Deep Dive Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): AI Classification Performance */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-forest-800 text-white flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-sage-300" />
              </div>
              <div>
                <h3 className="text-base font-bold text-forest-950">
                  AI Poultry Disease Screening (PyTorch PoultryNet)
                </h3>
                <p className="text-xs text-stone-500">
                  Evaluated independently on 819 unseen holdout test partition images
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('ai-classifier')}
              className="text-xs text-forest-700 hover:text-forest-950 font-semibold flex items-center space-x-1"
            >
              <span>View Gallery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-100">
              <span className="text-[11px] font-medium text-stone-500 uppercase">Test Accuracy</span>
              <p className="text-xl font-extrabold text-forest-900 mt-0.5">
                {testMetrics.accuracy ? `${(testMetrics.accuracy * 100).toFixed(2)}%` : '93.04%'}
              </p>
              <span className="text-[10px] text-forest-700 font-medium">762 / 819 correct</span>
            </div>
            <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-100">
              <span className="text-[11px] font-medium text-stone-500 uppercase">Precision</span>
              <p className="text-xl font-extrabold text-forest-900 mt-0.5">
                {testMetrics.precision ? `${(testMetrics.precision * 100).toFixed(2)}%` : '93.15%'}
              </p>
              <span className="text-[10px] text-forest-700 font-medium">Diseased class</span>
            </div>
            <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-100">
              <span className="text-[11px] font-medium text-stone-500 uppercase">Sensitivity</span>
              <p className="text-xl font-extrabold text-forest-900 mt-0.5">
                {testMetrics.recall_sensitivity ? `${(testMetrics.recall_sensitivity * 100).toFixed(2)}%` : '92.93%'}
              </p>
              <span className="text-[10px] text-forest-700 font-medium">True positive rate</span>
            </div>
            <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-100">
              <span className="text-[11px] font-medium text-stone-500 uppercase">ROC-AUC</span>
              <p className="text-xl font-extrabold text-forest-900 mt-0.5">
                {testMetrics.roc_auc ? testMetrics.roc_auc.toFixed(4) : '0.9803'}
              </p>
              <span className="text-[10px] text-forest-700 font-medium">Discrimination power</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-ivory-100/90 border border-forest-100 text-xs text-stone-600 leading-relaxed space-y-1">
            <div className="flex items-center space-x-1.5 font-semibold text-forest-900">
              <Info className="w-4 h-4 text-forest-700" />
              <span>Non-Diagnostic Disclosure</span>
            </div>
            <p>
              Predictions are image-classification results for demonstration and research purposes only, not confirmed veterinary diagnoses. When signs of disease are suspected in poultry flocks, consult a licensed veterinarian.
            </p>
          </div>
        </div>

        {/* Right Column (1 col): Dataset & Project Info */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-forest-950 flex items-center space-x-2">
            <Layers className="w-4 h-4 text-forest-700" />
            <span>Dataset Integrity Status</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-forest-50">
              <span className="text-stone-500">Sensor Dataset</span>
              <span className="font-semibold text-forest-900">1,008 Records (7 Days)</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-forest-50">
              <span className="text-stone-500">Sampling Rate</span>
              <span className="font-semibold text-forest-900">10-Minute Intervals</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-forest-50">
              <span className="text-stone-500">AI Images Processed</span>
              <span className="font-semibold text-forest-900">5,443 Images (90x90 px)</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-forest-50">
              <span className="text-stone-500">Unique Image Hashes</span>
              <span className="font-semibold text-forest-900">5,302 (141 duplicate pairs)</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-forest-50">
              <span className="text-stone-500">Historical Buzzer</span>
              <span className="subtle-badge bg-emerald-100 text-emerald-800">
                100% OFF (Preserved)
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setActiveTab('telemetry')}
              className="w-full py-2.5 rounded-xl bg-forest-50 hover:bg-forest-100 text-forest-800 text-xs font-semibold transition-colors flex items-center justify-center space-x-2"
            >
              <span>View Full 7-Day Telemetry Logs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
