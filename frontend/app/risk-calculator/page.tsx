'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { ShieldAlert, RefreshCw, Info, HelpCircle } from 'lucide-react';

export default function RiskCalculator() {
  const [balance, setBalance] = useState('1000');
  const [riskPercent, setRiskPercent] = useState('1');
  const [stopLoss, setStopLoss] = useState('20');
  const [symbol, setSymbol] = useState('EURUSD');

  // Math sizing logic
  const calculatedRiskAmount = (parseFloat(balance) || 0) * ((parseFloat(riskPercent) || 0) / 100);
  
  const getPipValue = (sym: string) => {
    const cleanSym = sym.replace("/", "").replace("_", "").toUpperCase();
    if (cleanSym === 'USDJPY') return 9.0;
    return 10.0; // standard default
  };
  
  const pipValue = getPipValue(symbol);
  const stopLossPips = parseFloat(stopLoss) || 1;
  const suggestedLot = stopLossPips > 0 
    ? calculatedRiskAmount / (stopLossPips * pipValue)
    : 0.01;
    
  const lotSize = Math.max(suggestedLot, 0.01);
  const formattedLotSize = Number(lotSize.toFixed(2));

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="mb-8 border-b border-blue-900/10 pb-5">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-50 tracking-wide">Risk Calculator</h1>
          <p className="text-slate-400 text-sm mt-1">Kalkulasi lot size aman berdasarkan modal, toleransi kerugian, dan jarak stop loss Anda</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Inputs Column */}
          <div className="md:col-span-1 p-6 bg-slate-900/40 border border-blue-900/20 rounded-2xl space-y-6">
            <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-cyan-400" /> Parameter Transaksi
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Currency Pair / Komoditas</label>
                <select 
                  value={symbol} 
                  onChange={(e) => setSymbol(e.target.value)}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
                >
                  <option value="EURUSD">EURUSD (Standard Pip: $10)</option>
                  <option value="GBPUSD">GBPUSD (Standard Pip: $10)</option>
                  <option value="USDJPY">USDJPY (Standard Pip: $9)</option>
                  <option value="XAUUSD">XAUUSD / Emas (Standard Pip: $10)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Balance Akun ($)</label>
                <input 
                  type="number" 
                  value={balance} 
                  onChange={(e) => setBalance(e.target.value)}
                  placeholder="Contoh: 10000"
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Toleransi Resiko (%)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  value={riskPercent} 
                  onChange={(e) => setRiskPercent(e.target.value)}
                  placeholder="Contoh: 1"
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 font-semibold uppercase mb-2">Jarak Stop Loss (Pips)</label>
                <input 
                  type="number" 
                  value={stopLoss} 
                  onChange={(e) => setStopLoss(e.target.value)}
                  placeholder="Contoh: 25"
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Outputs Column */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Lot Size Card */}
            <div className="p-8 bg-slate-900/20 border border-blue-900/30 rounded-3xl relative overflow-hidden flex flex-col justify-between">
              <div className="absolute right-0 top-0 h-40 w-40 bg-cyan-500/5 rounded-full blur-3xl -z-10" />
              <div>
                <span className="text-xs text-cyan-400 font-semibold uppercase tracking-wider">Rekomendasi Volume Lot</span>
                <h3 className="text-6xl md:text-7xl font-extrabold text-slate-50 mt-4 tracking-tight">
                  {formattedLotSize} <span className="text-xl text-slate-500 font-semibold uppercase">Lots</span>
                </h3>
                <p className="text-sm text-slate-400 mt-4 max-w-lg leading-relaxed">
                  Gunakan volume transaksi ini untuk membatasi kerugian Anda maksimal sebesar <span className="text-slate-200 font-bold">${calculatedRiskAmount.toFixed(2)}</span> jika pasar menyentuh Stop Loss Anda.
                </p>
              </div>
            </div>

            {/* Calculations Breakdown */}
            <div className="p-6 bg-slate-900/40 border border-blue-900/20 rounded-2xl space-y-4">
              <h3 className="font-semibold text-slate-100 flex items-center gap-2 text-sm border-b border-blue-900/10 pb-3">
                <Info className="h-4 w-4 text-cyan-400" /> Detail Kalkulasi Matematika
              </h3>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-4 bg-slate-950/40 rounded-xl border border-blue-900/10">
                  <span className="text-xs text-slate-500 block mb-0.5">Toleransi Kerugian Modal</span>
                  <span className="font-semibold text-slate-200">${calculatedRiskAmount.toFixed(2)}</span>
                </div>
                <div className="p-4 bg-slate-950/40 rounded-xl border border-blue-900/10">
                  <span className="text-xs text-slate-500 block mb-0.5">Pip Value per Standard Lot</span>
                  <span className="font-semibold text-slate-200">${pipValue} per pip</span>
                </div>
                <div className="p-4 bg-slate-950/40 rounded-xl border border-blue-900/10">
                  <span className="text-xs text-slate-500 block mb-0.5">Jarak Stop Loss</span>
                  <span className="font-semibold text-slate-200">{stopLossPips} pips</span>
                </div>
                <div className="p-4 bg-slate-950/40 rounded-xl border border-blue-900/10">
                  <span className="text-xs text-slate-500 block mb-0.5">Volume Ideal (Sebelum Pembulatan)</span>
                  <span className="font-semibold text-cyan-400">{suggestedLot.toFixed(4)} Lots</span>
                </div>
              </div>
              
              <div className="p-4 bg-slate-950/20 rounded-xl border border-dashed border-blue-900/20 flex gap-3 text-xs leading-relaxed text-slate-400">
                <HelpCircle className="h-5 w-5 text-cyan-500 shrink-0 mt-0.5" />
                <p>
                  Formula Posisi: Lot Size = (Balance Akun &times; Toleransi Resiko %) / (Stop Loss Pips &times; Pip Value).
                  Volume minimum MetaTrader 5 adalah 0.01 lot. Selalu patuhi toleransi resiko maksimal 1% - 2% dari modal Anda demi kelangsungan modal jangka panjang.
                </p>
              </div>
            </div>
            
          </div>
        </div>
      </main>
    </div>
  );
}
