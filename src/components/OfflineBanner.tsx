import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw, CheckCircle2, CloudUpload } from 'lucide-react';
import { offlineSyncService, SyncState } from '../services/offlineSyncService';

interface OfflineBannerProps {
  isSimulatedOffline: boolean;
  onToggleSimulatedOffline: () => void;
}

/**
 * Live connectivity + IndexedDB sync-queue status bar.
 * Reflects real navigator.onLine state, the simulated-offline toggle, and
 * the number of items waiting in StudyPilotDB.
 */
export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  isSimulatedOffline,
  onToggleSimulatedOffline,
}) => {
  const [sync, setSync] = useState<SyncState>(() => offlineSyncService.getState());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => offlineSyncService.subscribe(setSync), []);

  // Keep the service in step with the app-level simulation toggle.
  useEffect(() => {
    offlineSyncService.setSimulatedOffline(isSimulatedOffline);
  }, [isSimulatedOffline]);

  // Show a transient toast whenever a flush completes.
  useEffect(() => {
    if (!sync.lastSyncMessage || !sync.lastSyncedAt) return;
    setToast(sync.lastSyncMessage);
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [sync.lastSyncedAt, sync.lastSyncMessage]);

  const pendingLabel = `${sync.pendingCount} item${sync.pendingCount === 1 ? '' : 's'} pending sync`;

  return (
    <div className="print:hidden">
      {!sync.isOnline && (
        <aside
          aria-label="Offline Mode Status"
          className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold shadow-md flex items-center justify-between gap-3 animate-fade-in"
        >
          <div className="flex items-center gap-2 max-w-5xl mx-auto">
            <WifiOff className="w-4 h-4 shrink-0 animate-pulse text-slate-950" />
            <span>
              <strong>Offline Mode{sync.pendingCount > 0 ? ` – ${pendingLabel}` : ''}.</strong>{' '}
              Quiz attempts and exam submissions are saved to this device (StudyPilotDB) and will sync when you reconnect.
              {isSimulatedOffline && ' (Simulated offline)'}
            </span>
          </div>

          {isSimulatedOffline && (
            <button
              onClick={onToggleSimulatedOffline}
              className="px-2.5 py-1 rounded-lg bg-slate-950 text-white text-[10px] font-black uppercase hover:bg-slate-900 shrink-0"
            >
              Go Online
            </button>
          )}
        </aside>
      )}

      {sync.isOnline && sync.isSyncing && (
        <div className="bg-blue-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>Syncing {pendingLabel}…</span>
        </div>
      )}

      {sync.isOnline && !sync.isSyncing && sync.pendingCount > 0 && (
        <div className="bg-rose-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-center gap-3">
          <CloudUpload className="w-4 h-4" />
          <span>{pendingLabel} (last attempt failed).</span>
          <button
            onClick={() => void offlineSyncService.flush()}
            className="px-2 py-0.5 rounded bg-white/20 hover:bg-white/30 text-[10px] uppercase font-black"
          >
            Retry now
          </button>
        </div>
      )}

      {toast && sync.isOnline && !sync.isSyncing && (
        <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-bold shadow-md flex items-center justify-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
