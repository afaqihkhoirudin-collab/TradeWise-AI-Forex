import React from 'react';
import '../styles/globals.css';

export const metadata = {
  title: 'TradeWise AI - Smart Forex Risk Management',
  description: 'AI Forex Market Analyzer with automated Risk Score calculations.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-slate-950 text-slate-100 min-h-screen">
        {children}
      </body>
    </html>
  );
}
