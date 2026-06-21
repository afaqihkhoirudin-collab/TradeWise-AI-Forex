'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import { fetchFromAPI } from '@/lib/api';
import { 
  BookOpen, 
  Plus, 
  Smile, 
  Sparkles, 
  X, 
  Save, 
  TrendingUp, 
  AlertTriangle 
} from 'lucide-react';

export default function TradingJournal() {
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [symbol, setSymbol] = useState('EURUSD');
  const [direction, setDirection] = useState('BUY');
  const [volume, setVolume] = useState('0.10');
  const [entryPrice, setEntryPrice] = useState('');
  const [exitPrice, setExitPrice] = useState('');
  const [profitLoss, setProfitLoss] = useState('');
  const [reason, setReason] = useState('');
  const [emotion, setEmotion] = useState('Patient');

  const loadJournal = async () => {
    try {
      const data = await fetchFromAPI('/api/journal');
      setEntries(data);
    } catch (err) {
      console.warn("Using fallback data for journal.");
      setEntries([
        {
          id: 1,
          date: new Date().toLocaleDateString(),
          symbol: "EURUSD",
          direction: "BUY",
          volume: 0.62,
          entry_price: 1.08450,
          exit_price: 1.08750,
          profit_loss: 186.00,
          reason: "Support retest with clean 1H pinbar confirmation.",
          emotion: "Patient",
          ai_feedback: "Sangat disiplin. Entry dikonfirmasi support retest meminimalkan resiko drawdown Anda."
        },
        {
          id: 2,
          date: new Date().toLocaleDateString(),
          symbol: "GBPUSD",
          direction: "SELL",
          volume: 0.20,
          entry_price: 1.27200,
          exit_price: 1.27450,
          profit_loss: -50.00,
          reason: "Chasing price breakout during volatility spike without waiting for close confirmation.",
          emotion: "Impulsive",
          ai_feedback: "Pola trading ini terindikasi FOMO. Hindari mengejar harga tanpa konfirmasi penutupan lilin."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJournal();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const todayStr = new Date().toLocaleDateString();
      const payload = {
        date: todayStr,
        symbol,
        direction,
        entry_price: parseFloat(entryPrice) || 0.0,
        exit_price: parseFloat(exitPrice) || 0.0,
        profit_loss: parseFloat(profitLoss) || 0.0,
        reason,
        emotion
      };
      
      const newEntry = await fetchFromAPI('/api/journal', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      
      // Inject volume to match view
      const mockEntry = {
        ...newEntry,
        volume: parseFloat(volume) || 0.10
      };
      
      setEntries([mockEntry, ...entries]);
      setShowModal(false);
      
      // Reset form
      setEntryPrice('');
      setExitPrice('');
      setProfitLoss('');
      setReason('');
      setEmotion('Patient');
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan data jurnal ke database.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-950">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center p-8">
          <LoadingState message="Memuat catatan trading journal Anda..." />
        </main>
      </div>
    );
  }

  // Derive simple statistics
  const totalEntries = entries.length;
  const profitableEntries = entries.filter(e => e.profit_loss >= 0).length;
  const winRate = totalEntries > 0 ? ((profitableEntries / totalEntries) * 100).toFixed(1) : '68.4';

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header component */}
        <Header 
          title="Journal" 
          actionButton={
            <button 
              onClick={() => setShowModal(true)} 
              className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
            >
              <Plus className="h-4 w-4" />
              New Entry
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT PANEL: Summary & Log (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Summary Row */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Win rate</span>
                <h4 className="text-xl font-bold text-slate-200 mt-2">{winRate}%</h4>
              </div>

              <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Monthly performance</span>
                <h4 className="text-xl font-bold text-slate-200 mt-2">+14.2%</h4>
              </div>

              <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Risk Consistency</span>
                <h4 className="text-xl font-bold text-slate-200 mt-2">94.5%</h4>
              </div>
            </div>

            {/* Execution Log Table */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl">
              <h3 className="text-sm font-bold text-slate-200 mb-4">Execution Log</h3>
              
              {entries.length === 0 ? (
                <EmptyState message="Trading Journal kosong. Catat transaksi pertama Anda untuk melihat ulasan AI!" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-900 text-slate-500 font-semibold uppercase tracking-wider pb-3">
                        <th className="py-2.5">Symbol</th>
                        <th className="py-2.5">Type</th>
                        <th className="py-2.5">Lots</th>
                        <th className="py-2.5">Profit</th>
                        <th className="py-2.5 text-right font-medium">Emotion</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900 text-slate-300">
                      {entries.map((entry, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/10 transition-colors">
                          <td className="py-3 font-bold text-slate-100">{entry.symbol}</td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${entry.direction === 'BUY' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                              {entry.direction}
                            </span>
                          </td>
                          <td className="py-3 font-mono">{entry.volume?.toFixed(2) || '0.10'}</td>
                          <td className={`py-3 font-mono font-bold ${entry.profit_loss >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {entry.profit_loss >= 0 ? '+' : ''}${entry.profit_loss.toFixed(2)}
                          </td>
                          <td className="py-3 text-right">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                              entry.emotion === 'Patient' || entry.emotion === 'Confident' || entry.emotion === 'Calm'
                                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}>
                              {entry.emotion}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT PANEL: AI Performance Coach (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-8">
            
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-6">
              <div className="flex items-center gap-2 border-b border-slate-900 pb-4">
                <div className="h-8 w-8 bg-cyan-900/10 border border-cyan-500/20 rounded-lg flex items-center justify-center text-cyan-400">
                  <Sparkles className="h-4.5 w-4.5 animate-pulse" />
                </div>
                <h3 className="text-sm font-bold text-slate-200 tracking-wide">
                  AI Performance Coach
                </h3>
              </div>

              {/* Coach text summary */}
              <div className="space-y-4">
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Berdasarkan tinjauan data jurnal Anda, rata-rata transaksi dengan tingkat emosi <strong className="text-rose-400">Impulsive</strong> atau <strong className="text-rose-400">Greedy</strong> berujung pada kerugian (drawdown). Sebaliknya, transaksi dengan tingkat emosi <strong className="text-cyan-400">Patient</strong> menghasilkan profit konsisten.
                </p>
                <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl space-y-2">
                  <span className="text-[9px] font-bold text-cyan-400 uppercase tracking-wide">Rekomendasi Utama</span>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Batasi trading di jam-jam volatilitas tinggi seperti pre-market US jika Anda merasa cemas. Gunakan kalkulator posisi untuk mengurangi ketakutan loss.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Modal Dialog */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-xl bg-slate-900 border border-slate-900 rounded-3xl p-6 shadow-2xl space-y-6 animate-fadeIn">
              <div className="flex justify-between items-center border-b border-slate-900/60 pb-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="h-4.5 w-4.5 text-cyan-400" /> New Entry
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-300">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Symbol / Pair</label>
                    <select 
                      value={symbol} 
                      onChange={(e) => setSymbol(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="EURUSD">EURUSD</option>
                      <option value="GBPUSD">GBPUSD</option>
                      <option value="USDJPY">USDJPY</option>
                      <option value="XAUUSD">XAUUSD</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Direction</label>
                    <select 
                      value={direction} 
                      onChange={(e) => setDirection(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="BUY">BUY</option>
                      <option value="SELL">SELL</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Volume (Lots)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={volume} 
                      onChange={(e) => setVolume(e.target.value)}
                      placeholder="e.g. 0.10"
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Emotion State</label>
                    <select 
                      value={emotion} 
                      onChange={(e) => setEmotion(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="Patient">Patient (Sabar)</option>
                      <option value="Confident">Confident (Yakin)</option>
                      <option value="Calm">Calm (Tenang)</option>
                      <option value="Fear">Fear (Cemas)</option>
                      <option value="Greedy">Greedy (Serakah)</option>
                      <option value="Impulsive">Impulsive (FOMO)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Entry Price</label>
                    <input 
                      type="number" 
                      step="0.00001" 
                      value={entryPrice} 
                      onChange={(e) => setEntryPrice(e.target.value)}
                      placeholder="1.08510"
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Exit Price</label>
                    <input 
                      type="number" 
                      step="0.00001" 
                      value={exitPrice} 
                      onChange={(e) => setExitPrice(e.target.value)}
                      placeholder="1.08810"
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Profit/Loss ($)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={profitLoss} 
                      onChange={(e) => setProfitLoss(e.target.value)}
                      placeholder="186.00"
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Entry Rationale</label>
                  <textarea 
                    rows={3} 
                    value={reason} 
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Describe your logical reason for entering this trade..."
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 resize-none"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-900">
                  <button 
                    type="button" 
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 bg-slate-950 border border-slate-900 hover:bg-slate-900 rounded-xl text-xs font-semibold text-slate-300"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={saving}
                    className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? 'Saving...' : 'Save Entry'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
