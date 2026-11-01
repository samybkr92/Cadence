'use client';

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  Bookmark,
  Layers,
} from 'lucide-react';

interface BookItem {
  id: string;
  title: string;
  author: string;
  status: string; // 'Want to Read' | 'Reading' | 'Completed'
  progressPages: number;
  totalPages: number;
  rating: number;
  notes: string;
}

const STATUSES = ['Want to Read', 'Reading', 'Completed'] as const;

export default function BooksPage() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('All');

  // Input states
  const [newTitle, setNewTitle] = useState<string>('');
  const [newAuthor, setNewAuthor] = useState<string>('');
  const [newTotalPages, setNewTotalPages] = useState<number>(300);
  const [newStatus, setNewStatus] = useState<string>('Reading');

  const fetchBooks = async () => {
    try {
      const res = await fetch('/api/modules/books');
      const data = await res.json();
      if (Array.isArray(data)) setBooks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleAddBook = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch('/api/modules/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          author: newAuthor.trim() || 'Unknown Author',
          totalPages: Number(newTotalPages) || 300,
          progressPages: 0,
          status: newStatus,
          rating: 0,
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setBooks((prev) => [...prev, created]);
        setNewTitle('');
        setNewAuthor('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePages = async (id: string, delta: number) => {
    const book = books.find((b) => b.id === id);
    if (!book) return;
    const newPages = Math.min(book.totalPages, Math.max(0, book.progressPages + delta));
    const newStatus = newPages >= book.totalPages ? 'Completed' : 'Reading';

    setBooks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, progressPages: newPages, status: newStatus } : b
      )
    );

    try {
      await fetch('/api/modules/books', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, progressPages: newPages, status: newStatus }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSetRating = async (id: string, rating: number) => {
    setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, rating } : b)));
    try {
      await fetch('/api/modules/books', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, rating }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBook = async (id: string) => {
    try {
      setBooks((prev) => prev.filter((b) => b.id !== id));
      await fetch(`/api/modules/books?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredBooks =
    activeTab === 'All' ? books : books.filter((b) => b.status === activeTab);

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Books & Reading Sanctuary
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Intellectual Digestion & Literature Tracker
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">BOOKS:</span>{' '}
            <span className="text-white font-semibold">{books.length}</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">COMPLETED:</span>{' '}
            <span className="text-emerald-400 font-semibold">
              {books.filter((b) => b.status === 'Completed').length}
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
        onSubmit={handleAddBook}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
      >
        <input
          type="text"
          placeholder="Book title... (e.g. Deep Work, Meditations)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Author name"
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            className="w-36 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none"
          />

          <input
            type="number"
            placeholder="Pages"
            value={newTotalPages}
            onChange={(e) => setNewTotalPages(Number(e.target.value))}
            className="w-20 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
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
            <span>Add Book</span>
          </button>
        </div>
      </form>

      {/* Books Grid */}
      <div className="flex-1">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading library...
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <BookOpen className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero books logged</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Add books currently on your nightstand or reading backlog above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.map((book) => {
              const currentPages = (book as any).currentPage ?? book.progressPages ?? 0;
              const progressPct =
                book.totalPages > 0
                  ? Math.min(100, Math.round((currentPages / book.totalPages) * 100))
                  : 0;

              return (
                <div
                  key={book.id}
                  className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                        {book.status}
                      </span>
                      <h3 className="text-base font-semibold text-white mt-1.5">{book.title}</h3>
                      <p className="text-xs text-zinc-400 font-mono mt-0.5">by {book.author}</p>
                    </div>

                    <button
                      onClick={() => handleDeleteBook(book.id)}
                      className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Delete book"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  {/* Reading Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-zinc-500">
                        {(book as any).currentPage ?? book.progressPages ?? 0} / {book.totalPages} pages
                      </span>
                      <span className="text-white font-semibold">{progressPct}%</span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full bg-white rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        onClick={() => handleUpdatePages(book.id, 10)}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 hover:text-white transition"
                      >
                        +10p
                      </button>
                      <button
                        onClick={() => handleUpdatePages(book.id, 25)}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 hover:text-white transition"
                      >
                        +25p
                      </button>
                      <button
                        onClick={() => handleUpdatePages(book.id, 50)}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 hover:text-white transition"
                      >
                        +50p
                      </button>
                    </div>
                  </div>

                  {/* Rating Stars */}
                  <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase text-zinc-500">Rating</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => handleSetRating(book.id, star)}
                          className={`p-0.5 transition ${
                            book.rating >= star ? 'text-amber-400' : 'text-zinc-600 hover:text-zinc-400'
                          }`}
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

