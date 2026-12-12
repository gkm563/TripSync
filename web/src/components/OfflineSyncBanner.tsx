import { useEffect } from 'react';
import { WifiOff, RefreshCw, CloudUpload, CheckCircle2, X } from 'lucide-react';
import { useSyncQueueStore } from '../store/syncQueueStore';

export function OfflineSyncBanner() {
  const {
    isOnline,
    queue,
    isSyncing,
    lastSyncedCount,
    flushQueue,
    clearSyncedNotice,
    startNetworkMonitor,
  } = useSyncQueueStore();

  useEffect(() => {
    return startNetworkMonitor();
  }, [startNetworkMonitor]);

  const pendingCount = queue.length;
  const shouldShow = !isOnline || pendingCount > 0 || isSyncing || lastSyncedCount > 0;
  if (!shouldShow) return null;

  let toneClasses = 'bg-slate-900/95 border-amber-500/50 text-amber-100';
  let icon = <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />;
  let label =
    pendingCount > 0
      ? `Offline • ${pendingCount} change${pendingCount === 1 ? '' : 's'} saved locally`
      : 'Offline mode • Changes save locally';

  if (isSyncing) {
    toneClasses = 'bg-slate-900/95 border-sky-500/60 text-sky-100';
    icon = <RefreshCw className="w-4 h-4 text-sky-400 animate-spin shrink-0" />;
    label = `Syncing ${pendingCount} offline update${pendingCount === 1 ? '' : 's'}...`;
  } else if (isOnline && pendingCount > 0) {
    toneClasses = 'bg-slate-900/95 border-sky-500/50 text-sky-100';
    icon = <CloudUpload className="w-4 h-4 text-sky-400 shrink-0" />;
    label = `${pendingCount} offline update${pendingCount === 1 ? '' : 's'} queued`;
  } else if (isOnline && pendingCount === 0 && lastSyncedCount > 0) {
    toneClasses = 'bg-emerald-950/95 border-emerald-500/60 text-emerald-100';
    icon = <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
    label = `Synced ${lastSyncedCount} offline update${lastSyncedCount === 1 ? '' : 's'} to cloud`;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-[92vw]">
      <div
        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full border shadow-xl backdrop-blur-md text-xs sm:text-sm font-medium ${toneClasses}`}
      >
        {icon}
        <span className="truncate">{label}</span>

        {isOnline && pendingCount > 0 && !isSyncing && (
          <button
            type="button"
            onClick={() => flushQueue()}
            className="ml-1 px-2.5 py-1 rounded-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
          >
            Sync Now
          </button>
        )}

        {isOnline && pendingCount === 0 && lastSyncedCount > 0 && (
          <button
            type="button"
            onClick={clearSyncedNotice}
            aria-label="Dismiss sync notice"
            className="ml-1 p-0.5 rounded-full hover:bg-white/10 text-emerald-200 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
