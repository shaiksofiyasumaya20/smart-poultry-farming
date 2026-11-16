import React, { useState, useEffect, useRef } from 'react';
import { 
  AlertTriangle, 
  Volume2, 
  VolumeX, 
  Thermometer, 
  Wind, 
  Fan, 
  Bell, 
  RotateCcw, 
  ShieldAlert, 
  CheckCircle2, 
  Info,
  Flame,
  Activity
} from 'lucide-react';

export default function EmergencyBenchPage() {
  const [temp, setTemp] = useState(26.5);
  const [gasIndex, setGasIndex] = useState(38.0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [simulationResult, setSimulationResult] = useState(null);
  const [prevFanState, setPrevFanState] = useState('OFF');
  const [prevBuzzerState, setPrevBuzzerState] = useState('OFF');

  const audioCtxRef = useRef(null);
  const beepTimerRef = useRef(null);

  // Call simulation backend API whenever temp or gas changes
  useEffect(() => {
    fetch('/api/test-bench/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        temperature_c: temp,
        gas_index: gasIndex,
        previous_fan_state: prevFanState,
        previous_buzzer_state: prevBuzzerState
      })
    })
      .then(res => res.json())
      .then(data => {
        setSimulationResult(data);
        if (data.actuator_outputs) {
          setPrevFanState(data.actuator_outputs.fan_status);
          setPrevBuzzerState(data.actuator_outputs.buzzer_status);
        }
      })
      .catch(err => console.error('Error evaluating test bench:', err));
  }, [temp, gasIndex]);

  // Audio synthesize buzzer effect
  useEffect(() => {
    const isBuzzerOn = simulationResult?.actuator_outputs?.buzzer_status === 'ON';
    
    if (audioEnabled && isBuzzerOn) {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      
      beepTimerRef.current = setInterval(() => {
        if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
          const osc = audioCtxRef.current.createOscillator();
          const gain = audioCtxRef.current.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(880, audioCtxRef.current.currentTime); // 880 Hz beep
          gain.gain.setValueAtTime(0.15, audioCtxRef.current.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + 0.15);
          osc.connect(gain);
          gain.connect(audioCtxRef.current.destination);
          osc.start();
          osc.stop(audioCtxRef.current.currentTime + 0.15);
        }
      }, 500);
    } else {
      if (beepTimerRef.current) clearInterval(beepTimerRef.current);
    }

    return () => {
      if (beepTimerRef.current) clearInterval(beepTimerRef.current);
    };
  }, [audioEnabled, simulationResult]);

  const toggleAudio = () => {
    if (!audioEnabled && !audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    setAudioEnabled(!audioEnabled);
  };

  const setPreset = (t, g) => {
    setTemp(t);
    setGasIndex(g);
  };

  const res = simulationResult || {
    actuator_outputs: { fan_status: 'OFF', relay_status: 'OFF', buzzer_status: 'OFF' },
    environment_status: 'NORMAL',
    automation_reason: 'Conditions nominal',
    buzzer_alarm_details: 'Buzzer inactive'
  };

  const isBuzzerActive = res.actuator_outputs.buzzer_status === 'ON';
  const isFanActive = res.actuator_outputs.fan_status === 'ON';

  return (
    <div className="space-y-6">
      {/* Isolation Notice Banner */}
      <div className="p-5 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-950 space-y-2 shadow-soft">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-amber-700 flex-shrink-0" />
          <h3 className="text-sm font-bold tracking-tight">
            ISOLATED HARDWARE DEMONSTRATION BENCH &bull; HISTORICAL DATA PRESERVED
          </h3>
        </div>
        <p className="text-xs text-amber-900 leading-relaxed">
          In the 7-day historical dataset, <strong>buzzer_status is strictly OFF across all 1,008 records</strong> because the simulated poultry-house values never reached the critical threshold (&ge; 34.0°C or &ge; 85 gas index). This interactive bench demonstrates how the hardware alarm responds dynamically to extreme environmental conditions without altering the historical dataset.
        </p>
      </div>

      {/* Main Interactive Bench Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Input Sliders & Scenario Presets */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-forest-100 space-y-6">
            <div className="flex items-center justify-between border-b border-forest-50 pb-4">
              <div>
                <h3 className="text-base font-bold text-forest-950">
                  Virtual Environmental Condition Stimulators
                </h3>
                <p className="text-xs text-stone-500">
                  Adjust sliders to test actuator automation and alarm triggers
                </p>
              </div>
              <button
                onClick={() => setPreset(26.5, 38.0)}
                className="text-xs text-forest-700 hover:text-forest-900 font-semibold flex items-center space-x-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Nominal</span>
              </button>
            </div>

            {/* Slider 1: Temperature */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-stone-700 flex items-center space-x-2">
                  <Thermometer className="w-4 h-4 text-amber-600" />
                  <span>Simulated Temperature (°C)</span>
                </label>
                <span className="text-lg font-mono font-bold text-forest-950">
                  {temp.toFixed(1)}°C
                </span>
              </div>
              <input
                type="range"
                min="20.0"
                max="42.0"
                step="0.2"
                value={temp}
                onChange={(e) => setTemp(Number(e.target.value))}
                className="w-full h-2.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600 focus:outline-none"
              />
              <div className="flex justify-between text-[11px] text-stone-500 font-mono">
                <span>20.0°C (Cold)</span>
                <span className="text-amber-700 font-medium">&ge; 30.0°C (Fan ON)</span>
                <span className="text-rose-700 font-bold">&ge; 34.0°C (BUZZER ALARM)</span>
                <span>42.0°C (Extreme)</span>
              </div>
            </div>

            {/* Slider 2: Gas Index */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-stone-700 flex items-center space-x-2">
                  <Wind className="w-4 h-4 text-purple-600" />
                  <span>Simulated MQ-135 Gas Index (ADC / 10)</span>
                </label>
                <span className="text-lg font-mono font-bold text-forest-950">
                  {gasIndex.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min="20.0"
                max="100.0"
                step="0.5"
                value={gasIndex}
                onChange={(e) => setGasIndex(Number(e.target.value))}
                className="w-full h-2.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-purple-600 focus:outline-none"
              />
              <div className="flex justify-between text-[11px] text-stone-500 font-mono">
                <span>20.0 (Clean Air)</span>
                <span className="text-purple-700 font-medium">&ge; 65.0 (Vent ON)</span>
                <span className="text-rose-700 font-bold">&ge; 85.0 (BUZZER ALARM)</span>
                <span>100.0 (Critical Hazard)</span>
              </div>
            </div>

            {/* Scenario Quick Presets */}
            <div className="pt-2 border-t border-forest-50 space-y-2.5">
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider block">
                Quick Demonstration Scenarios
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => setPreset(26.0, 35.0)}
                  className="p-2.5 rounded-xl border border-forest-100 hover:bg-forest-50 text-left transition-colors"
                >
                  <span className="block text-xs font-bold text-forest-900">1. Nominal Conditions</span>
                  <span className="text-[10px] text-stone-500">26°C &bull; 35 Index (All OFF)</span>
                </button>
                <button
                  onClick={() => setPreset(31.5, 45.0)}
                  className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/40 hover:bg-amber-100/50 text-left transition-colors"
                >
                  <span className="block text-xs font-bold text-amber-950">2. Ventilation Warning</span>
                  <span className="text-[10px] text-amber-800">31.5°C &bull; 45 Index (Fan ON)</span>
                </button>
                <button
                  onClick={() => setPreset(35.5, 45.0)}
                  className="p-2.5 rounded-xl border border-rose-200 bg-rose-50/40 hover:bg-rose-100/50 text-left transition-colors"
                >
                  <span className="block text-xs font-bold text-rose-950">3. Critical Heat Alert</span>
                  <span className="text-[10px] text-rose-800">35.5°C (BUZZER ACTIVATED)</span>
                </button>
                <button
                  onClick={() => setPreset(27.0, 89.0)}
                  className="p-2.5 rounded-xl border border-purple-200 bg-purple-50/40 hover:bg-purple-100/50 text-left transition-colors"
                >
                  <span className="block text-xs font-bold text-purple-950">4. Ammonia Gas Alert</span>
                  <span className="text-[10px] text-purple-800">89 Index (BUZZER ACTIVATED)</span>
                </button>
                <button
                  onClick={() => setPreset(38.0, 95.0)}
                  className="p-2.5 rounded-xl border border-red-300 bg-red-100/50 hover:bg-red-200/50 text-left transition-colors sm:col-span-2"
                >
                  <span className="block text-xs font-bold text-red-950">5. Dual Catastrophic Emergency</span>
                  <span className="text-[10px] text-red-800">38.0°C &bull; 95 Index (Fan ON &bull; Buzzer ON &bull; Critical)</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Dynamic Actuator Response & Buzzer Strobe */}
        <div className="lg:col-span-5 space-y-6">
          {/* Emergency Alert Display Card */}
          <div className={`glass-card rounded-2xl p-6 border transition-all ${
            isBuzzerActive 
              ? 'border-rose-400 bg-rose-50/80 critical-strobe' 
              : isFanActive 
                ? 'border-amber-300 bg-amber-50/40' 
                : 'border-forest-100'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                System Threat Assessment
              </span>
              <button
                onClick={toggleAudio}
                className={`p-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                  audioEnabled 
                    ? 'bg-rose-600 text-white shadow-sm' 
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span>{audioEnabled ? 'Sound ON' : 'Muted'}</span>
              </button>
            </div>

            {/* Alert Status Banner */}
            <div className="mt-4 flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                isBuzzerActive 
                  ? 'bg-rose-600 text-white animate-bounce' 
                  : isFanActive 
                    ? 'bg-amber-500 text-white' 
                    : 'bg-emerald-600 text-white'
              }`}>
                {isBuzzerActive ? (
                  <Bell className="w-6 h-6" />
                ) : isFanActive ? (
                  <Fan className="w-6 h-6 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-6 h-6" />
                )}
              </div>
              <div>
                <h4 className={`text-lg font-black tracking-tight ${
                  isBuzzerActive ? 'text-rose-900' : isFanActive ? 'text-amber-900' : 'text-emerald-900'
                }`}>
                  {res.environment_status}
                </h4>
                <p className="text-xs text-stone-600">
                  {isBuzzerActive 
                    ? 'Audible & Visual Alarm Triggered' 
                    : isFanActive 
                      ? 'Automated Ventilation In Progress' 
                      : 'Environmental Parameters Optimal'}
                </p>
              </div>
            </div>

            {/* Actuators State Matrix */}
            <div className="mt-6 pt-4 border-t border-forest-100/60 grid grid-cols-3 gap-2 text-center">
              <div className="p-3 rounded-xl bg-white/80 border border-forest-100">
                <span className="text-[10px] text-stone-500 font-semibold uppercase block">Exhaust Fan</span>
                <span className={`text-sm font-black ${isFanActive ? 'text-amber-700' : 'text-stone-600'}`}>
                  {res.actuator_outputs.fan_status}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/80 border border-forest-100">
                <span className="text-[10px] text-stone-500 font-semibold uppercase block">Relay Switch</span>
                <span className={`text-sm font-black ${isFanActive ? 'text-amber-700' : 'text-stone-600'}`}>
                  {res.actuator_outputs.relay_status}
                </span>
              </div>
              <div className={`p-3 rounded-xl border ${
                isBuzzerActive ? 'bg-rose-100/90 border-rose-300' : 'bg-white/80 border-forest-100'
              }`}>
                <span className="text-[10px] text-stone-500 font-semibold uppercase block">Buzzer Horn</span>
                <span className={`text-sm font-black ${isBuzzerActive ? 'text-rose-700 animate-pulse' : 'text-stone-600'}`}>
                  {res.actuator_outputs.buzzer_status}
                </span>
              </div>
            </div>

            {/* Alert Details */}
            <div className="mt-4 p-3 rounded-xl bg-white/90 border border-forest-100 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-stone-500">Automation Reason:</span>
                <span className="font-semibold text-forest-950 text-right">{res.automation_reason}</span>
              </div>
              {isBuzzerActive && (
                <div className="flex justify-between text-rose-800 font-bold pt-1 border-t border-rose-100">
                  <span>Alarm Trigger:</span>
                  <span className="text-right">{res.buzzer_alarm_details}</span>
                </div>
              )}
            </div>
          </div>

          {/* Reference Threshold Rules Card */}
          <div className="glass-card rounded-2xl p-5 border border-forest-100 text-xs text-stone-600 space-y-2">
            <h5 className="font-bold text-forest-950 flex items-center space-x-1.5">
              <Info className="w-4 h-4 text-forest-700" />
              <span>Programmed ESP32 Logic Rules</span>
            </h5>
            <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed">
              <li><strong>Fan Turn-ON:</strong> Temperature &ge; 30.0°C OR Gas Index &ge; 65.0.</li>
              <li><strong>Fan Turn-OFF (Hysteresis):</strong> Temperature &le; 28.5°C AND Gas Index &le; 55.0.</li>
              <li><strong>Buzzer Emergency Alarm:</strong> Temperature &ge; 34.0°C OR Gas Index &ge; 85.0.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
