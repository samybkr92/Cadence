'use client';

import { useState, useEffect, useCallback } from 'react';

const MODULE_STORAGE_VERSION = 'v11';

// Known hardcoded mock titles to evict permanently
const BANNED_MOCK_TITLES = new Set([
  'atomic habits',
  'designing data-intensive applications',
  'deep work',
  'the pragmatic programmer',
]);

export function useCadenceModule<T extends { id: string }>(
  moduleName: string,
  normalizeItem?: (raw: any) => T,
  initialFallback: T[] = []
) {
  const storageKey = `cadence_module_${MODULE_STORAGE_VERSION}_${moduleName}`;

  // Initialize immediately from localStorage
  const [items, setItems] = useState<T[]>(() => {
    if (typeof window === 'undefined') return initialFallback;
    try {
      // 1. Purge legacy unversioned and prior version keys
      const legacyKeys = [
        `cadence_module_${moduleName}`,
        `cadence_module_v1_${moduleName}`,
        `cadence_module_v2_${moduleName}`,
        `cadence_module_v10_${moduleName}`,
      ];
      for (const k of legacyKeys) {
        if (localStorage.getItem(k)) {
          localStorage.removeItem(k);
        }
      }

      // 2. Read current storage key
      const cached = localStorage.getItem(storageKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          // Filter out any banned mock items
          const cleaned = parsed.filter((item: any) => {
            const title = String(item?.title || item?.name || '').trim().toLowerCase();
            return !BANNED_MOCK_TITLES.has(title);
          });
          return normalizeItem ? cleaned.map(normalizeItem) : cleaned;
        }
      }
    } catch (e) {}
    return initialFallback;
  });

  const [loading, setLoading] = useState<boolean>(false);

  // Background fetch to sync from server without ever wiping local items
  useEffect(() => {
    let isMounted = true;
    fetch(`/api/modules/${moduleName}`)
      .then((res) => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data)) {
          // Filter out mock data from server as well
          const cleanedServer = data.filter((item: any) => {
            const title = String(item?.title || item?.name || '').trim().toLowerCase();
            return !BANNED_MOCK_TITLES.has(title);
          });

          const normalizedServer = normalizeItem ? cleanedServer.map(normalizeItem) : cleanedServer;

          setItems((prevItems) => {
            let currentLocal: T[] = prevItems;
            try {
              const raw = localStorage.getItem(storageKey);
              if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                  const cleanedLocal = parsed.filter((item: any) => {
                    const title = String(item?.title || item?.name || '').trim().toLowerCase();
                    return !BANNED_MOCK_TITLES.has(title);
                  });
                  currentLocal = normalizeItem ? cleanedLocal.map(normalizeItem) : cleanedLocal;
                }
              }
            } catch (e) {}

            // Merge local and server items safely by ID
            const itemMap = new Map<string, T>();
            for (const item of currentLocal) {
              if (item && item.id) itemMap.set(item.id, item);
            }
            for (const item of normalizedServer) {
              if (item && item.id) itemMap.set(item.id, item);
            }

            const combined = Array.from(itemMap.values());

            try {
              localStorage.setItem(storageKey, JSON.stringify(combined));
            } catch (e) {}
            return combined;
          });
        }
      })
      .catch((err) => {
        console.warn(`[cadence] Using local cache for ${moduleName}:`, err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [moduleName, storageKey, normalizeItem]);

  // Optimistic Add
  const addItem = useCallback(
    async (payload: Partial<T>): Promise<T> => {
      const tempId = `cad_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const optimistic: T = normalizeItem
        ? normalizeItem({ id: tempId, createdAt: new Date().toISOString(), ...payload })
        : ({ id: tempId, createdAt: new Date().toISOString(), ...payload } as unknown as T);

      setItems((prev) => {
        const next = [optimistic, ...prev];
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch (e) {}
        return next;
      });

      // Background persist to API
      try {
        const res = await fetch(`/api/modules/${moduleName}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const serverCreated = await res.json();
          if (serverCreated?.id) {
            const normalized = normalizeItem ? normalizeItem(serverCreated) : serverCreated;
            setItems((prev) => {
              const updated = prev.map((item) => (item.id === tempId ? normalized : item));
              try {
                localStorage.setItem(storageKey, JSON.stringify(updated));
              } catch (e) {}
              return updated;
            });
            return normalized;
          }
        }
      } catch (err) {
        // Remains in optimistic state & localStorage
      }

      return optimistic;
    },
    [moduleName, storageKey, normalizeItem]
  );

  // Optimistic Delete
  const deleteItem = useCallback(
    async (id: string) => {
      setItems((prev) => {
        const next = prev.filter((item) => item.id !== id);
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch (e) {}
        return next;
      });

      try {
        await fetch(`/api/modules/${moduleName}?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
      } catch (err) {}
    },
    [moduleName, storageKey]
  );

  // Optimistic Update / Patch
  const updateItem = useCallback(
    async (id: string, updates: Partial<T>) => {
      setItems((prev) => {
        const next = prev.map((item) => (item.id === id ? { ...item, ...updates } : item));
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch (e) {}
        return next;
      });

      try {
        await fetch(`/api/modules/${moduleName}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, ...updates }),
        });
      } catch (err) {}
    },
    [moduleName, storageKey]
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
