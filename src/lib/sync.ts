'use client';

/**
 * Keeps the browser's workspace state (every `cadence_*` localStorage key) in sync
 * with the signed-in user's account, so data survives new devices and cleared browsers.
 */

const OWNER_KEY = 'cadence__owner';
const USER_CACHE_KEY = 'cadence__user';
const SYNCED_AT_KEY = 'cadence__synced_at';
const DIRTY_KEY = 'cadence__dirty';
const INTERNAL = new Set([OWNER_KEY, USER_CACHE_KEY, SYNCED_AT_KEY, DIRTY_KEY]);

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'offline';
export const SYNC_EVENT = 'cadence:sync-status';

const isWorkspaceKey = (k: string) => k.startsWith('cadence_') && !INTERNAL.has(k);

function emit(status: SyncStatus) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { status } }));
  }
}

export function getCachedUser(): { id: string; email: string; name: string } | null {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.id && parsed?.email) return { id: parsed.id, email: parsed.email, name: parsed.name || '' };
  } catch {}
  return null;
}

export function setCachedUser(user: { id: string; email: string; name: string } | null) {
  try {
    if (user) localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_CACHE_KEY);
  } catch {}
}

export function getLastSyncedAt(): string | null {
  try {
    return localStorage.getItem(SYNCED_AT_KEY);
  } catch {
    return null;
  }
}

export function collectSnapshot(): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && isWorkspaceKey(k)) out[k] = localStorage.getItem(k) ?? '';
  }
  return out;
}

export function clearWorkspace() {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('cadence_')) keys.push(k);
  }
  keys.forEach((k) => localStorage.removeItem(k));
  lastPushedBody = '';
}

function applySnapshot(snapshot: Record<string, string>) {
  clearWorkspace();
  for (const [k, v] of Object.entries(snapshot)) {
    if (isWorkspaceKey(k) && typeof v === 'string') localStorage.setItem(k, v);
  }
}

/** Merge/restore a backup snapshot exported by Cadence. */
export async function restoreSnapshot(snapshot: Record<string, string>): Promise<void> {
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(snapshot)) {
    if (isWorkspaceKey(k) && typeof v === 'string') clean[k] = v;
  }
  applySnapshot(clean);
  localStorage.setItem(DIRTY_KEY, '1');
  await push(false);
}

let timer: ReturnType<typeof setTimeout> | null = null;
let patched = false;
let pushing = false;
let pendingPush = false;
let lastPushedBody = '';

async function push(isUnload = false) {
  if (pushing) {
    pendingPush = true;
    return;
  }
  const body = JSON.stringify({ snapshot: collectSnapshot() });
  // Skip redundant network requests if nothing actually changed
  if (body === lastPushedBody && localStorage.getItem(DIRTY_KEY) !== '1') {
    emit('saved');
    return;
  }

  pushing = true;
  pendingPush = false;
  emit('saving');
  try {
    localStorage.setItem(DIRTY_KEY, '0');
    // Browsers cap fetch keepalive bodies at 64KB; only enable it when safely below limit on unload
    const canKeepAlive = isUnload && body.length < 60_000;
    const res = await fetch('/api/sync', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: canKeepAlive,
    });
    if (res.status === 401) {
      setCachedUser(null);
      window.location.href = '/login';
      return;
    }
    if (!res.ok) throw new Error('sync failed');
    const { updatedAt } = await res.json();
    lastPushedBody = body;
    localStorage.setItem(SYNCED_AT_KEY, updatedAt);
    if (!pendingPush && localStorage.getItem(DIRTY_KEY) !== '1') {
      emit('saved');
    }
  } catch {
    localStorage.setItem(DIRTY_KEY, '1');
    emit('offline');
  } finally {
    pushing = false;
    if (pendingPush || localStorage.getItem(DIRTY_KEY) === '1') {
      pendingPush = false;
      schedulePush(800);
    }
  }
}

export async function forceSync(): Promise<void> {
  if (timer) clearTimeout(timer);
  localStorage.setItem(DIRTY_KEY, '1');
  await push(false);
}

function schedulePush(delay = 1600) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => push(false), delay);
}

/** Watch localStorage writes so any change is saved to the account shortly after. */
function watchWrites() {
  if (patched) return;
  patched = true;
  const proto = Storage.prototype;
  const set = proto.setItem;
  const remove = proto.removeItem;
  proto.setItem = function (k: string, v: string) {
    if (this === localStorage && isWorkspaceKey(k)) {
      const prev = localStorage.getItem(k);
      if (prev === v) return; // avoid redundant write & sync work
      set.call(this, k, v);
      set.call(this, DIRTY_KEY, '1');
      schedulePush();
      return;
    }
    set.call(this, k, v);
  };
  proto.removeItem = function (k: string) {
    if (this === localStorage && isWorkspaceKey(k)) {
      const had = localStorage.getItem(k) !== null;
      remove.call(this, k);
      if (had) {
        set.call(this, DIRTY_KEY, '1');
        schedulePush();
      }
      return;
    }
    remove.call(this, k);
  };
  window.addEventListener('online', () => {
    if (localStorage.getItem(DIRTY_KEY) === '1') push(false);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && localStorage.getItem(DIRTY_KEY) === '1') push(true);
  });
  window.addEventListener('pagehide', () => {
    if (localStorage.getItem(DIRTY_KEY) === '1') push(true);
  });
}

function snapshotsEqual(a: Record<string, string>, b: Record<string, string>): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

/**
 * Runs once when the workspace opens. Returns the signed-in user, or null if not signed in.
 * May reload the page once if a newer account snapshot was restored from another device.
 */
export async function startSync(): Promise<{ id: string; email: string; name: string } | null> {
  const res = await fetch('/api/sync', { cache: 'no-store' }).catch(() => null);
  if (!res) {
    watchWrites();
    emit('offline');
    return getCachedUser();
  }
  if (res.status === 401) {
    setCachedUser(null);
    return null;
  }
  const { user, snapshot, updatedAt } = await res.json();
  setCachedUser(user);

  const owner = localStorage.getItem(OWNER_KEY);
  const lastSynced = localStorage.getItem(SYNCED_AT_KEY);
  const dirty = localStorage.getItem(DIRTY_KEY) === '1';

  if (owner && owner !== user.id) {
    clearWorkspace();
  }

  const sameOwner = owner === user.id;
  const serverIsNewer = snapshot && updatedAt && (!sameOwner || !lastSynced || updatedAt > lastSynced);

  if (serverIsNewer && !(sameOwner && dirty)) {
    const localSnap = collectSnapshot();
    if (!snapshotsEqual(localSnap, snapshot)) {
      applySnapshot(snapshot);
      localStorage.setItem(OWNER_KEY, user.id);
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
      localStorage.setItem(SYNCED_AT_KEY, updatedAt);
      localStorage.setItem(DIRTY_KEY, '0');
      window.location.reload();
      return user;
    }
    localStorage.setItem(SYNCED_AT_KEY, updatedAt);
    lastPushedBody = JSON.stringify({ snapshot });
  }

  localStorage.setItem(OWNER_KEY, user.id);
  watchWrites();
  if (!snapshot || dirty || !sameOwner) await push(false);
  else {
    lastPushedBody = JSON.stringify({ snapshot });
    emit('saved');
  }
  return user;
}

export async function signOut() {
  if (timer) clearTimeout(timer);
  if (localStorage.getItem(DIRTY_KEY) === '1') await push(false);
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  clearWorkspace();
  window.location.href = '/login';
}
