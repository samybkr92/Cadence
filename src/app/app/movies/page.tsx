'use client';

import React, { useState } from 'react';
import {
  Film,
  Plus,
  Trash2,
  Star,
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

  const watchedCount = movies.filter((m) => m.status === 'Watched').length;

  return (
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Movies & Watchlist
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Keep track of movies, documentaries, and TV series
          </p>
        </div>

        <div className="px-3 py-1 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-400">
          <span>Watched: </span>
          <span className="font-medium text-zinc-100">{watchedCount}</span>
          <span className="text-zinc-600"> / </span>
          <span>{movies.length}</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-zinc-900/60 p-1 rounded-lg border border-zinc-800/80 w-fit">
        {['All', ...STATUSES].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition ${
              activeTab === tab
                ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Add Movie Form */}
      <form
        onSubmit={handleAddMovie}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-4">
            <input
              type="text"
              required
              placeholder="Title (e.g. Interstellar, Severance)..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-3">
            <input
              type="text"
              placeholder="Director / Creator..."
              value={newDirector}
              onChange={(e) => setNewDirector(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-2">
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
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
      </form>

      {/* Movies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredMovies.length === 0 ? (
          <div className="col-span-full py-12 text-center text-zinc-400 text-xs rounded-xl border border-zinc-800/80 bg-zinc-900/20">
            No titles in this list. Add a movie or show above.
          </div>
        ) : (
          filteredMovies.map((movie) => (
            <div
              key={movie.id}
              className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 hover:border-zinc-700 transition space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-zinc-100">{movie.title}</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {movie.director} · {movie.year}
                    </p>
                  </div>
                  <span className="text-[11px] text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded">
                    {movie.type}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60">
                <div className="flex items-center gap-2">
                  <select
                    value={movie.status}
                    onChange={(e) => handleStatusChange(movie.id, e.target.value)}
                    className="bg-zinc-800/80 border border-zinc-700/60 rounded px-2 py-0.5 text-xs text-zinc-300 focus:outline-none cursor-pointer"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>

                  {/* 5-Star Rating */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleSetRating(movie.id, star === movie.rating ? 0 : star)}
                        className="text-zinc-600 hover:text-amber-400 transition"
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            star <= (movie.rating || 0)
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-zinc-700'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => deleteItem(movie.id)}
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
