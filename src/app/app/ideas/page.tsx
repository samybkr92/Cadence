'use client';

import React, { useState } from 'react';
import {
  Lightbulb,
  Plus,
  Trash2,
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
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Ideas & Notes
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Capture thoughts, project ideas, and quick notes
          </p>
        </div>

        <div className="px-3 py-1 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-400">
          <span>Saved: </span>
          <span className="font-medium text-zinc-100">{ideas.length}</span>
        </div>
      </div>

      {/* Add Idea Bar */}
      <form
        onSubmit={handleAddIdea}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-8">
            <input
              type="text"
              required
              placeholder="Idea title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="Concept">Concept</option>
              <option value="Project">Project</option>
              <option value="Writing">Writing</option>
              <option value="Personal">Personal</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <button
              type="submit"
              className="w-full py-1.5 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Add</span>
            </button>
          </div>
        </div>

        <div>
          <textarea
            placeholder="Details, outline, or reference links (optional)..."
            value={newDetails}
            onChange={(e) => setNewDetails(e.target.value)}
            rows={2}
            className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md p-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 resize-none"
          />
        </div>
      </form>

      {/* Ideas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {ideas.length === 0 ? (
          <div className="col-span-full py-12 text-center text-zinc-400 text-xs rounded-xl border border-zinc-800/80 bg-zinc-900/20">
            No notes or ideas captured yet. Write down your first thought above.
          </div>
        ) : (
          ideas.map((idea) => (
            <div
              key={idea.id}
              className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 hover:border-zinc-700 transition space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <h3 className="text-sm font-medium text-zinc-100">{idea.title}</h3>
                  <span className="text-[11px] text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded">
                    {idea.category}
                  </span>
                </div>

                {idea.details && (
                  <p className="text-xs text-zinc-400 mt-2 line-clamp-4 whitespace-pre-line">
                    {idea.details}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end pt-2 border-t border-zinc-800/60">
                <button
                  onClick={() => deleteItem(idea.id)}
                  className="p-1 text-zinc-500 hover:text-red-400 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
