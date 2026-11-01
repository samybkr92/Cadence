'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Calendar,
  Tag,
  Clock,
  BookOpen,
  CalendarDays,
  FileText,
  Timer,
  LayoutGrid,
  ListFilter,
  CheckCircle2,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { FlipClock } from '@/components/notion/FlipClock';

interface TodoItem {
  id: string;
  title: string;
  tag: 'To do' | 'In progress' | 'Done';
  dueDate: string;
  notes?: string;
  completed?: boolean;
  createdAt?: string;
}

const DEFAULT_TODOS: TodoItem[] = [
  { id: 't1', title: 'french test prep', tag: 'To do', dueDate: 'January 16, 2026', completed: false },
  { id: 't2', title: 'Rooms by Charlotte Mew Commentary', tag: 'To do', dueDate: 'February 1, 2026 11:59 PM', completed: false },
  { id: 't3', title: 'Algebra Worksheet', tag: 'In progress', dueDate: 'January 27, 2026 11:59 PM', completed: false },
  { id: 't4', title: 'Read pollination chapter', tag: 'Done', dueDate: 'January 7, 2026 11:59 PM', completed: true },
  { id: 't5', title: 'Systèmes d’Exploitation (SE) TP rapport', tag: 'In progress', dueDate: 'November 8, 2026', completed: false },
];

function normalizeTodo(raw: any): TodoItem {
  let tag: 'To do' | 'In progress' | 'Done' = 'To do';
  if (raw.tag === 'In progress' || raw.priority === 'Medium') tag = 'In progress';
  if (raw.tag === 'Done' || raw.completed === true) tag = 'Done';

  return {
    id: raw.id || `todo_${Date.now()}`,
    title: raw.title || 'Untitled task',
    tag,
    dueDate: raw.dueDate || 'January 16, 2026',
    notes: raw.notes || '',
    completed: tag === 'Done' || Boolean(raw.completed),
    createdAt: raw.createdAt,
  };
}

