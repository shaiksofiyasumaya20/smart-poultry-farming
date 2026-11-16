import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Thermometer, 
  Droplets, 
  Wind, 
  Fan, 
  ShieldAlert, 
  Clock, 
  Sliders, 
  Filter, 
  Info,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ReferenceLine,
  Legend
} from 'recharts';

export default function TelemetryPage({ sensorSummary }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentRecord, setCurrentRecord] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [chartData, setChartData] = useState([]);
  const [activeChartMetric, setActiveChartMetric] = useState('all');
  const [tableFilter, setTableFilter] = useState('ALL');
  const [tablePage, setTablePage] = useState(0);
  const [tableRecords, setTableRecords] = useState([]);
  const [totalTableRecords, setTotalTableRecords] = useState(0);
  
  const timerRef = useRef(null);

  // Load initial record and chart data
  useEffect(() => {
    fetchRecord(currentIndex);
  }, [currentIndex]);

  useEffect(() => {
    fetch('/api/sensors/timeseries?step=4')
      .then(res => res.json())
      .then(data => {
        const formatted = data.map(d => ({
          ...d,
          timeLabel: d.timestamp.slice(5, 16)
        }));
        setChartData(formatted);
      })
      .catch(err => console.error('Error fetching timeseries:', err));
  }, []);

  // Fetch paginated table records
  useEffect(() => {
    const filterParam = tableFilter === 'ALL' ? '' : `&status_filter=${tableFilter}`;
    fetch(`/api/sensors/records?offset=${tablePage * 15}&limit=15${filterParam}`)
      .then(res => res.json())
      .then(data => {
        setTableRecords(data.records || []);
        setTotalTableRecords(data.total || 0);
      })
      .catch(err => console.error('Error fetching table records:', err));
  }, [tablePage, tableFilter]);

  const fetchRecord = (idx) => {
    fetch(`/api/sensors/record/${idx}`)
      .then(res => res.json())
      .then(data => setCurrentRecord(data))
      .catch(err => console.error('Error fetching record:', err));
  };

  // Playback timer
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = Math.max(50, Math.floor(600 / playbackSpeed));
      timerRef.current = setInterval(() => {
        setCurrentIndex(prev => {
          if (prev >= 1007) {
            setIsPlaying(false);
            return 1007;
          }
          return prev + 1;
        });
      }, intervalMs);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, playbackSpeed]);

  const rec = currentRecord || {
    timestamp: '2026-11-09 00:00:00',
    temperature_c: 26.7,
    humidity_percent: 70.7,
    mq135_raw_adc: 396,
    mq135_relative_index: 39.6,
    fan_status: 'OFF',
    relay_status: 'OFF',
    buzzer_status: 'OFF',
    environment_status: 'NORMAL',
    automation_reason: 'Fan OFF'
  };

  return (
    <div className="space-y-6">
      {/* Playback Controls & Scrubber Card */}
      <div className="glass-card rounded-2xl p-6 border border-forest-100 shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="subtle-badge bg-forest-100 text-forest-800 border border-forest-200">
                Record #{currentIndex + 1} of 1,008
              </span>
              <span className="text-xs text-stone-500 font-mono">
                {rec.timestamp}
              </span>
            </div>
            <h2 className="text-xl font-bold text-forest-950 mt-1">
              Historical 7-Day Timeline Playback
            </h2>
          </div>

          {/* Interactive Playback Controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentIndex(0)}
              title="Reset to beginning"
              className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex <= 0}
              className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center space-x-1.5 shadow-sm transition-all ${
                isPlaying ? 'bg-amber-700 hover:bg-amber-800' : 'bg-forest-800 hover:bg-forest-900'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? 'Pause' : 'Play Timeline'}</span>
            </button>
            <button
              onClick={() => setCurrentIndex(prev => Math.min(1007, prev + 1))}
              disabled={currentIndex >= 1007}
              className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Playback Speed Selector */}
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
              className="text-xs bg-white border border-forest-200 rounded-lg px-2.5 py-2 font-medium text-forest-900 focus:outline-none focus:ring-1 focus:ring-forest-600"
            >
              <option value={1}>1x Speed</option>
              <option value={5}>5x Speed</option>
              <option value={20}>20x Speed</option>
            </select>
          </div>
        </div>

        {/* Timeline Range Slider */}
        <div className="space-y-1.5 pt-1">
          <input
            type="range"
            min={0}
            max={1007}
            value={currentIndex}
            onChange={(e) => {
              setIsPlaying(false);
              setCurrentIndex(Number(e.target.value));
            }}
            className="w-full h-2 bg-sage-200 rounded-lg appearance-none cursor-pointer accent-forest-700 focus:outline-none"
          />
          <div className="flex justify-between text-[11px] text-stone-500 font-mono">
            <span>2026-11-09 00:00 (Day 1)</span>
            <span className="font-semibold text-forest-900">Current: {rec.timestamp}</span>
            <span>2026-11-15 23:50 (Day 7)</span>
          </div>
        </div>
      </div>

      {/* Live Record Sensor Gauges & Actuator Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* Temperature Reading */}
        <div className={`glass-card rounded-2xl p-5 border transition-all ${
          rec.temperature_c >= 30.0 ? 'border-amber-300 bg-amber-50/30' : 'border-forest-100'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Temperature
            </span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              rec.temperature_c >= 30.0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'
            }`}>
              <Thermometer className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-forest-950">
              {rec.temperature_c.toFixed(1)}°C
            </span>
          </div>
          <div className="mt-3 text-xs space-y-1 pt-2 border-t border-forest-50 text-stone-600">
            <div className="flex justify-between">
              <span>Fan Trigger ON:</span>
              <span className="font-semibold text-stone-800">&ge; 30.0°C</span>
            </div>
            <div className="flex justify-between">
              <span>Fan Target OFF:</span>
              <span className="font-semibold text-stone-800">&le; 28.5°C</span>
            </div>
          </div>
        </div>

        {/* Humidity Reading */}
        <div className="glass-card rounded-2xl p-5 border border-forest-100">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Humidity
            </span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-forest-950">
              {rec.humidity_percent.toFixed(1)}%
            </span>
          </div>
          <div className="mt-3 text-[11px] space-y-1 pt-2 border-t border-forest-50 text-stone-600">
            <span className="block font-medium text-teal-900">
              Reference Band: 50% – 70% RH
            </span>
            <span className="text-[10px] text-stone-500 leading-tight block">
              Configurable demonstration reference (not universal standard).
            </span>
          </div>
        </div>

        {/* MQ-135 Gas Index */}
        <div className={`glass-card rounded-2xl p-5 border transition-all ${
          rec.mq135_relative_index >= 65.0 ? 'border-amber-300 bg-amber-50/30' : 'border-forest-100'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              MQ-135 Air Quality
            </span>
            <div className="w-8 h-8 rounded-lg bg-sage-100 text-forest-800 flex items-center justify-center">
              <Wind className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-forest-950">
              {rec.mq135_relative_index.toFixed(1)}
            </span>
            <span className="text-xs text-stone-500">Relative Index</span>
          </div>
          <div className="mt-3 text-xs space-y-1 pt-2 border-t border-forest-50 text-stone-600">
            <div className="flex justify-between">
              <span>Raw ADC:</span>
              <span className="font-semibold text-stone-800">{rec.mq135_raw_adc}</span>
            </div>
            <div className="flex justify-between">
              <span>Vent Trigger:</span>
              <span className="font-semibold text-stone-800">&ge; 65.0 index</span>
            </div>
          </div>
        </div>

        {/* Actuators & Automation Reasoning */}
        <div className="glass-card rounded-2xl p-5 border border-forest-100 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Actuators
            </span>
            <span className={`subtle-badge ${
              rec.environment_status === 'NORMAL' 
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                : 'bg-amber-100 text-amber-800 border border-amber-200'
            }`}>
              {rec.environment_status}
            </span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-stone-600">Exhaust Fan:</span>
            <span className={`subtle-badge ${
              rec.fan_status === 'ON' ? 'bg-amber-100 text-amber-900 font-bold' : 'bg-stone-100 text-stone-700'
            }`}>
              {rec.fan_status}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-600">Buzzer Alarm:</span>
            <span className="subtle-badge bg-stone-100 text-stone-700">
              OFF (Preserved)
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-forest-50/70 border border-forest-100 text-[11px] text-stone-700">
            <span className="font-semibold text-forest-950 block">Automation Reason:</span>
            <span>{rec.automation_reason}</span>
          </div>
        </div>
      </div>

      {/* Interactive Time-Series Charts */}
      <div className="glass-card rounded-2xl p-6 border border-forest-100 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-forest-950">
              Environmental Trends (7-Day Telemetry)
            </h3>
            <p className="text-xs text-stone-500">
              Interactive time series of Temperature (°C), Humidity (%), and MQ-135 Gas Index
            </p>
          </div>

          {/* Metric Selector Buttons */}
          <div className="flex items-center space-x-1.5 p-1 bg-stone-100 rounded-xl">
            <button
              onClick={() => setActiveChartMetric('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                activeChartMetric === 'all' ? 'bg-white text-forest-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              All Metrics
            </button>
            <button
              onClick={() => setActiveChartMetric('temp')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                activeChartMetric === 'temp' ? 'bg-white text-forest-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Temperature
            </button>
            <button
              onClick={() => setActiveChartMetric('humidity')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                activeChartMetric === 'humidity' ? 'bg-white text-forest-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Humidity
            </button>
            <button
              onClick={() => setActiveChartMetric('gas')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                activeChartMetric === 'gas' ? 'bg-white text-forest-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Gas Index
            </button>
          </div>
        </div>

        {/* Recharts Container */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6ECE7" vertical={false} />
              <XAxis dataKey="timeLabel" tick={{ fontSize: 11, fill: '#718579' }} minTickGap={30} />
              <YAxis tick={{ fontSize: 11, fill: '#718579' }} domain={['auto', 'auto']} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  borderRadius: '12px', 
                  border: '1px solid #D2DFD5',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                  fontSize: '12px'
                }} 
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />

              {(activeChartMetric === 'all' || activeChartMetric === 'temp') && (
                <>
                  <ReferenceLine y={30.0} stroke="#C87D32" strokeDasharray="4 4" label={{ value: "Fan ON 30°C", fill: "#C87D32", fontSize: 10 }} />
                  <ReferenceLine y={28.5} stroke="#38704F" strokeDasharray="4 4" label={{ value: "Fan OFF 28.5°C", fill: "#38704F", fontSize: 10 }} />
                  <Line 
                    type="monotone" 
                    dataKey="temperature_c" 
                    name="Temperature (°C)" 
                    stroke="#D97706" 
                    strokeWidth={2} 
                    dot={false} 
                  />
                </>
              )}

              {(activeChartMetric === 'all' || activeChartMetric === 'humidity') && (
                <Line 
                  type="monotone" 
                  dataKey="humidity_percent" 
                  name="Humidity (%)" 
                  stroke="#0D9488" 
                  strokeWidth={2} 
                  dot={false} 
                />
              )}

              {(activeChartMetric === 'all' || activeChartMetric === 'gas') && (
                <>
                  <ReferenceLine y={65.0} stroke="#9333EA" strokeDasharray="4 4" label={{ value: "Gas Vent ON 65", fill: "#9333EA", fontSize: 10 }} />
                  <Line 
                    type="monotone" 
                    dataKey="mq135_relative_index" 
                    name="MQ-135 Gas Index" 
                    stroke="#4F46E5" 
                    strokeWidth={2} 
                    dot={false} 
                  />
                </>
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filterable Historical Sensor Records Table */}
      <div className="glass-card rounded-2xl p-6 border border-forest-100 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-forest-950">
              Sensor Reading Log (1,008 Rows Verbatim)
            </h3>
            <p className="text-xs text-stone-500">
              Click any row to jump the timeline scrubber to that recorded reading
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-stone-500">Filter Status:</span>
            <select
              value={tableFilter}
              onChange={(e) => {
                setTableFilter(e.target.value);
                setTablePage(0);
              }}
              className="text-xs bg-white border border-forest-200 rounded-lg px-3 py-1.5 font-medium text-forest-900 focus:outline-none"
            >
              <option value="ALL">All Records (1,008)</option>
              <option value="NORMAL">NORMAL Only (841)</option>
              <option value="WARNING">WARNING Only (167)</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-forest-100">
          <table className="min-w-full divide-y divide-forest-100 text-xs">
            <thead className="bg-sage-50/80 text-forest-950 font-semibold">
              <tr>
                <th className="py-2.5 px-3 text-left">#</th>
                <th className="py-2.5 px-3 text-left">Timestamp</th>
                <th className="py-2.5 px-3 text-right">Temp (°C)</th>
                <th className="py-2.5 px-3 text-right">Humidity (%)</th>
                <th className="py-2.5 px-3 text-right">Gas Index</th>
                <th className="py-2.5 px-3 text-center">Fan</th>
                <th className="py-2.5 px-3 text-center">Buzzer</th>
                <th className="py-2.5 px-3 text-left">Status</th>
                <th className="py-2.5 px-3 text-left">Automation Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-50 bg-white">
              {tableRecords.map((r) => {
                const isSelected = r.index === currentIndex;
                return (
                  <tr 
                    key={r.index}
                    onClick={() => setCurrentIndex(r.index)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-forest-100/70 font-semibold text-forest-950' : 'hover:bg-sage-50/60 text-stone-700'
                    }`}
                  >
                    <td className="py-2 px-3 font-mono text-stone-500">{r.index + 1}</td>
                    <td className="py-2 px-3 font-mono">{r.timestamp}</td>
                    <td className="py-2 px-3 text-right font-medium">{r.temperature_c.toFixed(1)}</td>
                    <td className="py-2 px-3 text-right">{r.humidity_percent.toFixed(1)}</td>
                    <td className="py-2 px-3 text-right font-medium">{r.mq135_relative_index.toFixed(1)}</td>
                    <td className="py-2 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${
                        r.fan_status === 'ON' ? 'bg-amber-100 text-amber-900 font-bold' : 'bg-stone-100 text-stone-600'
                      }`}>
                        {r.fan_status}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-center text-stone-400 font-mono text-[11px]">OFF</td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${
                        r.environment_status === 'NORMAL' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                      }`}>
                        {r.environment_status}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-stone-600 text-[11px] truncate max-w-xs">{r.automation_reason}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between text-xs text-stone-500 pt-1">
          <span>
            Showing {tablePage * 15 + 1} to {Math.min((tablePage + 1) * 15, totalTableRecords)} of {totalTableRecords} records
          </span>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setTablePage(p => Math.max(0, p - 1))}
              disabled={tablePage === 0}
              className="px-3 py-1 rounded bg-stone-100 hover:bg-stone-200 disabled:opacity-40 text-stone-700 transition-colors"
            >
              Previous
            </button>
            <span className="px-2 font-mono">Page {tablePage + 1} of {Math.ceil(totalTableRecords / 15) || 1}</span>
            <button
              onClick={() => setTablePage(p => Math.min(Math.ceil(totalTableRecords / 15) - 1, p + 1))}
              disabled={(tablePage + 1) * 15 >= totalTableRecords}
              className="px-3 py-1 rounded bg-stone-100 hover:bg-stone-200 disabled:opacity-40 text-stone-700 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
