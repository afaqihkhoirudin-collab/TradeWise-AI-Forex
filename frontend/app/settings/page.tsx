'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import LoadingState from '@/components/LoadingState';
import { fetchFromAPI } from '@/lib/api';
import { 
  ShieldCheck, 
  Cpu, 
  AlertTriangle, 
  Monitor, 
  Sparkles,
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  
  // Real settings states (bound to backend API)
  const [mt5Login, setMt5Login] = useState('');
  const [mt5Password, setMt5Password] = useState('');
  const [mt5Server, setMt5Server] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [defaultRisk, setDefaultRisk] = useState(1.5); // Default 1.5%

  // Presentation settings states (mocked for presentation accuracy)
  const [ipAddress, setIpAddress] = useState('192.168.1.144');
  const [port, setPort] = useState('443');
  const [activeModel, setActiveModel] = useState('gemini'); // 'gemini' or 'claude'
  const [maxDrawdown, setMaxDrawdown] = useState(2500);
  const [hardStop, setHardStop] = useState(true);
  const [slippage, setSlippage] = useState(false);
  const [appearance, setAppearance] = useState<'dark' | 'light'>('dark');
  const [accentColor, setAccentColor] = useState<string>('purple');
  const [executionSounds, setExecutionSounds] = useState(true);
  const [highDensity, setHighDensity] = useState(false);

  const [testResult, setTestResult] = useState<any>(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await fetchFromAPI('/api/settings');
        setMt5Login(data.mt5_login || '');
        setMt5Password(data.mt5_password || '');
        setMt5Server(data.mt5_server || '');
        setGeminiApiKey(data.gemini_api_key || '');
        setDefaultRisk(data.default_risk_percentage || 1.5);
      } catch (err) {
        console.warn("Using default values for settings.");
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        mt5_login: mt5Login,
        mt5_password: mt5Password,
        mt5_server: mt5Server,
        gemini_api_key: geminiApiKey,
        default_risk_percentage: parseFloat(defaultRisk.toString()) || 1.5,
        preferred_timeframe: 'H1',
        theme_mode: appearance
      };
      await fetchFromAPI('/api/settings', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      alert("Semua konfigurasi berhasil diterapkan!");
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan konfigurasi.");
    } finally {
      setSaving(false);
    }
  };

  const handleTestMT5 = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const payload = {
        mt5_login: mt5Login,
        mt5_password: mt5Password,
        mt5_server: mt5Server,
        gemini_api_key: geminiApiKey,
        default_risk_percentage: defaultRisk,
        preferred_timeframe: 'H1',
        theme_mode: appearance
      };
      const res = await fetchFromAPI('/api/settings/test-mt5', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setTestResult(res);
    } catch (err) {
      setTestResult({
        success: false,
        message: "Tidak dapat menghubungi server API backend."
      });
    } finally {
      setTesting(false);
    }
  };

  const handleDisconnect = () => {
    setMt5Login('');
    setMt5Password('');
    setMt5Server('');
    setTestResult(null);
    alert("Koneksi MetaTrader 5 diputus.");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-950">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center p-8">
          <LoadingState message="Memuat preferensi pengaturan Anda..." />
        </main>
      </div>
    );
  }

  // Accent option definitions
  const accentOptions = [
    { id: 'purple', class: 'bg-[#a3b8cc] border-2 border-transparent' },
    { id: 'cyan', class: 'bg-cyan-400 border-2 border-transparent' },
    { id: 'rose', class: 'bg-rose-500 border-2 border-transparent' },
    { id: 'amber', class: 'bg-amber-500 border-2 border-transparent' },
    { id: 'emerald', class: 'bg-emerald-400 border-2 border-transparent' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-950 font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header with Apply Changes Submit Button */}
        <Header 
          title="Settings" 
          actionButton={
            <button 
              type="submit"
              form="settings-form"
              disabled={saving}
              className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-2.5 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all disabled:opacity-50 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
            >
              {saving ? 'Applying...' : 'Apply All Changes'}
            </button>
          }
        />

        <form id="settings-form" onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* MetaTrader 5 Connection */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-6">
              <div className="flex justify-between items-center border-b border-slate-900 pb-4">
                <h2 className="text-sm font-bold text-slate-100 tracking-wide flex items-center gap-2">
                  MetaTrader 5 Connection
                </h2>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10px] font-bold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  CONNECTED
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Server IP Address</label>
                  <input 
                    type="text" 
                    value={ipAddress}
                    onChange={(e) => setIpAddress(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Port</label>
                  <input 
                    type="text" 
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">MT5 Login ID</label>
                  <input 
                    type="text" 
                    value={mt5Login} 
                    onChange={(e) => setMt5Login(e.target.value)}
                    placeholder="e.g. 88204911"
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Auth Token</label>
                  <input 
                    type="password" 
                    value={mt5Password} 
                    onChange={(e) => setMt5Password(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 border-t border-slate-900 pt-4">
                <button 
                  type="button"
                  onClick={handleTestMT5}
                  disabled={testing}
                  className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 font-bold py-2.5 rounded-xl text-[11px] transition-all"
                >
                  {testing ? 'Testing...' : 'Test Latency'}
                </button>
                <button 
                  type="button"
                  onClick={handleDisconnect}
                  className="flex-1 bg-red-950/10 hover:bg-red-950/20 border border-red-900/30 text-red-400 font-bold py-2.5 rounded-xl text-[11px] transition-all"
                >
                  Disconnect Terminal
                </button>
              </div>

              {testResult && (
                <div className={`p-4 rounded-xl flex gap-3 text-xs leading-relaxed border ${
                  testResult.success 
                    ? 'bg-emerald-950/10 border-emerald-900/50 text-emerald-400' 
                    : 'bg-amber-950/10 border-amber-900/50 text-amber-400'
                }`}>
                  {testResult.success ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
                  <div>
                    <span className="font-semibold block">{testResult.success ? 'Koneksi Berhasil' : 'Offline / Error'}</span>
                    <p className="text-slate-300 mt-0.5">{testResult.message}</p>
                  </div>
                </div>
              )}
            </div>

            {/* AI Model Configuration */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-6">
              <div className="border-b border-slate-900 pb-4">
                <h2 className="text-sm font-bold text-slate-100 tracking-wide">
                  AI Model Configuration
                </h2>
                <p className="text-[11px] text-slate-500 mt-1">Institutional LLM for pattern recognition.</p>
              </div>

              <div className="space-y-3">
                {/* Google Gemini Card */}
                <div 
                  onClick={() => setActiveModel('gemini')}
                  className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    activeModel === 'gemini' 
                      ? 'bg-cyan-500/5 border-cyan-500/30' 
                      : 'bg-slate-950/50 border-slate-900 hover:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center">
                      <Sparkles className={`h-4.5 w-4.5 ${activeModel === 'gemini' ? 'text-cyan-400' : 'text-slate-500'}`} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">GPT-4 Turbo (Market Focus)</h4>
                      <p className="text-[9px] text-slate-500 mt-0.5">Lat: 142ms | Tokens: 4.2k/day</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold ${activeModel === 'gemini' ? 'text-cyan-400' : 'text-slate-500'}`}>
                    {activeModel === 'gemini' ? 'ACTIVE' : 'SWITCH'}
                  </span>
                </div>

                {/* Claude Card */}
                <div 
                  onClick={() => setActiveModel('claude')}
                  className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    activeModel === 'claude' 
                      ? 'bg-cyan-500/5 border-cyan-500/30' 
                      : 'bg-slate-950/50 border-slate-900 hover:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center">
                      <Cpu className={`h-4.5 w-4.5 ${activeModel === 'claude' ? 'text-cyan-400' : 'text-slate-500'}`} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Anthropic Claude 3 Opus</h4>
                      <p className="text-[9px] text-slate-500 mt-0.5">Lat: -- | Tokens: 0</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold ${activeModel === 'claude' ? 'text-cyan-400' : 'text-slate-500'}`}>
                    {activeModel === 'claude' ? 'ACTIVE' : 'SWITCH'}
                  </span>
                </div>
              </div>

              {/* Custom API Key Input */}
              <div className="space-y-2 pt-2">
                <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Custom API Key</label>
                <input 
                  type="password" 
                  value={geminiApiKey} 
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono"
                />
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Safety Protocols */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-6">
              <h2 className="text-sm font-bold text-slate-100 tracking-wide flex items-center gap-2 border-b border-slate-900 pb-4">
                <AlertTriangle className="h-4.5 w-4.5 text-amber-500" /> Safety Protocols
              </h2>

              {/* Max Risk Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-400">Max Risk Per Trade (%)</span>
                  <span className="text-cyan-400 font-mono">{defaultRisk}%</span>
                </div>
                <input 
                  type="range" 
                  min="0.1" 
                  max="5.0" 
                  step="0.1"
                  value={defaultRisk}
                  onChange={(e) => setDefaultRisk(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-600 font-semibold">
                  <span>SAFE (0.1%)</span>
                  <span>HIGH RISK (5%)</span>
                </div>
              </div>

              {/* Max Daily Drawdown Slider */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-400">Max Daily Drawdown ($)</span>
                  <span className="text-cyan-400 font-mono">${maxDrawdown.toLocaleString()}</span>
                </div>
                <input 
                  type="range" 
                  min="500" 
                  max="10000" 
                  step="500"
                  value={maxDrawdown}
                  onChange={(e) => setMaxDrawdown(parseInt(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Toggle Switches */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-2">
                  <span className="text-[9px] font-bold text-rose-400 uppercase tracking-wide">Hard Stop</span>
                  <p className="text-[10px] text-slate-500 leading-tight">Auto-kill session on drawdown</p>
                  <div className="flex justify-end pt-1">
                    <button 
                      type="button"
                      onClick={() => setHardStop(!hardStop)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 ${hardStop ? 'bg-cyan-500' : 'bg-slate-800'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-slate-950 shadow-md transform duration-200 ${hardStop ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Slippage</span>
                  <p className="text-[10px] text-slate-500 leading-tight">Max 2 pips tolerance</p>
                  <div className="flex justify-end pt-1">
                    <button 
                      type="button"
                      onClick={() => setSlippage(!slippage)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 ${slippage ? 'bg-cyan-500' : 'bg-slate-800'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-slate-950 shadow-md transform duration-200 ${slippage ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Display & Theme */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-6">
              <h2 className="text-sm font-bold text-slate-100 tracking-wide flex items-center gap-2 border-b border-slate-900 pb-4">
                <Monitor className="h-4.5 w-4.5 text-cyan-400" /> Display & Theme
              </h2>

              {/* Appearance Mode */}
              <div className="space-y-2">
                <span className="text-xs text-slate-400 font-semibold block">Appearance Mode</span>
                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-900">
                  <button 
                    type="button"
                    onClick={() => setAppearance('dark')}
                    className={`py-1.5 text-xs font-bold rounded-lg transition-colors ${appearance === 'dark' ? 'bg-slate-900 text-slate-100' : 'text-slate-500'}`}
                  >
                    DARK
                  </button>
                  <button 
                    type="button"
                    onClick={() => setAppearance('light')}
                    className={`py-1.5 text-xs font-bold rounded-lg transition-colors ${appearance === 'light' ? 'bg-slate-900 text-slate-100' : 'text-slate-500'}`}
                  >
                    LIGHT
                  </button>
                </div>
              </div>

              {/* Accent Colors Matrix */}
              <div className="space-y-2 pt-2">
                <span className="text-xs text-slate-400 font-semibold block">Accent Color Matrix</span>
                <div className="flex gap-3 items-center">
                  {accentOptions.map((opt) => (
                    <button 
                      key={opt.id}
                      type="button"
                      onClick={() => setAccentColor(opt.id)}
                      className={`h-7 w-7 rounded-full ${opt.class} ${
                        accentColor === opt.id ? 'ring-2 ring-cyan-400 scale-110' : ''
                      }`}
                    />
                  ))}
                  <button 
                    type="button"
                    className="h-7 w-7 rounded-full border border-dashed border-slate-800 flex items-center justify-center text-slate-600 hover:text-slate-400 hover:border-slate-700"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Sound and Density Toggles */}
              <div className="space-y-4 pt-2 border-t border-slate-900/60">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-xs font-semibold text-slate-300">Trade Execution Sounds</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setExecutionSounds(!executionSounds)}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 ${executionSounds ? 'bg-cyan-500' : 'bg-slate-800'}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-slate-950 shadow-md transform duration-200 ${executionSounds ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-xs font-semibold text-slate-300">High Density Tickers</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setHighDensity(!highDensity)}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 ${highDensity ? 'bg-cyan-500' : 'bg-slate-800'}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-slate-950 shadow-md transform duration-200 ${highDensity ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Pro Subscription */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-cyan-900/10 border border-cyan-500/20 rounded-xl flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-cyan-400 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Pro Subscription</h4>
                  <p className="text-[10px] text-slate-500">Renewal in 12 days • $49/mo</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => alert("Mengalihkan ke portal tagihan Stripe...")}
                className="bg-slate-950 hover:bg-slate-900 border border-slate-900 px-4 py-2 text-[10px] font-bold text-slate-300 rounded-xl transition-all"
              >
                Manage Billing
              </button>
            </div>

          </div>

        </form>
      </main>
    </div>
  );
}
