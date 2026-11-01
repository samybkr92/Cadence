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
  ChevronRight,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';

interface BookItem {
  id: string;
  title: string;
  author: string;
  status: 'Reading' | 'Want to Read' | 'Completed';
  progressPages: number;
  totalPages: number;
  rating?: number;
  coverImage?: string;
  notes?: string;
  createdAt?: string;
}

const DEFAULT_BOOKS: BookItem[] = [
  {
    id: 'b1',
    title: 'Atomic Habits',
    author: 'James Clear',
    status: 'Completed',
    progressPages: 320,
    totalPages: 320,
    rating: 5,
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop',
    notes: 'Habits are the compound interest of self-improvement.',
  },
  {
    id: 'b2',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    status: 'Reading',
    progressPages: 245,
    totalPages: 550,
    rating: 5,
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=800&auto=format&fit=crop',
    notes: 'Crucial for database indexing (B-trees, LSM-trees) and distributed transactions.',
  },
  {
    id: 'b3',
    title: 'Deep Work',
    author: 'Cal Newport',
    status: 'Completed',
    progressPages: 296,
    totalPages: 296,
    rating: 5,
    coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800&auto=format&fit=crop',
    notes: 'The ability to perform deep work is becoming increasingly rare at exactly the same time it is becoming increasingly valuable.',
  },
  {
    id: 'b4',
    title: 'The Pragmatic Programmer',
    author: 'David Thomas, Andrew Hunt',
    status: 'Want to Read',
    progressPages: 0,
    totalPages: 352,
    coverImage: 'https://images.unsplash.com/photo-1532012164546-f432f2e3edd9?q=80&w=800&auto=format&fit=crop',
  },
];

