import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShieldAlert, 
  TrendingUp, 
  BookOpen, 
  Settings, 
  ShieldCheck,
  User,
  HelpCircle,
  LogOut
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  
  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Market Analyzer', path: '/market-analyzer', icon: TrendingUp },
    { name: 'Risk Calculator', path: '/risk-calculator', icon: ShieldAlert },
    { name: 'Journal', path: '/trading-journal', icon: BookOpen },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#030712] border-r border-slate-900 flex flex-col h-screen sticky top-0">
      {/* Brand Logo Header */}
      <div className="p-6 border-b border-slate-900/60">
        <Link href="/" className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
            <span className="font-bold text-lg tracking-wider text-slate-100">TradeWise AI</span>
          </div>
          <span className="text-[9px] tracking-[0.2em] font-semibold text-slate-500 uppercase pl-8">
            INSTITUTIONAL GRADE
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User & Footer */}
      <div className="p-4 border-t border-slate-900 space-y-3">
        {/* User Card */}
        <div className="flex items-center gap-3 p-3 bg-slate-950 rounded-xl border border-slate-900">
          <div className="h-9 w-9 bg-slate-800 rounded-lg flex items-center justify-center border border-slate-700">
            <User className="h-5 w-5 text-slate-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200">Trader Avatar</h4>
            <span className="text-[10px] text-slate-500">Level 4 Analyst</span>
          </div>
        </div>

        {/* Action Links */}
        <div className="flex flex-col gap-1 text-xs text-slate-500">
          <Link href="/settings" className="flex items-center gap-2 px-3 py-1.5 hover:text-slate-200 transition-colors">
            <HelpCircle className="h-4 w-4" /> Support
          </Link>
          <Link href="/" className="flex items-center gap-2 px-3 py-1.5 hover:text-red-400 transition-colors">
            <LogOut className="h-4 w-4" /> Sign Out
          </Link>
        </div>
      </div>
    </aside>
  );
}

