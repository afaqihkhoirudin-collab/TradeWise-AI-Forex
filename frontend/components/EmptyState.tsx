import React from 'react';
import { FolderOpen } from 'lucide-react';

export default function EmptyState({ message = "Belum ada data tersedia." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-slate-800 rounded-xl bg-slate-900/30">
      <FolderOpen className="h-12 w-12 text-slate-600" />
      <p className="mt-4 text-slate-400 text-sm font-medium text-center">{message}</p>
    </div>
  );
}