function normalizeBook(raw: any): BookItem {
  const progressPages = Number(raw.progressPages ?? raw.currentPage) || 0;
  const totalPages = Math.max(1, Number(raw.totalPages) || 300);
  let status: 'Reading' | 'Want to Read' | 'Completed' = 'Reading';
  if (progressPages >= totalPages || raw.status === 'Completed') status = 'Completed';
  else if (progressPages === 0 || raw.status === 'Want to Read') status = 'Want to Read';

  return {
    id: raw.id || `book_${Date.now()}`,
    title: raw.title || 'Untitled Book',
    author: raw.author || 'Unknown Author',
    status: raw.status || status,
    progressPages,
    totalPages,
    rating: Number(raw.rating) || 5,
    coverImage: raw.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop',
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function BooksReadingListPage() {
  const { items: books, loading, addItem, deleteItem, updateItem } = useCadenceModule<BookItem>(
    'books',
    normalizeBook,
    DEFAULT_BOOKS
  );

  const [activeTab, setActiveTab] = useState<string>('All');
  const [newTitle, setNewTitle] = useState<string>('');
  const [newAuthor, setNewAuthor] = useState<string>('');
  const [newTotalPages, setNewTotalPages] = useState<number>(300);
  const [newStatus, setNewStatus] = useState<'Reading' | 'Want to Read' | 'Completed'>('Reading');

  const handleAddBook = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      author: newAuthor.trim() || 'Unknown Author',
      totalPages: Number(newTotalPages) || 300,
      progressPages: newStatus === 'Completed' ? Number(newTotalPages) || 300 : 0,
      status: newStatus,
      rating: 5,
      coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop',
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
    const newStatus: 'Reading' | 'Want to Read' | 'Completed' =
      newPages >= total ? 'Completed' : newPages === 0 ? 'Want to Read' : 'Reading';

    await updateItem(id, { progressPages: newPages, status: newStatus });
  };

  const filteredBooks =
    activeTab === 'All' ? books : books.filter((b) => b.status === activeTab);

  const totalPagesRead = books.reduce((acc, b) => acc + (Number(b.progressPages) || 0), 0);
  const completedCount = books.filter((b) => b.status === 'Completed').length;

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Notion Cover Banner */}
      <PageCover
        title="Reading List & Library"
        subtitle="READING TRACKER • BOOK NOTES & SYNTHESIS • PROGRESS BARS"
        icon="📚"
        coverGradient="from-[#291e17] via-[#201815] to-[#121216]"
        coverImage="https://images.unsplash.com/photo-1507842229451-7f01beff9c0d?q=80&w=1600&auto=format&fit=crop"
        quote="“A reader lives a thousand lives before he dies . . . The man who never reads lives only one.”"
      />

      {/* Action Bar & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2">
          {(['All', 'Reading', 'Completed', 'Want to Read'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                activeTab === tab
                  ? 'bg-white text-black font-semibold'
                  : 'bg-white/[0.04] text-zinc-400 hover:text-white'
              }`}
            >
              {tab === 'All' ? '📚 All Books' : tab === 'Reading' ? '📖 Reading' : tab === 'Completed' ? '✅ Finished' : '🔖 Want to Read'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-zinc-400">
          <span>{totalPagesRead} pages read</span>
          <span className="text-emerald-400 font-semibold">{completedCount} books finished</span>
        </div>
      </div>

      {/* Quick Add Form */}
      <form
        onSubmit={handleAddBook}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="+ Add a Book (e.g. Designing Data-Intensive Applications, Clean Code...)"
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
        />
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            placeholder="Author"
            className="w-36 bg-[#18181c] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
          />
          <input
            type="number"
            value={newTotalPages}
            onChange={(e) => setNewTotalPages(parseInt(e.target.value) || 300)}
            placeholder="Pages"
            className="w-20 bg-[#18181c] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
          />
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as any)}
            className="bg-[#18181c] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
          >
            <option value="Reading">Reading</option>
            <option value="Want to Read">Want to Read</option>
            <option value="Completed">Completed</option>
          </select>
          <button
            type="submit"
            className="px-4 py-1.5 rounded-lg bg-white text-black hover:bg-zinc-200 text-xs font-semibold font-mono transition shrink-0"
          >
            Add Book
          </button>
        </div>
      </form>

      {/* Books Gallery Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredBooks.map((book) => {
          const pct = Math.min(
            100,
            Math.round(((book.progressPages || 0) / (book.totalPages || 1)) * 100)
          );
          return (
            <div
              key={book.id}
              className="rounded-2xl bg-[#141418] border border-white/[0.08] hover:border-white/[0.18] transition shadow-lg overflow-hidden flex flex-col justify-between group"
            >
              {/* Cover Image Thumbnail */}
              <div className="w-full h-44 relative bg-zinc-900 overflow-hidden">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute top-3 right-3">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-medium backdrop-blur-md ${
                      book.status === 'Completed'
                        ? 'bg-emerald-500/80 text-white'
                        : book.status === 'Reading'
                        ? 'bg-blue-500/80 text-white'
                        : 'bg-black/60 text-zinc-300'
                    }`}
                  >
                    {book.status}
                  </span>
                </div>
              </div>

              {/* Book Info */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-white group-hover:text-amber-300 transition line-clamp-1">
                    {book.title}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">{book.author}</p>
                  {book.notes && (
                    <p className="text-[11px] italic text-zinc-500 mt-2 line-clamp-2">
                      &ldquo;{book.notes}&rdquo;
                    </p>
                  )}
                </div>

                {/* Reading Progress */}
                <div className="space-y-1.5 pt-2 border-t border-white/[0.05]">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-zinc-400">
                      {book.progressPages}/{book.totalPages} p.
                    </span>
                    <span
                      className={`font-bold ${
                        pct === 100 ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct === 100 ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Page Adjustment Buttons */}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => handleUpdatePages(book.id, -10)}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[10px] font-mono text-zinc-400"
                    >
                      -10p
                    </button>
                    <button
                      onClick={() => handleUpdatePages(book.id, 25)}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[10px] font-mono text-zinc-200"
                    >
                      +25p
                    </button>
                    <button
                      onClick={() => deleteItem(book.id)}
                      className="text-zinc-600 hover:text-rose-400 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