export default function TodosSchoolDashboardPage() {
  const { items: todos, loading, addItem, deleteItem, updateItem } = useCadenceModule<TodoItem>(
    'todos',
    normalizeTodo,
    DEFAULT_TODOS
  );

  const [viewMode, setViewMode] = useState<'table' | 'board'>('table');
  const [quickNote, setQuickNote] = useState<string>('Revise BDD & SE chapters before Thursday TP session.\nCheck test schedule for PAFA.');
  const [newTitle, setNewTitle] = useState<string>('');
  const [newTag, setNewTag] = useState<'To do' | 'In progress' | 'Done'>('To do');
  const [newDueDate, setNewDueDate] = useState<string>('January 16, 2026');

  // Load quick note from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cadence_school_notes');
      if (saved) setQuickNote(saved);
    } catch (e) {}
  }, []);

  const handleNoteChange = (text: string) => {
    setQuickNote(text);
    try {
      localStorage.setItem('cadence_school_notes', text);
    } catch (e) {}
  };

  const handleAddTodo = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      tag: newTag,
      dueDate: newDueDate.trim() || 'January 16, 2026',
      completed: newTag === 'Done',
    });

    setNewTitle('');
  };

  const handleToggleTag = async (todo: TodoItem) => {
    const nextTag: Record<'To do' | 'In progress' | 'Done', 'To do' | 'In progress' | 'Done'> = {
      'To do': 'In progress',
      'In progress': 'Done',
      'Done': 'To do',
    };
    const next = nextTag[todo.tag];
    await updateItem(todo.id, {
      tag: next,
      completed: next === 'Done',
    });
  };

  const tagBadgeStyles = {
    'To do': 'bg-[#2a2a2e] text-zinc-300 border-zinc-700/60',
    'In progress': 'bg-[#1b2b3a] text-[#70b5ff] border-[#254668]',
    'Done': 'bg-[#1b3323] text-[#7ce38b] border-[#265331]',
  };

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Notion Cover Banner */}
      <PageCover
        title="my school dashboard"
        icon="💡"
        coverGradient="from-[#2e2620] via-[#241c19] to-[#141215]"
        coverImage="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1600&auto=format&fit=crop"
        quote="“strive for progress, not perfection.”"
      />

      {/* Main Two-Column Notion Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Column: FlipClock + Navigation Box */}
        <div className="lg:col-span-4 flex flex-col space-y-6">
          {/* Digital Flip Clock */}
          <div className="p-4 sm:p-6 rounded-2xl bg-[#141418] border border-white/[0.08] shadow-xl flex flex-col items-center justify-center">
            <FlipClock color="black" />
          </div>

          {/* Warm Beige Navigation Box */}
          <div className="rounded-2xl bg-[#262118] border border-[#443825] p-5 shadow-lg">
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#d4b483] font-semibold mb-3">
              navigation
            </h3>
            <div className="space-y-2 text-sm">
              <Link
                href="/app/study"
                className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white transition group"
              >
                <span className="text-base">📑</span>
                <span className="font-medium">test schedule</span>
              </Link>
              <Link
                href="/app/study"
                className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white transition group"
              >
                <span className="text-base">📚</span>
                <span className="font-medium">subjects & chapter boards</span>
              </Link>
              <Link
                href="/app/study"
                className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white transition group"
              >
                <span className="text-base">🗓️</span>
                <span className="font-medium">weekly timetable (Sun–Thu)</span>
              </Link>
              <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#d4b483]/15 text-[#f3dfbf] font-medium border border-[#d4b483]/30">
                <span className="text-base">📌</span>
                <span>To do&apos;s</span>
              </div>
              <Link
                href="/app"
                className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white transition group"
              >
                <span className="text-base">🍅</span>
                <span className="font-medium">pomodoro focus</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Notes Box + To-Do Database */}
        <div className="lg:col-span-8 flex flex-col space-y-6">
          {/* Warm Peach Notes Callout Box */}
          <div className="rounded-2xl bg-[#2e2118] border border-[#523924] p-5 shadow-md">
            <div className="flex items-center gap-2 text-[#e3a872] font-medium text-sm mb-2">
              <span className="text-base">📝</span>
              <span className="font-semibold tracking-wide">notes:</span>
            </div>
            <textarea
              value={quickNote}
              onChange={(e) => handleNoteChange(e.target.value)}
              placeholder="write something here..."
              rows={3}
              className="w-full bg-transparent text-sm italic text-[#f7d6b8] placeholder:text-[#a87a55] border-none focus:outline-none resize-none leading-relaxed"
            />
          </div>

          {/* Database Section */}
          <div className="space-y-4">
            {/* Database Header & View Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('table')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                    viewMode === 'table'
                      ? 'bg-white/10 text-white font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span>⊞</span>
                  <span>Table</span>
                </button>
                <button
                  onClick={() => setViewMode('board')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                    viewMode === 'board'
                      ? 'bg-white/10 text-white font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span>𝌀</span>
                  <span>Board</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-zinc-500">
                  {todos.filter((t) => t.tag === 'Done').length}/{todos.length} completed
                </span>
              </div>
            </div>

            {/* Quick Add Row */}
            <form
              onSubmit={handleAddTodo}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-xl bg-white/[0.03] border border-white/[0.08]"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="+ Add a new task (e.g. French test prep, Algebra worksheet...)"
                className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <select
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value as any)}
                  className="bg-[#18181c] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
                >
                  <option value="To do">To do</option>
                  <option value="In progress">In progress</option>
                  <option value="Done">Done</option>
                </select>
                <input
                  type="text"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  placeholder="Due Date"
                  className="w-36 bg-[#18181c] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-white text-black hover:bg-zinc-200 text-xs font-semibold font-mono transition shrink-0"
                >
                  New
                </button>
              </div>
            </form>

            {/* View Mode: Notion Table */}
            {viewMode === 'table' ? (
              <div className="border border-white/[0.08] rounded-xl overflow-hidden bg-[#101013]">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-3 px-4 py-2.5 bg-white/[0.02] border-b border-white/[0.08] text-[11px] font-mono text-zinc-400">
                  <div className="col-span-6 flex items-center gap-1.5">
                    <span>Aa</span>
                    <span>Name</span>
                  </div>
                  <div className="col-span-3 flex items-center gap-1.5">
                    <span>🏷️</span>
                    <span>Tags</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5">
                    <span>📅</span>
                    <span>Due Date</span>
                  </div>
                  <div className="col-span-1 text-right"></div>
                </div>

                {/* Table Rows */}
                <div className="divide-y divide-white/[0.05]">
                  {todos.map((todo) => (
                    <div
                      key={todo.id}
                      className="grid grid-cols-12 gap-3 px-4 py-3 items-center hover:bg-white/[0.02] transition group"
                    >
                      {/* Name */}
                      <div className="col-span-6 flex items-center gap-2.5">
                        <button
                          onClick={() => handleToggleTag(todo)}
                          className="text-zinc-500 hover:text-white transition shrink-0"
                        >
                          {todo.tag === 'Done' ? (
                            <CheckSquare className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Square className="w-4 h-4 text-zinc-600" />
                          )}
                        </button>
                        <span
                          className={`text-sm ${
                            todo.tag === 'Done'
                              ? 'line-through text-zinc-500'
                              : 'text-zinc-200 group-hover:text-white'
                          }`}
                        >
                          {todo.title}
                        </span>
                      </div>

                      {/* Tag pill */}
                      <div className="col-span-3">
                        <button
                          onClick={() => handleToggleTag(todo)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                            tagBadgeStyles[todo.tag]
                          } transition hover:opacity-80`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              todo.tag === 'Done'
                                ? 'bg-emerald-400'
                                : todo.tag === 'In progress'
                                ? 'bg-blue-400'
                                : 'bg-zinc-400'
                            }`}
                          />
                          <span>{todo.tag}</span>
                        </button>
                      </div>

                      {/* Due Date */}
                      <div className="col-span-2 text-xs font-mono text-zinc-400">
                        {todo.dueDate}
                      </div>

                      {/* Delete */}
                      <div className="col-span-1 text-right">
                        <button
                          onClick={() => deleteItem(todo.id)}
                          className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {todos.length === 0 && (
                    <div className="py-8 text-center text-sm font-mono text-zinc-500">
                      No tasks yet. Type above and click New to add.
                    </div>
                  )}
                </div>

                {/* Table Footer */}
                <div className="px-4 py-2 bg-white/[0.01] border-t border-white/[0.08] text-[11px] font-mono text-zinc-500 flex items-center justify-between">
                  <span>COUNT {todos.length}</span>
                </div>
              </div>
            ) : (
              /* View Mode: Notion Kanban Board */
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['To do', 'In progress', 'Done'] as const).map((columnTag) => {
                  const itemsInCol = todos.filter((t) => t.tag === columnTag);
                  return (
                    <div
                      key={columnTag}
                      className="rounded-xl bg-[#121216] border border-white/[0.08] p-3 flex flex-col space-y-3"
                    >
                      <div className="flex items-center justify-between px-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border ${
                              tagBadgeStyles[columnTag]
                            }`}
                          >
                            <span>{columnTag}</span>
                          </span>
                          <span className="text-xs font-mono text-zinc-500">
                            {itemsInCol.length}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2 flex-1 min-h-[120px]">
                        {itemsInCol.map((item) => (
                          <div
                            key={item.id}
                            className="p-3 rounded-lg bg-[#18181d] border border-white/[0.06] hover:border-white/[0.15] transition space-y-2 group"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className={`text-sm font-medium ${
                                  item.tag === 'Done' ? 'line-through text-zinc-500' : 'text-zinc-200'
                                }`}
                              >
                                {item.title}
                              </span>
                              <button
                                onClick={() => deleteItem(item.id)}
                                className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-zinc-400 border-t border-white/[0.04]">
                              <span>📅 {item.dueDate}</span>
                              <button
                                onClick={() => handleToggleTag(item)}
                                className="text-zinc-500 hover:text-white transition"
                              >
                                ⇄
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={async () => {
                          const title = prompt(`Add task to ${columnTag}:`);
                          if (title?.trim()) {
                            await addItem({
                              title: title.trim(),
                              tag: columnTag,
                              dueDate: 'January 16, 2026',
                              completed: columnTag === 'Done',
                            });
                          }
                        }}
                        className="w-full py-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.06] text-xs font-mono text-zinc-400 hover:text-white transition border border-dashed border-white/10"
                      >
                        + New
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
