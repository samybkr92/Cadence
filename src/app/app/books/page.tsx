'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { NotionTable } from '@/components/modules/NotionTable';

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

  const totalPagesRead = books.reduce((acc, b) => acc + (Number(b.progressPages) || 0), 0);
  const completedCount = books.filter((b) => b.status === 'Completed').length;

  return (
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Books Library
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Keep track of what you are reading, queued, and completed
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-400">
            <span>Finished: </span>
            <span className="font-medium text-zinc-100">{completedCount}</span>
            <span className="text-zinc-600"> · </span>
            <span>Pages read: </span>
            <span className="font-medium text-zinc-100">{totalPagesRead}</span>
          </div>
        </div>
      </div>

      {/* Add Book Bar */}
      <form
        onSubmit={handleAddBook}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5">
            <input
              type="text"
              required
              placeholder="Book title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-3">
            <input
              type="text"
              placeholder="Author..."
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-2">
            <input
              type="number"
              placeholder="Pages"
              value={newTotalPages || ''}
              onChange={(e) => setNewTotalPages(parseInt(e.target.value) || 300)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500 font-mono"
            />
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
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Book</span>
          </button>
        </div>
      </form>

      {/* Books Multi-View Database */}
      <div className="flex-1">
        <NotionTable<BookItem>
          title="Books"
          items={books}
          groupByKey="status"
          groups={['Reading', 'Want to Read', 'Completed']}
          onAddItem={() => {
            const inputEl = document.querySelector('input[placeholder*="Book title"]') as HTMLInputElement;
            if (inputEl) inputEl.focus();
          }}
          onDeleteItem={deleteItem}
          emptyMessage="No books logged yet. Add a book above to start your reading list."
          columns={[
            {
              key: 'title',
              header: 'Title & Author',
              render: (book) => (
                <div>
                  <div className="font-medium text-zinc-200 text-xs">{book.title}</div>
                  <div className="text-[11px] text-zinc-400">{book.author}</div>
                </div>
              ),
            },
            {
              key: 'status',
              header: 'Status',
              width: '130px',
              render: (book) => (
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                    book.status === 'Completed'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : book.status === 'Reading'
                      ? 'bg-blue-500/10 text-blue-400'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {book.status}
                </span>
              ),
            },
            {
              key: 'progressPages',
              header: 'Reading Progress',
              width: '200px',
              render: (book) => {
                const pct = Math.round((book.progressPages / book.totalPages) * 100);
                return (
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-zinc-200 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-zinc-400 w-16 text-right font-mono">
                      {book.progressPages}/{book.totalPages}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleUpdatePages(book.id, 10)}
                        className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                      >
                        +10p
                      </button>
                    </div>
                  </div>
                );
              },
            },
          ]}
          renderCard={(book) => (
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-zinc-100">{book.title}</div>
                  <div className="text-[11px] text-zinc-400">{book.author}</div>
                </div>
                <span className="text-[10px] text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">
                  {book.status}
                </span>
              </div>
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Progress</span>
                  <span className="font-mono">{book.progressPages} / {book.totalPages} pages</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-zinc-200 rounded-full"
                    style={{ width: `${Math.round((book.progressPages / book.totalPages) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}
