'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import LoadingState from '@/components/LoadingState';
import { fetchFromAPI } from '@/lib/api';
import { Settings as SettingsIcon, ShieldCheck, Key, Settings2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  
  // Settings states
  const [mt5Login, setMt5Login] = useState('');
  const [mt5Password, setMt5Password] = useState('');
  const [mt5Server, setMt5Server] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [defaultRisk, setDefaultRisk] = useState(1.0);
  const [preferredTf, setPreferredTf] = useState('H1');
  const [themeMode, setThemeMode] = useState('dark');

  const [testResult, setTestResult] = useState<any>(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await fetchFromAPI('/api/settings');
        setMt5Login(data.mt5_login || '');
        setMt5Password(data.mt5_password || '');
        setMt5Server(data.mt5_server || '');
        setGeminiApiKey(data.gemini_api_key || '');
        setDefaultRisk(data.default_risk_percentage || 1.0);
        setPreferredTf(data.preferred_timeframe || 'H1');
        setThemeMode(data.theme_mode || 'dark');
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
        default_risk_percentage: parseFloat(defaultRisk.toString()) || 1.0,
        preferred_timeframe: preferredTf,
        theme_mode: themeMode
      };
      await fetchFromAPI('/api/settings', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      alert("Pengaturan berhasil disimpan.");
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan pengaturan.");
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
        preferred_timeframe: preferredTf,
        theme_mode: themeMode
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

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="mb-8 border-b border-blue-900/10 pb-5">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-50 tracking-wide">Settings</h1>
          <p className="text-slate-400 text-sm mt-1">Konfigurasi API Key Google Gemini, kredensial terminal MT5, dan batas risiko akun Anda</p>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* MT5 settings */}
          <div className="p-6 bg-slate-900/40 border border-blue-900/20 rounded-2xl space-y-4">
            <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2 border-b border-blue-900/10 pb-3">
              <ShieldCheck className="h-5 w-5 text-cyan-400" /> Kredensial MetaTrader 5
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Login ID / Akun ID</label>
                <input 
                  type="text" 
                  value={mt5Login} 
                  onChange={(e) => setMt5Login(e.target.value)}
                  placeholder="Contoh: 5092842"
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Password Akun</label>
                <input 
                  type="password" 
                  value={mt5Password} 
                  onChange={(e) => setMt5Password(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Server MT5 Broker</label>
                <input 
                  type="text" 
                  value={mt5Server} 
                  onChange={(e) => setMt5Server(e.target.value)}
                  placeholder="Contoh: MetaQuotes-Demo"
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="button"
                  onClick={handleTestMT5}
                  disabled={testing}
                  className="w-full bg-slate-900 hover:bg-slate-800 border border-cyan-500/20 text-cyan-400 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
                >
                  {testing ? 'Menghubungkan...' : 'Test Koneksi MT5'}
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
          </div>

          {/* Preferences and AI */}
          <div className="p-6 bg-slate-900/40 border border-blue-900/20 rounded-2xl space-y-4">
            <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2 border-b border-blue-900/10 pb-3">
              <Key className="h-5 w-5 text-cyan-400" /> Integrasi AI & Default Risk
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Google Gemini API Key</label>
                <input 
                  type="password" 
                  value={geminiApiKey} 
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Default Risk per Trade (%)</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={defaultRisk} 
                  onChange={(e) => setDefaultRisk(parseFloat(e.target.value) || 1.0)}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Timeframe Pilihan Utama</label>
                <select 
                  value={preferredTf} 
                  onChange={(e) => setPreferredTf(e.target.value)}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="M15">M15</option>
                  <option value="M30">M30</option>
                  <option value="H1">H1</option>
                  <option value="H4">H4</option>
                  <option value="D1">D1</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  type="submit" 
                  disabled={saving}
                  className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all disabled:opacity-50 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
                >
                  <Settings2 className="h-4 w-4" />
                  {saving ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}
                </button>
              </div>
            </div>
          </div>

        </form>
      </main>
    </div>
  );
}
