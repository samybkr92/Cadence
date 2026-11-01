'use client';

import { useState, useEffect, useCallback } from 'react';

export function useCadenceModule<T extends { id: string }>(
  moduleName: string,
  normalizeItem?: (raw: any) => T,
  initialFallback: T[] = []
) {
  const storageKey = `cadence_module_${moduleName}`;

  // Initialize immediately from localStorage so items never start empty if cached
  const [items, setItems] = useState<T[]>(() => {
    if (typeof window === 'undefined') return initialFallback;
    try {
      const cached = localStorage.getItem(`cadence_module_${moduleName}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return normalizeItem ? parsed.map(normalizeItem) : parsed;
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
          const normalizedServer = normalizeItem ? data.map(normalizeItem) : data;

          setItems((prevItems) => {
            // Read ground-truth local items directly from localStorage
            let currentLocal: T[] = prevItems;
            try {
              const raw = localStorage.getItem(storageKey);
              if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                  currentLocal = normalizeItem ? parsed.map(normalizeItem) : parsed;
                }
              }
            } catch (e) {}

            // Merge local and server items safely by ID (local items are preserved)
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

