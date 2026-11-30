import React from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { canInstall, isInstalled, promptInstall } = usePWAInstall();

  if (isInstalled || !canInstall) return null;

  return (
    <button
      onClick={() => promptInstall()}
      className={`inline-flex items-center gap-2 rounded-2xl bg-[#22C55E] text-white font-extrabold border-2 border-[#16A34A] border-b-4 active:translate-y-[2px] active:border-b-2 transition cursor-pointer ${
        compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
      }`}
    >
      <Download className="w-4 h-4" />
      <span>{compact ? "O'rnatish" : "Ilovani qurilmaga o'rnatish"}</span>
    </button>
  );
};
