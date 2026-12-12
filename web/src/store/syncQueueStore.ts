import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { USE_FIREBASE, db } from '../firebase/config';
import type {
  PendingSyncOperation,
  PendingSyncOperationInput,
} from '../utils/offlineSync';
import {
  coalesceQueueOperation,
  isOfflineNetworkError,
  replaySyncOperation,
  withWriteTimeout,
} from '../utils/offlineSync';

interface SyncQueueState {
  isOnline: boolean;
  queue: PendingSyncOperation[];
  isSyncing: boolean;
  lastSyncedAt: string | null;
  lastSyncedCount: number;
  lastError: string | null;

  setOnline: (online: boolean) => void;
  enqueue: (op: PendingSyncOperationInput) => string;
  executeOrQueue: (
    op: PendingSyncOperationInput,
    directWriteFn: () => Promise<void>
  ) => Promise<'synced' | 'queued'>;
  flushQueue: (onSyncedCallback?: () => Promise<void>) => Promise<number>;
  clearSyncedNotice: () => void;
  startNetworkMonitor: (onSyncedCallback?: () => Promise<void>) => () => void;
}

let inFlightFlush: Promise<number> | null = null;
let syncedNoticeTimer: ReturnType<typeof setTimeout> | null = null;

export const useSyncQueueStore = create<SyncQueueState>()(
  persist(
    (set, get) => ({
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      queue: [],
      isSyncing: false,
      lastSyncedAt: null,
      lastSyncedCount: 0,
      lastError: null,

      setOnline: (online) => set({ isOnline: online }),

      clearSyncedNotice: () => set({ lastSyncedCount: 0 }),

      enqueue: (opInput) => {
        const id = `sync_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const newOp = {
          ...opInput,
          id,
          queuedAt: new Date().toISOString(),
        } as PendingSyncOperation;

        set((state) => ({
          queue: coalesceQueueOperation(state.queue, newOp),
        }));
        return id;
      },

      executeOrQueue: async (opInput, directWriteFn) => {
        if (!USE_FIREBASE || !db) {
          return 'synced';
        }
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          set({ isOnline: false });
          get().enqueue(opInput);
          return 'queued';
        }

        try {
          await withWriteTimeout(directWriteFn(), 6500);
          return 'synced';
        } catch (err: any) {
          if (isOfflineNetworkError(err)) {
            set({ isOnline: false });
            get().enqueue(opInput);
            return 'queued';
          }
          throw err;
        }
      },

      flushQueue: async (onSyncedCallback) => {
        if (!USE_FIREBASE || !db) return 0;
        if (get().queue.length === 0) return 0;
        if (inFlightFlush) return inFlightFlush;

        inFlightFlush = (async () => {
          set({ isSyncing: true, lastError: null });
          let syncedCount = 0;

          try {
            while (get().queue.length > 0) {
              const currentOp = get().queue[0];
              try {
                await withWriteTimeout(replaySyncOperation(db, currentOp), 8000);
                set((state) => ({
                  queue: state.queue.filter((item) => item.id !== currentOp.id),
                }));
                syncedCount += 1;
              } catch (err: any) {
                if (isOfflineNetworkError(err)) {
                  set({ isOnline: false });
                  break;
                }
                console.warn('Dropping stale queued sync operation:', currentOp.type, err?.message);
                set((state) => ({
                  queue: state.queue.filter((item) => item.id !== currentOp.id),
                  lastError: err?.message || null,
                }));
              }
            }

            if (syncedCount > 0) {
              set({
                lastSyncedAt: new Date().toISOString(),
                lastSyncedCount: syncedCount,
              });
              if (syncedNoticeTimer) clearTimeout(syncedNoticeTimer);
              syncedNoticeTimer = setTimeout(() => {
                set({ lastSyncedCount: 0 });
              }, 4000);

              if (onSyncedCallback) {
                await onSyncedCallback().catch(() => {});
              }
            }
            return syncedCount;
          } finally {
            set({ isSyncing: false });
            inFlightFlush = null;
          }
        })();

        return inFlightFlush;
      },

      startNetworkMonitor: (onSyncedCallback) => {
        if (typeof window === 'undefined') return () => {};

        const onOnline = () => {
          set({ isOnline: true });
          void get().flushQueue(onSyncedCallback);
        };
        const onOffline = () => set({ isOnline: false });

        set({ isOnline: navigator.onLine });
        if (navigator.onLine && get().queue.length > 0) {
          void get().flushQueue(onSyncedCallback);
        }

        window.addEventListener('online', onOnline);
        window.addEventListener('offline', onOffline);

        const retryInterval = setInterval(() => {
          if (navigator.onLine && get().queue.length > 0) {
            void get().flushQueue(onSyncedCallback);
          }
        }, 12000);

        return () => {
          window.removeEventListener('online', onOnline);
          window.removeEventListener('offline', onOffline);
          clearInterval(retryInterval);
        };
      },
    }),
    {
      name: 'tripsync-web-offline-sync-queue',
      partialize: (state) => ({
        queue: state.queue,
        lastSyncedAt: state.lastSyncedAt,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isSyncing = false;
          state.lastSyncedCount = 0;
          state.lastError = null;
        }
      },
    }
  )
);
