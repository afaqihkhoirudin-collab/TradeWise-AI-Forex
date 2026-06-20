import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShieldAlert, TrendingUp, BookOpen, Settings, ShieldCheck } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  
  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Market Analyzer', path: '/market-analyzer', icon: TrendingUp },
    { name: 'Risk Calculator', path: '/risk-calculator', icon: ShieldAlert },
    { name: 'Trading Journal', path: '/trading-journal', icon: BookOpen },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-blue-900/50 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-blue-900/50">
        <Link href="/" className="flex items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
          <span className="font-bold text-xl tracking-wider text-slate-50">TRADE<span className="text-cyan-400">WISE</span> AI</span>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-cyan-500/10 text-cyan-400 border-l-4 border-cyan-400' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-blue-900/50 text-[10px] text-slate-500 text-center leading-relaxed">
        Analisis edukatif & manajemen risiko. Bukan penasihat keuangan.
      </div>
    </aside>
  );
}
