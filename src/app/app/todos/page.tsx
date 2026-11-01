'use client';

import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Calendar,
  Tag,
  AlertCircle,
  Clock,
  Search,
  Filter,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { NotionTable, ColumnDef } from '@/components/modules/NotionTable';

interface TodoItem {
  id: string;
  title: string;
  dueDate: string | null;
  dayOfWeek: string;
  bucket: string;
  calendarDay: number;
  category: string;
  priority: string;
  completed: boolean;
  pomodorosLogged: number;
  notes?: string;
  createdAt?: string;
}

const BUCKETS = ['All', 'Today', 'Tomorrow', 'Next 7 Days', 'Someday'] as const;
const PRIORITIES = ['High', 'Medium', 'Low'] as const;

function normalizeTodo(raw: any): TodoItem {
  return {
    id: raw.id || `todo_${Date.now()}`,
    title: raw.title || '',
    dueDate: raw.dueDate || null,
    dayOfWeek: raw.dayOfWeek || 'Mon',
    bucket: raw.bucket || 'Today',
    calendarDay: Number(raw.calendarDay) || new Date().getDate(),
    category: raw.category || 'General',
    priority: raw.priority || 'Medium',
    completed: Boolean(raw.completed ?? raw.done),
    pomodorosLogged: Number(raw.pomodorosLogged) || 0,
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function TodosPage() {
  const { items: todos, loading, addItem, deleteItem, updateItem } = useCadenceModule<TodoItem>('todos', normalizeTodo);
  const [activeTab, setActiveTab] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // New todo input state
  const [newTitle, setNewTitle] = useState<string>('');
  const [newPriority, setNewPriority] = useState<string>('Medium');
  const [newBucket, setNewBucket] = useState<string>('Today');
  const [newCategory, setNewCategory] = useState<string>('Work');

  const handleAddTodo = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      priority: newPriority,
      bucket: newBucket,
      category: newCategory,
      completed: false,
      dayOfWeek: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()],
    });

    setNewTitle('');
  };

  const handleToggleTodo = async (id: string, currentCompleted: boolean) => {
    await updateItem(id, { completed: !currentCompleted });
  };

  const filteredTodos = todos.filter((todo) => {
    const matchesBucket = activeTab === 'All' ? true : todo.bucket === activeTab;
    const matchesSearch = (todo.title || '').toLowerCase().includes((searchQuery || '').toLowerCase());
    return matchesBucket && matchesSearch;
  });

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <CheckSquare className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Weekly To-Do List
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Actionable Tasks & Time-Blocked Operations
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center gap-2 text-xs font-mono">
            <span className="text-zinc-500">Completed:</span>
            <span className="text-emerald-400 font-bold">{completedCount}</span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-400">{todos.length}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Bucket Tabs */}
        <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] overflow-x-auto">
          {BUCKETS.map((bucket) => (
            <button
              key={bucket}
              onClick={() => setActiveTab(bucket)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition ${
                activeTab === bucket
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {bucket}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
          />
        </div>
      </div>

      {/* Add Task Input Bar */}
      <form
        onSubmit={handleAddTodo}
        className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex flex-wrap items-center gap-3"
      >
        <input
          type="text"
          required
          placeholder="Add a new task... (Press Enter to save)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1 min-w-[200px] bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none px-2"
        />

        <div className="flex items-center gap-2">
          {/* Priority Picker */}
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-300 focus:outline-none"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p} Prio</option>
            ))}
          </select>

          {/* Bucket Picker */}
          <select
            value={newBucket}
            onChange={(e) => setNewBucket(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-300 focus:outline-none"
          >
            {BUCKETS.filter((b) => b !== 'All').map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <button
            type="submit"
            className="px-4 py-1.5 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add</span>
          </button>
        </div>
      </form>

      {/* Task List: Notion Multi-View Database (Table, Board, Gallery) */}
      <div className="flex-1">
        <NotionTable<TodoItem>
          title="Weekly To-Do Database"
          items={todos}
          groupByKey="bucket"
          groups={['Today', 'Tomorrow', 'Next 7 Days', 'Someday']}
          onAddItem={() => {
            const inputEl = document.querySelector('input[placeholder*="Add a new task"]') as HTMLInputElement;
            if (inputEl) inputEl.focus();
          }}
          onDeleteItem={deleteItem}
          emptyMessage="Zero tasks in database. Type a title above or click + New row."
          columns={[
            {
              key: 'completed',
              header: 'Done',
              width: '70px',
              render: (todo) => (
                <button
                  onClick={() => handleToggleTodo(todo.id, todo.completed)}
                  className="p-1 rounded text-zinc-400 hover:text-white transition"
                >
                  {todo.completed ? (
                    <CheckSquare className="w-4 h-4 text-emerald-400" strokeWidth={2} />
                  ) : (
                    <Square className="w-4 h-4 text-zinc-600" strokeWidth={2} />
                  )}
                </button>
              ),
            },
            {
              key: 'title',
              header: 'Task Title',
              render: (todo) => (
                <span
                  className={`font-medium ${
                    todo.completed ? 'line-through text-zinc-500' : 'text-white'
                  }`}
                >
                  {todo.title}
                </span>
              ),
            },
            {
              key: 'priority',
              header: 'Priority',
              width: '120px',
              render: (todo) => (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                    todo.priority === 'High'
                      ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                      : todo.priority === 'Medium'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20'
                  }`}
                >
                  {todo.priority}
                </span>
              ),
            },
            {
              key: 'bucket',
              header: 'Timeline',
              width: '140px',
              render: (todo) => (
                <span className="text-[11px] font-mono text-zinc-400 bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06]">
                  {todo.bucket}
                </span>
              ),
            },
            {
              key: 'category',
              header: 'Category',
              width: '120px',
              render: (todo) => (
                <span className="text-[11px] font-mono text-zinc-500">
                  {todo.category}
                </span>
              ),
            },
          ]}
          renderCard={(todo) => (
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <button
                  onClick={() => handleToggleTodo(todo.id, todo.completed)}
                  className="mt-0.5 text-zinc-400 hover:text-white"
                >
                  {todo.completed ? (
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Square className="w-4 h-4 text-zinc-600" />
                  )}
                </button>
                <span
                  className={`text-xs font-medium leading-snug ${
                    todo.completed ? 'line-through text-zinc-500' : 'text-white'
                  }`}
                >
                  {todo.title}
                </span>
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase ${
                    todo.priority === 'High'
                      ? 'bg-red-500/15 text-red-400'
                      : 'bg-zinc-500/15 text-zinc-400'
                  }`}
                >
                  {todo.priority}
                </span>
                <span className="text-[10px] font-mono text-zinc-500">
                  {todo.category}
                </span>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}
