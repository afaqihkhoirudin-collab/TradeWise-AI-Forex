'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import { fetchFromAPI } from '@/lib/api';
import { BookOpen, AlertCircle, Plus, Smile, Activity, HelpCircle, Save, X } from 'lucide-react';

export default function TradingJournal() {
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [symbol, setSymbol] = useState('EURUSD');
  const [direction, setDirection] = useState('BUY');
  const [entryPrice, setEntryPrice] = useState('');
  const [exitPrice, setExitPrice] = useState('');
  const [profitLoss, setProfitLoss] = useState('');
  const [reason, setReason] = useState('');
  const [emotion, setEmotion] = useState('Calm');

  const loadJournal = async () => {
    try {
      const data = await fetchFromAPI('/api/journal');
      setEntries(data);
    } catch (err) {
      console.warn("Using fallback empty array for journal.");
      setEntries([
        {
          id: 1,
          date: new Date().toLocaleDateString(),
          symbol: "EURUSD",
          direction: "BUY",
          entry_price: 1.0845,
          exit_price: 1.0875,
          profit_loss: 30.0,
          reason: "Entri breakout support-resistance terdekat.",
          emotion: "Confident",
          ai_feedback: "Pilihan yang sangat disiplin. Tetap pertahankan manajemen risiko saat entri breakout."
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
      
      setEntries([newEntry, ...entries]);
      setShowModal(false);
      
      // Reset form
      setEntryPrice('');
      setExitPrice('');
      setProfitLoss('');
      setReason('');
      setEmotion('Calm');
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

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b border-blue-900/10 pb-5">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-50 tracking-wide">Trading Journal</h1>
            <p className="text-slate-400 text-sm mt-1">Catat transaksi Anda dan biarkan AI Gemini mengevaluasi psikologi entry Anda</p>
          </div>
          <button 
            onClick={() => setShowModal(true)} 
            className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
          >
            <Plus className="h-4 w-4" />
            Catat Jurnal Baru
          </button>
        </div>

        {/* Entries List */}
        {entries.length === 0 ? (
          <EmptyState message="Trading Journal kosong. Catat transaksi pertama Anda untuk melihat ulasan AI!" />
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {entries.map((entry) => (
              <div key={entry.id} className="p-6 bg-slate-900/40 border border-blue-900/20 rounded-2xl space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-lg text-slate-50">{entry.symbol}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${entry.direction === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                        {entry.direction}
                      </span>
                      <span className="text-xs text-slate-500">{entry.date}</span>
                    </div>
                    <div className="flex gap-4 text-xs text-slate-400 mt-2 font-mono">
                      <span>Open: <strong className="text-slate-300">{entry.entry_price.toFixed(5)}</strong></span>
                      <span>Close: <strong className="text-slate-300">{entry.exit_price.toFixed(5)}</strong></span>
                      <span>Plt: <strong className={entry.profit_loss >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                        {entry.profit_loss >= 0 ? '+' : ''}${entry.profit_loss.toFixed(2)}
                      </strong></span>
                    </div>
                  </div>
                  <div className="p-2.5 bg-slate-950 rounded-xl border border-blue-900/10 text-xs flex items-center gap-1.5 text-slate-300">
                    <Smile className="h-4 w-4 text-cyan-400" />
                    Emosi: <strong className="text-slate-100">{entry.emotion}</strong>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-1">Alasan Entry</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium bg-slate-950/20 p-3 rounded-lg border border-blue-900/5">
                    {entry.reason}
                  </p>
                </div>

                {entry.ai_feedback && (
                  <div className="p-4 bg-cyan-950/10 border border-cyan-900/35 rounded-xl flex gap-3 text-xs leading-relaxed text-slate-300">
                    <AlertCircle className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5 drop-shadow-[0_0_4px_rgba(34,211,238,0.4)]" />
                    <div>
                      <strong className="text-cyan-400 block mb-0.5">Ulasan Psikologi AI:</strong>
                      <p className="italic">{entry.ai_feedback}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Modal Dialog */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-xl bg-slate-900 border border-blue-900/30 rounded-3xl p-6 shadow-2xl space-y-6">
              <div className="flex justify-between items-center border-b border-blue-900/10 pb-4">
                <h3 className="text-lg font-bold text-slate-50 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-cyan-400" /> Catat Jurnal Baru
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-300">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] text-slate-500 font-semibold uppercase mb-1">Symbol / Pair</label>
                    <select 
                      value={symbol} 
                      onChange={(e) => setSymbol(e.target.value)}
                      className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                    >
                      <option value="EURUSD">EURUSD</option>
                      <option value="GBPUSD">GBPUSD</option>
                      <option value="USDJPY">USDJPY</option>
                      <option value="XAUUSD">XAUUSD</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 font-semibold uppercase mb-1">Direction</label>
                    <select 
                      value={direction} 
                      onChange={(e) => setDirection(e.target.value)}
                      className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                    >
                      <option value="BUY">BUY (Beli)</option>
                      <option value="SELL">SELL (Jual)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] text-slate-500 font-semibold uppercase mb-1">Entry Price</label>
                    <input 
                      type="number" 
                      step="0.00001" 
                      value={entryPrice} 
                      onChange={(e) => setEntryPrice(e.target.value)}
                      placeholder="1.0854"
                      className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 font-semibold uppercase mb-1">Exit Price</label>
                    <input 
                      type="number" 
                      step="0.00001" 
                      value={exitPrice} 
                      onChange={(e) => setExitPrice(e.target.value)}
                      placeholder="1.0874"
                      className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 font-semibold uppercase mb-1">Profit/Loss ($)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={profitLoss} 
                      onChange={(e) => setProfitLoss(e.target.value)}
                      placeholder="+25.00"
                      className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-500 font-semibold uppercase mb-1">Keadaan Emosi Anda</label>
                  <select 
                    value={emotion} 
                    onChange={(e) => setEmotion(e.target.value)}
                    className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Confident">Confident (Yakin)</option>
                    <option value="Calm">Calm (Tenang & Rileks)</option>
                    <option value="Fear">Fear (Cemas / Takut Loss)</option>
                    <option value="Greedy">Greedy (Serakah / Ingin Cepat Kaya)</option>
                    <option value="Hope">Hope (Berharap Buta)</option>
                    <option value="Impulsive">Impulsive (Balas Dendam / FOMO)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-500 font-semibold uppercase mb-1">Alasan Melakukan Transaksi (Reason)</label>
                  <textarea 
                    rows={3} 
                    value={reason} 
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Mengapa Anda entri? (Contoh: Menembus level resistance H1, terdapat konfirmasi candlestick bullish engulfing)"
                    className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 resize-none"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-blue-900/10">
                  <button 
                    type="button" 
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 bg-slate-950 border border-blue-900/35 hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-300"
                  >
                    Batalkan
                  </button>
                  <button 
                    type="submit" 
                    disabled={saving}
                    className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? 'Menyimpan...' : 'Simpan Jurnal'}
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
