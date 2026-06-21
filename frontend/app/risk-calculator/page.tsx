'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { 
  ShieldAlert, 
  HelpCircle, 
  ChevronRight, 
  Percent, 
  Activity, 
  TrendingUp 
} from 'lucide-react';

export default function RiskCalculator() {
  const [symbol, setSymbol] = useState('EURUSD');
  const [balance, setBalance] = useState('124502');
  const [riskPercent, setRiskPercent] = useState('1.5');
  const [entryPrice, setEntryPrice] = useState('1.08510');
  const [stopLoss, setStopLoss] = useState('30');
  const [isCalculated, setIsCalculated] = useState(true);

  // Sizing Math Logic
  const balNum = parseFloat(balance) || 124502;
  const rskNum = parseFloat(riskPercent) || 1.5;
  const slNum = parseFloat(stopLoss) || 30;

  const riskAmount = balNum * (rskNum / 100);
  
  const getPipValue = (sym: string) => {
    const cleanSym = sym.replace("/", "").replace("_", "").toUpperCase();
    if (cleanSym === 'USDJPY') return 9.0;
    return 10.0;
  };
  
  const pipVal = getPipValue(symbol);
  const calculatedLots = slNum > 0 ? riskAmount / (slNum * pipVal) : 0.01;
  const finalLots = Math.max(0.01, parseFloat(calculatedLots.toFixed(2)));

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCalculated(true);
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header component */}
        <Header title="Risk Calculator" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT PANEL: Inputs & Sizing (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Input Form */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6">Sizing parameters</h3>
              
              <form onSubmit={handleCalculate} className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Asset pair</label>
                    <select 
                      value={symbol} 
                      onChange={(e) => setSymbol(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                    >
                      <option value="EURUSD">EURUSD</option>
                      <option value="GBPUSD">GBPUSD</option>
                      <option value="USDJPY">USDJPY</option>
                      <option value="XAUUSD">XAUUSD</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Account Balance ($)</label>
                    <input 
                      type="number" 
                      value={balance} 
                      onChange={(e) => setBalance(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Risk (%)</label>
                    <input 
                      type="number" 
                      step="0.1" 
                      value={riskPercent} 
                      onChange={(e) => setRiskPercent(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Entry Price</label>
                    <input 
                      type="text" 
                      value={entryPrice} 
                      onChange={(e) => setEntryPrice(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Stop Loss (Pips)</label>
                    <input 
                      type="number" 
                      value={stopLoss} 
                      onChange={(e) => setStopLoss(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button 
                    type="submit"
                    className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
                  >
                    CALCULATE EXPOSURE <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>

            {/* Additional Volatility Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">AI Confidence Score</span>
                  <h4 className="text-lg font-bold text-slate-200 mt-1">88.4% probability</h4>
                </div>
                <div className="h-9 w-9 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                  <TrendingUp className="h-4.5 w-4.5" />
                </div>
              </div>

              <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Volatility</span>
                  <h4 className="text-lg font-bold text-slate-200 mt-1">12.2% (Moderate)</h4>
                </div>
                <div className="h-9 w-9 bg-cyan-500/10 border border-cyan-500/20 rounded-lg flex items-center justify-center text-cyan-400">
                  <Activity className="h-4.5 w-4.5" />
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT PANEL: Exposure Monitor (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-8">
            
            {isCalculated && (
              <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-6 animate-fadeIn">
                
                {/* Radial Risk Dial */}
                <div className="flex flex-col items-center justify-center border-b border-slate-900 pb-5">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-3">Exposure Monitor</span>
                  
                  <div className="relative flex items-center justify-center h-28 w-28">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="56" cy="56" r="44" fill="none" stroke="#192030" strokeWidth="6" />
                      <circle cx="56" cy="56" r="44" fill="none" stroke="#eab308" strokeWidth="6" 
                        strokeDasharray={`${2 * Math.PI * 44}`} 
                        strokeDashoffset={`${2 * Math.PI * 44 * (1 - 0.55)}`}
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-sm font-black text-slate-100 uppercase tracking-wider">BALANCED</span>
                      <p className="text-[8px] text-slate-500 font-bold uppercase mt-0.5">Risk dial</p>
                    </div>
                  </div>
                </div>

                {/* Sizing Stats Card */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Margin levels</span>
                    <span className="text-slate-100 font-bold font-mono">322.4%</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Drawdown impact</span>
                    <span className="text-rose-400 font-bold font-mono">-0.42%</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Risk Amount</span>
                    <span className="text-slate-100 font-bold font-mono">${riskAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl space-y-2 pt-3">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Suggested Position Size</span>
                    <h3 className="text-3xl font-black text-cyan-400 font-mono tracking-tight">
                      {finalLots} <span className="text-xs text-slate-500 uppercase font-bold">LOTS</span>
                    </h3>
                  </div>
                </div>

                {/* Helpful Sizing Alert */}
                <div className="p-4 bg-slate-950/40 rounded-xl border border-dashed border-slate-800 flex gap-3 text-[11px] leading-relaxed text-slate-500">
                  <HelpCircle className="h-4.5 w-4.5 text-cyan-500 shrink-0 mt-0.5" />
                  <p>
                    Kalkulasi ini berdasarkan standard contract size. Selalu gunakan volume aman untuk mempertahankan rasio profit konsisten.
                  </p>
                </div>

              </div>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}
