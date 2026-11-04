'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';
import { CustomPage, PAGES_EVENT, PAGE_COLORS, deletePage, getPages, updatePage } from '@/lib/customPages';

export default function CustomPageView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [page, setPage] = useState<CustomPage | null | undefined>(undefined);

  useEffect(() => {
    const load = () => setPage(getPages().find((p) => p.id === id) || null);
    load();
    window.addEventListener(PAGES_EVENT, load);
    return () => window.removeEventListener(PAGES_EVENT, load);
  }, [id]);

  if (page === undefined) return null;
  if (page === null) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-10">
        <div className="text-lg font-semibold text-white">Page not found</div>
        <div className="text-sm text-zinc-500">It may have been deleted.</div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-4xl mx-auto flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex-1 min-w-0">
          <input
            value={page.title}
            onChange={(e) => updatePage(page.id, { title: e.target.value })}
            aria-label="Page title"
            placeholder="Untitled"
            className="w-full bg-transparent border-none p-0 text-3xl sm:text-4xl font-semibold tracking-tight text-white focus:outline-none"
          />
          <div className="mt-3 flex items-center gap-1.5">
            {PAGE_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => updatePage(page.id, { color: c })}
                aria-label={`Set colour ${c}`}
                className={`w-4 h-4 rounded-full transition ${page.color === c ? 'ring-2 ring-white/70 ring-offset-2 ring-offset-black' : 'opacity-60 hover:opacity-100'}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>
        <button
          onClick={() => {
            if (!confirm(`Delete "${page.title || 'Untitled'}"? This can't be undone.`)) return;
            deletePage(page.id);
            router.push('/app');
          }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs text-zinc-400 hover:text-rose-400 bg-white/[0.04] hover:bg-white/[0.07] transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete page
        </button>
      </header>

      <NotionBlockEditor pageId={`custom_${page.id}`} />
    </div>
  );
}
