import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = "Menganalisis data market..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <Loader2 className="h-10 w-10 text-cyan-400 animate-spin drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
      <p className="mt-4 text-slate-400 text-sm font-medium animate-pulse">{message}</p>
    </div>
  );
}
