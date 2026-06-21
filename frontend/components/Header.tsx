'use client';

import React, { useEffect, useState } from 'react';
import { fetchFromAPI } from '@/lib/api';
import { DUMMY_ACCOUNT } from '@/lib/dummyData';
import { Bell, Wallet, Activity } from 'lucide-react';

interface HeaderProps {
  title: string;
  actionButton?: React.ReactNode;
}

export default function Header({ title, actionButton }: HeaderProps) {
  const [balance, setBalance] = useState<number>(124502.00);
  const [connected, setConnected] = useState<boolean>(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await fetchFromAPI('/api/mt5/status');
        setBalance(data.balance || 124502.00);
        setConnected(data.connected);
      } catch (err) {
        // Use default mockup state
        setBalance(124502.00);
        setConnected(true);
      }
    };
    fetchStats();
  }, []);

  return (
    <header className="flex justify-between items-center mb-8 border-b border-slate-900 pb-5 pt-2">
      {/* Page Title & Balance Pill */}
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-100 tracking-wide">{title}</h1>
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-900/60 border border-slate-800 rounded-full text-xs font-semibold text-slate-300">
          <Wallet className="h-3.5 w-3.5 text-cyan-400" />
          <span>Balance: <strong className="text-slate-100">${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong></span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Connection Status */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/40 border border-slate-900 rounded-xl text-xs">
          <span className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          <span className="text-slate-400 text-[11px] font-medium tracking-wide uppercase">
            {connected ? 'Live Terminal' : 'Offline Mode'}
          </span>
        </div>

        {/* Notifications */}
        <button className="p-2 bg-slate-900 border border-slate-900 rounded-xl hover:border-slate-800 transition-all text-slate-400 hover:text-slate-200 relative">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-cyan-400 rounded-full" />
        </button>

        {/* Dynamic Action Button */}
        {actionButton}
      </div>
    </header>
  );
}
