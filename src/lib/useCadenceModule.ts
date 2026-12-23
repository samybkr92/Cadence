'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

const MODULE_STORAGE_VERSION = 'v11';
export const MODULE_EVENT = 'cadence:module-change';

// Short in-memory SWR cache so switching pages feels instant with zero redundant network spam
const FETCH_TTL_MS = 15_000;
const lastFetchAt = new Map<string, number>();

// Known hardcoded mock titles to evict permanently
const BANNED_MOCK_TITLES = new Set([
  'atomic habits',
  'designing data-intensive applications',
  'deep work',
  'the pragmatic programmer',
]);

export function getModuleStorageKey(moduleName: string): string {
  return `cadence_module_${MODULE_STORAGE_VERSION}_${moduleName}`;
}

function cleanItems(list: any[]): any[] {
  return list.filter((item: any) => {
    const title = String(item?.title || item?.name || '').trim().toLowerCase();
    return !BANNED_MOCK_TITLES.has(title);
  });
}

function emitModuleChange(moduleName: string, sourceId?: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MODULE_EVENT, { detail: { moduleName, sourceId } }));
  }
}

function readStoredModule(moduleName: string): any[] | null {
  try {
    const cached = localStorage.getItem(getModuleStorageKey(moduleName));
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return cleanItems(parsed);
    }
  } catch {}
  return null;
}

function writeStoredModule(moduleName: string, next: any[], sourceId?: string) {
  try {
    const key = getModuleStorageKey(moduleName);
    const serialized = JSON.stringify(next);
    if (localStorage.getItem(key) !== serialized) {
      localStorage.setItem(key, serialized);
    }
  } catch {}
  emitModuleChange(moduleName, sourceId);
}

/**
 * Push a new item into a module from another page (e.g. Meals -> Groceries)
 * so it appears immediately in localStorage, triggers listeners, and persists via API.
 */
export async function appendModuleItem(moduleName: string, payload: Record<string, any>) {
  const tempId = `cad_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const optimistic = { id: tempId, createdAt: new Date().toISOString(), ...payload };
  const current = readStoredModule(moduleName) || [];
  writeStoredModule(moduleName, [optimistic, ...current]);

  try {
    const res = await fetch(`/api/modules/${moduleName}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const serverCreated = await res.json();
      if (serverCreated?.id) {
        const latest = readStoredModule(moduleName) || [];
        const updated = latest.map((item) =>
          item.id === tempId ? { ...item, ...serverCreated } : item
        );
        writeStoredModule(moduleName, updated);
        return { ...optimistic, ...serverCreated };
      }
    }
  } catch {}
  return optimistic;
}

function mergeRecord<T extends { id: string }>(local: T | undefined, server: T): T {
  if (!local) return server;
  const merged: Record<string, any> = { ...local };
  for (const [k, v] of Object.entries(server as Record<string, any>)) {
    if (v === undefined || v === null) continue;
    if (k === 'tag' && (local as any).tag === 'In progress' && (server as any).completed === false && v === 'To do') {
      continue;
    }
    if (typeof v === 'string' && v === '' && typeof (local as any)[k] === 'string' && (local as any)[k] !== '') {
      continue;
    }
    if (Array.isArray(v) && v.length === 0 && Array.isArray((local as any)[k]) && (local as any)[k].length > 0) {
      continue;
    }
    merged[k] = v;
  }
  return merged as T;
}

let hookSeq = 0;

