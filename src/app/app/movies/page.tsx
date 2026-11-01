'use client';

import React, { useState, useEffect } from 'react';
import {
  Film,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  Tv,
  Eye,
} from 'lucide-react';

interface MovieItem {
  id: string;
  title: string;
  director: string;
  year: number;
  type: string; // 'Movie' | 'Series' | 'Doc'
  status: string; // 'Watchlist' | 'Watching' | 'Watched'
  rating: number;
  notes: string;
}

const TYPES = ['Movie', 'Series', 'Doc'] as const;
const STATUSES = ['Watchlist', 'Watching', 'Watched'] as const;

export default function MoviesPage() {
  const [movies, setMovies] = useState<MovieItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('All');

  // Input states
  const [newTitle, setNewTitle] = useState<string>('');
  const [newType, setNewType] = useState<string>('Movie');
  const [newDirector, setNewDirector] = useState<string>('');
  const [newYear, setNewYear] = useState<number>(new Date().getFullYear());
  const [newStatus, setNewStatus] = useState<string>('Watchlist');

  const fetchMovies = async () => {
    try {
      const res = await fetch('/api/modules/movies');
      const data = await res.json();
      if (Array.isArray(data)) setMovies(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleAddMovie = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch('/api/modules/movies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          director: newDirector.trim() || 'Unknown',
          year: Number(newYear) || new Date().getFullYear(),
          type: newType,
          status: newStatus,
          rating: 0,
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setMovies((prev) => [...prev, created]);
        setNewTitle('');
        setNewDirector('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    setMovies((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    try {
      await fetch('/api/modules/movies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSetRating = async (id: string, rating: number) => {
    setMovies((prev) => prev.map((m) => (m.id === id ? { ...m, rating } : m)));
    try {
      await fetch('/api/modules/movies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, rating }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMovie = async (id: string) => {
    try {
      setMovies((prev) => prev.filter((m) => m.id !== id));
      await fetch(`/api/modules/movies?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredMovies =
    activeTab === 'All' ? movies : movies.filter((m) => m.status === activeTab);

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Film className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Cinema & Media Watchlist
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Curated Filmography & Documentary Archive
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">TITLES:</span>{' '}
            <span className="text-white font-semibold">{movies.length}</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">WATCHED:</span>{' '}
            <span className="text-emerald-400 font-semibold">
              {movies.filter((m) => m.status === 'Watched').length}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] w-fit">
        {['All', ...STATUSES].map((status) => (
          <button
            key={status}
            onClick={() => setActiveTab(status)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition ${
              activeTab === status
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Quick Add Bar */}
      <form
        onSubmit={handleAddMovie}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
      >
        <input
          type="text"
          placeholder="Movie or series title... (e.g. Oppenheimer, Succession)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Director / Studio"
            value={newDirector}
            onChange={(e) => setNewDirector(e.target.value)}
            className="w-36 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none"
          />

          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Title</span>
          </button>
        </div>
      </form>

      {/* Movies Grid */}
      <div className="flex-1">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading watchlist...
          </div>
        ) : filteredMovies.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Film className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero cinema titles logged</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Keep track of cinema masterpieces, documentaries, and series above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMovies.map((movie) => (
              <div
                key={movie.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                        {movie.type || (movie as any).genre || 'Movie'}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-500">{movie.year}</span>
                    </div>
                    <h3 className="text-base font-semibold text-white mt-1.5">{movie.title}</h3>
                    {movie.director && (
                      <p className="text-xs text-zinc-400 font-mono mt-0.5">Dir: {movie.director}</p>
                    )}
                  </div>

                  <button
                    onClick={() => handleDeleteMovie(movie.id)}
                    className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete title"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>

                {/* Status Switcher & Rating */}
                <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
                  <select
                    value={movie.status}
                    onChange={(e) => handleStatusChange(movie.id, e.target.value)}
                    className="bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-zinc-300 focus:outline-none"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleSetRating(movie.id, star)}
                        className={`p-0.5 transition ${
                          movie.rating >= star ? 'text-amber-400' : 'text-zinc-600 hover:text-zinc-400'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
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

