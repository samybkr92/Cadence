'use client';

import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Calendar,
  Search,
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

  const handleAddTodo = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      priority: newPriority,
      bucket: newBucket,
      category: 'General',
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
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Tasks
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Organize daily tasks, priorities, and deadlines
          </p>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-400">
            <span>Completed: </span>
            <span className="font-medium text-zinc-100">{completedCount}</span>
            <span className="text-zinc-600"> / </span>
            <span>{todos.length}</span>
          </div>
        </div>
      </div>

      {/* Add Task Input Bar */}
      <form
        onSubmit={handleAddTodo}
        className="p-2.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 flex flex-wrap items-center gap-2.5 shadow-sm"
      >
        <input
          type="text"
          required
          placeholder="Add a new task... (Press Enter to save)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1 min-w-[220px] bg-transparent text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none px-2"
        />

        <div className="flex items-center gap-2">
          {/* Priority Picker */}
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value)}
            className="bg-zinc-800/80 border border-zinc-700/60 rounded-md px-2.5 py-1 text-xs text-zinc-300 focus:outline-none cursor-pointer"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p} Priority</option>
            ))}
          </select>

          {/* Bucket Picker */}
          <select
            value={newBucket}
            onChange={(e) => setNewBucket(e.target.value)}
            className="bg-zinc-800/80 border border-zinc-700/60 rounded-md px-2.5 py-1 text-xs text-zinc-300 focus:outline-none cursor-pointer"
          >
            {BUCKETS.filter((b) => b !== 'All').map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <button
            type="submit"
            className="px-3.5 py-1 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add</span>
          </button>
        </div>
      </form>

      {/* Task List: Multi-View Database */}
      <div className="flex-1">
        <NotionTable<TodoItem>
          title="Tasks"
          items={filteredTodos}
          groupByKey="bucket"
          groups={['Today', 'Tomorrow', 'Next 7 Days', 'Someday']}
          onAddItem={() => {
            const inputEl = document.querySelector('input[placeholder*="Add a new task"]') as HTMLInputElement;
            if (inputEl) inputEl.focus();
          }}
          onDeleteItem={deleteItem}
          emptyMessage="No tasks yet. Type a task above to get started."
          columns={[
            {
              key: 'completed',
              header: 'Status',
              width: '60px',
              render: (todo) => (
                <button
                  onClick={() => handleToggleTodo(todo.id, todo.completed)}
                  className="p-1 rounded text-zinc-400 hover:text-zinc-200 transition"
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
              header: 'Task',
              render: (todo) => (
                <span
                  className={`text-xs ${
                    todo.completed ? 'line-through text-zinc-500' : 'text-zinc-200 font-medium'
                  }`}
                >
                  {todo.title}
                </span>
              ),
            },
            {
              key: 'priority',
              header: 'Priority',
              width: '100px',
              render: (todo) => (
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                    todo.priority === 'High'
                      ? 'bg-red-500/10 text-red-400'
                      : todo.priority === 'Medium'
                      ? 'bg-amber-500/10 text-amber-400'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {todo.priority}
                </span>
              ),
            },
            {
              key: 'bucket',
              header: 'Schedule',
              width: '120px',
              render: (todo) => (
                <span className="text-xs text-zinc-400">
                  {todo.bucket}
                </span>
              ),
            },
          ]}
          renderCard={(todo) => (
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <button
                  onClick={() => handleToggleTodo(todo.id, todo.completed)}
                  className="mt-0.5 text-zinc-500 hover:text-zinc-300"
                >
                  {todo.completed ? (
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Square className="w-3.5 h-3.5" />
                  )}
                </button>
                <div
                  className={`text-xs ${
                    todo.completed ? 'line-through text-zinc-500' : 'text-zinc-100 font-medium'
                  }`}
                >
                  {todo.title}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-400 bg-zinc-800/80 px-1.5 py-0.5 rounded">
                  {todo.bucket}
                </span>
                <span
                  className={`text-[10px] font-medium ${
                    todo.priority === 'High'
                      ? 'text-red-400'
                      : todo.priority === 'Medium'
                      ? 'text-amber-400'
                      : 'text-zinc-500'
                  }`}
                >
                  {todo.priority}
                </span>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}
