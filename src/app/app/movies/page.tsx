'use client';

import React, { useState } from 'react';
import {
  Film,
  Plus,
  Trash2,
  Tv,
  Eye,
  Star,
  Play,
  Check,
  Search,
  Pencil,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';

interface MovieItem {
  id: string;
  title: string;
  type: string; // 'TV Show' | 'Movie'
  genres: string[];
  status: 'watching' | 'to_watch' | 'watched';
  platform?: string;
  rating?: number;
  posterUrl?: string;
  createdAt?: string;
}

function normalizeMovie(raw: any): MovieItem {
  return {
    id: raw.id || `mov_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    title: raw.title || 'Untitled Title',
    type: raw.type || 'Movie',
    genres: Array.isArray(raw.genres)
      ? raw.genres
      : typeof raw.genres === 'string'
      ? raw.genres.split(',').map((s: string) => s.trim())
      : ['Drama'],
    status: raw.status || 'to_watch',
    platform: raw.platform || 'Netflix',
    rating: Number(raw.rating) || 0,
    posterUrl: raw.posterUrl || '',
    createdAt: raw.createdAt,
  };
}

export default function MoviesPage() {
  const { items: movies, loading, addItem, deleteItem, updateItem } = useCadenceModule<MovieItem>(
    'movies',
    normalizeMovie
  );

  const [activeTab, setActiveTab] = useState<'watching' | 'to_watch' | 'watched' | 'all'>('watching');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Quick Add / Edit Modal state
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newType, setNewType] = useState<'TV Show' | 'Movie'>('TV Show');
  const [newGenre, setNewGenre] = useState<string>('');
  const [newPlatform, setNewPlatform] = useState<string>('Netflix');
  const [newStatus, setNewStatus] = useState<'watching' | 'to_watch' | 'watched'>('watching');
  const [newPosterUrl, setNewPosterUrl] = useState<string>('');

  const openAddModal = (type: 'TV Show' | 'Movie' = 'TV Show') => {
    setEditingId(null);
    setNewTitle('');
    setNewType(type);
    setNewGenre('');
    setNewPlatform('Netflix');
    setNewStatus('watching');
    setNewPosterUrl('');
    setShowAddModal(true);
  };

  const openEditModal = (item: MovieItem) => {
    setEditingId(item.id);
    setNewTitle(item.title);
    setNewType(item.type === 'Movie' ? 'Movie' : 'TV Show');
    setNewGenre((item.genres || []).join(', '));
    setNewPlatform(item.platform || 'Netflix');
    setNewStatus(item.status || 'to_watch');
    setNewPosterUrl(item.posterUrl || '');
    setShowAddModal(true);
  };

  React.useEffect(() => {
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'movie') openAddModal();
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      openAddModal();
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []);

  React.useEffect(() => {
    if (!showAddModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAddModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddModal]);

  const handleCreateTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const payload = {
      title: newTitle.trim(),
      type: newType,
      genres: newGenre.split(',').map((s) => s.trim()).filter(Boolean),
      platform: newPlatform,
      status: newStatus,
      posterUrl: newPosterUrl.trim() || undefined,
    };

    if (editingId) {
      await updateItem(editingId, payload);
    } else {
      await addItem(payload);
    }

    setEditingId(null);
    setNewTitle('');
    setNewGenre('');
    setNewPosterUrl('');
    setShowAddModal(false);
  };

  const filteredMovies = movies.filter((m) => {
    const matchesTab = activeTab === 'all' ? true : m.status === activeTab;
    const matchesPlatform =
      selectedPlatform === 'All' ? true : m.platform === selectedPlatform;
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesPlatform && matchesSearch;
  });

  return (
    <div className="w-full min-h-full p-4 sm:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Notion Cover Header */}
      <PageCover
        pageId="movies"
        title="Watchlist"
        subtitle="Films and shows to watch."
        coverGradient="from-[#4a1515] via-[#2d1212] to-[#121217]"
      >
        <button
          onClick={() => openAddModal('TV Show')}
          className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs font-mono flex items-center gap-1.5 shadow-lg hover:bg-zinc-200 transition"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>Add Title</span>
        </button>
      </PageCover>

      {/* Main Content Layout (3-Column Layout from Image 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Quick Actions & History Filters */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-2.5">
            <button
              onClick={() => openAddModal('TV Show')}
              className="w-full py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-mono text-zinc-200 flex items-center gap-2 transition"
            >
              <Tv className="w-4 h-4 text-amber-400" />
              <span>New show</span>
            </button>

            <button
              onClick={() => openAddModal('Movie')}
              className="w-full py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-mono text-zinc-200 flex items-center gap-2 transition"
            >
              <Film className="w-4 h-4 text-emerald-400" />
              <span>New movie</span>
            </button>
          </div>

          {/* History Section */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 font-bold">
              History
            </span>
            <div className="space-y-1">
              <button
                onClick={() => setActiveTab('watched')}
                className={`w-full py-1.5 px-3 rounded-lg text-xs font-mono flex items-center justify-between transition ${
                  activeTab === 'watched'
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5" />
                  <span>Watched</span>
                </span>
                <span>{movies.filter((m) => m.status === 'watched').length}</span>
              </button>

              <button
                onClick={() => setActiveTab('all')}
                className={`w-full py-1.5 px-3 rounded-lg text-xs font-mono flex items-center justify-between transition ${
                  activeTab === 'all'
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5" />
                  <span>All Titles</span>
                </span>
                <span>{movies.length}</span>
              </button>
            </div>
          </div>

          {/* Platforms Filter */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-2.5">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 font-bold">
              Platforms
            </span>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Netflix', 'HBO Max', 'Disney+', 'Prime'].map((plt) => (
                <button
                  key={plt}
                  onClick={() => setSelectedPlatform(plt)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition ${
                    selectedPlatform === plt
                      ? 'bg-white text-black font-bold'
                      : 'bg-white/[0.04] text-zinc-400 hover:text-white'
                  }`}
                >
                  {plt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Middle & Right Column: Media Gallery (Image 2) */}
        <div className="lg:col-span-9 space-y-4">
          {/* Watching vs To Watch Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/[0.08]">
              <button
                onClick={() => setActiveTab('watching')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                  activeTab === 'watching'
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>Watching</span>
                <span className="text-[10px] bg-black/40 px-1.5 rounded-full">
                  {movies.filter((m) => m.status === 'watching').length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('to_watch')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                  activeTab === 'to_watch'
                    ? 'bg-sky-400/20 text-sky-300 border border-sky-400/30 font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>To Watch</span>
                <span className="text-[10px] bg-black/40 px-1.5 rounded-full">
                  {movies.filter((m) => m.status === 'to_watch').length}
                </span>
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Search titles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/[0.03] border border-white/[0.08] rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 font-mono w-48 sm:w-60"
              />
            </div>
          </div>

          {/* Media Posters Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredMovies.length === 0 ? (
              <div className="col-span-full py-16 text-center text-zinc-500 font-mono text-xs rounded-2xl border border-white/[0.08] bg-white/[0.01]">
                No titles in this section. Click &ldquo;+ Add Title&rdquo; to add to your cinema log.
              </div>
            ) : (
              filteredMovies.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#111116] border border-white/[0.08] hover:border-white/20 transition overflow-hidden shadow-xl flex flex-col justify-between group"
                >
                  {/* Poster Thumbnail */}
                  <div className="w-full h-44 relative overflow-hidden bg-zinc-900">
                    {item.posterUrl ? (
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-700">
                        <Film className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-black/70 backdrop-blur-md text-white border border-white/10 font-bold">
                        {item.platform || 'Streaming'}
                      </span>
                    </div>
                  </div>

                  {/* Details Card Content */}
                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-display-modern font-bold text-white tracking-tight line-clamp-1">
                        {item.title}
                      </h4>

                      <div className="flex flex-wrap gap-1 mt-1.5">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-rose-500/15 text-rose-300 border border-rose-500/20 font-semibold">
                          {item.type}
                        </span>
                        {item.genres.map((g) => (
                          <span
                            key={g}
                            className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white/[0.04] text-zinc-400 border border-white/[0.06]"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Status & Actions Footer */}
                    <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          updateItem(item.id, {
                            status: e.target.value as 'watching' | 'to_watch' | 'watched',
                          })
                        }
                        className="bg-black/50 border border-white/10 rounded px-2 py-0.5 text-[10px] font-mono text-zinc-300 focus:outline-none cursor-pointer"
                      >
                        <option value="watching">Watching</option>
                        <option value="to_watch">To Watch</option>
                        <option value="watched">Watched</option>
                      </select>

                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 p-1 text-zinc-500 hover:text-white transition"
                          title="Edit title"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 p-1 text-zinc-500 hover:text-rose-400 transition"
                          title="Delete title"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Title Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#14141a] border border-white/15 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-display-modern font-bold text-white">
                {editingId ? 'Edit Movie or TV Show' : 'Add Movie or TV Show'}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-500 hover:text-white font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTitle} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Title</label>
                <input
                  autoFocus
                  type="text"
                  required
                  placeholder="Title of movie or series..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as 'TV Show' | 'Movie')}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="TV Show">TV Show</option>
                    <option value="Movie">Movie</option>
                  </select>
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Platform</label>
                  <select
                    value={newPlatform}
                    onChange={(e) => setNewPlatform(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="Netflix">Netflix</option>
                    <option value="HBO Max">HBO Max</option>
                    <option value="Disney+">Disney+</option>
                    <option value="Prime">Prime Video</option>
                    <option value="Cinema">Cinema / Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Genres (comma separated)</label>
                <input
                  type="text"
                  placeholder="Drama, Thriller, Sci-Fi..."
                  value={newGenre}
                  onChange={(e) => setNewGenre(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Poster Image URL (optional)</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={newPosterUrl}
                  onChange={(e) => setNewPosterUrl(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Initial Status</label>
                <select
                  value={newStatus}
                  onChange={(e) =>
                    setNewStatus(e.target.value as 'watching' | 'to_watch' | 'watched')
                  }
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                >
                  <option value="watching">Currently Watching</option>
                  <option value="to_watch">To Watch</option>
                  <option value="watched">Watched</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200"
                >
                  Save Title
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="movies" />
    </div>
  );
}
