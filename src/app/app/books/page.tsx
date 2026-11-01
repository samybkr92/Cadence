'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  Bookmark,
  Layers,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';

interface BookItem {
  id: string;
  title: string;
  author: string;
  status: string; // 'Want to Read' | 'Reading' | 'Completed'
  progressPages: number;
  totalPages: number;
  rating?: number;
  notes?: string;
  createdAt?: string;
}

const STATUSES = ['Want to Read', 'Reading', 'Completed'] as const;

function normalizeBook(raw: any): BookItem {
  const progressPages = Number(raw.progressPages ?? raw.currentPage) || 0;
  const totalPages = Math.max(1, Number(raw.totalPages) || 300);
  return {
    id: raw.id || `book_${Date.now()}`,
    title: raw.title || '',
    author: raw.author || 'Unknown Author',
    status: raw.status || 'Reading',
    progressPages,
    totalPages,
    rating: Number(raw.rating) || 0,
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function BooksPage() {
  const { items: books, loading, addItem, deleteItem, updateItem } = useCadenceModule<BookItem>('books', normalizeBook);
  const [activeTab, setActiveTab] = useState<string>('All');

  // Input states
  const [newTitle, setNewTitle] = useState<string>('');
  const [newAuthor, setNewAuthor] = useState<string>('');
  const [newTotalPages, setNewTotalPages] = useState<number>(300);
  const [newStatus, setNewStatus] = useState<string>('Reading');

  const handleAddBook = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      author: newAuthor.trim() || 'Unknown Author',
      totalPages: Number(newTotalPages) || 300,
      progressPages: 0,
      status: newStatus,
    });

    setNewTitle('');
    setNewAuthor('');
  };

  const handleUpdatePages = async (id: string, delta: number) => {
    const book = books.find((b) => b.id === id);
    if (!book) return;
    const current = Number(book.progressPages) || 0;
    const total = Math.max(1, Number(book.totalPages) || 300);
    const newPages = Math.min(total, Math.max(0, current + delta));
    const newStatus = newPages >= total ? 'Completed' : 'Reading';

    await updateItem(id, { progressPages: newPages, status: newStatus });
  };

  const handleStatusChange = async (id: string, status: string) => {
    await updateItem(id, { status });
  };

  const filteredBooks =
    activeTab === 'All' ? books : books.filter((b) => b.status === activeTab);

  const totalPagesRead = books.reduce((acc, b) => acc + (Number(b.progressPages) || 0), 0);
  const completedCount = books.filter((b) => b.status === 'Completed').length;

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Bookshelf & Reading
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Knowledge Ingestion & Chapter Progression
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center gap-2 text-xs font-mono">
            <span className="text-zinc-500">Pages Read:</span>
            <span className="text-white font-bold">{totalPagesRead}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center gap-2 text-xs font-mono">
            <span className="text-zinc-500">Finished:</span>
            <span className="text-emerald-400 font-bold">{completedCount}</span>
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

      {/* Add Book Form */}
      <form
        onSubmit={handleAddBook}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Book Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Antifragile, Clean Architecture..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Author</label>
            <input
              type="text"
              placeholder="e.g. Nassim Taleb"
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Total Pages</label>
            <input
              type="number"
              placeholder="Pages"
              value={newTotalPages}
              onChange={(e) => setNewTotalPages(Number(e.target.value))}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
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
            <span>Add Book</span>
          </button>
        </div>
      </form>

      {/* Books Grid */}
      <div className="flex-1">
        {loading && books.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading bookshelf...
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <BookOpen className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero books logged</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Add books you are currently reading, queued titles, or completed reads.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.map((book) => {
              const pages = Number(book.progressPages) || 0;
              const total = Math.max(1, Number(book.totalPages) || 300);
              const progressPct = Math.min(100, Math.round((pages / total) * 100));

              return (
                <div
                  key={book.id}
                  className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                          {book.status}
                        </span>
                        <h3 className="text-base font-semibold text-white mt-1.5">{book.title}</h3>
                        <p className="text-xs text-zinc-400 font-mono mt-0.5">{book.author}</p>
                      </div>

                      <button
                        onClick={() => deleteItem(book.id)}
                        className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                        title="Delete book"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    {/* Progress Bar & Stats */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-zinc-500">Progress</span>
                        <span className="text-zinc-200">
                          {pages} / {total} p ({progressPct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/[0.06]">
                        <div
                          className="h-full bg-white transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-3 border-t border-white/[0.04] flex items-center justify-between gap-2">
                    <select
                      value={book.status}
                      onChange={(e) => handleStatusChange(book.id, e.target.value)}
                      className="bg-black/60 border border-white/10 rounded-md px-2 py-1 text-[11px] font-mono text-zinc-300 focus:outline-none cursor-pointer"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1 font-mono text-xs">
                      <button
                        onClick={() => handleUpdatePages(book.id, -10)}
                        className="px-2 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 transition"
                        title="Subtract 10 pages"
                      >
                        -10
                      </button>
                      <button
                        onClick={() => handleUpdatePages(book.id, 10)}
                        className="px-2 py-1 rounded bg-white/[0.08] hover:bg-white text-zinc-300 hover:text-black font-semibold transition"
                        title="Add 10 pages"
                      >
                        +10
                      </button>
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
