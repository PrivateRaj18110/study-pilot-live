/**
 * Study Pilot — Offline-First Sync Engine
 *
 * Persists queued writes (quiz attempts, exam submissions) and offline artefacts
 * (scratchpad drawings, AI tutor transcripts) in IndexedDB (`StudyPilotDB`).
 *
 * Connectivity = real browser status (navigator.onLine) AND the in-app
 * "simulate offline" toggle. When connectivity returns, the queue is flushed
 * through `pushItem()`:
 *   - If VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are configured, each item is
 *     POSTed to the `offline_sync_queue` table via the Supabase REST API.
 *   - Otherwise (local demo), items are marked SYNCED locally — no network call.
 */

export type SyncItemType = 'QUIZ_ATTEMPT' | 'EXAM_SUBMISSION' | 'XP_AWARD';

export interface QueuedSyncItem {
  id: string;
  userId: string;
  type: SyncItemType;
  payload: unknown;
  createdAt: string;
  status: 'PENDING' | 'SYNCED' | 'FAILED';
  attempts: number;
  syncedAt?: string;
  lastError?: string;
}

export interface SyncState {
  isOnline: boolean; // effective connectivity (real && !simulated-offline)
  isSimulatedOffline: boolean;
  pendingCount: number;
  isSyncing: boolean;
  lastSyncedAt?: string;
  lastSyncMessage?: string;
  backend: 'SUPABASE' | 'LOCAL_DEMO';
}

const DB_NAME = 'StudyPilotDB';
const DB_VERSION = 1;
const STORE_QUEUE = 'syncQueue';
const STORE_KV = 'kv';

type Listener = (s: SyncState) => void;

class OfflineSyncService {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private listeners = new Set<Listener>();
  private state: SyncState = {
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSimulatedOffline: false,
    pendingCount: 0,
    isSyncing: false,
    backend: this.supabaseConfig() ? 'SUPABASE' : 'LOCAL_DEMO',
  };
  private initialised = false;

