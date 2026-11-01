'use client';

import React, { useState } from 'react';
import {
  Film,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  Tv,
  Eye,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';

interface MovieItem {
  id: string;
  title: string;
  director: string;
  year: number;
  type: string; // 'Movie' | 'Series' | 'Doc'
  status: string; // 'Watchlist' | 'Watching' | 'Watched'
  rating: number;
  notes?: string;
  createdAt?: string;
}

const TYPES = ['Movie', 'Series', 'Doc'] as const;
const STATUSES = ['Watchlist', 'Watching', 'Watched'] as const;

function normalizeMovie(raw: any): MovieItem {
  return {
    id: raw.id || `mov_${Date.now()}`,
    title: raw.title || '',
    director: raw.director || 'Unknown',
    year: Number(raw.year) || new Date().getFullYear(),
    type: raw.type || raw.genre || 'Movie',
    status: raw.status || 'Watchlist',
    rating: Number(raw.rating) || 0,
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function MoviesPage() {
  const { items: movies, loading, addItem, deleteItem, updateItem } = useCadenceModule<MovieItem>('movies', normalizeMovie);
  const [activeTab, setActiveTab] = useState<string>('All');

  // Input states
  const [newTitle, setNewTitle] = useState<string>('');
  const [newType, setNewType] = useState<string>('Movie');
  const [newDirector, setNewDirector] = useState<string>('');
  const [newYear, setNewYear] = useState<number>(new Date().getFullYear());
  const [newStatus, setNewStatus] = useState<string>('Watchlist');

  const handleAddMovie = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      director: newDirector.trim() || 'Unknown',
      year: Number(newYear) || new Date().getFullYear(),
      type: newType,
      status: newStatus,
      rating: 0,
    });

    setNewTitle('');
    setNewDirector('');
  };

  const handleStatusChange = async (id: string, status: string) => {
    await updateItem(id, { status });
  };

  const handleSetRating = async (id: string, rating: number) => {
    await updateItem(id, { rating });
  };

  const filteredMovies =
    activeTab === 'All' ? movies : movies.filter((m) => m.status === activeTab);

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Film className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Movies & Cinema
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Curated Film, Series & Documentary Watchlist
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center gap-2 text-xs font-mono">
            <span className="text-zinc-500">Watched:</span>
            <span className="text-emerald-400 font-bold">
              {movies.filter((m) => m.status === 'Watched').length}
            </span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-400">{movies.length}</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] w-fit">
        {['All', ...STATUSES].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition ${
              activeTab === tab
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Add Movie Form */}
      <form
        onSubmit={handleAddMovie}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Blade Runner 2049, Severance..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Director / Creator</label>
            <input
              type="text"
              placeholder="e.g. Denis Villeneuve"
              value={newDirector}
              onChange={(e) => setNewDirector(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Type</label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-white/[0.04]">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Title</span>
          </button>
        </div>
      </form>

      {/* Movies Grid */}
      <div className="flex-1">
        {loading && movies.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading titles...
          </div>
        ) : filteredMovies.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Film className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero titles queued</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Add cinema, documentaries, and series you want to watch or review.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMovies.map((movie) => (
              <div
                key={movie.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                          {movie.type}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500">
                          {movie.year}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-white mt-1.5">{movie.title}</h3>
                      <p className="text-xs text-zinc-400 font-mono mt-0.5">{movie.director}</p>
                    </div>

                    <button
                      onClick={() => deleteItem(movie.id)}
                      className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Delete title"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.04] flex items-center justify-between gap-2">
                  {/* Status Picker Pill */}
                  <select
                    value={movie.status}
                    onChange={(e) => handleStatusChange(movie.id, e.target.value)}
                    className="bg-black/60 border border-white/10 rounded-md px-2 py-1 text-[11px] font-mono text-zinc-300 focus:outline-none cursor-pointer"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>

                  {/* 5-Star Rating */}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleSetRating(movie.id, star === movie.rating ? 0 : star)}
                        className={`p-0.5 transition ${
                          star <= movie.rating ? 'text-amber-400' : 'text-zinc-600 hover:text-zinc-400'
                        }`}
                        title={`Rate ${star} stars`}
                      >
                        <Star className="w-3.5 h-3.5 fill-current" strokeWidth={1.5} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
