'use client';

/**
 * Keeps the browser's workspace state (every `cadence_*` localStorage key) in sync
 * with the signed-in user's account, so data survives new devices and cleared browsers.
 */

const OWNER_KEY = 'cadence__owner';
const SYNCED_AT_KEY = 'cadence__synced_at';
const DIRTY_KEY = 'cadence__dirty';
const INTERNAL = new Set([OWNER_KEY, SYNCED_AT_KEY, DIRTY_KEY]);

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'offline';
export const SYNC_EVENT = 'cadence:sync-status';

const isWorkspaceKey = (k: string) => k.startsWith('cadence_') && !INTERNAL.has(k);

function emit(status: SyncStatus) {
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { status } }));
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
}

function applySnapshot(snapshot: Record<string, string>) {
  clearWorkspace();
  for (const [k, v] of Object.entries(snapshot)) {
    if (isWorkspaceKey(k) && typeof v === 'string') localStorage.setItem(k, v);
  }
}

let timer: ReturnType<typeof setTimeout> | null = null;
let patched = false;
let pushing = false;
let pendingPush = false;

async function push() {
  if (pushing) {
    pendingPush = true;
    return;
  }
  pushing = true;
  pendingPush = false;
  emit('saving');
  try {
    localStorage.setItem(DIRTY_KEY, '0');
    const res = await fetch('/api/sync', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snapshot: collectSnapshot() }),
      keepalive: true,
    });
    if (res.status === 401) {
      window.location.href = '/login';
      return;
    }
    if (!res.ok) throw new Error('sync failed');
    const { updatedAt } = await res.json();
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
      schedulePush(600);
    }
  }
}

function schedulePush(delay = 1200) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(push, delay);
}

/** Watch localStorage writes so any change is saved to the account shortly after. */
function watchWrites() {
  if (patched) return;
  patched = true;
  const proto = Storage.prototype;
  const set = proto.setItem;
  const remove = proto.removeItem;
  proto.setItem = function (k: string, v: string) {
    const prev = this === localStorage ? localStorage.getItem(k) : null;
    set.call(this, k, v);
    if (this === localStorage && isWorkspaceKey(k) && prev !== v) {
      set.call(this, DIRTY_KEY, '1');
      schedulePush();
    }
  };
  proto.removeItem = function (k: string) {
    const had = this === localStorage ? localStorage.getItem(k) !== null : false;
    remove.call(this, k);
    if (this === localStorage && isWorkspaceKey(k) && had) {
      set.call(this, DIRTY_KEY, '1');
      schedulePush();
    }
  };
  window.addEventListener('online', () => {
    if (localStorage.getItem(DIRTY_KEY) === '1') push();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && localStorage.getItem(DIRTY_KEY) === '1') push();
  });
  window.addEventListener('pagehide', () => {
    if (localStorage.getItem(DIRTY_KEY) === '1') push();
  });
}

/**
 * Runs once when the workspace opens. Returns the signed-in user, or null if not signed in.
 * May reload the page once after restoring the account's data into this browser.
 */
export async function startSync(): Promise<{ id: string; email: string; name: string } | null> {
  const res = await fetch('/api/sync', { cache: 'no-store' }).catch(() => null);
  if (!res) {
    watchWrites();
    emit('offline');
    return null;
  }
  if (res.status === 401) return null;
  const { user, snapshot, updatedAt } = await res.json();

  const owner = localStorage.getItem(OWNER_KEY);
  const lastSynced = localStorage.getItem(SYNCED_AT_KEY);
  const dirty = localStorage.getItem(DIRTY_KEY) === '1';

  if (owner && owner !== user.id) {
    // Another account used this browser: never mix data between accounts.
    clearWorkspace();
  }

  const sameOwner = owner === user.id;
  const serverIsNewer = snapshot && updatedAt && (!sameOwner || !lastSynced || updatedAt > lastSynced);

  if (serverIsNewer && !(sameOwner && dirty)) {
    applySnapshot(snapshot);
    localStorage.setItem(OWNER_KEY, user.id);
    localStorage.setItem(SYNCED_AT_KEY, updatedAt);
    localStorage.setItem(DIRTY_KEY, '0');
    window.location.reload();
    return user;
  }

  // First sign-in on this browser with no cloud copy yet: keep what's here and upload it.
  localStorage.setItem(OWNER_KEY, user.id);
  watchWrites();
  if (!snapshot || dirty || !sameOwner) await push();
  else emit('saved');
  return user;
}

export async function signOut() {
  if (timer) clearTimeout(timer);
  if (localStorage.getItem(DIRTY_KEY) === '1') await push();
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  clearWorkspace();
  window.location.href = '/login';
}
