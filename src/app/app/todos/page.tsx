'use client';

import React, { useState, useEffect } from 'react';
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
  notes: string;
  createdAt: string;
}

export default function TodosPage() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // New todo input state
  const [newTitle, setNewTitle] = useState<string>('');
  const [newPriority, setNewPriority] = useState<string>('Medium');
  const [newBucket, setNewBucket] = useState<string>('Today');
  const [newCategory, setNewCategory] = useState<string>('Work');

  const fetchTodos = async () => {
    try {
      const res = await fetch('/api/modules/todos');
      const data = await res.json();
      if (Array.isArray(data)) setTodos(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleAddTodo = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch('/api/modules/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          priority: newPriority,
          bucket: newBucket,
          category: newCategory,
          dayOfWeek: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()],
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setTodos((prev) => [created, ...prev]);
        setNewTitle('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleTodo = async (id: string, currentCompleted: boolean) => {
    try {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !currentCompleted } : t))
      );
      await fetch('/api/modules/todos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, completed: !currentCompleted }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      setTodos((prev) => prev.filter((t) => t.id !== id));
      await fetch(`/api/modules/todos?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTodos = todos.filter((todo) => {
    if (activeTab === 'Today' && todo.bucket !== 'Today') return false;
    if (activeTab === 'Tomorrow' && todo.bucket !== 'Tomorrow') return false;
    if (activeTab === 'Upcoming' && todo.bucket !== 'Next 7 days') return false;
    if (activeTab === 'Completed' && !todo.completed) return false;
    if (activeTab === 'Pending' && todo.completed) return false;
    if (searchQuery && !todo.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const totalCount = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <CheckSquare className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                To-Do Operations
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Disciplined Task Queue & Execution Engine
              </p>
            </div>
          </div>
        </div>

        {/* Stats Pill Badges */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">PENDING:</span>{' '}
            <span className="text-white font-semibold">{pendingCount}</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">DONE:</span>{' '}
            <span className="text-emerald-400 font-semibold">{completedCount}</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">TOTAL:</span>{' '}
            <span className="text-white font-semibold">{totalCount}</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] overflow-x-auto">
          {['All', 'Today', 'Tomorrow', 'Upcoming', 'Pending', 'Completed'].map((tab) => (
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

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
          />
        </div>
      </div>

      {/* Quick Add Bar */}
      <form
        onSubmit={handleAddTodo}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
      >
        <input
          type="text"
          placeholder="Add a new task title... (Press Enter)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <select
            value={newBucket}
            onChange={(e) => setNewBucket(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            <option value="Today">Today</option>
            <option value="Tomorrow">Tomorrow</option>
            <option value="Next 7 days">Next 7 days</option>
          </select>

          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Studies">Studies</option>
            <option value="Health">Health</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add</span>
          </button>
        </div>
      </form>

      {/* Task List Table */}
      <div className="flex-1 rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading tasks...
          </div>
        ) : filteredTodos.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-center space-y-3">
            <CheckSquare className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero tasks in this view</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Enter your first task in the bar above to initialize your execution queue.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className="group flex items-center justify-between p-4 hover:bg-white/[0.03] transition-all"
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0 mr-4">
                  <button
                    onClick={() => handleToggleTodo(todo.id, todo.completed)}
                    className="text-zinc-500 hover:text-white transition shrink-0"
                  >
                    {todo.completed ? (
                      <CheckSquare className="w-5 h-5 text-white" strokeWidth={2} />
                    ) : (
                      <Square className="w-5 h-5 text-zinc-600" strokeWidth={1.75} />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <span
                      className={`text-sm tracking-wide ${
                        todo.completed
                          ? 'line-through text-zinc-500 font-normal'
                          : 'text-zinc-100 font-medium'
                      }`}
                    >
                      {todo.title}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider ${
                      todo.priority === 'High'
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                        : todo.priority === 'Medium'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        : 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20'
                    }`}
                  >
                    {todo.priority}
                  </span>

                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                    {todo.bucket}
                  </span>

                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                    {todo.category}
                  </span>

                  <button
                    onClick={() => handleDeleteTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete task"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

