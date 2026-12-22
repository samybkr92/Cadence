'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  Bookmark,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';
import { ChartCard, Donut, GroupedBars } from '@/components/charts/Charts';

interface BookItem {
  id: string;
  title: string;
  author: string;
  status: 'Reading' | 'Want to Read' | 'Completed';
  progressPages: number;
  totalPages: number;
}

function normalizeBook(raw: any): BookItem {
  return {
    id: raw.id || `book_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    title: raw.title || 'Untitled Book',
    author: raw.author || 'Unknown Author',
    status: raw.status || 'Reading',
    progressPages: Number(raw.progressPages) || 0,
    totalPages: Number(raw.totalPages) || 300,
  };
}

export default function BooksPage() {
  const { items: books, addItem, deleteItem, updateItem } = useCadenceModule<BookItem>(
    'books',
    normalizeBook
  );

  const [activeTab, setActiveTab] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newAuthor, setNewAuthor] = useState<string>('');
  const [newTotalPages, setNewTotalPages] = useState<string>('300');
  const [newStatus, setNewStatus] = useState<'Reading' | 'Want to Read' | 'Completed'>('Reading');
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editingPageVal, setEditingPageVal] = useState<string>('');

  React.useEffect(() => {
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'book') setShowAddModal(true);
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      setShowAddModal(true);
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

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const total = Math.max(1, parseInt(newTotalPages, 10) || 300);

    await addItem({
      title: newTitle.trim(),
      author: newAuthor.trim() || 'Unknown Author',
      totalPages: total,
      progressPages: newStatus === 'Completed' ? total : 0,
      status: newStatus,
    });

    setNewTitle('');
    setNewAuthor('');
    setNewTotalPages('300');
    setShowAddModal(false);
  };

  const handleSetPages = async (id: string, targetPage: number) => {
    const book = books.find((b) => b.id === id);
    if (!book) return;
    const total = Math.max(1, Number(book.totalPages) || 300);
    const newPages = Math.min(total, Math.max(0, Math.round(targetPage)));
    const nextStatus: 'Reading' | 'Want to Read' | 'Completed' =
      newPages >= total ? 'Completed' : newPages === 0 ? 'Want to Read' : 'Reading';
    await updateItem(id, { progressPages: newPages, status: nextStatus });
  };

  const handleStepPages = async (id: string, delta: number) => {
    const book = books.find((b) => b.id === id);
    if (!book) return;
    await handleSetPages(id, (Number(book.progressPages) || 0) + delta);
  };

  const commitPageEdit = () => {
    if (!editingPageId) return;
    const parsed = parseInt(editingPageVal, 10);
    if (!isNaN(parsed)) handleSetPages(editingPageId, parsed);
    setEditingPageId(null);
  };

  const filteredBooks =
    activeTab === 'All' ? books : books.filter((b) => b.status === activeTab);

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      <PageCover
        pageId="books"
        title="Reading"
        subtitle="Books you are reading and want to read."
        coverGradient="from-[#221c2e] via-[#1c1824] to-[#121118]"
      >
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs font-mono flex items-center gap-1.5 shadow-lg hover:bg-zinc-200 transition"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>Add Book</span>
        </button>
      </PageCover>

      {books.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5">
            <ChartCard title="Your shelf" subtitle="Books by status" color="#f472b6">
              <Donut
                size={150}
                centerValue={String(books.length)}
                centerLabel="books"
                data={(['Reading', 'Want to Read', 'Completed'] as const)
                  .map((st) => ({ name: st, value: books.filter((b) => b.status === st).length }))
                  .filter((d) => d.value > 0)}
              />
            </ChartCard>
          </div>
          <div className="lg:col-span-7">
            <ChartCard title="Pages read" subtitle={`${books.reduce((a, b) => a + Math.min(b.progressPages, b.totalPages), 0)} pages so far`} color="#60a5fa">
              <GroupedBars
                height={170}
                data={books.slice(0, 8).map((b) => ({ label: b.title.length > 12 ? b.title.slice(0, 11) + '…' : b.title, read: Math.min(b.progressPages, b.totalPages), left: Math.max(0, b.totalPages - b.progressPages) }))}
                series={[
                  { key: 'read', label: 'Read', color: '#f472b6' },
                  { key: 'left', label: 'Remaining', color: 'rgba(255,255,255,0.12)' },
                ]}
              />
            </ChartCard>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
        <div className="shrink-0 flex items-center gap-1.5 p-1 rounded-xl bg-black/60 border border-white/10 max-w-full overflow-x-auto scrollbar-none">
          {['All', 'Reading', 'Want to Read', 'Completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-mono transition min-h-[34px] flex items-center justify-center ${
                activeTab === tab
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-zinc-500">{filteredBooks.length} books</span>
      </div>

      {/* Books List / Grid */}
      {filteredBooks.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-dashed border-white/10 bg-white/[0.01] flex flex-col items-center justify-center space-y-2">
          <div className="text-sm font-bold text-white">Your Reading Shelf is Empty</div>
          <p className="text-xs font-mono text-zinc-500">Click &quot;Add Book&quot; above to log reading.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredBooks.map((book) => {
            const pct = Math.min(
              100,
              Math.round(((book.progressPages || 0) / (book.totalPages || 1)) * 100)
            );
            return (
              <div
                key={book.id}
                className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08] hover:border-white/20 transition space-y-3"
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-white/5 text-zinc-300">
                    {book.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteItem(book.id)}
                    className="text-zinc-600 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{book.title}</h4>
                  <p className="text-xs text-zinc-400">{book.author}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-zinc-400">
                    {editingPageId === book.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitPageEdit();
                        }}
                        className="flex items-center gap-1"
                      >
                        <input
                          autoFocus
                          type="number"
                          min="0"
                          max={book.totalPages}
                          value={editingPageVal}
                          onChange={(e) => setEditingPageVal(e.target.value)}
                          onBlur={commitPageEdit}
                          onKeyDown={(e) => { if (e.key === 'Escape') setEditingPageId(null); }}
                          className="w-14 bg-black/50 border border-white/20 rounded px-1.5 py-0.5 text-[11px] text-white focus:outline-none"
                        />
                        <span>/{book.totalPages} p.</span>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPageId(book.id);
                          setEditingPageVal(String(book.progressPages));
                        }}
                        title="Click to jump to a page"
                        className="hover:text-white transition"
                      >
                        {book.progressPages}/{book.totalPages} p.
                      </button>
                    )}
                    <span className="font-bold text-emerald-400">{pct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleStepPages(book.id, -10)}
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[10px] font-mono text-zinc-400"
                  >
                    -10p
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepPages(book.id, 25)}
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[10px] font-mono text-zinc-200"
                  >
                    +25p
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="max-w-md w-full bg-[#141418] border border-white/20 rounded-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Add Book</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddBook} className="space-y-3 text-xs font-mono">
              <div>
                <label className="text-zinc-400 block mb-1">Title</label>
                <input
                  autoFocus
                  type="text"
                  required
                  placeholder="e.g. Sapiens"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Author</label>
                <input
                  type="text"
                  placeholder="Author..."
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1">Pages</label>
                  <input
                    type="number"
                    min="1"
                    value={newTotalPages}
                    onChange={(e) => setNewTotalPages(e.target.value)}
                    placeholder="300"
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as any)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="Reading">Reading</option>
                    <option value="Want to Read">Want to Read</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200"
                >
                  Save Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="books" />
    </div>
  );
}
