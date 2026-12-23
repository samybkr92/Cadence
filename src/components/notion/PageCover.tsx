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
    <header className="cad-page-cover w-full shrink-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-3 pt-1 sm:pt-2">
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
          className="w-full bg-transparent border-none px-0 pt-2 pb-1 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white leading-normal focus:outline-none transition-colors"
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
          className="w-full bg-transparent border-none px-0 py-1 mt-0.5 text-sm sm:text-base text-zinc-400 placeholder:text-zinc-600 focus:outline-none leading-relaxed"
        />
      </div>
      {children && <div className="flex items-center gap-2 shrink-0 self-start sm:self-end">{children}</div>}
    </header>
  );
}
