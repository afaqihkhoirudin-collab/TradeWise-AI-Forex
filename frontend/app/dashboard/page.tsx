'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import LoadingState from '@/components/LoadingState';
import { fetchFromAPI } from '@/lib/api';
import { DUMMY_ACCOUNT } from '@/lib/dummyData';
import { 
  TrendingUp, 
  RefreshCw, 
  Layers, 
  BarChart2, 
  PieChart, 
  Flame, 
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

export default function Dashboard() {
  const [account, setAccount] = useState<any>(null);
  const [positions, setPositions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeframe, setTimeframe] = useState('1H');

  // Simulated chart data for EURUSD 1.08452
  const chartData = [
    { name: '08:00', price: 1.08310 },
    { name: '09:00', price: 1.08350 },
    { name: '10:00', price: 1.08320 },
    { name: '11:00', price: 1.08400 },
    { name: '12:00', price: 1.08380 },
    { name: '13:00', price: 1.08452 },
  ];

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
        { symbol: "EURUSD", type: "BUY", volume: 0.10, price_open: 1.0840, current_price: 1.08452, profit: 52.0 },
        { symbol: "GBPUSD", type: "SELL", volume: 0.05, price_open: 1.2720, current_price: 1.2732, profit: -6.0 },
        { symbol: "AUDUSD", type: "BUY", volume: 0.20, price_open: 0.6650, current_price: 0.6672, profit: 44.0 },
        { symbol: "USDJPY", type: "SELL", volume: 0.08, price_open: 157.40, current_price: 157.12, profit: 21.0 }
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
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header Component */}
        <Header 
          title="Dashboard" 
          actionButton={
            <button 
              onClick={handleRefresh} 
              disabled={refreshing}
              className="px-4 py-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-cyan-400 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
          }
        />

        {/* 6 Column KPI Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {/* Equity */}
          <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Equity</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-sm font-bold text-slate-200">${(account?.equity || 126842.12).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                +1.84%
              </span>
            </div>
          </div>

          {/* Active Positions */}
          <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Active Positions</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-sm font-bold text-slate-200">{positions.length} Positions</span>
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            </div>
          </div>

          {/* Daily PnL */}
          <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Daily PNL</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-sm font-bold text-emerald-400">+${(overallProfit * 20 || 2340.00).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                Profit
              </span>
            </div>
          </div>

          {/* Risk Exposure */}
          <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Risk Exposure</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-sm font-bold text-slate-200">2.4%</span>
              <span className="text-[9px] font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded-full border border-cyan-500/20">
                BALANCED
              </span>
            </div>
          </div>

          {/* Win Rate */}
          <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Win Rate (30D)</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-sm font-bold text-slate-200">68.4%</span>
              <span className="text-[9px] font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded-full border border-cyan-500/20">
                HIGH EDGE
              </span>
            </div>
          </div>

          {/* Total Trades */}
          <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Total Trades</span>
            <div className="flex items-baseline mt-2">
              <span className="text-sm font-bold text-slate-200">1,204</span>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Panel: Chart & Table (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Chart Card */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-bold text-slate-200">EURUSD</h3>
                  <span className="text-xs font-mono text-cyan-400">1.08452</span>
                </div>
                {/* Timeframes and Dropdowns */}
                <div className="flex items-center gap-2">
                  <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-900 text-[10px] font-bold text-slate-400">
                    {['15M', '1H', '4H', '1D'].map((tf) => (
                      <button 
                        key={tf}
                        onClick={() => setTimeframe(tf)}
                        className={`px-2.5 py-1 rounded-md ${timeframe === tf ? 'bg-slate-900 text-cyan-400' : ''}`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                  <button className="px-2.5 py-1 bg-slate-950 border border-slate-900 text-[10px] rounded-lg font-bold text-slate-400 hover:text-slate-200 flex items-center gap-1">
                    Indicators <ChevronDown className="h-3 w-3" />
                  </button>
                  <button className="px-2.5 py-1 bg-slate-950 border border-slate-900 text-[10px] rounded-lg font-bold text-slate-400 hover:text-slate-200 flex items-center gap-1">
                    Templates <ChevronDown className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* simulated candlestick line chart */}
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis dataKey="name" stroke="#475569" fontSize={9} tickLine={false} />
                    <YAxis domain={[1.08300, 1.08500]} stroke="#475569" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b' }} />
                    <Line 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#06b6d4" 
                      strokeWidth={2}
                      dot={{ fill: '#06b6d4', r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Positions Table */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl">
              <h3 className="text-sm font-bold text-slate-200 mb-4">Open Positions</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-900 text-slate-500 font-semibold uppercase tracking-wider pb-3">
                      <th className="py-2.5">Symbol</th>
                      <th className="py-2.5">Type</th>
                      <th className="py-2.5">Lots</th>
                      <th className="py-2.5">Open Price</th>
                      <th className="py-2.5">Current Price</th>
                      <th className="py-2.5 text-right">Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 text-slate-300">
                    {positions.map((pos, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/10 transition-colors">
                        <td className="py-3 font-bold text-slate-100">{pos.symbol}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${pos.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                            {pos.type}
                          </span>
                        </td>
                        <td className="py-3 font-mono">{pos.volume?.toFixed(2) || '0.10'}</td>
                        <td className="py-3 font-mono">{pos.price_open?.toFixed(5) || '1.08400'}</td>
                        <td className="py-3 font-mono">{pos.current_price?.toFixed(5) || '1.08452'}</td>
                        <td className={`py-3 text-right font-mono font-bold ${pos.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {pos.profit >= 0 ? '+' : ''}${pos.profit.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* Right Panel: Sentiment & Strategy (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Sentiment Gauge */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-6">
              <h3 className="text-sm font-bold text-slate-200 tracking-wide">
                Market Sentiment
              </h3>

              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="relative flex items-center justify-center h-32 w-32">
                  {/* Gauge Arc */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="50" fill="none" stroke="#1e293b" strokeWidth="8" />
                    <circle cx="64" cy="64" r="50" fill="none" stroke="#06b6d4" strokeWidth="8" 
                      strokeDasharray={`${2 * Math.PI * 50}`} 
                      strokeDashoffset={`${2 * Math.PI * 50 * (1 - 0.62)}`}
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-2xl font-black text-slate-100">62%</span>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Bullish Bias</p>
                  </div>
                </div>

                <div className="flex justify-between w-full text-[10px] font-bold text-slate-400 pt-2">
                  <span className="text-cyan-400">62% BUYERS</span>
                  <span className="text-rose-400">38% SELLERS</span>
                </div>
              </div>
            </div>

            {/* Breakout Strategy Cards */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold text-slate-200 tracking-wide">
                Trading Insights
              </h3>

              <div className="space-y-3">
                {/* Insights Card 1 */}
                <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl space-y-2">
                  <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">Breakout Strategy</span>
                  <h4 className="text-xs font-bold text-slate-200">EURUSD Bullish Conformation</h4>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Harga berkonsolidasi di atas EMA-50. Peluang buy terkonfirmasi jika menembus area resistance key level 1.08600.
                  </p>
                </div>

                {/* Insights Card 2 */}
                <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl space-y-2">
                  <span className="text-[9px] font-bold text-amber-500 uppercase tracking-wider">Correlation Alert</span>
                  <h4 className="text-xs font-bold text-slate-200">Divergensi Indeks DXY</h4>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Indeks Dolar AS mengalami pelemahan struktur. Perhatikan rilis data NFP sore ini untuk konfirmasi momentum.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