export function useCadenceModule<T extends { id: string }>(
  moduleName: string,
  normalizeItem?: (raw: any) => T,
  initialFallback: T[] = []
) {
  const storageKey = getModuleStorageKey(moduleName);
  const normalizeRef = useRef(normalizeItem);
  normalizeRef.current = normalizeItem;
  const instanceIdRef = useRef<string>('');
  if (!instanceIdRef.current) instanceIdRef.current = `m_${++hookSeq}`;

  const deletedIdsRef = useRef<Set<string>>(new Set());
  const dirtyIdsRef = useRef<Set<string>>(new Set());

  const [items, setItems] = useState<T[]>(() => {
    if (typeof window === 'undefined') return initialFallback;
    try {
      const legacyKeys = [
        `cadence_module_${moduleName}`,
        `cadence_module_v1_${moduleName}`,
        `cadence_module_v2_${moduleName}`,
        `cadence_module_v10_${moduleName}`,
      ];
      for (const k of legacyKeys) {
        if (localStorage.getItem(k)) localStorage.removeItem(k);
      }
      const cached = readStoredModule(moduleName);
      if (cached) {
        return normalizeRef.current ? cached.map(normalizeRef.current) : cached;
      }
    } catch {}
    return initialFallback;
  });

  const itemsRef = useRef<T[]>(items);
  itemsRef.current = items;

  const [loading, setLoading] = useState<boolean>(false);

  // Sync cross-component updates (skipping self-emitted writes to avoid double parsing/renders)
  useEffect(() => {
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.moduleName !== moduleName || detail?.sourceId === instanceIdRef.current) return;
      const latest = readStoredModule(moduleName);
      if (latest) {
        const normalized = normalizeRef.current ? latest.map(normalizeRef.current) : latest;
        setItems(normalized);
      }
    };
    window.addEventListener(MODULE_EVENT, onChange);
    return () => window.removeEventListener(MODULE_EVENT, onChange);
  }, [moduleName]);

  // Background SWR fetch (skips redundant fetch within TTL window)
  useEffect(() => {
    const last = lastFetchAt.get(moduleName) || 0;
    if (Date.now() - last < FETCH_TTL_MS && itemsRef.current.length > 0) return;

    let isMounted = true;
    lastFetchAt.set(moduleName, Date.now());
    const norm = (raw: any) => (normalizeRef.current ? normalizeRef.current(raw) : (raw as T));

    fetch(`/api/modules/${moduleName}`)
      .then((res) => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then((data) => {
        if (!isMounted || !Array.isArray(data)) return;
        const cleanedServer = cleanItems(data);

        const currentRaw = readStoredModule(moduleName);
        const currentLocal: any[] = currentRaw ?? itemsRef.current;

        const itemMap = new Map<string, any>();
        for (const item of currentLocal) {
          if (item?.id && !deletedIdsRef.current.has(item.id)) {
            itemMap.set(item.id, item);
          }
        }
        for (const serverRaw of cleanedServer) {
          if (!serverRaw?.id) continue;
          if (deletedIdsRef.current.has(serverRaw.id)) continue;
          if (dirtyIdsRef.current.has(serverRaw.id)) continue;
          itemMap.set(serverRaw.id, mergeRecord(itemMap.get(serverRaw.id), serverRaw));
        }

        const combined = Array.from(itemMap.values()).map(norm);
        const nextJson = JSON.stringify(combined);
        if (JSON.stringify(itemsRef.current) === nextJson) return;

        try {
          if (localStorage.getItem(storageKey) !== nextJson) {
            localStorage.setItem(storageKey, nextJson);
          }
        } catch {}
        if (isMounted) setItems(combined);
      })
      .catch(() => {
        lastFetchAt.delete(moduleName);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [moduleName, storageKey]);

  const commitNext = useCallback(
    (next: T[]) => {
      itemsRef.current = next;
      setItems(next);
      writeStoredModule(moduleName, next, instanceIdRef.current);
    },
    [moduleName]
  );

  // Optimistic Add
  const addItem = useCallback(
    async (payload: Partial<T>): Promise<T> => {
      const norm = normalizeRef.current;
      const tempId = `cad_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const rawOptimistic = { id: tempId, createdAt: new Date().toISOString(), ...payload };
      const optimistic: T = norm ? norm(rawOptimistic) : (rawOptimistic as unknown as T);
      dirtyIdsRef.current.add(tempId);

      commitNext([optimistic, ...itemsRef.current]);

      try {
        const res = await fetch(`/api/modules/${moduleName}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const serverCreated = await res.json();
          if (serverCreated?.id) {
            dirtyIdsRef.current.delete(tempId);
            const mergedRaw = mergeRecord(optimistic, serverCreated);
            const normalized = norm ? norm(mergedRaw) : mergedRaw;
            if (deletedIdsRef.current.has(tempId)) {
              fetch(`/api/modules/${moduleName}?id=${encodeURIComponent(serverCreated.id)}`, {
                method: 'DELETE',
              }).catch(() => {});
              return normalized;
            }
            commitNext(itemsRef.current.map((item) => (item.id === tempId ? mergeRecord(item, normalized) : item)));
            return normalized;
          }
        }
      } catch {}

      return optimistic;
    },
    [moduleName, commitNext]
  );

  // Optimistic Delete
  const deleteItem = useCallback(
    async (id: string) => {
      deletedIdsRef.current.add(id);
      dirtyIdsRef.current.delete(id);
      commitNext(itemsRef.current.filter((item) => item.id !== id));

      try {
        await fetch(`/api/modules/${moduleName}?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
      } catch {}
    },
    [moduleName, commitNext]
  );

  // Optimistic Update / Patch
  const updateItem = useCallback(
    async (id: string, updates: Partial<T>) => {
      dirtyIdsRef.current.add(id);
      commitNext(itemsRef.current.map((item) => (item.id === id ? { ...item, ...updates } : item)));

      try {
        const res = await fetch(`/api/modules/${moduleName}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, ...updates }),
        });
        if (res.ok) {
          dirtyIdsRef.current.delete(id);
        }
      } catch {}
    },
    [moduleName, commitNext]
  );

  return {
    items,
    setItems,
    loading,
    addItem,
    deleteItem,
    updateItem,
  };
}
