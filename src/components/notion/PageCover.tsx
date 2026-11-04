'use client';

import React, { useEffect, useState } from 'react';

interface PageCoverProps {
  pageId?: string;
  title: string;
  subtitle?: string;
  /** @deprecated kept for backwards compatibility; no longer rendered */
  icon?: string | React.ReactNode;
  /** @deprecated */
  coverImage?: string;
  /** @deprecated */
  coverGradient?: string;
  /** @deprecated */
  quote?: string;
  children?: React.ReactNode;
}

/** Page header: editable title and description, with optional actions on the right. */
export function PageCover({ pageId, title: defaultTitle, subtitle: defaultSubtitle, children }: PageCoverProps) {
  const pId = pageId || defaultTitle.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const key = `cadence_page_meta_${pId}`;

  const [title, setTitle] = useState(defaultTitle);
  const [subtitle, setSubtitle] = useState(defaultSubtitle || '');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const meta = JSON.parse(saved);
        if (typeof meta.title === 'string' && meta.title) setTitle(meta.title);
        if (typeof meta.subtitle === 'string') setSubtitle(meta.subtitle);
      }
    } catch (e) {}
  }, [key]);

  const save = (updates: Record<string, string>) => {
    try {
      const current = JSON.parse(localStorage.getItem(key) || '{}');
      localStorage.setItem(key, JSON.stringify({ ...current, ...updates }));
    } catch (e) {}
  };

  return (
    <header className="w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
      <div className="flex-1 min-w-0">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            save({ title: e.target.value });
          }}
          aria-label="Page title"
          placeholder="Untitled"
          className="w-full bg-transparent border-none p-0 text-3xl sm:text-4xl font-semibold tracking-tight text-white focus:outline-none"
        />
        <input
          type="text"
          value={subtitle}
          onChange={(e) => {
            setSubtitle(e.target.value);
            save({ subtitle: e.target.value });
          }}
          aria-label="Page description"
          placeholder="Add a description"
          className="w-full bg-transparent border-none p-0 mt-1 text-sm text-zinc-500 placeholder:text-zinc-700 focus:outline-none"
        />
      </div>
      {children && <div className="flex items-center gap-2 shrink-0">{children}</div>}
    </header>
  );
}
