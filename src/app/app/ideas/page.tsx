'use client';

import React, { useState } from 'react';
import {
  Lightbulb,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';

interface IdeaItem {
  id: string;
  title: string;
  category: string;
  status: string;
  details?: string;
  createdAt?: string;
}

function normalizeIdea(raw: any): IdeaItem {
  return {
    id: raw.id || `ida_${Date.now()}`,
    title: raw.title || 'Untitled Note',
    category: raw.category || raw.tags || 'Concept',
    status: raw.status || 'Draft',
    details: raw.details || raw.content || '',
    createdAt: raw.createdAt,
  };
}

export default function IdeasPage() {
  const { items: ideas, loading, addItem, deleteItem, updateItem } = useCadenceModule<IdeaItem>('ideas', normalizeIdea);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Concept');
  const [newDetails, setNewDetails] = useState<string>('');
  const [editing, setEditing] = useState<IdeaItem | null>(null);
  const titleRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const focus = () => titleRef.current?.focus();
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'idea') focus();
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      setTimeout(focus, 50);
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []);

  const cycleStatus = (item: IdeaItem) => {
    const order = ['Draft', 'Active', 'Archived'];
    const next = order[(order.indexOf(item.status) + 1) % order.length];
    updateItem(item.id, { status: next });
  };

  const handleSaveEdit = async () => {
    if (!editing || !editing.title.trim()) return;
    await updateItem(editing.id, {
      title: editing.title.trim(),
      category: editing.category,
      status: editing.status,
      details: editing.details || '',
    });
    setEditing(null);
  };

  const handleAddIdea = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      category: newCategory,
      status: 'Draft',
      details: newDetails.trim(),
    });

    setNewTitle('');
    setNewDetails('');
  };

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Notion Cover Header */}
      <PageCover
        pageId="ideas"
        title="Ideas"
        subtitle="Notes and ideas worth keeping."
        coverGradient="from-[#2e261d] via-[#211a14] to-[#121216]"
      />

      {/* Add Idea Bar */}
      <form
        onSubmit={handleAddIdea}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Concept Headline</label>
            <input
              ref={titleRef}
              type="text"
              required
              placeholder="Concept or project headline..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Category</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              <option value="Concept">Product Concept</option>
              <option value="Architecture">Architecture</option>
              <option value="Business">Business</option>
              <option value="Writing">Writing</option>
            </select>
          </div>

          <div className="sm:col-span-12">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Details & Context</label>
            <textarea
              rows={2}
              placeholder="Notes, references, or implementation details..."
              value={newDetails}
              onChange={(e) => setNewDetails(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-white/[0.04]">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Store Idea</span>
          </button>
        </div>
      </form>

      {/* Ideas Grid */}
      <div className="flex-1">
        {loading && ideas.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading concepts...
          </div>
        ) : ideas.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Lightbulb className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero ideas stored</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Capture flashes of insight before they fade.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ideas.map((item) => {
              const isEditing = editing?.id === item.id && editing;
              if (isEditing) {
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-white/[0.05] border border-white/25 space-y-2.5"
                  >
                    <input
                      autoFocus
                      value={editing.title}
                      onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                      className="w-full bg-black/50 border border-white/15 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-white focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editing.category}
                        onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                        className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-zinc-200 focus:outline-none"
                      >
                        <option value="Concept">Product Concept</option>
                        <option value="Architecture">Architecture</option>
                        <option value="Business">Business</option>
                        <option value="Writing">Writing</option>
                      </select>
                      <select
                        value={editing.status}
                        onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                        className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-zinc-200 focus:outline-none"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Active">Active</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </div>
                    <textarea
                      rows={3}
                      value={editing.details || ''}
                      onChange={(e) => setEditing({ ...editing, details: e.target.value })}
                      placeholder="Details & context..."
                      className="w-full bg-black/50 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => setEditing(null)} className="px-2.5 py-1 rounded-lg text-xs text-zinc-400 hover:text-white flex items-center gap-1">
                        <X className="w-3.5 h-3.5" /> Cancel
                      </button>
                      <button type="button" onClick={handleSaveEdit} className="px-3 py-1 rounded-lg bg-white text-black text-xs font-semibold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Save
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition flex flex-col justify-between space-y-4 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                            {item.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => cycleStatus(item)}
                            title="Click to cycle status"
                            className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase border transition ${
                              item.status === 'Active'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25'
                                : item.status === 'Archived'
                                ? 'bg-zinc-800/70 text-zinc-500 border-white/5'
                                : 'bg-amber-500/15 text-amber-300 border-amber-500/25'
                            }`}
                          >
                            {item.status}
                          </button>
                        </div>
                        <h3 className="text-base font-semibold text-white mt-1.5">{item.title}</h3>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditing({ ...item })}
                          className="p-1.5 rounded text-zinc-500 hover:text-white hover:bg-white/10 transition"
                          title="Edit idea"
                        >
                          <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(item.id)}
                          className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                          title="Delete idea"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>

                    {item.details && (
                      <p className="text-xs text-zinc-400 font-mono mt-3 leading-relaxed whitespace-pre-wrap">
                        {item.details}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="ideas" />
    </div>
  );
}
