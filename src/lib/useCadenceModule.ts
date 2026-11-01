'use client';

import { useState, useEffect, useCallback } from 'react';

export function useCadenceModule<T extends { id: string }>(
  moduleName: string,
  normalizeItem?: (raw: any) => T
) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const storageKey = `cadence_module_${moduleName}`;

  // Initial load: first from localStorage (instant), then from server
  useEffect(() => {
    try {
      const cached = localStorage.getItem(storageKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(normalizeItem ? parsed.map(normalizeItem) : parsed);
        }
      }
    } catch (e) {
      // LocalStorage error ignore
    }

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
            // Keep any locally created items that haven't synced to server yet
            const serverIds = new Set(normalizedServer.map((s: any) => s.id));
            const pendingLocal = prevItems.filter(
              (p) => p.id && !serverIds.has(p.id) && String(p.id).startsWith('cad_')
            );
            
            // If server returned empty, but we already have local items, DO NOT wipe them
            if (normalizedServer.length === 0 && prevItems.length > 0) {
              return prevItems;
            }

            const combined = [...pendingLocal, ...normalizedServer];
            try {
              localStorage.setItem(storageKey, JSON.stringify(combined));
            } catch (e) {}
            return combined;
          });
        }
      })
      .catch(() => {
        // Fallback to local items if network or database isn't responding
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

