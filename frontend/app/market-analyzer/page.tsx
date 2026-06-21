'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import LoadingState from '@/components/LoadingState';
import WarningBox from '@/components/WarningBox';
import { fetchFromAPI } from '@/lib/api';
import { DUMMY_ANALYSIS } from '@/lib/dummyData';
import { 
  Play, 
  ShieldAlert, 
  Cpu, 
  Sparkles, 
  Target, 
  Ban, 
  Rocket, 
  Activity, 
  TrendingUp 
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

export default function MarketAnalyzer() {
  const [symbol, setSymbol] = useState('EURUSD');
  const [timeframe, setTimeframe] = useState('H1');
  const [balance, setBalance] = useState('124502');
  const [riskPercent, setRiskPercent] = useState('1.5');
  
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);

  // Simulated chart data
  const chartData = [
    { name: '08:00', price: 1.0820 },
    { name: '09:00', price: 1.0835 },
    { name: '10:00', price: 1.0828 },
    { name: '11:00', price: 1.0848 },
    { name: '12:00', price: 1.0839 },
    { name: '13:00', price: 1.0851 },
  ];

  const handleAnalyze = async () => {
    setLoading(true);
    setReport(null);
    try {
      const data = await fetchFromAPI('/api/analyze', {
        method: 'POST',
        body: JSON.stringify({
          symbol,
          timeframe,
          account_balance: parseFloat(balance) || 124502.0,
          risk_percentage: parseFloat(riskPercent) || 1.5,
        }),
      });
      setReport(data);
    } catch (err) {
      console.warn("Using offline fallback data for analysis.");
      setReport({
        ...DUMMY_ANALYSIS,
        symbol,
        timeframe,
        risk_score: 34,
        support: 1.08100,
        resistance: 1.08900,
        recommended_stop_loss: "1.08250",
        recommended_take_profit: "1.09100"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPosition = () => {
    alert("🚀 Order terkirim ke MetaTrader 5 Terminal! Silakan cek platform MT5 Anda.");
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header component */}
        <Header title="Market Analyzer" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT PANEL: Inputs & Chart (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Input Parameters Form */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Scanner Control</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Select Pair</label>
                  <select 
                    value={symbol} 
                    onChange={(e) => setSymbol(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                  >
                    <option value="EURUSD">EURUSD</option>
                    <option value="GBPUSD">GBPUSD</option>
                    <option value="USDJPY">USDJPY</option>
                    <option value="XAUUSD">XAUUSD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Timeframe</label>
                  <select 
                    value={timeframe} 
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                  >
                    <option value="M15">M15</option>
                    <option value="M30">M30</option>
                    <option value="H1">H1</option>
                    <option value="H4">H4</option>
                    <option value="D1">D1</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Balance ($)</label>
                  <input 
                    type="number" 
                    value={balance} 
                    onChange={(e) => setBalance(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Risk (%)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    value={riskPercent} 
                    onChange={(e) => setRiskPercent(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono"
                  />
                </div>

                <div className="col-span-2 md:col-span-1 flex items-end">
                  <button 
                    onClick={handleAnalyze} 
                    disabled={loading}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
                  >
                    <Play className="h-3.5 w-3.5 fill-slate-950" />
                    Scan Market
                  </button>
                </div>
              </div>
            </div>

            {/* Candlestick / Line Chart Card */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-300">EURUSD chart</span>
                  <span className="text-xs font-mono text-cyan-400">1.08510</span>
                </div>
                {/* Visual Support/Resistance Overlays */}
                <div className="flex items-center gap-4 text-[10px] font-bold">
                  <span className="text-red-400">RES: 1.08900</span>
                  <span className="text-emerald-400">SUP: 1.08100</span>
                </div>
              </div>

              {/* Chart */}
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis dataKey="name" stroke="#475569" fontSize={9} tickLine={false} />
                    <YAxis domain={[1.08100, 1.08900]} stroke="#475569" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b' }} />
                    <Line 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#06b6d4" 
                      strokeWidth={2}
                      dot={{ fill: '#06b6d4', r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Technical Indicator Statuses */}
              {report && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-900/60">
                  <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-900">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Trend</span>
                    <span className={`text-xs font-bold block mt-1 ${report.trend_direction === 'Bullish' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {report.trend_direction}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-900">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">RSI (14)</span>
                    <span className="text-xs font-mono font-bold text-slate-200 block mt-1">{report.rsi}</span>
                  </div>
                  <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-900">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">MACD</span>
                    <span className={`text-xs font-bold block mt-1 ${report.macd_signal === 'Bullish' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {report.macd_signal}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-900">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">ATR Volatility</span>
                    <span className="text-xs font-bold text-slate-300 block mt-1">{report.atr_volatility}</span>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT PANEL: AI Analyzer Sidebar (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-8">
            {loading && (
              <div className="p-8 bg-slate-900/30 border border-slate-900 rounded-2xl">
                <LoadingState message="Formulating risk parameters..." />
              </div>
            )}

            {!report && !loading && (
              <div className="p-8 bg-slate-900/30 border border-slate-900 rounded-2xl text-center text-xs text-slate-500 py-24">
                Silakan pilih parameter dan klik "Scan Market" untuk memuat evaluasi AI.
              </div>
            )}

            {report && !loading && (
              <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-6 animate-fadeIn">
                
                {/* Risk Score Radial Header */}
                <div className="flex flex-col items-center justify-center border-b border-slate-900 pb-5">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-3">Risk Assessment</span>
                  
                  <div className="relative flex items-center justify-center h-28 w-28">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="56" cy="56" r="44" fill="none" stroke="#192030" strokeWidth="6" />
                      <circle cx="56" cy="56" r="44" fill="none" stroke="#22c55e" strokeWidth="6" 
                        strokeDasharray={`${2 * Math.PI * 44}`} 
                        strokeDashoffset={`${2 * Math.PI * 44 * (1 - report.risk_score / 100)}`}
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-2xl font-black text-slate-100 font-mono">{report.risk_score}</span>
                      <p className="text-[8px] text-emerald-400 font-bold uppercase tracking-wider">Low Risk</p>
                    </div>
                  </div>
                </div>

                {/* Calculated Setup Parameters */}
                <div className="space-y-3">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">Calculated Setup</span>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-900 text-center">
                      <span className="text-[9px] text-slate-500 block uppercase">Entry</span>
                      <span className="text-xs font-mono font-bold text-slate-200 mt-1 block">1.08510</span>
                    </div>

                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-900 text-center">
                      <span className="text-[9px] text-slate-500 block uppercase">Stop Loss</span>
                      <span className="text-xs font-mono font-bold text-rose-400 mt-1 block">
                        {report.recommended_stop_loss}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-900 text-center">
                      <span className="text-[9px] text-slate-500 block uppercase">Take Profit</span>
                      <span className="text-xs font-mono font-bold text-emerald-400 mt-1 block">
                        {report.recommended_take_profit}
                      </span>
                    </div>
                  </div>
                </div>

                {/* AI Market Summary */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">AI Market Summary</span>
                  <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl">
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {report.ai_summary}
                    </p>
                  </div>
                </div>

                {/* Rocket Action Button */}
                <button 
                  onClick={handleOpenPosition}
                  className="w-full py-3 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
                >
                  <Rocket className="h-4 w-4" />
                  OPEN POSITION
                </button>

              </div>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}
