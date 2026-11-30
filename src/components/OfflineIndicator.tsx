import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [online, setOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#FF9600] text-[#131F24] px-4 py-1.5 text-xs font-extrabold flex items-center justify-center gap-2"
    >
      <WifiOff className="w-3.5 h-3.5" />
      <span>Oflayn rejim: saqlangan darslar va lug‘at ishlamoqda</span>
    </div>
  );
};
