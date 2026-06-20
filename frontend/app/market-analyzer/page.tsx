'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import LoadingState from '@/components/LoadingState';
import WarningBox from '@/components/WarningBox';
import { fetchFromAPI } from '@/lib/api';
import { DUMMY_ANALYSIS } from '@/lib/dummyData';
import { Play, TrendingUp, ShieldAlert, Cpu, Sparkles, Target, Ban } from 'lucide-react';

export default function MarketAnalyzer() {
  const [symbol, setSymbol] = useState('EURUSD');
  const [timeframe, setTimeframe] = useState('H1');
  const [balance, setBalance] = useState('1000');
  const [riskPercent, setRiskPercent] = useState('1');
  
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setReport(null);
    try {
      const data = await fetchFromAPI('/api/analyze', {
        method: 'POST',
        body: JSON.stringify({
          symbol,
          timeframe,
          account_balance: parseFloat(balance) || 1000.0,
          risk_percentage: parseFloat(riskPercent) || 1.0,
        }),
      });
      setReport(data);
    } catch (err) {
      console.warn("Using offline fallback data for analysis.");
      setReport({
        ...DUMMY_ANALYSIS,
        symbol,
        timeframe,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="mb-8 border-b border-blue-900/10 pb-5">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-50 tracking-wide">Market Analyzer</h1>
          <p className="text-slate-400 text-sm mt-1">Gunakan kombinasi data teknikal MT5 dan kecerdasan AI Gemini untuk mengevaluasi pasar</p>
        </div>

        {/* Inputs Panel */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-6 bg-slate-900/30 border border-blue-900/20 rounded-2xl mb-8">
          <div>
            <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Pilih Pair</label>
            <select 
              value={symbol} 
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
            >
              <option value="EURUSD">EURUSD</option>
              <option value="GBPUSD">GBPUSD</option>
              <option value="USDJPY">USDJPY</option>
              <option value="XAUUSD">XAUUSD</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Timeframe</label>
            <select 
              value={timeframe} 
              onChange={(e) => setTimeframe(e.target.value)}
              className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
            >
              <option value="M15">M15 (15 Menit)</option>
              <option value="M30">M30 (30 Menit)</option>
              <option value="H1">H1 (1 Jam)</option>
              <option value="H4">H4 (4 Jam)</option>
              <option value="D1">D1 (1 Hari)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Balance Akun ($)</label>
            <input 
              type="number" 
              value={balance} 
              onChange={(e) => setBalance(e.target.value)}
              className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Resiko per Trade (%)</label>
            <input 
              type="number" 
              step="0.1" 
              value={riskPercent} 
              onChange={(e) => setRiskPercent(e.target.value)}
              className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>
          <div className="flex items-end">
            <button 
              onClick={handleAnalyze} 
              disabled={loading}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
            >
              <Play className="h-4 w-4 fill-slate-950" />
              Mulai Analisis
            </button>
          </div>
        </div>

        {/* Analyzer Loading / Output */}
        {loading && (
          <div className="bg-slate-900/20 border border-blue-900/10 rounded-2xl p-12">
            <LoadingState message="Menghubungi MetaTrader 5 dan memformulasikan analisis AI..." />
          </div>
        )}

        {report && !loading && (
          <div className="space-y-8 animate-fadeIn">
            {/* Risk Warning Box */}
            {report.risk_warning && (
              <WarningBox text={report.risk_warning} />
            )}

            {/* Core Metrics & Indicator Panels */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Risk Score Gauge */}
              <div className="p-6 bg-slate-900/40 border border-blue-900/20 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-xs text-slate-400 font-semibold uppercase">Risk Assessment Score</span>
                    <ShieldAlert className="h-5 w-5 text-red-500" />
                  </div>
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="text-5xl font-extrabold text-slate-50">{report.risk_score}</span>
                    <span className="text-slate-500 font-bold">/ 100</span>
                  </div>
                </div>
                <div>
                  <div className="w-full bg-slate-950 rounded-full h-3 overflow-hidden border border-blue-900/25">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        report.risk_score > 60 
                          ? 'bg-gradient-to-r from-red-600 to-rose-400 drop-shadow-[0_0_6px_rgba(239,68,68,0.5)]' 
                          : report.risk_score > 35 
                            ? 'bg-gradient-to-r from-amber-600 to-yellow-400 drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]' 
                            : 'bg-gradient-to-r from-emerald-600 to-cyan-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.5)]'
                      }`}
                      style={{ width: `${report.risk_score}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 mt-2 uppercase font-medium">
                    <span>Aman</span>
                    <span>Moderat</span>
                    <span>Bahaya</span>
                  </div>
                </div>
              </div>

              {/* Technical Indicator Statuses */}
              <div className="p-6 bg-slate-900/40 border border-blue-900/20 rounded-2xl space-y-4 md:col-span-2">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-cyan-400" />
                  <h3 className="font-semibold text-slate-100">Rangkuman Indikator Teknikal</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-slate-950/50 rounded-xl border border-blue-900/10">
                    <span className="text-[10px] text-slate-500 uppercase font-medium block">Tren Utama</span>
                    <span className={`text-sm font-bold block mt-1 ${report.trend_direction === 'Bullish' ? 'text-emerald-400' : report.trend_direction === 'Bearish' ? 'text-red-400' : 'text-slate-400'}`}>
                      {report.trend_direction}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-950/50 rounded-xl border border-blue-900/10">
                    <span className="text-[10px] text-slate-500 uppercase font-medium block">RSI (14)</span>
                    <span className="text-sm font-bold text-slate-200 block mt-1">{report.rsi}</span>
                  </div>
                  <div className="p-3 bg-slate-950/50 rounded-xl border border-blue-900/10">
                    <span className="text-[10px] text-slate-500 uppercase font-medium block">MACD Signal</span>
                    <span className={`text-sm font-bold block mt-1 ${report.macd_signal === 'Bullish' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {report.macd_signal}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-950/50 rounded-xl border border-blue-900/10">
                    <span className="text-[10px] text-slate-500 uppercase font-medium block">Volatilitas ATR</span>
                    <span className={`text-sm font-bold block mt-1 ${report.atr_volatility === 'High' ? 'text-rose-400' : 'text-slate-400'}`}>
                      {report.atr_volatility}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="p-3 bg-slate-950/30 rounded-xl border border-dashed border-blue-900/20">
                    <span className="text-[10px] text-slate-500 uppercase block">Support Terdekat</span>
                    <span className="text-sm font-mono font-bold text-emerald-400 mt-1 block">{report.support.toFixed(5)}</span>
                  </div>
                  <div className="p-3 bg-slate-950/30 rounded-xl border border-dashed border-blue-900/20">
                    <span className="text-[10px] text-slate-500 uppercase block">Resistance Terdekat</span>
                    <span className="text-sm font-mono font-bold text-red-400 mt-1 block">{report.resistance.toFixed(5)}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* AI Summary Block */}
            <div className="p-6 bg-slate-900/40 border border-blue-900/20 rounded-2xl space-y-6">
              <div className="flex items-center gap-2 border-b border-blue-900/10 pb-4">
                <Cpu className="h-5 w-5 text-cyan-400" />
                <h3 className="font-semibold text-slate-100 flex items-center gap-1.5">
                  Analisis AI Gemini <Sparkles className="h-4 w-4 text-cyan-400 animate-pulse" />
                </h3>
              </div>

              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase block mb-1">AI Technical Summary</span>
                <p className="text-sm text-slate-200 leading-relaxed font-medium bg-slate-950/40 p-4 border border-blue-900/10 rounded-xl">
                  {report.ai_summary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-slate-950/20 border border-emerald-900/20 rounded-xl">
                  <span className="text-xs text-emerald-400 font-semibold uppercase flex items-center gap-1 mb-2">
                    <Target className="h-4 w-4" /> Detail Risiko Buy
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">{report.buy_risk_analysis}</p>
                </div>
                
                <div className="p-4 bg-slate-950/20 border border-red-900/20 rounded-xl">
                  <span className="text-xs text-red-400 font-semibold uppercase flex items-center gap-1 mb-2">
                    <Ban className="h-4 w-4" /> Detail Risiko Sell
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">{report.sell_risk_analysis}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-blue-900/10">
                <div>
                  <span className="text-xs text-slate-500 font-semibold uppercase block mb-1">Rekomendasi Stop Loss (Aman)</span>
                  <span className="text-xs font-semibold text-rose-400">{report.recommended_stop_loss}</span>
                </div>
                
                <div>
                  <span className="text-xs text-slate-500 font-semibold uppercase block mb-1">Rekomendasi Take Profit (Rasional)</span>
                  <span className="text-xs font-semibold text-emerald-400">{report.recommended_take_profit}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
