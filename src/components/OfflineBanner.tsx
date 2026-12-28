import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="no-print fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md border border-[#7A4F01]/20 bg-[#FDF4D8] px-3.5 py-2 text-xs font-semibold text-[#7A4F01] shadow-md"
      role="status"
      aria-live="polite"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Mode offline · Perubahan tetap tersimpan di perangkat Anda</span>
    </div>
  );
};
