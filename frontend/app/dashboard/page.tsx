'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import LoadingState from '@/components/LoadingState';
import { fetchFromAPI } from '@/lib/api';
import { DUMMY_ACCOUNT } from '@/lib/dummyData';
import { Wallet, Shield, Activity, RefreshCw, Layers } from 'lucide-react';

export default function Dashboard() {
  const [account, setAccount] = useState<any>(null);
  const [positions, setPositions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const accountData = await fetchFromAPI('/api/mt5/status');
      setAccount(accountData);
      
      const positionsData = await fetchFromAPI('/api/mt5/positions');
      setPositions(positionsData);
    } catch (err) {
      console.warn("Using offline fallback data for dashboard.");
      setAccount(DUMMY_ACCOUNT);
      setPositions([
        {
          symbol: "EURUSD",
          type: "BUY",
          volume: 0.10,
          price_open: 1.0840,
          current_price: 1.0870,
          profit: 30.0,
          stop_loss: 1.0800,
          take_profit: 1.0920
        },
        {
          symbol: "GBPUSD",
          type: "SELL",
          volume: 0.05,
          price_open: 1.2720,
          current_price: 1.2732,
          profit: -6.0,
          stop_loss: 1.2760,
          take_profit: 1.2650
        }
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-950">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center p-8">
          <LoadingState message="Memuat ringkasan portofolio Anda..." />
        </main>
      </div>
    );
  }

  const overallProfit = positions.reduce((acc, pos) => acc + pos.profit, 0);

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b border-blue-900/10 pb-5">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-50 tracking-wide">Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Status koneksi MetaTrader 5 dan detail transaksi Anda</p>
          </div>
          <button 
            onClick={handleRefresh} 
            disabled={refreshing}
            className="px-4 py-2 bg-slate-900 border border-blue-900/30 hover:bg-slate-800 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all"
          >
            <RefreshCw className={`h-4 w-4 text-cyan-400 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>

        {/* Status Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="p-5 bg-slate-900/40 border border-blue-900/20 rounded-2xl flex items-center gap-4">
            <div className="h-12 w-12 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
              <Wallet className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 font-medium">Balance Akun</span>
              <p className="text-xl font-bold text-slate-100 mt-0.5">${account?.balance?.toFixed(2)}</p>
            </div>
          </div>
          
          <div className="p-5 bg-slate-900/40 border border-blue-900/20 rounded-2xl flex items-center gap-4">
            <div className="h-12 w-12 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex items-center justify-center text-cyan-400">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 font-medium">Equity Portofolio</span>
              <p className="text-xl font-bold text-slate-100 mt-0.5">${account?.equity?.toFixed(2)}</p>
            </div>
          </div>

          <div className="p-5 bg-slate-900/40 border border-blue-900/20 rounded-2xl flex items-center gap-4">
            <div className="h-12 w-12 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 font-medium">Profit Berjalan</span>
              <p className={`text-xl font-bold mt-0.5 ${overallProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {overallProfit >= 0 ? '+' : ''}${overallProfit.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="p-5 bg-slate-900/40 border border-blue-900/20 rounded-2xl flex items-center gap-4">
            <div className="h-12 w-12 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center text-blue-400">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 font-medium">Koneksi MT5</span>
              <p className={`text-xs font-semibold px-2 py-0.5 rounded-full inline-block mt-1 ${account?.connected ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                {account?.connected ? 'Terhubung (Live)' : 'Terputus (Offline)'}
              </p>
            </div>
          </div>
        </div>

        {/* Positions Table */}
        <div className="bg-slate-900/30 border border-blue-900/20 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">Daftar Transaksi Terbuka ({positions.length})</h2>
          
          {positions.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              Tidak ada posisi transaksi aktif berjalan saat ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-blue-900/25 text-slate-500 font-medium">
                    <th className="py-3">Pair</th>
                    <th className="py-3">Tipe</th>
                    <th className="py-3">Lot</th>
                    <th className="py-3">Harga Open</th>
                    <th className="py-3">Harga Saat Ini</th>
                    <th className="py-3">Stop Loss</th>
                    <th className="py-3">Take Profit</th>
                    <th className="py-3 text-right">P/L (USD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-900/10 text-slate-300">
                  {positions.map((pos, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/10 transition-colors">
                      <td className="py-4 font-semibold text-slate-100">{pos.symbol}</td>
                      <td className="py-4">
                        <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${pos.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                          {pos.type}
                        </span>
                      </td>
                      <td className="py-4 font-mono">{pos.volume.toFixed(2)}</td>
                      <td className="py-4 font-mono">{pos.price_open.toFixed(5)}</td>
                      <td className="py-4 font-mono">{pos.current_price.toFixed(5)}</td>
                      <td className="py-4 font-mono text-red-400/80">{pos.stop_loss ? pos.stop_loss.toFixed(5) : '-'}</td>
                      <td className="py-4 font-mono text-emerald-400/80">{pos.take_profit ? pos.take_profit.toFixed(5) : '-'}</td>
                      <td className={`py-4 text-right font-mono font-semibold ${pos.profit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {pos.profit >= 0 ? '+' : ''}${pos.profit.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
