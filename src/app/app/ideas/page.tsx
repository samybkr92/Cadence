'use client';

import React, { useState, useEffect } from 'react';
import {
  Lightbulb,
  Plus,
  Trash2,
  Pin,
  Tag,
  Search,
  BookOpen,
} from 'lucide-react';

interface IdeaItem {
  id: string;
  title: string;
  content: string;
  tags: string;
  pinned: boolean;
  createdAt: string;
}

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<IdeaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Input states
  const [newTitle, setNewTitle] = useState<string>('');
  const [newContent, setNewContent] = useState<string>('');
  const [newTags, setNewTags] = useState<string>('');

  const fetchIdeas = async () => {
    try {
      const res = await fetch('/api/modules/ideas');
      const data = await res.json();
      if (Array.isArray(data)) setIdeas(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIdeas();
  }, []);

  const handleAddIdea = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch('/api/modules/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          content: newContent.trim(),
          tags: newTags.trim() || 'General',
          pinned: false,
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setIdeas((prev) => [created, ...prev]);
        setNewTitle('');
        setNewContent('');
        setNewTags('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePin = async (id: string, currentPinned: boolean) => {
    setIdeas((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pinned: !currentPinned } : item))
    );
    try {
      await fetch('/api/modules/ideas', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, pinned: !currentPinned }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteIdea = async (id: string) => {
    try {
      setIdeas((prev) => prev.filter((i) => i.id !== id));
      await fetch(`/api/modules/ideas?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredIdeas = ideas.filter((idea) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      idea.title.toLowerCase().includes(q) ||
      idea.content.toLowerCase().includes(q) ||
      idea.tags.toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Ideas & Creative Vault
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Rapid Concept Capture & Second Brain Notes
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Search ideas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
          />
        </div>
      </div>

      {/* Quick Add Form */}
      <form
        onSubmit={handleAddIdea}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8">
            <input
              type="text"
              placeholder="Idea title... (e.g. AI-driven prompt synthesizer)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <input
              type="text"
              placeholder="Tags (e.g. Tech, SaaS, Creative)"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <textarea
          placeholder="Elaborate details, architecture notes, reference links..."
          rows={2}
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-xs text-white placeholder-zinc-500 focus:outline-none resize-none"
        />

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Save Idea</span>
          </button>
        </div>
      </form>

      {/* Ideas Grid */}
      <div className="flex-1">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading ideas...
          </div>
        ) : filteredIdeas.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Lightbulb className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero ideas captured</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Jot down fleeting sparks and strategic realizations above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIdeas.map((idea) => (
              <div
                key={idea.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-white leading-snug">{idea.title}</h3>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleTogglePin(idea.id, idea.pinned)}
                        className={`p-1 rounded transition ${
                          idea.pinned ? 'text-amber-400' : 'text-zinc-600 hover:text-zinc-300'
                        }`}
                        title={idea.pinned ? 'Unpin' : 'Pin to top'}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteIdea(idea.id)}
                        className="p-1 rounded text-zinc-600 hover:text-red-400 transition"
                        title="Delete idea"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>

                  {idea.content && (
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans whitespace-pre-wrap">
                      {idea.content}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                    {idea.tags}
                  </span>

                  <span className="text-[10px] font-mono text-zinc-500">
                    {new Date(idea.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

