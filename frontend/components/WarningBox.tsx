import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function WarningBox({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 p-4 bg-red-950/20 border border-red-900/50 rounded-xl text-red-400 text-sm">
      <AlertTriangle className="h-5 w-5 shrink-0 text-red-500 drop-shadow-[0_0_4px_rgba(239,68,68,0.5)]" />
      <div>
        <span className="font-semibold block mb-0.5">⚠️ Deteksi Risiko FOMO:</span>
        <p className="text-slate-300">{text}</p>
      </div>
    </div>
  );
}