  /** Call once at app start. Wires connectivity listeners and loads pending count. */
  init(): void {
    if (this.initialised || typeof window === 'undefined') return;
    this.initialised = true;

    window.addEventListener('online', () => this.recomputeConnectivity());
    window.addEventListener('offline', () => this.recomputeConnectivity());

    // Service worker Background Sync → page performs the flush (IndexedDB lives here too).
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (e: MessageEvent) => {
        if (e.data?.type === 'STUDY_PILOT_SYNC') void this.flush();
      });
    }

    void this.refreshPendingCount().then(() => {
      if (this.state.isOnline && this.state.pendingCount > 0) void this.flush();
    });
  }

  // ---------------------------------------------------------------------------
  // State & subscription
  // ---------------------------------------------------------------------------
  getState(): SyncState {
    return this.state;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  private setState(patch: Partial<SyncState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l(this.state));
  }

  isOnline(): boolean {
    return this.state.isOnline;
  }

  setSimulatedOffline(value: boolean): void {
    this.setState({ isSimulatedOffline: value });
    this.recomputeConnectivity();
  }

  private recomputeConnectivity() {
    const real = typeof navigator !== 'undefined' ? navigator.onLine : true;
    const effective = real && !this.state.isSimulatedOffline;
    const wasOffline = !this.state.isOnline;
    this.setState({ isOnline: effective });
    if (effective && wasOffline) void this.flush();
  }

  // ---------------------------------------------------------------------------
  // IndexedDB plumbing
  // ---------------------------------------------------------------------------
  private db(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is not available in this environment'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_QUEUE)) {
          const store = db.createObjectStore(STORE_QUEUE, { keyPath: 'id' });
          store.createIndex('status', 'status', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return this.dbPromise;
  }

  private async tx<T>(
    store: string,
    mode: IDBTransactionMode,
    fn: (s: IDBObjectStore) => IDBRequest<T>
  ): Promise<T> {
    const db = await this.db();
    return new Promise<T>((resolve, reject) => {
      const t = db.transaction(store, mode);
      const req = fn(t.objectStore(store));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  // ---------------------------------------------------------------------------
  // Key-value cache (scratchpad drawings, AI tutor transcripts, etc.)
  // ---------------------------------------------------------------------------
  async putCache<T>(key: string, value: T): Promise<void> {
    try {
      await this.tx(STORE_KV, 'readwrite', (s) => s.put(value, key));
    } catch (e) {
      console.warn('[StudyPilotDB] putCache failed', key, e);
    }
  }

  async getCache<T>(key: string): Promise<T | undefined> {
    try {
      return (await this.tx(STORE_KV, 'readonly', (s) => s.get(key))) as T | undefined;
    } catch {
      return undefined;
    }
  }

  // ---------------------------------------------------------------------------
  // Sync queue
  // ---------------------------------------------------------------------------
  async enqueue(userId: string, type: SyncItemType, payload: unknown): Promise<QueuedSyncItem> {
    const item: QueuedSyncItem = {
      id: `sync-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      userId,
      type,
      payload,
      createdAt: new Date().toISOString(),
      status: 'PENDING',
      attempts: 0,
    };
    try {
      await this.tx(STORE_QUEUE, 'readwrite', (s) => s.put(item));
      await this.refreshPendingCount();
      this.requestBackgroundSync();
    } catch (e) {
      console.warn('[StudyPilotDB] enqueue failed', e);
    }
    return item;
  }

  async listQueue(): Promise<QueuedSyncItem[]> {
    try {
      const all = (await this.tx(STORE_QUEUE, 'readonly', (s) => s.getAll())) as QueuedSyncItem[];
      return all.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    } catch {
      return [];
    }
  }

  private async refreshPendingCount() {
    const all = await this.listQueue();
    this.setState({ pendingCount: all.filter((i) => i.status !== 'SYNCED').length });
  }

  /** Ask the service worker to fire a Background Sync event when the network returns. */
  private requestBackgroundSync() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready
      .then((reg: any) => reg.sync?.register('study-pilot-sync'))
      .catch(() => {
        /* Background Sync unsupported (e.g. Safari/Firefox) — the 'online' listener covers it. */
      });
  }

  /** Push every PENDING/FAILED item. Safe to call repeatedly. */
  async flush(): Promise<{ synced: number; failed: number }> {
    if (!this.state.isOnline || this.state.isSyncing) return { synced: 0, failed: 0 };

    const pending = (await this.listQueue()).filter((i) => i.status !== 'SYNCED');
    if (pending.length === 0) return { synced: 0, failed: 0 };

    this.setState({ isSyncing: true });
    let synced = 0;
    let failed = 0;

    for (const item of pending) {
      try {
        await this.pushItem(item);
        item.status = 'SYNCED';
        item.syncedAt = new Date().toISOString();
        synced++;
      } catch (e: any) {
        item.status = 'FAILED';
        item.lastError = String(e?.message || e);
        failed++;
      }
      item.attempts += 1;
      await this.tx(STORE_QUEUE, 'readwrite', (s) => s.put(item));
    }

    await this.pruneSynced();
    await this.refreshPendingCount();

    const target = this.state.backend === 'SUPABASE' ? 'Supabase' : 'local store (demo mode)';
    this.setState({
      isSyncing: false,
      lastSyncedAt: new Date().toISOString(),
      lastSyncMessage:
        failed > 0
          ? `Synced ${synced} item(s) to ${target}; ${failed} failed and will retry.`
          : `Back online — synced ${synced} offline item(s) to ${target}.`,
    });
    return { synced, failed };
  }

  /** Keep only the 50 most recent synced items as an audit trail. */
  private async pruneSynced() {
    const all = await this.listQueue();
    const synced = all.filter((i) => i.status === 'SYNCED');
    const excess = synced.slice(0, Math.max(0, synced.length - 50));
    for (const i of excess) {
      await this.tx(STORE_QUEUE, 'readwrite', (s) => s.delete(i.id));
    }
  }

  private supabaseConfig(): { url: string; key: string } | null {
    try {
      const env = (import.meta as any).env || {};
      if (env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY) {
        return { url: env.VITE_SUPABASE_URL, key: env.VITE_SUPABASE_ANON_KEY };
      }
    } catch {
      /* ignore */
    }
    return null;
  }

  private async pushItem(item: QueuedSyncItem): Promise<void> {
    const cfg = this.supabaseConfig();
    if (!cfg) {
      // LOCAL_DEMO: the write was already applied to localStorage optimistically.
      return;
    }
    const res = await fetch(`${cfg.url}/rest/v1/offline_sync_queue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        user_id: item.userId,
        action_type: item.type,
        payload_json: item.payload,
        synced: true,
      }),
    });
    if (!res.ok) throw new Error(`Supabase responded ${res.status}`);
  }
}

export const offlineSyncService = new OfflineSyncService();
