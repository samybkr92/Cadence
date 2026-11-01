'use client';

import React, { useState } from 'react';
import {
  Lightbulb,
  Plus,
  Trash2,
  Tag,
  Sparkles,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';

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
  const { items: ideas, loading, addItem, deleteItem } = useCadenceModule<IdeaItem>('ideas', normalizeIdea);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Concept');
  const [newDetails, setNewDetails] = useState<string>('');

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
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Ideas & Concepts Vault
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Raw Epiphanies, Project Sparks & Creative Blueprints
              </p>
            </div>
          </div>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
          <div className="text-[10px] font-mono text-zinc-500 uppercase">SAVED IDEAS</div>
          <div className="text-sm font-mono font-bold text-white">{ideas.length} ideas</div>
        </div>
      </div>

      {/* Add Idea Bar */}
      <form
        onSubmit={handleAddIdea}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Concept Headline</label>
            <input
              type="text"
              required
              placeholder="e.g. Realtime Voice Translation Agent, Offline Vector Store..."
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
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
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
              placeholder="Elaborate on the mechanism, value proposition, or implementation steps..."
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
            {ideas.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                        {item.category}
                      </span>
                      <h3 className="text-base font-semibold text-white mt-1.5">{item.title}</h3>
                    </div>

                    <button
                      onClick={() => deleteItem(item.id)}
                      className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Delete idea"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  {item.details && (
                    <p className="text-xs text-zinc-400 font-mono mt-3 leading-relaxed whitespace-pre-wrap">
                      {item.details}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
