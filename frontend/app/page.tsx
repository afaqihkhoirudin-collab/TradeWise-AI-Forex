import React from 'react';
import Link from 'next/link';
import { ShieldCheck, TrendingUp, ShieldAlert, BookOpen, Cpu, Settings, ChevronRight } from 'lucide-react';

export default function LandingPage() {
  const features = [
    { title: 'AI Market Summary', desc: 'Analisis kondisi trend market secara objektif.', icon: Cpu },
    { title: 'Risk Score Engine', desc: 'Menghitung tingkat bahaya entri antara skor 0 - 100.', icon: ShieldAlert },
    { title: 'Lot Size Calculator', desc: 'Kalkulasi volume lot aman berdasarkan toleransi modal Anda.', icon: TrendingUp },
    { title: 'Anti-FOMO Warning', desc: 'Deteksi otomatis pergerakan impulsif yang menjebak trader.', icon: ShieldCheck },
    { title: 'Trading Journal AI', desc: 'Umpan balik psikologi otomatis untuk mereview performa.', icon: BookOpen },
    { title: 'MT5 Integration', desc: 'Koneksi real-time untuk mengambil data akun & posisi.', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex justify-between items-center border-b border-blue-900/20">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
          <span className="font-bold text-xl tracking-wider">TRADE<span className="text-cyan-400">WISE</span> AI</span>
        </div>
        <Link href="/dashboard" className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-semibold rounded-lg text-sm transition-all drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]">
          Masuk Dashboard
        </Link>
      </header>

      <main className="max-w-7xl mx-auto w-full px-6 py-16 flex-1 flex flex-col items-center text-center justify-center">
        <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-50 via-slate-100 to-cyan-400 leading-tight">
          AI Forex Analyzer for Smarter Risk Management
        </h1>
        <p className="mt-6 max-w-3xl text-slate-400 text-lg md:text-xl leading-relaxed">
          Analisis tren, indikator teknikal, volatilitas, support-resistance, dan risiko trading forex dengan bantuan AI. Hindari FOMO dan hitung posisi lot aman dengan instan.
        </p>
        
        <div className="mt-10 flex gap-4">
          <Link href="/market-analyzer" className="px-8 py-4 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl flex items-center gap-2 transition-all drop-shadow-[0_0_12px_rgba(6,182,212,0.5)]">
            Start Analysis <ChevronRight className="h-5 w-5" />
          </Link>
          <Link href="/dashboard" className="px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold rounded-xl transition-all">
            View Demo
          </Link>
        </div>

        <section className="mt-24 w-full">
          <h2 className="text-2xl md:text-3xl font-bold mb-12">Fitur Unggulan Platform</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="p-6 bg-slate-900/50 border border-blue-900/20 rounded-2xl text-left hover:border-cyan-500/50 transition-all hover:translate-y-[-4px]">
                  <div className="h-12 w-12 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-400 mb-4 border border-cyan-500/20">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2 text-slate-100">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-24 py-12 px-8 border border-blue-900/30 bg-cyan-950/10 rounded-3xl max-w-4xl w-full">
          <h2 className="text-2xl font-bold mb-4">Cara Kerja Platform</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-sm mt-8">
            <div><div className="font-bold text-cyan-400 text-lg mb-1">1</div>Connect MT5</div>
            <div className="text-slate-600 hidden md:block">→</div>
            <div><div className="font-bold text-cyan-400 text-lg mb-1">2</div>Fetch Data</div>
            <div className="text-slate-600 hidden md:block">→</div>
            <div><div className="font-bold text-cyan-400 text-lg mb-1">3</div>Analyze</div>
            <div className="text-slate-600 hidden md:block">→</div>
            <div><div className="font-bold text-cyan-400 text-lg mb-1">4</div>AI Summary</div>
            <div className="text-slate-600 hidden md:block">→</div>
            <div><div className="font-bold text-cyan-400 text-lg mb-1">5</div>Manage Risk</div>
          </div>
        </section>
      </main>

      <footer className="w-full bg-slate-950 py-10 px-6 border-t border-slate-900">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <p className="text-xs text-red-400 font-semibold tracking-wide uppercase">Disclaimer Penting</p>
          <p className="text-xs text-slate-500 max-w-4xl mx-auto leading-relaxed">
            Platform ini hanya untuk tujuan edukasi dan analisis risiko. Informasi yang disajikan bukan merupakan nasihat finansial atau investasi. Trading forex membawa tingkat risiko yang sangat tinggi, termasuk risiko kehilangan seluruh modal Anda. TradeWise AI tidak menjamin keuntungan atau menjamin akurasi sinyal market. Pengguna bertanggung jawab penuh atas segala keputusan transaksi masing-masing.
          </p>
          <p className="text-xs text-slate-600 mt-4">&copy; 2026 TradeWise AI. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}
